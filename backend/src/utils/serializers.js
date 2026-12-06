import { fromDbDate, fromDbTime, todayStr } from './date.js';
import { describeTimings } from './slots.js';

/** Converts Prisma Decimal (or null) to a JS number. */
export const num = (d) => (d === null || d === undefined ? null : Number(d));

export function serializeUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    isActive: user.isActive,
    createdAt: user.createdAt,
  };
}

export function serializeDoctor(doctor, extra = {}) {
  return {
    id: doctor.id,
    userId: doctor.userId,
    name: doctor.user?.name,
    email: doctor.user?.email,
    phone: doctor.user?.phone,
    isActive: doctor.user?.isActive,
    specialization: doctor.specialization,
    qualifications: doctor.qualifications,
    experienceYears: doctor.experienceYears,
    consultationFee: num(doctor.consultationFee),
    rating: num(doctor.rating),
    bio: doctor.bio,
    timings: doctor.timings,
    timingsLabel: describeTimings(doctor.timings),
    isAvailable: doctor.isAvailable,
    ...extra,
  };
}

export function serializePatient(patient) {
  return {
    id: patient.id,
    userId: patient.userId,
    name: patient.user?.name,
    email: patient.user?.email,
    phone: patient.user?.phone,
    isActive: patient.user?.isActive,
    createdAt: patient.user?.createdAt,
    age: patient.age,
    gender: patient.gender,
    bloodGroup: patient.bloodGroup,
    address: patient.address,
    allergies: patient.allergies,
    emergencyContact: patient.emergencyContact,
  };
}

/** Standard include for appointment lists. */
export const appointmentInclude = {
  doctor: { include: { user: { select: { name: true, phone: true } } } },
  patient: { include: { user: { select: { name: true, phone: true, email: true } } } },
  prescription: { select: { id: true } },
  review: { select: { id: true, rating: true } },
};

export function serializeAppointment(a) {
  const date = fromDbDate(a.appointmentDate);
  return {
    id: a.id,
    date,
    time: fromDbTime(a.slotTime),
    reason: a.reason,
    status: a.status,
    isToday: date === todayStr(),
    createdAt: a.createdAt,
    doctor: a.doctor && {
      id: a.doctor.id,
      name: a.doctor.user?.name,
      specialization: a.doctor.specialization,
      consultationFee: num(a.doctor.consultationFee),
      isAvailable: a.doctor.isAvailable,
    },
    patient: a.patient && {
      id: a.patient.id,
      name: a.patient.user?.name,
      phone: a.patient.user?.phone,
      email: a.patient.user?.email,
      age: a.patient.age,
      gender: a.patient.gender,
      bloodGroup: a.patient.bloodGroup,
      allergies: a.patient.allergies,
    },
    prescriptionId: a.prescription?.id ?? null,
    review: a.review ?? null,
  };
}
