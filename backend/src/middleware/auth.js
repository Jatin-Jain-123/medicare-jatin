import jwt from 'jsonwebtoken';
import { config } from '../config.js';
import { ApiError } from '../lib/errors.js';
import { prisma } from '../lib/prisma.js';

export function signToken(user) {
  return jwt.sign({ id: user.id, email: user.email, role: user.role }, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn,
  });
}

/**
 * Verifies the Bearer token and re-loads the user on every request, so a
 * deactivated account or a changed role takes effect immediately (401).
 * Exposes req.user = { id, name, email, role, doctorId?, patientId? }.
 */
export async function authenticate(req, _res, next) {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) throw ApiError.unauthorized();

  let payload;
  try {
    payload = jwt.verify(token, config.jwtSecret);
  } catch {
    throw ApiError.unauthorized('Session expired or invalid token. Please log in again.');
  }

  const user = await prisma.user.findUnique({
    where: { id: payload.id },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      isActive: true,
      doctor: { select: { id: true } },
      patient: { select: { id: true } },
    },
  });
  if (!user || !user.isActive) throw ApiError.unauthorized('Account not found or deactivated');

  req.user = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    doctorId: user.doctor?.id ?? null,
    patientId: user.patient?.id ?? null,
  };
  next();
}

/** Role gate — must run after authenticate. Wrong role => 403. */
export const authorize =
  (...roles) =>
  (req, _res, next) => {
    if (!roles.includes(req.user.role)) throw ApiError.forbidden();
    next();
  };
