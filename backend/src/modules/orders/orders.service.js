import { ApiError } from '../../lib/errors.js';
import { prisma } from '../../lib/prisma.js';
import { todayStr } from '../../utils/date.js';
import { ilike, paged, toSkipTake } from '../../utils/pagination.js';
import { num } from '../../utils/serializers.js';

const include = {
  items: { include: { medicine: { select: { id: true, name: true, category: true } } }, orderBy: { id: 'asc' } },
  patient: { include: { user: { select: { name: true, phone: true } } } },
  prescription: { select: { id: true, doctor: { select: { user: { select: { name: true } } } } } },
};

function serialize(o) {
  return {
    id: o.id,
    status: o.status,
    totalAmount: num(o.totalAmount),
    deliveryAddress: o.deliveryAddress,
    createdAt: o.createdAt,
    updatedAt: o.updatedAt,
    prescriptionId: o.prescriptionId,
    prescribedBy: o.prescription?.doctor?.user?.name ?? null,
    patient: { id: o.patient.id, name: o.patient.user.name, phone: o.patient.user.phone },
    items: o.items.map((i) => ({
      id: i.id,
      medicineId: i.medicineId,
      name: i.medicine.name,
      category: i.medicine.category,
      quantity: i.quantity,
      unitPrice: num(i.unitPrice),
      lineTotal: num(i.unitPrice) * i.quantity,
    })),
  };
}

const scopeFor = (user) => (user.role === 'PATIENT' ? { patientId: user.patientId } : {});

async function loadScoped(user, id) {
  const order = await prisma.order.findUnique({ where: { id }, include });
  if (!order || (user.role === 'PATIENT' && order.patientId !== user.patientId)) throw ApiError.notFound('Order not found');
  return order;
}

/**
 * Places an order atomically (R4, R8):
 *  - every medicine must be active, not expired and in stock;
 *  - stock is decremented with a conditional UPDATE (... WHERE stock >= qty), which is
 *    atomic under concurrency — two buyers can never take the last unit twice;
 *  - any failure rolls back the whole order, so stock is never partially taken.
 */
export async function place(user, { items, prescriptionId, deliveryAddress }) {
  // Merge duplicate lines for the same medicine.
  const qtyById = new Map();
  for (const { medicineId, quantity } of items) qtyById.set(medicineId, (qtyById.get(medicineId) ?? 0) + quantity);

  if (prescriptionId) {
    const rx = await prisma.prescription.findUnique({ where: { id: prescriptionId } });
    if (!rx || rx.patientId !== user.patientId) throw ApiError.notFound('Prescription not found');
  }

  const order = await prisma.$transaction(async (tx) => {
    const meds = await tx.medicine.findMany({ where: { id: { in: [...qtyById.keys()] } } });
    const today = todayStr();
    let total = 0;

    for (const [medicineId, quantity] of qtyById) {
      const med = meds.find((m) => m.id === medicineId);
      if (!med || !med.isActive) throw ApiError.badRequest(`Medicine #${medicineId} is no longer available`);
      if (med.expiryDate.toISOString().slice(0, 10) < today) {
        throw ApiError.badRequest(`${med.name} has expired and cannot be ordered`);
      }

      const { count } = await tx.medicine.updateMany({
        where: { id: medicineId, stock: { gte: quantity } },
        data: { stock: { decrement: quantity } },
      });
      if (count === 0) {
        const { stock } = await tx.medicine.findUnique({ where: { id: medicineId }, select: { stock: true } });
        throw ApiError.badRequest(
          stock === 0 ? `${med.name} is out of stock` : `Only ${stock} left in stock for ${med.name} (you asked for ${quantity})`,
        );
      }
      total += Number(med.price) * quantity;
    }

    const patient = await tx.patient.findUnique({ where: { id: user.patientId } });
    return tx.order.create({
      data: {
        patientId: user.patientId,
        prescriptionId: prescriptionId ?? null,
        totalAmount: total,
        deliveryAddress: deliveryAddress || patient.address,
        items: {
          create: [...qtyById].map(([medicineId, quantity]) => ({
            medicineId,
            quantity,
            unitPrice: meds.find((m) => m.id === medicineId).price,
          })),
        },
      },
      include,
    });
  });
  return serialize(order);
}

export async function list(user, { status, q, page, limit }) {
  const and = [scopeFor(user)];
  if (status) and.push({ status });
  if (q) {
    const asId = Number(q.replace(/^#/, ''));
    and.push({
      OR: [
        { patient: { user: { name: ilike(q) } } },
        { items: { some: { medicine: { name: ilike(q) } } } },
        ...(Number.isInteger(asId) && asId > 0 ? [{ id: asId }] : []),
      ],
    });
  }
  const where = { AND: and };
  const [total, rows] = await Promise.all([
    prisma.order.count({ where }),
    prisma.order.findMany({ where, include, orderBy: { createdAt: 'desc' }, ...toSkipTake({ page, limit }) }),
  ]);
  return paged(rows.map(serialize), total, { page, limit });
}

export async function getOne(user, id) {
  return serialize(await loadScoped(user, id));
}

/** Cancelling a pending order returns its quantities to stock. */
async function cancelAndRestock(id) {
  return prisma.$transaction(async (tx) => {
    // Conditional status flip guards against double-restock if two cancels race.
    const { count } = await tx.order.updateMany({ where: { id, status: 'PENDING' }, data: { status: 'CANCELLED' } });
    if (count === 0) throw ApiError.badRequest('Only pending orders can be cancelled');
    const items = await tx.orderItem.findMany({ where: { orderId: id } });
    for (const i of items) {
      await tx.medicine.update({ where: { id: i.medicineId }, data: { stock: { increment: i.quantity } } });
    }
    return tx.order.findUnique({ where: { id }, include });
  });
}

/** Pharmacist / admin: PENDING -> DELIVERED, or PENDING -> CANCELLED (restock). */
export async function setStatus(user, id, status) {
  await loadScoped(user, id);
  if (status === 'CANCELLED') return serialize(await cancelAndRestock(id));
  const { count } = await prisma.order.updateMany({ where: { id, status: 'PENDING' }, data: { status } });
  if (count === 0) throw ApiError.badRequest('Only pending orders can be updated');
  return serialize(await prisma.order.findUnique({ where: { id }, include }));
}

/** Patient cancels own pending order. */
export async function cancelOwn(user, id) {
  await loadScoped(user, id);
  return serialize(await cancelAndRestock(id));
}
