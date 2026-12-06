/**
 * Date helpers.
 *
 * Postgres DATE / TIME columns come back from Prisma as JS Dates pinned to UTC
 * (DATE -> YYYY-MM-DDT00:00:00Z, TIME -> 1970-01-01THH:MM:00Z). We keep all
 * business logic on plain strings ("YYYY-MM-DD", "HH:MM") and convert at the edges.
 * "Today" / "now" are evaluated in the hospital's timezone (APP_TIMEZONE).
 */
const TZ = process.env.APP_TIMEZONE || 'Asia/Kolkata';

const dateFmt = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' });
const timeFmt = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });

export const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
export const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

/** Today's date in the hospital timezone, "YYYY-MM-DD". */
export const todayStr = () => dateFmt.format(new Date());

/** Current wall-clock time in the hospital timezone, "HH:MM". */
export const nowTimeStr = () => timeFmt.format(new Date());

export function addDays(dateStr, days) {
  const d = new Date(`${dateStr}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** 0 = Sunday ... 6 = Saturday */
export const dayOfWeek = (dateStr) => new Date(`${dateStr}T00:00:00Z`).getUTCDay();

export const toDbDate = (dateStr) => new Date(`${dateStr}T00:00:00Z`);
export const toDbTime = (hhmm) => new Date(`1970-01-01T${hhmm}:00Z`);
export const fromDbDate = (d) => (d ? d.toISOString().slice(0, 10) : null);
export const fromDbTime = (d) => (d ? d.toISOString().slice(11, 16) : null);

export function isValidDateStr(s) {
  if (!DATE_RE.test(s)) return false;
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}

export const minutesOf = (hhmm) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};

export const hhmmOf = (minutes) =>
  `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;

/** First day of the month containing dateStr. */
export const monthStart = (dateStr) => `${dateStr.slice(0, 7)}-01`;

/** The UTC instant at which `dateStr` begins in the hospital timezone (for timestamp filters). */
export function zonedDayStart(dateStr) {
  const probe = new Date(`${dateStr}T12:00:00Z`);
  const offset = new Intl.DateTimeFormat('en-US', { timeZone: TZ, timeZoneName: 'longOffset' })
    .formatToParts(probe)
    .find((p) => p.type === 'timeZoneName')
    .value.replace('GMT', '');
  return new Date(`${dateStr}T00:00:00${offset || 'Z'}`);
}

export const APP_TIMEZONE = TZ;
