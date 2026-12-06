import { ApiError } from '../../lib/errors.js';
import { prisma } from '../../lib/prisma.js';
import { fromDbDate, fromDbTime } from '../../utils/date.js';
import { ilike, paged, toSkipTake } from '../../utils/pagination.js';
import { num, serializeDoctor, serializePatient, serializeUser } from '../../utils/serializers.js';
import { hashPassword } from '../auth/auth.service.js';

/* ------------------------------------------------------------------ doctors */
export async function listDoctors({ q, specialization, status, page, limit }) {
  const and = [];
  if (q) and.push({ OR: [{ user: { name: ilike(q) } }, { user: { email: ilike(q) } }, { specialization: ilike(q) }] });
  if (specialization) and.push({ specialization: { equals: specialization, mode: 'insensitive' } });
  if (status === 'listed') and.push({ isAvailable: true, user: { isActive: true } });
  if (status === 'hidden') and.push({ OR: [{ isAvailable: false }, { user: { isActive: false } }] });
  const where = { AND: and };
  const [total, rows] = await Promise.all([
    prisma.doctor.count({ where }),
    prisma.doctor.findMany({
      where,
      include: { user: true, _count: { select: { appointments: true } } },
      orderBy: { user: { name: 'asc' } },
      ...toSkipTake({ page, limit }),
    }),
  ]);
  return paged(
    rows.map((d) => serializeDoctor(d, { appointmentCount: d._count.appointments })),
    total,
    { page, limit },
  );
}

export async function createDoctor({ name, email, phone, password, ...profile }) {
  if (await prisma.user.findUnique({ where: { email } })) throw ApiError.conflict('Email is already registered');
  const user = await prisma.user.create({
    data: {
      name,
      email,
      phone,
      role: 'DOCTOR',
      passwordHash: await hashPassword(password),
      doctor: { create: profile },
    },
    include: { doctor: { include: { user: true } } },
  });
  return serializeDoctor(user.doctor);
}

export async function updateDoctor(id, { name, phone, email, ...profile }) {
  const doctor = await prisma.doctor.findUnique({ where: { id } });
  if (!doctor) throw ApiError.notFound('Doctor not found');
  const updated = await prisma.doctor.update({
    where: { id },
    data: { ...profile, user: { update: { name, phone, email } } },
    include: { user: true },
  });
  return serializeDoctor(updated);
}

/**
 * R9: an unlisted doctor disappears from search and cannot be booked.
 * Existing confirmed appointments are kept (patients/admin can still cancel or reschedule them).
 */
export async function setDoctorListing(id, isAvailable) {
  const doctor = await prisma.doctor.update({ where: { id }, data: { isAvailable }, include: { user: true } });
  const upcoming = await prisma.appointment.count({ where: { doctorId: id, status: 'CONFIRMED' } });
  return { ...serializeDoctor(doctor), pendingAppointments: upcoming };
}

/* ----------------------------------------------------------------- patients */
export async function listPatients({ q, status, page, limit }) {
  const and = [];
  if (q) {
    and.push({
      OR: [{ user: { name: ilike(q) } }, { user: { email: ilike(q) } }, { user: { phone: { contains: q } } }],
    });
  }
  if (status === 'active') and.push({ user: { isActive: true } });
  if (status === 'inactive') and.push({ user: { isActive: false } });
  const where = { AND: and };
  const [total, rows] = await Promise.all([
    prisma.patient.count({ where }),
    prisma.patient.findMany({
      where,
      include: { user: true, _count: { select: { appointments: true, orders: true } } },
      orderBy: { user: { createdAt: 'desc' } },
      ...toSkipTake({ page, limit }),
    }),
  ]);
  return paged(
    rows.map((p) => ({ ...serializePatient(p), appointmentCount: p._count.appointments, orderCount: p._count.orders })),
    total,
    { page, limit },
  );
}

export async function createPatient({ name, email, phone, password, ...profile }) {
  if (await prisma.user.findUnique({ where: { email } })) throw ApiError.conflict('Email is already registered');
  const user = await prisma.user.create({
    data: { name, email, phone, role: 'PATIENT', passwordHash: await hashPassword(password), patient: { create: profile } },
    include: { patient: { include: { user: true } } },
  });
  return serializePatient(user.patient);
}

export async function updatePatient(id, { name, phone, email, ...profile }) {
  const patient = await prisma.patient.findUnique({ where: { id } });
  if (!patient) throw ApiError.notFound('Patient not found');
  const updated = await prisma.patient.update({
    where: { id },
    data: { ...profile, user: { update: { name, phone, email } } },
    include: { user: true },
  });
  return serializePatient(updated);
}

/* -------------------------------------------------------------------- staff */
export async function createPharmacist({ name, email, phone, password }) {
  if (await prisma.user.findUnique({ where: { email } })) throw ApiError.conflict('Email is already registered');
  const user = await prisma.user.create({
    data: { name, email, phone, role: 'PHARMACIST', passwordHash: await hashPassword(password) },
  });
  return serializeUser(user);
}

/**
 * Soft account deactivation — we never hard-delete users, because appointments,
 * prescriptions and orders must keep their history. A deactivated user cannot log in
 * and any existing token stops working on the next request.
 */
export async function setUserActive(adminId, userId, isActive) {
  if (adminId === userId && !isActive) throw ApiError.badRequest('You cannot deactivate your own account');
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw ApiError.notFound('User not found');
  return serializeUser(await prisma.user.update({ where: { id: userId }, data: { isActive } }));
}

/* ------------------------------------------------------------------- export */
const csvCell = (v) => {
  if (v === null || v === undefined) return '';
  const s = v instanceof Date ? v.toISOString() : String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
const toCsv = (headers, rows) => [headers, ...rows].map((r) => r.map(csvCell).join(',')).join('\n');

export async function exportCsv(type) {
  if (type === 'appointments') {
    const rows = await prisma.appointment.findMany({
      orderBy: [{ appointmentDate: 'desc' }, { slotTime: 'asc' }],
      include: { doctor: { include: { user: true } }, patient: { include: { user: true } } },
    });
    return toCsv(
      ['ID', 'Date', 'Time', 'Patient', 'Doctor', 'Specialization', 'Fee', 'Status', 'Reason'],
      rows.map((a) => [
        a.id,
        fromDbDate(a.appointmentDate),
        fromDbTime(a.slotTime),
        a.patient.user.name,
        a.doctor.user.name,
        a.doctor.specialization,
        num(a.doctor.consultationFee),
        a.status,
        a.reason,
      ]),
    );
  }
  if (type === 'patients') {
    const rows = await prisma.patient.findMany({ include: { user: true }, orderBy: { id: 'asc' } });
    return toCsv(
      ['ID', 'Name', 'Email', 'Phone', 'Age', 'Gender', 'Blood group', 'Active', 'Registered'],
      rows.map((p) => [p.id, p.user.name, p.user.email, p.user.phone, p.age, p.gender, p.bloodGroup, p.user.isActive, p.user.createdAt]),
    );
  }
  if (type === 'orders') {
    const rows = await prisma.order.findMany({
      orderBy: { createdAt: 'desc' },
      include: { patient: { include: { user: true } }, items: { include: { medicine: true } } },
    });
    return toCsv(
      ['Order ID', 'Created', 'Patient', 'Items', 'Total', 'Status'],
      rows.map((o) => [
        o.id,
        o.createdAt,
        o.patient.user.name,
        o.items.map((i) => `${i.medicine.name} x${i.quantity}`).join('; '),
        num(o.totalAmount),
        o.status,
      ]),
    );
  }
  // doctors
  const rows = await prisma.doctor.findMany({ include: { user: true, _count: { select: { appointments: true } } }, orderBy: { id: 'asc' } });
  return toCsv(
    ['ID', 'Name', 'Email', 'Specialization', 'Experience (yrs)', 'Fee', 'Rating', 'Listed', 'Appointments'],
    rows.map((d) => [
      d.id,
      d.user.name,
      d.user.email,
      d.specialization,
      d.experienceYears,
      num(d.consultationFee),
      num(d.rating),
      d.isAvailable && d.user.isActive,
      d._count.appointments,
    ]),
  );
}
