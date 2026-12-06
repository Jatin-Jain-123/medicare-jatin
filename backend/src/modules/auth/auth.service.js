import bcrypt from 'bcryptjs';
import { ApiError } from '../../lib/errors.js';
import { prisma } from '../../lib/prisma.js';
import { signToken } from '../../middleware/auth.js';
import { serializeDoctor, serializePatient, serializeUser } from '../../utils/serializers.js';

const BCRYPT_ROUNDS = 10;
export const hashPassword = (plain) => bcrypt.hash(plain, BCRYPT_ROUNDS);

const profileInclude = {
  doctor: { include: { user: true } },
  patient: { include: { user: true } },
};

function toProfile(user) {
  return {
    ...serializeUser(user),
    doctor: user.doctor ? serializeDoctor(user.doctor) : null,
    patient: user.patient ? serializePatient(user.patient) : null,
  };
}

/** Public self-registration is for patients only; staff accounts are created by an admin. */
export async function registerPatient({ name, email, password, phone, age, gender }) {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) throw ApiError.conflict('Email is already registered');

  const user = await prisma.user.create({
    data: {
      name,
      email,
      phone,
      role: 'PATIENT',
      passwordHash: await hashPassword(password),
      patient: { create: { age: age ?? null, gender: gender ?? null } },
    },
    include: profileInclude,
  });
  return { token: signToken(user), user: toProfile(user) };
}

export async function login({ email, password, role }) {
  const user = await prisma.user.findUnique({ where: { email }, include: profileInclude });
  // Same message for unknown email and wrong password — don't reveal which accounts exist.
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw ApiError.unauthorized('Invalid email or password');
  }
  if (!user.isActive) throw ApiError.forbidden('Your account has been deactivated. Please contact the hospital admin.');
  if (role && role !== user.role) {
    throw ApiError.unauthorized(`This account is not a ${role.toLowerCase()} account. Please select the correct role.`);
  }
  return { token: signToken(user), user: toProfile(user) };
}

export async function getProfile(userId) {
  const user = await prisma.user.findUnique({ where: { id: userId }, include: profileInclude });
  if (!user) throw ApiError.notFound('User not found');
  return toProfile(user);
}

export async function updateProfile(authUser, input) {
  const { name, phone, patient, doctor } = input;
  await prisma.$transaction(async (tx) => {
    await tx.user.update({ where: { id: authUser.id }, data: { name, phone } });
    if (authUser.role === 'PATIENT' && patient) {
      await tx.patient.update({ where: { userId: authUser.id }, data: patient });
    }
    if (authUser.role === 'DOCTOR' && doctor) {
      await tx.doctor.update({ where: { userId: authUser.id }, data: doctor });
    }
  });
  return getProfile(authUser.id);
}

export async function changePassword(userId, { currentPassword, newPassword }) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!(await bcrypt.compare(currentPassword, user.passwordHash))) {
    throw ApiError.badRequest('Current password is incorrect');
  }
  if (currentPassword === newPassword) throw ApiError.badRequest('New password must be different from the current one');
  await prisma.user.update({ where: { id: userId }, data: { passwordHash: await hashPassword(newPassword) } });
}
