import { ApiError } from '../../lib/errors.js';
import { prisma } from '../../lib/prisma.js';
import { addDays, fromDbDate, todayStr, toDbDate } from '../../utils/date.js';
import { ilike, paged, toSkipTake } from '../../utils/pagination.js';
import { num } from '../../utils/serializers.js';

export const LOW_STOCK_THRESHOLD = 10;
const EXPIRY_WARNING_DAYS = 30;

export function serializeMedicine(m) {
  const expiryDate = fromDbDate(m.expiryDate);
  const today = todayStr();
  const isExpired = expiryDate < today;
  return {
    id: m.id,
    name: m.name,
    category: m.category,
    description: m.description,
    manufacturer: m.manufacturer,
    price: num(m.price),
    stock: m.stock,
    expiryDate,
    isActive: m.isActive,
    isExpired,
    isExpiringSoon: !isExpired && expiryDate <= addDays(today, EXPIRY_WARNING_DAYS),
    isOutOfStock: m.stock === 0,
    isLowStock: m.stock > 0 && m.stock < LOW_STOCK_THRESHOLD,
    /** Can a patient order this right now? (R4, R8) */
    isOrderable: m.isActive && m.stock > 0 && !isExpired,
  };
}

const STOCK_FILTERS = {
  low: () => ({ stock: { gt: 0, lt: LOW_STOCK_THRESHOLD } }),
  out: () => ({ stock: 0 }),
  in: () => ({ stock: { gte: LOW_STOCK_THRESHOLD } }),
  expired: () => ({ expiryDate: { lt: toDbDate(todayStr()) } }),
  expiring: () => ({ expiryDate: { gte: toDbDate(todayStr()), lte: toDbDate(addDays(todayStr(), EXPIRY_WARNING_DAYS)) } }),
};

const SORTS = {
  name: { name: 'asc' },
  price_asc: { price: 'asc' },
  price_desc: { price: 'desc' },
  stock_asc: { stock: 'asc' },
  expiry: { expiryDate: 'asc' },
};

const isStaff = (user) => ['PHARMACIST', 'ADMIN'].includes(user.role);

export async function list(user, { q, category, stock, includeInactive, sort, page, limit }) {
  const and = [];
  // Soft-deleted medicines are only visible to pharmacy staff on request.
  if (!(isStaff(user) && includeInactive)) and.push({ isActive: true });
  if (q) and.push({ OR: [{ name: ilike(q) }, { category: ilike(q) }, { manufacturer: ilike(q) }] });
  if (category) and.push({ category: { equals: category, mode: 'insensitive' } });
  if (stock) and.push(STOCK_FILTERS[stock]());

  const where = { AND: and };
  const [total, rows] = await Promise.all([
    prisma.medicine.count({ where }),
    prisma.medicine.findMany({ where, orderBy: [SORTS[sort] ?? SORTS.name, { id: 'asc' }], ...toSkipTake({ page, limit }) }),
  ]);
  return paged(rows.map(serializeMedicine), total, { page, limit });
}

export async function categories() {
  const rows = await prisma.medicine.groupBy({
    by: ['category'],
    where: { isActive: true },
    _count: { _all: true },
    orderBy: { category: 'asc' },
  });
  return rows.map((r) => ({ name: r.category, count: r._count._all }));
}

export async function getOne(user, id) {
  const m = await prisma.medicine.findUnique({ where: { id } });
  if (!m || (!m.isActive && !isStaff(user))) throw ApiError.notFound('Medicine not found');
  return serializeMedicine(m);
}

const toData = (input) => ({
  ...input,
  ...(input.expiryDate && { expiryDate: toDbDate(input.expiryDate) }),
});

export async function create(input) {
  return serializeMedicine(await prisma.medicine.create({ data: toData(input) }));
}

export async function update(id, input) {
  await getOne({ role: 'ADMIN' }, id);
  return serializeMedicine(await prisma.medicine.update({ where: { id }, data: toData(input) }));
}

/** Soft delete: keeps prescription / order history intact. */
export async function remove(id) {
  await getOne({ role: 'ADMIN' }, id);
  await prisma.medicine.update({ where: { id }, data: { isActive: false } });
}

/** Pharmacist alert panel: low stock, out of stock, expired, expiring soon. */
export async function alerts() {
  const today = toDbDate(todayStr());
  const soon = toDbDate(addDays(todayStr(), EXPIRY_WARNING_DAYS));
  const [lowStock, outOfStock, expired, expiringSoon] = await Promise.all([
    prisma.medicine.findMany({ where: { isActive: true, stock: { gt: 0, lt: LOW_STOCK_THRESHOLD } }, orderBy: { stock: 'asc' } }),
    prisma.medicine.findMany({ where: { isActive: true, stock: 0 }, orderBy: { name: 'asc' } }),
    prisma.medicine.findMany({ where: { isActive: true, expiryDate: { lt: today } }, orderBy: { expiryDate: 'asc' } }),
    prisma.medicine.findMany({ where: { isActive: true, expiryDate: { gte: today, lte: soon } }, orderBy: { expiryDate: 'asc' } }),
  ]);
  return {
    lowStock: lowStock.map(serializeMedicine),
    outOfStock: outOfStock.map(serializeMedicine),
    expired: expired.map(serializeMedicine),
    expiringSoon: expiringSoon.map(serializeMedicine),
  };
}
