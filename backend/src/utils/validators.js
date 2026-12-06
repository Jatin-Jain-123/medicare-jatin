import { z } from 'zod';
import { DATE_RE, isValidDateStr, minutesOf, TIME_RE } from './date.js';

export const idParam = z.object({ id: z.coerce.number().int().positive('Invalid id') });

export const nameField = z.string().trim().min(2, 'Name must be at least 2 characters').max(100);
export const emailField = z.string().trim().toLowerCase().pipe(z.email('Enter a valid email address'));
/** R7: Indian 10-digit mobile number. */
export const phoneField = z.string().trim().regex(/^[6-9]\d{9}$/, 'Phone must be a valid 10-digit Indian mobile number');
export const passwordField = z
  .string()
  .min(6, 'Password must be at least 6 characters')
  .max(72)
  .regex(/[A-Za-z]/, 'Password must contain a letter')
  .regex(/\d/, 'Password must contain a number');

export const dateField = z
  .string()
  .regex(DATE_RE, 'Date must be YYYY-MM-DD')
  .refine(isValidDateStr, 'Invalid calendar date');
export const timeField = z.string().regex(TIME_RE, 'Time must be HH:MM (24h)');

export const moneyField = z.coerce.number().min(0, 'Must be 0 or more').max(1_000_000);
export const optionalText = (max = 500) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .nullable()
    .transform((v) => (v === '' ? null : v));

export const bloodGroupField = z.enum(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']);
export const genderField = z.enum(['MALE', 'FEMALE', 'OTHER']);

export const timingsField = z
  .object({
    workingDays: z.array(z.number().int().min(0).max(6)).min(1, 'Select at least one working day'),
    start: timeField,
    end: timeField,
    slotMinutes: z.coerce.number().int().refine((n) => [15, 20, 30, 45, 60].includes(n), 'Slot must be 15/20/30/45/60 min'),
    breakStart: timeField.optional().nullable(),
    breakEnd: timeField.optional().nullable(),
  })
  .refine((t) => minutesOf(t.start) < minutesOf(t.end), { message: 'End time must be after start time', path: ['end'] })
  .refine((t) => !t.breakStart === !t.breakEnd, { message: 'Provide both break start and end', path: ['breakEnd'] })
  .refine((t) => !t.breakStart || minutesOf(t.breakStart) < minutesOf(t.breakEnd), {
    message: 'Break end must be after break start',
    path: ['breakEnd'],
  })
  .transform((t) => ({ ...t, workingDays: [...new Set(t.workingDays)].sort(), breakStart: t.breakStart || undefined, breakEnd: t.breakEnd || undefined }));

export const doctorProfileFields = {
  specialization: z.string().trim().min(2).max(80),
  qualifications: z.string().trim().min(2).max(200),
  experienceYears: z.coerce.number().int().min(0).max(70),
  consultationFee: moneyField,
  bio: optionalText(1000),
  timings: timingsField,
};

export const patientProfileFields = {
  age: z.coerce.number().int().min(0).max(130).optional().nullable(),
  gender: genderField.optional().nullable(),
  bloodGroup: bloodGroupField.optional().nullable(),
  address: optionalText(300),
  allergies: optionalText(300),
  emergencyContact: phoneField.optional().nullable().or(z.literal('').transform(() => null)),
};
