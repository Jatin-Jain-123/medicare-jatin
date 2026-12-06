import { addDays, dayOfWeek, fromDbDate, fromDbTime, hhmmOf, minutesOf, nowTimeStr, todayStr } from './date.js';

export const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** All bookable slot start times for a doctor's timings, e.g. ["10:00", "10:30", ...]. */
export function generateSlots(timings) {
  const { start, end, slotMinutes = 30, breakStart, breakEnd } = timings;
  const slots = [];
  const breakFrom = breakStart ? minutesOf(breakStart) : null;
  const breakTo = breakEnd ? minutesOf(breakEnd) : null;
  for (let t = minutesOf(start); t + slotMinutes <= minutesOf(end); t += slotMinutes) {
    const inBreak = breakFrom !== null && t < breakTo && t + slotMinutes > breakFrom;
    if (!inBreak) slots.push(hhmmOf(t));
  }
  return slots;
}

export const worksOn = (timings, dateStr) => timings.workingDays.includes(dayOfWeek(dateStr));

/** True if a slot on dateStr has already started (cannot be booked any more). */
export function isPastSlot(dateStr, time) {
  const today = todayStr();
  return dateStr < today || (dateStr === today && time <= nowTimeStr());
}

/**
 * Slot board for one doctor on one date.
 * @param bookedTimes Set of "HH:MM" already taken by non-cancelled appointments.
 */
export function buildSlotBoard(timings, dateStr, bookedTimes) {
  if (!worksOn(timings, dateStr)) return [];
  return generateSlots(timings).map((time) => {
    let status = 'available';
    if (bookedTimes.has(time)) status = 'booked';
    else if (isPastSlot(dateStr, time)) status = 'past';
    return { time, status };
  });
}

/**
 * Group "booked" appointment rows ({doctorId, appointmentDate, slotTime}) by doctor+date
 * into Map<`${doctorId}|${date}`, Set<time>>.
 */
export function indexBookings(rows) {
  const map = new Map();
  for (const r of rows) {
    const key = `${r.doctorId}|${fromDbDate(r.appointmentDate)}`;
    if (!map.has(key)) map.set(key, new Set());
    map.get(key).add(fromDbTime(r.slotTime));
  }
  return map;
}

/** First free slot in the next `horizonDays` days, or null. */
export function findNextSlot(doctor, bookingIndex, horizonDays = 14) {
  const today = todayStr();
  for (let i = 0; i < horizonDays; i += 1) {
    const date = addDays(today, i);
    const booked = bookingIndex.get(`${doctor.id}|${date}`) || new Set();
    const free = buildSlotBoard(doctor.timings, date, booked).find((s) => s.status === 'available');
    if (free) return { date, time: free.time };
  }
  return null;
}

/** Human readable timings, e.g. "Mon–Sat · 10:00–17:00 (break 13:00–14:00)". */
export function describeTimings(timings) {
  const days = [...timings.workingDays].sort((a, b) => a - b).map((d) => DAY_NAMES[d]).join(', ');
  const brk = timings.breakStart ? ` (break ${timings.breakStart}–${timings.breakEnd})` : '';
  return `${days} · ${timings.start}–${timings.end}${brk}`;
}
