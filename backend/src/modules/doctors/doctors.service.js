import { ApiError } from '../../lib/errors.js';
import { prisma } from '../../lib/prisma.js';
import { addDays, fromDbTime, todayStr, toDbDate } from '../../utils/date.js';
import { ilike, paged, toSkipTake } from '../../utils/pagination.js';
import { serializeDoctor } from '../../utils/serializers.js';
import { buildSlotBoard, findNextSlot, indexBookings, isPastSlot, worksOn } from '../../utils/slots.js';
import { specializationsForSymptom } from './symptoms.js';

const SLOT_HORIZON_DAYS = 14;
export const MAX_ADVANCE_DAYS = 60;

const SORTS = {
  rating: [{ rating: 'desc' }, { experienceYears: 'desc' }],
  fee_asc: [{ consultationFee: 'asc' }, { rating: 'desc' }],
  fee_desc: [{ consultationFee: 'desc' }, { rating: 'desc' }],
  experience: [{ experienceYears: 'desc' }, { rating: 'desc' }],
  name: [{ user: { name: 'asc' } }],
};

/** Only doctors that are listed (R9) and whose login account is active are bookable. */
export const BOOKABLE = { isAvailable: true, user: { isActive: true } };

/** Non-cancelled appointments for the given doctors between two dates (inclusive). */
export function loadBookings(doctorIds, fromDate, toDate, { excludeAppointmentId } = {}) {
  return prisma.appointment.findMany({
    where: {
      doctorId: { in: doctorIds },
      appointmentDate: { gte: toDbDate(fromDate), lte: toDbDate(toDate) },
      status: { not: 'CANCELLED' },
      ...(excludeAppointmentId ? { id: { not: excludeAppointmentId } } : {}),
    },
    select: { doctorId: true, appointmentDate: true, slotTime: true },
  });
}

async function attachNextSlots(doctors) {
  if (!doctors.length) return [];
  const today = todayStr();
  const bookings = indexBookings(await loadBookings(doctors.map((d) => d.id), today, addDays(today, SLOT_HORIZON_DAYS)));
  return doctors.map((d) => serializeDoctor(d, { nextSlot: findNextSlot(d, bookings, SLOT_HORIZON_DAYS) }));
}

export async function searchDoctors(query) {
  const { q, specialization, minFee, maxFee, minRating, minExperience, availability, sort, page, limit } = query;

  const and = [BOOKABLE];
  if (q) {
    const or = [{ user: { name: ilike(q) } }, { specialization: ilike(q) }, { qualifications: ilike(q) }];
    for (const spec of specializationsForSymptom(q)) or.push({ specialization: { equals: spec, mode: 'insensitive' } });
    and.push({ OR: or });
  }
  if (specialization) and.push({ specialization: { equals: specialization, mode: 'insensitive' } });
  if (minFee !== undefined || maxFee !== undefined) {
    and.push({ consultationFee: { ...(minFee !== undefined && { gte: minFee }), ...(maxFee !== undefined && { lte: maxFee }) } });
  }
  if (minRating !== undefined) and.push({ rating: { gte: minRating } });
  if (minExperience !== undefined) and.push({ experienceYears: { gte: minExperience } });

  const where = { AND: and };
  const orderBy = SORTS[sort] ?? SORTS.rating;
  const include = { user: true };

  if (!availability) {
    const [total, doctors] = await Promise.all([
      prisma.doctor.count({ where }),
      prisma.doctor.findMany({ where, orderBy, include, ...toSkipTake({ page, limit }) }),
    ]);
    return paged(await attachNextSlots(doctors), total, { page, limit });
  }

  // Availability filter needs slot computation, so filter the (small) matching set in memory.
  const date = availability === 'today' ? todayStr() : addDays(todayStr(), 1);
  const candidates = (await prisma.doctor.findMany({ where, orderBy, include })).filter((d) => worksOn(d.timings, date));
  const bookings = indexBookings(await loadBookings(candidates.map((d) => d.id), date, date));
  const available = candidates.filter((d) =>
    buildSlotBoard(d.timings, date, bookings.get(`${d.id}|${date}`) || new Set()).some((s) => s.status === 'available'),
  );
  const pageItems = available.slice((page - 1) * limit, page * limit);
  return paged(await attachNextSlots(pageItems), available.length, { page, limit });
}

export async function listSpecializations() {
  const rows = await prisma.doctor.groupBy({
    by: ['specialization'],
    where: BOOKABLE,
    _count: { _all: true },
    orderBy: { specialization: 'asc' },
  });
  return rows.map((r) => ({ name: r.specialization, count: r._count._all }));
}

export async function getDoctor(id, { allowHidden = false } = {}) {
  const doctor = await prisma.doctor.findUnique({
    where: { id },
    include: {
      user: true,
      reviews: {
        orderBy: { createdAt: 'desc' },
        take: 10,
        include: { patient: { include: { user: { select: { name: true } } } } },
      },
      _count: { select: { reviews: true, appointments: { where: { status: 'COMPLETED' } } } },
    },
  });
  if (!doctor || (!allowHidden && !(doctor.isAvailable && doctor.user.isActive))) {
    throw ApiError.notFound('Doctor not found or not available');
  }
  const [withSlot] = await attachNextSlots([doctor]);
  return {
    ...withSlot,
    reviewCount: doctor._count.reviews,
    patientsServed: doctor._count.appointments,
    reviews: doctor.reviews.map((r) => ({
      id: r.id,
      rating: r.rating,
      comment: r.comment,
      createdAt: r.createdAt,
      patientName: r.patient.user.name,
    })),
  };
}

async function getBookableDoctor(id) {
  const doctor = await prisma.doctor.findUnique({ where: { id }, include: { user: true } });
  if (!doctor || !doctor.isAvailable || !doctor.user.isActive) throw ApiError.notFound('Doctor not found or not available');
  return doctor;
}

/** Live slot board for one date: [{ time, status: available | booked | past }]. */
export async function getSlots(doctorId, date, { excludeAppointmentId } = {}) {
  const doctor = await getBookableDoctor(doctorId);
  const rows = await loadBookings([doctorId], date, date, { excludeAppointmentId });
  const booked = new Set(rows.map((r) => fromDbTime(r.slotTime)));
  const isWorkingDay = worksOn(doctor.timings, date);
  const tooFar = date > addDays(todayStr(), MAX_ADVANCE_DAYS);
  return {
    doctorId,
    date,
    isWorkingDay,
    slots: tooFar ? [] : buildSlotBoard(doctor.timings, date, booked),
  };
}

/**
 * Per-day availability for a month, used to colour the booking calendar:
 * past | off (weekly off) | full (all slots taken) | available | closed (beyond booking window).
 */
export async function getMonthAvailability(doctorId, month, { excludeAppointmentId } = {}) {
  const doctor = await getBookableDoctor(doctorId);
  const first = `${month}-01`;
  const daysInMonth = new Date(Date.UTC(Number(month.slice(0, 4)), Number(month.slice(5, 7)), 0)).getUTCDate();
  const last = `${month}-${String(daysInMonth).padStart(2, '0')}`;
  const bookings = indexBookings(await loadBookings([doctorId], first, last, { excludeAppointmentId }));
  const today = todayStr();
  const horizon = addDays(today, MAX_ADVANCE_DAYS);

  const days = [];
  for (let i = 0; i < daysInMonth; i += 1) {
    const date = addDays(first, i);
    let status;
    if (date < today) status = 'past';
    else if (date > horizon) status = 'closed';
    else if (!worksOn(doctor.timings, date)) status = 'off';
    else {
      const board = buildSlotBoard(doctor.timings, date, bookings.get(`${doctorId}|${date}`) || new Set());
      if (board.some((s) => s.status === 'available')) status = 'available';
      // No free slot: 'full' if something is still upcoming but booked, else every slot has already passed (today).
      else status = board.some((s) => s.status === 'booked' && !isPastSlot(date, s.time)) ? 'full' : 'past';
    }
    days.push({ date, status });
  }
  return { doctorId, month, days };
}
