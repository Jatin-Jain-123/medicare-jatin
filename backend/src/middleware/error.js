import { Prisma } from '@prisma/client';
import { ZodError } from 'zod';
import { ApiError } from '../lib/errors.js';

const body = (status, message, details) => ({
  status,
  message,
  ...(details ? { details } : {}),
  timestamp: new Date().toISOString(),
});

export function notFoundHandler(req, res) {
  res.status(404).json(body(404, `Route ${req.method} ${req.originalUrl} not found`));
}

/** Maps a unique-constraint violation (P2002) to a human message. */
function uniqueViolationMessage(err) {
  const target = String(err.meta?.target ?? '');
  if (target.includes('email')) return 'Email is already registered';
  if (target.includes('uq_appt_doctor_slot') || target.includes('doctor_id')) return 'Slot already booked, please pick another';
  if (target.includes('uq_appt_patient_slot') || target.includes('patient_id')) {
    return 'You already have an active appointment at this date and time';
  }
  if (target.includes('appointment_id')) return 'A record already exists for this appointment';
  return 'Duplicate value — record already exists';
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, _next) {
  let status = 500;
  let message = 'Something went wrong. Please try again.';
  let details;

  if (err instanceof ApiError) {
    ({ status, message, details } = err);
  } else if (err instanceof ZodError) {
    status = 400;
    message = 'Validation failed';
    details = err.issues.map((i) => ({ field: i.path.join('.'), message: i.message }));
    message = details.length === 1 ? `${details[0].field ? `${details[0].field}: ` : ''}${details[0].message}` : message;
  } else if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      status = 409;
      message = uniqueViolationMessage(err);
    } else if (err.code === 'P2025') {
      status = 404;
      message = 'Resource not found';
    } else if (err.code === 'P2003') {
      status = 400;
      message = 'Referenced record does not exist';
    } else if (err.code === 'P2004' || String(err.message).includes('check constraint')) {
      status = 400;
      message = 'Value violates a data rule (e.g. stock or price below zero)';
    }
  } else if (err?.type === 'entity.parse.failed') {
    status = 400;
    message = 'Malformed JSON body';
  } else if (err?.type === 'entity.too.large') {
    status = 413;
    message = 'Request body too large';
  }

  if (status >= 500) console.error(`[${req.method} ${req.originalUrl}]`, err);
  res.status(status).json(body(status, message, details));
}
