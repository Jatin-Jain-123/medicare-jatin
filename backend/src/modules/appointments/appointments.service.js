import { ApiError } from '../../lib/errors.js';
import { prisma } from '../../lib/prisma.js';
import { addDays, fromDbDate, fromDbTime, nowTimeStr, todayStr, toDbDate, toDbTime } from '../../utils/date.js';
import { ilike, paged, toSkipTake } from '../../utils/pagination.js';
import { appointmentInclude, serializeAppointment } from '../../utils/serializers.js';
import { generateSlots, isPastSlot, worksOn } from '../../utils/slots.js';
import { MAX_ADVANCE_DAYS } from '../doctors/doctors.service.js';

/** Row-level scoping (R6): patients see their own, doctors see their own, admin sees all. */
export function scopeFor(user) {
  if (user.role === 'PATIENT') return { patientId: user.patientId };
  if (user.role === 'DOCTOR') return { doctorId: user.doctorId };
  if (user.role === 'ADMIN') return {};
  throw ApiError.forbidden();
}

async function loadOwned(user, id) {
  const appt = await prisma.appointment.findUnique({ where: { id }, include: appointmentInclude });
  if (!appt) throw ApiError.notFound('Appointment not found');
  const scope = scopeFor(user);
  if ((scope.patientId && appt.patientId !== scope.patientId) || (scope.doctorId && appt.doctorId !== scope.doctorId)) {
    // Do not reveal that someone else's appointment exists.
    throw ApiError.notFound('Appointment not found');
  }
  return appt;
}

/**
 * All booking rules in one place. Throws 400 / 404 / 409 with a clear message.
 * R1 slot clash, R2 past/off-day/outside timings, R3 patient double-booking, R9 hidden doctor.
 */
async function assertBookable({ doctorId, patientId, date, time, excludeId }) {
  const doctor = await prisma.doctor.findUnique({ where: { id: doctorId }, include: { user: true } });
  if (!doctor || !doctor.isAvailable || !doctor.user.isActive) {
    throw ApiError.notFound('Doctor not found or not accepting appointments');
  }

  if (isPastSlot(date, time)) throw ApiError.badRequest('Invalid date/slot: cannot book a time in the past');
  if (date > addDays(todayStr(), MAX_ADVANCE_DAYS)) {
    throw ApiError.badRequest(`Invalid date/slot: bookings open only ${MAX_ADVANCE_DAYS} days in advance`);
  }
  if (!worksOn(doctor.timings, date)) throw ApiError.badRequest("Invalid date/slot: this is the doctor's weekly off");
  if (!generateSlots(doctor.timings).includes(time)) {
    throw ApiError.badRequest("Invalid date/slot: time is outside the doctor's consultation timings");
  }

  const notSelf = excludeId ? { id: { not: excludeId } } : {};
  const sameSlot = { appointmentDate: toDbDate(date), slotTime: toDbTime(time), status: { not: 'CANCELLED' }, ...notSelf };

  const clash = await prisma.appointment.findFirst({ where: { doctorId, ...sameSlot }, select: { id: true } });
  if (clash) throw ApiError.conflict('Slot already booked, please pick another');

  const ownClash = await prisma.appointment.findFirst({
    where: { patientId, ...sameSlot },
    include: { doctor: { include: { user: { select: { name: true } } } } },
  });
  if (ownClash) {
    throw ApiError.conflict(`You already have an appointment with ${ownClash.doctor.user.name} at ${time} on ${date}`);
  }
  return doctor;
}

export async function book(user, { doctorId, date, time, reason, patientId: bodyPatientId }) {
  let patientId = user.patientId;
  if (user.role === 'ADMIN') {
    if (!bodyPatientId) throw ApiError.badRequest('patientId is required when an admin books');
    const patient = await prisma.patient.findUnique({ where: { id: bodyPatientId }, include: { user: true } });
    if (!patient || !patient.user.isActive) throw ApiError.notFound('Patient not found or inactive');
    patientId = patient.id;
  }

  await assertBookable({ doctorId, patientId, date, time });
  // Two concurrent requests can both pass the check above; the partial unique index
  // uq_appt_doctor_slot then rejects the second insert (P2002 -> 409 in the error handler).
  const appt = await prisma.appointment.create({
    data: { doctorId, patientId, appointmentDate: toDbDate(date), slotTime: toDbTime(time), reason },
    include: appointmentInclude,
  });
  return serializeAppointment(appt);
}

export async function list(user, query) {
  const { scope, status, q, date, doctorId, page, limit } = query;
  const today = todayStr();
  const and = [scopeFor(user)];

  if (status) and.push({ status });
  if (date) and.push({ appointmentDate: toDbDate(date) });
  if (doctorId) and.push({ doctorId });
  if (scope === 'upcoming') {
    and.push({ status: 'CONFIRMED', appointmentDate: { gte: toDbDate(today) } });
  } else if (scope === 'past') {
    and.push({ OR: [{ appointmentDate: { lt: toDbDate(today) } }, { status: { not: 'CONFIRMED' } }] });
  }
  if (q) {
    and.push({
      OR: [
        { patient: { user: { name: ilike(q) } } },
        { doctor: { user: { name: ilike(q) } } },
        { doctor: { specialization: ilike(q) } },
        { reason: ilike(q) },
      ],
    });
  }

  const where = { AND: and };
  const asc = scope === 'upcoming';
  const orderBy = [{ appointmentDate: asc ? 'asc' : 'desc' }, { slotTime: asc ? 'asc' : 'desc' }];
  const [total, rows] = await Promise.all([
    prisma.appointment.count({ where }),
    prisma.appointment.findMany({ where, orderBy, include: appointmentInclude, ...toSkipTake({ page, limit }) }),
  ]);
  return paged(rows.map(serializeAppointment), total, { page, limit });
}

export async function getOne(user, id) {
  return serializeAppointment(await loadOwned(user, id));
}

/** Doctor's queue for a day (default today), in slot order. */
export async function queue(user, date = todayStr()) {
  const rows = await prisma.appointment.findMany({
    where: { doctorId: user.doctorId, appointmentDate: toDbDate(date), status: { not: 'CANCELLED' } },
    orderBy: { slotTime: 'asc' },
    include: appointmentInclude,
  });
  const items = rows.map(serializeAppointment);
  return {
    date,
    total: items.length,
    pending: items.filter((a) => a.status === 'CONFIRMED').length,
    completed: items.filter((a) => a.status === 'COMPLETED').length,
    noShow: items.filter((a) => a.status === 'NO_SHOW').length,
    items,
  };
}

function assertModifiable(appt, action) {
  if (appt.status !== 'CONFIRMED') {
    throw ApiError.badRequest(`Cannot ${action} an appointment that is ${appt.status.toLowerCase().replace('_', '-')}`);
  }
}

export async function cancel(user, id) {
  const appt = await loadOwned(user, id);
  assertModifiable(appt, 'cancel');
  if (user.role === 'PATIENT' && isPastSlot(fromDbDate(appt.appointmentDate), fromDbTime(appt.slotTime))) {
    throw ApiError.badRequest('This appointment time has already passed and can no longer be cancelled');
  }
  const updated = await prisma.appointment.update({ where: { id }, data: { status: 'CANCELLED' }, include: appointmentInclude });
  return serializeAppointment(updated);
}

export async function reschedule(user, id, { date, time }) {
  const appt = await loadOwned(user, id);
  assertModifiable(appt, 'reschedule');
  await assertBookable({ doctorId: appt.doctorId, patientId: appt.patientId, date, time, excludeId: id });
  const updated = await prisma.appointment.update({
    where: { id },
    data: { appointmentDate: toDbDate(date), slotTime: toDbTime(time) },
    include: appointmentInclude,
  });
  return serializeAppointment(updated);
}

/** Doctor (own) / admin marks a visit COMPLETED or NO_SHOW. */
export async function setOutcome(user, id, status) {
  const appt = await loadOwned(user, id);
  assertModifiable(appt, `mark as ${status.toLowerCase().replace('_', '-')}`);
  const date = fromDbDate(appt.appointmentDate);
  if (date > todayStr()) throw ApiError.badRequest('Cannot close a future appointment');
  if (status === 'NO_SHOW' && date === todayStr() && fromDbTime(appt.slotTime) > nowTimeStr()) {
    throw ApiError.badRequest('Cannot mark no-show before the appointment time');
  }
  const updated = await prisma.appointment.update({ where: { id }, data: { status }, include: appointmentInclude });
  return serializeAppointment(updated);
}
