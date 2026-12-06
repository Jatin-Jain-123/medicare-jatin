import { ApiError } from '../../lib/errors.js';
import { prisma } from '../../lib/prisma.js';
import { fromDbDate, fromDbTime, todayStr, toDbDate } from '../../utils/date.js';
import { ilike, paged, toSkipTake } from '../../utils/pagination.js';
import { num } from '../../utils/serializers.js';
import { serializeMedicine } from '../medicines/medicines.service.js';

const include = {
  items: { include: { medicine: true }, orderBy: { id: 'asc' } },
  doctor: { include: { user: { select: { name: true, phone: true } } } },
  patient: { include: { user: { select: { name: true, phone: true, email: true } } } },
  appointment: {
    select: {
      id: true,
      appointmentDate: true,
      slotTime: true,
      reason: true,
      labBookings: { include: { labTest: true } },
    },
  },
  orders: { select: { id: true, status: true, totalAmount: true, createdAt: true } },
};

function serialize(p) {
  return {
    id: p.id,
    appointmentId: p.appointmentId,
    diagnosis: p.diagnosis,
    notes: p.notes,
    createdAt: p.createdAt,
    updatedAt: p.updatedAt,
    visit: p.appointment && {
      date: fromDbDate(p.appointment.appointmentDate),
      time: fromDbTime(p.appointment.slotTime),
      reason: p.appointment.reason,
    },
    doctor: {
      id: p.doctor.id,
      name: p.doctor.user.name,
      specialization: p.doctor.specialization,
      qualifications: p.doctor.qualifications,
      phone: p.doctor.user.phone,
    },
    patient: {
      id: p.patient.id,
      name: p.patient.user.name,
      age: p.patient.age,
      gender: p.patient.gender,
      bloodGroup: p.patient.bloodGroup,
      allergies: p.patient.allergies,
      phone: p.patient.user.phone,
    },
    items: p.items.map((i) => ({
      id: i.id,
      dose: i.dose,
      frequency: i.frequency,
      duration: i.duration,
      quantity: i.quantity,
      medicine: serializeMedicine(i.medicine),
    })),
    labTests: (p.appointment?.labBookings ?? []).map((b) => ({ id: b.id, name: b.labTest.name, status: b.status })),
    orders: (p.orders ?? []).map((o) => ({ ...o, totalAmount: num(o.totalAmount) })),
  };
}

/** R6: patients see own, doctors see own; pharmacist (read-only) and admin see all. */
function scopeFor(user) {
  if (user.role === 'PATIENT') return { patientId: user.patientId };
  if (user.role === 'DOCTOR') return { doctorId: user.doctorId };
  return {};
}

async function loadScoped(user, id) {
  const p = await prisma.prescription.findUnique({ where: { id }, include });
  const scope = scopeFor(user);
  if (!p || (scope.patientId && p.patientId !== scope.patientId) || (scope.doctorId && p.doctorId !== scope.doctorId)) {
    throw ApiError.notFound('Prescription not found');
  }
  return p;
}

async function assertMedicinesUsable(tx, items) {
  const ids = [...new Set(items.map((i) => i.medicineId))];
  const meds = await tx.medicine.findMany({ where: { id: { in: ids } } });
  for (const id of ids) {
    const m = meds.find((x) => x.id === id);
    if (!m || !m.isActive) throw ApiError.badRequest(`Medicine #${id} is not in the medicine master`);
  }
}

/** Creates lab bookings that a doctor orders from the prescription screen. */
async function orderLabTests(tx, appointment, labTestIds) {
  if (!labTestIds?.length) return;
  const existing = await tx.labBooking.findMany({ where: { appointmentId: appointment.id }, select: { labTestId: true } });
  const already = new Set(existing.map((b) => b.labTestId));
  const tests = await tx.labTest.findMany({ where: { id: { in: labTestIds }, isActive: true } });
  if (tests.length !== new Set(labTestIds).size) throw ApiError.badRequest('One or more lab tests are invalid');
  const fresh = tests.filter((t) => !already.has(t.id));
  if (!fresh.length) return;
  await tx.labBooking.createMany({
    data: fresh.map((t) => ({
      patientId: appointment.patientId,
      labTestId: t.id,
      orderedByDoctorId: appointment.doctorId,
      appointmentId: appointment.id,
      bookingDate: toDbDate(todayStr()),
    })),
  });
}

/** R5: only the treating doctor (or admin) may write a prescription, and only for a completed visit. */
export async function create(user, { appointmentId, diagnosis, notes, items, labTestIds }) {
  const appt = await prisma.appointment.findUnique({ where: { id: appointmentId }, include: { prescription: true } });
  if (!appt) throw ApiError.notFound('Appointment not found');
  if (user.role === 'DOCTOR' && appt.doctorId !== user.doctorId) {
    throw ApiError.forbidden('You can only prescribe for your own patients');
  }
  if (appt.status !== 'COMPLETED') throw ApiError.badRequest('Mark the appointment as completed before writing a prescription');
  if (appt.prescription) throw ApiError.conflict('A prescription already exists for this visit — edit it instead');

  const created = await prisma.$transaction(async (tx) => {
    await assertMedicinesUsable(tx, items);
    const p = await tx.prescription.create({
      data: {
        appointmentId,
        doctorId: appt.doctorId,
        patientId: appt.patientId,
        diagnosis,
        notes,
        items: { create: items },
      },
    });
    await orderLabTests(tx, appt, labTestIds);
    return p;
  });
  return serialize(await prisma.prescription.findUnique({ where: { id: created.id }, include }));
}

export async function update(user, id, { diagnosis, notes, items, labTestIds }) {
  const existing = await loadScoped(user, id);
  if (user.role === 'DOCTOR' && existing.doctorId !== user.doctorId) throw ApiError.forbidden();
  if (!['DOCTOR', 'ADMIN'].includes(user.role)) throw ApiError.forbidden();

  await prisma.$transaction(async (tx) => {
    await assertMedicinesUsable(tx, items);
    await tx.prescriptionItem.deleteMany({ where: { prescriptionId: id } });
    await tx.prescription.update({ where: { id }, data: { diagnosis, notes, items: { create: items } } });
    const appt = await tx.appointment.findUnique({ where: { id: existing.appointmentId } });
    await orderLabTests(tx, appt, labTestIds);
  });
  return serialize(await prisma.prescription.findUnique({ where: { id }, include }));
}

export async function list(user, { q, page, limit }) {
  const and = [scopeFor(user)];
  if (q) {
    and.push({
      OR: [
        { patient: { user: { name: ilike(q) } } },
        { doctor: { user: { name: ilike(q) } } },
        { diagnosis: ilike(q) },
        { items: { some: { medicine: { name: ilike(q) } } } },
      ],
    });
  }
  const where = { AND: and };
  const [total, rows] = await Promise.all([
    prisma.prescription.count({ where }),
    prisma.prescription.findMany({ where, include, orderBy: { createdAt: 'desc' }, ...toSkipTake({ page, limit }) }),
  ]);
  return paged(rows.map(serialize), total, { page, limit });
}

export async function getOne(user, id) {
  return serialize(await loadScoped(user, id));
}
