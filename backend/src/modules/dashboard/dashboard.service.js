import { prisma } from '../../lib/prisma.js';
import {
  addDays,
  APP_TIMEZONE as TZ,
  fromDbDate,
  monthStart,
  todayStr,
  toDbDate,
  zonedDayStart,
} from '../../utils/date.js';
import { appointmentInclude, num, serializeAppointment, serializePatient } from '../../utils/serializers.js';
import { queue } from '../appointments/appointments.service.js';
import { LOW_STOCK_THRESHOLD, serializeMedicine } from '../medicines/medicines.service.js';

const DAY_LABEL = new Intl.DateTimeFormat('en-IN', { weekday: 'short', timeZone: 'UTC' });
const lastNDays = (n) => Array.from({ length: n }, (_, i) => addDays(todayStr(), i - (n - 1)));

/* ------------------------------------------------------------------ patient */
export async function patientDashboard(user) {
  const today = todayStr();
  const patientId = user.patientId;
  const monthFrom = zonedDayStart(monthStart(today));

  const [upcoming, activePrescriptions, reportsReady, spend, next, recent, readyReports, pendingOrders] = await Promise.all([
    prisma.appointment.count({ where: { patientId, status: 'CONFIRMED', appointmentDate: { gte: toDbDate(today) } } }),
    prisma.prescription.count({ where: { patientId, createdAt: { gte: zonedDayStart(addDays(today, -30)) } } }),
    prisma.labBooking.count({ where: { patientId, status: 'REPORT_READY' } }),
    prisma.order.aggregate({
      where: { patientId, status: { not: 'CANCELLED' }, createdAt: { gte: monthFrom } },
      _sum: { totalAmount: true },
    }),
    prisma.appointment.findFirst({
      where: { patientId, status: 'CONFIRMED', appointmentDate: { gte: toDbDate(today) } },
      orderBy: [{ appointmentDate: 'asc' }, { slotTime: 'asc' }],
      include: appointmentInclude,
    }),
    prisma.appointment.findMany({
      where: { patientId, OR: [{ appointmentDate: { lt: toDbDate(today) } }, { status: { not: 'CONFIRMED' } }] },
      orderBy: [{ appointmentDate: 'desc' }, { slotTime: 'desc' }],
      take: 5,
      include: appointmentInclude,
    }),
    prisma.labBooking.findMany({
      where: { patientId, status: 'REPORT_READY', updatedAt: { gte: zonedDayStart(addDays(today, -14)) } },
      include: { labTest: { select: { name: true } } },
      take: 3,
    }),
    prisma.order.count({ where: { patientId, status: 'PENDING' } }),
  ]);

  const nextAppt = next && serializeAppointment(next);
  // Notifications are derived from live data (no notification table needed for the demo).
  const notifications = [];
  if (nextAppt && nextAppt.date <= addDays(today, 1)) {
    notifications.push({
      type: 'appointment',
      message: `Appointment with ${nextAppt.doctor.name} ${nextAppt.date === today ? 'today' : 'tomorrow'} at ${nextAppt.time}`,
      link: '/appointments',
    });
  }
  for (const r of readyReports) notifications.push({ type: 'lab', message: `${r.labTest.name} report is ready`, link: '/lab-tests' });
  if (pendingOrders) notifications.push({ type: 'order', message: `${pendingOrders} medicine order(s) being processed`, link: '/orders' });

  return {
    stats: {
      upcomingAppointments: upcoming,
      activePrescriptions,
      labReportsReady: reportsReady,
      medicineSpendThisMonth: num(spend._sum.totalAmount) ?? 0,
    },
    nextAppointment: nextAppt,
    recentVisits: recent.map(serializeAppointment),
    notifications,
  };
}

/* ------------------------------------------------------------------- doctor */
export async function doctorDashboard(user) {
  const today = todayStr();
  const doctorId = user.doctorId;
  const [todayQueue, patients, upcomingWeek, prescriptions, completedMonth, upcoming] = await Promise.all([
    queue(user, today),
    prisma.appointment.findMany({ where: { doctorId, status: 'COMPLETED' }, distinct: ['patientId'], select: { patientId: true } }),
    prisma.appointment.count({
      where: { doctorId, status: 'CONFIRMED', appointmentDate: { gt: toDbDate(today), lte: toDbDate(addDays(today, 7)) } },
    }),
    prisma.prescription.count({ where: { doctorId } }),
    prisma.appointment.count({
      where: { doctorId, status: 'COMPLETED', appointmentDate: { gte: toDbDate(monthStart(today)) } },
    }),
    prisma.appointment.findMany({
      where: { doctorId, status: 'CONFIRMED', appointmentDate: { gt: toDbDate(today) } },
      orderBy: [{ appointmentDate: 'asc' }, { slotTime: 'asc' }],
      take: 5,
      include: appointmentInclude,
    }),
  ]);
  const awaitingRx = todayQueue.items.filter((a) => a.status === 'COMPLETED' && !a.prescriptionId).length;

  return {
    stats: {
      todayTotal: todayQueue.total,
      todayPending: todayQueue.pending,
      todayCompleted: todayQueue.completed,
      awaitingPrescription: awaitingRx,
      totalPatients: patients.length,
      upcomingWeek,
      prescriptionsWritten: prescriptions,
      completedThisMonth: completedMonth,
    },
    queue: todayQueue,
    upcoming: upcoming.map(serializeAppointment),
  };
}

/* --------------------------------------------------------------- pharmacist */
export async function pharmacistDashboard() {
  const today = todayStr();
  const todayDb = toDbDate(today);
  const [total, low, out, expired, pending, todaySales, pendingOrders, lowStockList] = await Promise.all([
    prisma.medicine.count({ where: { isActive: true } }),
    prisma.medicine.count({ where: { isActive: true, stock: { gt: 0, lt: LOW_STOCK_THRESHOLD } } }),
    prisma.medicine.count({ where: { isActive: true, stock: 0 } }),
    prisma.medicine.count({ where: { isActive: true, expiryDate: { lt: todayDb } } }),
    prisma.order.count({ where: { status: 'PENDING' } }),
    prisma.order.aggregate({
      where: { status: { not: 'CANCELLED' }, createdAt: { gte: zonedDayStart(today) } },
      _sum: { totalAmount: true },
      _count: true,
    }),
    prisma.order.findMany({
      where: { status: 'PENDING' },
      orderBy: { createdAt: 'asc' },
      take: 6,
      include: { patient: { include: { user: { select: { name: true } } } }, _count: { select: { items: true } } },
    }),
    prisma.medicine.findMany({
      where: { isActive: true, OR: [{ stock: { lt: LOW_STOCK_THRESHOLD } }, { expiryDate: { lt: todayDb } }] },
      orderBy: { stock: 'asc' },
      take: 8,
    }),
  ]);
  return {
    stats: {
      totalMedicines: total,
      lowStock: low,
      outOfStock: out,
      expired,
      pendingOrders: pending,
      todayOrders: todaySales._count,
      todaySales: num(todaySales._sum.totalAmount) ?? 0,
    },
    pendingOrders: pendingOrders.map((o) => ({
      id: o.id,
      patientName: o.patient.user.name,
      itemCount: o._count.items,
      totalAmount: num(o.totalAmount),
      createdAt: o.createdAt,
    })),
    attention: lowStockList.map(serializeMedicine),
  };
}

/* -------------------------------------------------------------------- admin */
export async function adminDashboard() {
  const today = todayStr();
  const days = lastNDays(7);
  const from = days[0];
  const monthFrom = monthStart(today);

  const [
    totalPatients,
    newPatientsWeek,
    doctors,
    departments,
    todayAppts,
    totalAppts,
    [consultRevenue],
    [pharmacyRevenue],
    [monthConsult],
    [monthPharmacy],
    apptRows,
    deptRows,
    consultByDay,
    pharmacyByDay,
    latest,
    lowStock,
    recentPatients,
  ] = await Promise.all([
    prisma.patient.count(),
    prisma.user.count({ where: { role: 'PATIENT', createdAt: { gte: zonedDayStart(from) } } }),
    prisma.doctor.count({ where: { isAvailable: true, user: { isActive: true } } }),
    prisma.doctor.groupBy({ by: ['specialization'], where: { isAvailable: true } }),
    prisma.appointment.groupBy({ by: ['status'], where: { appointmentDate: toDbDate(today) }, _count: { _all: true } }),
    prisma.appointment.count(),
    prisma.$queryRaw`SELECT COALESCE(SUM(d.consultation_fee), 0)::float AS total
      FROM appointments a JOIN doctors d ON d.id = a.doctor_id WHERE a.status = 'COMPLETED'`,
    prisma.$queryRaw`SELECT COALESCE(SUM(total_amount), 0)::float AS total FROM orders WHERE status <> 'CANCELLED'`,
    prisma.$queryRaw`SELECT COALESCE(SUM(d.consultation_fee), 0)::float AS total
      FROM appointments a JOIN doctors d ON d.id = a.doctor_id
      WHERE a.status = 'COMPLETED' AND a.appointment_date >= ${monthFrom}::date`,
    prisma.$queryRaw`SELECT COALESCE(SUM(total_amount), 0)::float AS total FROM orders
      WHERE status <> 'CANCELLED' AND created_at >= (${zonedDayStart(monthFrom).toISOString()}::timestamptz AT TIME ZONE 'UTC')`,
    prisma.$queryRaw`SELECT appointment_date::text AS day,
        COUNT(*) FILTER (WHERE status <> 'CANCELLED')::int AS total,
        COUNT(*) FILTER (WHERE status = 'COMPLETED')::int AS completed,
        COUNT(*) FILTER (WHERE status = 'CANCELLED')::int AS cancelled
      FROM appointments WHERE appointment_date BETWEEN ${from}::date AND ${today}::date
      GROUP BY appointment_date`,
    prisma.$queryRaw`SELECT d.specialization AS name, COUNT(DISTINCT a.patient_id)::int AS value
      FROM appointments a JOIN doctors d ON d.id = a.doctor_id
      WHERE a.status <> 'CANCELLED' GROUP BY d.specialization ORDER BY value DESC, name`,
    prisma.$queryRaw`SELECT a.appointment_date::text AS day, SUM(d.consultation_fee)::float AS amount
      FROM appointments a JOIN doctors d ON d.id = a.doctor_id
      WHERE a.status = 'COMPLETED' AND a.appointment_date BETWEEN ${from}::date AND ${today}::date
      GROUP BY a.appointment_date`,
    prisma.$queryRaw`SELECT ((created_at AT TIME ZONE 'UTC') AT TIME ZONE ${TZ})::date::text AS day,
        SUM(total_amount)::float AS amount
      FROM orders WHERE status <> 'CANCELLED' AND created_at >= (${zonedDayStart(from).toISOString()}::timestamptz AT TIME ZONE 'UTC')
      GROUP BY 1`,
    prisma.appointment.findMany({ orderBy: { createdAt: 'desc' }, take: 6, include: appointmentInclude }),
    prisma.medicine.findMany({ where: { isActive: true, stock: { lt: LOW_STOCK_THRESHOLD } }, orderBy: { stock: 'asc' }, take: 6 }),
    prisma.patient.findMany({ orderBy: { user: { createdAt: 'desc' } }, take: 5, include: { user: true } }),
  ]);

  const byDay = (rows) => new Map(rows.map((r) => [r.day, r]));
  const appts = byDay(apptRows);
  const consult = byDay(consultByDay);
  const pharmacy = byDay(pharmacyByDay);
  const label = (d) => DAY_LABEL.format(new Date(`${d}T00:00:00Z`));
  const todayCounts = Object.fromEntries(todayAppts.map((r) => [r.status, r._count._all]));

  return {
    stats: {
      totalPatients,
      newPatientsThisWeek: newPatientsWeek,
      doctors,
      departments: departments.length,
      todayAppointments: (todayCounts.CONFIRMED ?? 0) + (todayCounts.COMPLETED ?? 0) + (todayCounts.NO_SHOW ?? 0),
      todayPending: todayCounts.CONFIRMED ?? 0,
      totalAppointments: totalAppts,
      revenue: consultRevenue.total + pharmacyRevenue.total,
      consultationRevenue: consultRevenue.total,
      pharmacyRevenue: pharmacyRevenue.total,
      revenueThisMonth: monthConsult.total + monthPharmacy.total,
    },
    charts: {
      appointmentsLast7Days: days.map((d) => ({
        date: d,
        day: label(d),
        total: appts.get(d)?.total ?? 0,
        completed: appts.get(d)?.completed ?? 0,
        cancelled: appts.get(d)?.cancelled ?? 0,
      })),
      patientsByDepartment: deptRows,
      revenueLast7Days: days.map((d) => ({
        date: d,
        day: label(d),
        consultations: consult.get(d)?.amount ?? 0,
        pharmacy: pharmacy.get(d)?.amount ?? 0,
      })),
    },
    latestAppointments: latest.map(serializeAppointment),
    lowStock: lowStock.map(serializeMedicine),
    recentRegistrations: recentPatients.map(serializePatient),
    generatedAt: new Date().toISOString(),
    dateRange: { from: fromDbDate(toDbDate(from)), to: today },
  };
}
