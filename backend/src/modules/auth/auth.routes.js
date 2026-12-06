import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { authenticate } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import {
  doctorProfileFields,
  emailField,
  genderField,
  nameField,
  passwordField,
  patientProfileFields,
  phoneField,
} from '../../utils/validators.js';
import * as auth from './auth.service.js';

const router = Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 50,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { status: 429, message: 'Too many login attempts. Try again in a few minutes.' },
});

const registerSchema = z.object({
  name: nameField,
  email: emailField,
  password: passwordField,
  phone: phoneField,
  age: z.coerce.number().int().min(0).max(130).optional(),
  gender: genderField.optional(),
});

const loginSchema = z.object({
  email: emailField,
  password: z.string().min(1, 'Password is required'),
  role: z.enum(['ADMIN', 'DOCTOR', 'PATIENT', 'PHARMACIST']).optional(),
});

const updateProfileSchema = z.object({
  name: nameField,
  phone: phoneField,
  patient: z.object(patientProfileFields).partial().optional(),
  doctor: z.object(doctorProfileFields).partial().optional(),
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: passwordField,
});

router.post('/register', validate({ body: registerSchema }), async (req, res) => {
  res.status(201).json(await auth.registerPatient(req.valid.body));
});

router.post('/login', loginLimiter, validate({ body: loginSchema }), async (req, res) => {
  res.json(await auth.login(req.valid.body));
});

// JWTs are stateless: logout = client discards the token. Endpoint exists for API completeness.
router.post('/logout', authenticate, (_req, res) => res.status(204).end());

router.get('/me', authenticate, async (req, res) => {
  res.json(await auth.getProfile(req.user.id));
});

router.put('/me', authenticate, validate({ body: updateProfileSchema }), async (req, res) => {
  res.json(await auth.updateProfile(req.user, req.valid.body));
});

router.put('/change-password', authenticate, validate({ body: changePasswordSchema }), async (req, res) => {
  await auth.changePassword(req.user.id, req.valid.body);
  res.json({ message: 'Password changed successfully' });
});

export default router;
