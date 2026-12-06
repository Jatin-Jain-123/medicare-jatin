import { ApiError } from '../../lib/errors.js';
import { prisma } from '../../lib/prisma.js';
import { addDays, fromDbDate, todayStr, toDbDate } from '../../utils/date.js';
import { ilike, paged, toSkipTake } from '../../utils/pagination.js';
import { num } from '../../utils/serializers.js';

const STATUS_FLOW = ['BOOKED', 'SAMPLE_COLLECTED', 'REPORT_READY'];

const include = {
  labTest: true,
  patient: { include: { user: { select: { name: true, phone: true } } } },
  orderedByDoctor: { include: { user: { select: { name: true } } } },
};

const serializeTest = (t) => ({ ...t, price: num(t.price) });

function serialize(b) {
  return {
    id: b.id,
    status: b.status,
    bookingDate: fromDbDate(b.bookingDate),
    resultSummary: b.status === 'REPORT_READY' ? b.resultSummary : null,
    reportUrl: b.reportUrl,
    createdAt: b.createdAt,
    updatedAt: b.updatedAt,
    appointmentId: b.appointmentId,
    test: serializeTest(b.labTest),
    patient: { id: b.patient.id, name: b.patient.user.name, phone: b.patient.user.phone },
    orderedBy: b.orderedByDoctor ? { id: b.orderedByDoctor.id, name: b.orderedByDoctor.user.name } : null,
  };
}

/** R6: patient sees own, doctor sees tests they ordered, admin sees all. */
function scopeFor(user) {
  if (user.role === 'PATIENT') return { patientId: user.patientId };
  if (user.role === 'DOCTOR') return { orderedByDoctorId: user.doctorId };
  if (user.role === 'ADMIN') return {};
  throw ApiError.forbidden();
}

async function loadScoped(user, id) {
  const b = await prisma.labBooking.findUnique({ where: { id }, include });
  const scope = scopeFor(user);
  const hidden =
    !b ||
    (scope.patientId && b.patientId !== scope.patientId) ||
    (scope.orderedByDoctorId && b.orderedByDoctorId !== scope.orderedByDoctorId);
  if (hidden) throw ApiError.notFound('Lab booking not found');
  return b;
}

export async function listTests({ q }) {
  const tests = await prisma.labTest.findMany({
    where: { isActive: true, ...(q && { OR: [{ name: ilike(q) }, { description: ilike(q) }] }) },
    orderBy: { name: 'asc' },
  });
  return tests.map(serializeTest);
}

/** Patient books for self; a doctor orders for a patient they have an appointment with. */
export async function book(user, { labTestId, bookingDate, patientId, appointmentId }) {
  const test = await prisma.labTest.findUnique({ where: { id: labTestId } });
  if (!test || !test.isActive) throw ApiError.notFound('Lab test not found');

  const today = todayStr();
  if (bookingDate < today) throw ApiError.badRequest('Booking date cannot be in the past');
  if (bookingDate > addDays(today, 30)) throw ApiError.badRequest('Lab tests can be booked up to 30 days ahead');

  let data = { labTestId, bookingDate: toDbDate(bookingDate) };
  if (user.role === 'PATIENT') {
    data.patientId = user.patientId;
  } else {
    // DOCTOR
    const appt = appointmentId ? await prisma.appointment.findUnique({ where: { id: appointmentId } }) : null;
    if (!appt || appt.doctorId !== user.doctorId || (patientId && appt.patientId !== patientId)) {
      throw ApiError.forbidden('You can only order tests for your own patients');
    }
    data = { ...data, patientId: appt.patientId, orderedByDoctorId: user.doctorId, appointmentId: appt.id };
  }
  return serialize(await prisma.labBooking.create({ data, include }));
}

export async function list(user, { status, q, page, limit }) {
  const and = [scopeFor(user)];
  if (status) and.push({ status });
  if (q) and.push({ OR: [{ labTest: { name: ilike(q) } }, { patient: { user: { name: ilike(q) } } }] });
  const where = { AND: and };
  const [total, rows] = await Promise.all([
    prisma.labBooking.count({ where }),
    prisma.labBooking.findMany({ where, include, orderBy: [{ bookingDate: 'desc' }, { id: 'desc' }], ...toSkipTake({ page, limit }) }),
  ]);
  return paged(rows.map(serialize), total, { page, limit });
}

/** Admin (lab desk) advances status strictly forward: BOOKED -> SAMPLE_COLLECTED -> REPORT_READY. */
export async function advance(id, { status, resultSummary }) {
  const b = await prisma.labBooking.findUnique({ where: { id } });
  if (!b) throw ApiError.notFound('Lab booking not found');
  const from = STATUS_FLOW.indexOf(b.status);
  const to = STATUS_FLOW.indexOf(status);
  if (to !== from + 1) throw ApiError.badRequest(`Status can only move ${b.status} → ${STATUS_FLOW[from + 1] ?? '(final)'}`);

  const data = { status };
  if (status === 'REPORT_READY') {
    data.resultSummary = resultSummary || 'All parameters within reference range.';
    data.reportUrl = `/api/lab-bookings/${id}/report`;
  }
  return serialize(await prisma.labBooking.update({ where: { id }, data, include }));
}

export async function getForReport(user, id) {
  const b = await loadScoped(user, id);
  if (b.status !== 'REPORT_READY') throw ApiError.badRequest('Report is not ready yet');
  return b;
}
