import { Router } from 'express';
import { z } from 'zod';
import { authenticate, authorize } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { paginationQuery } from '../../utils/pagination.js';
import {
  doctorProfileFields,
  emailField,
  idParam,
  nameField,
  optionalText,
  passwordField,
  patientProfileFields,
  phoneField,
} from '../../utils/validators.js';
import { todayStr } from '../../utils/date.js';
import * as admin from './admin.service.js';

const router = Router();
router.use(authenticate, authorize('ADMIN'));

const account = { name: nameField, email: emailField, phone: phoneField };
const listQuery = (statuses) =>
  z.object({
    q: optionalText(100).transform((v) => v || undefined),
    specialization: optionalText(80).transform((v) => v || undefined),
    status: z.enum(statuses).optional().or(z.literal('').transform(() => undefined)),
    ...paginationQuery,
  });

// Doctors
router.get('/doctors', validate({ query: listQuery(['listed', 'hidden']) }), async (req, res) => {
  res.json(await admin.listDoctors(req.valid.query));
});
router.post(
  '/doctors',
  validate({ body: z.object({ ...account, password: passwordField, ...doctorProfileFields }) }),
  async (req, res) => {
    res.status(201).json(await admin.createDoctor(req.valid.body));
  },
);
router.put(
  '/doctors/:id',
  validate({ params: idParam, body: z.object({ ...account, ...doctorProfileFields }).partial() }),
  async (req, res) => {
    res.json(await admin.updateDoctor(req.valid.params.id, req.valid.body));
  },
);
router.patch(
  '/doctors/:id/listing',
  validate({ params: idParam, body: z.object({ isAvailable: z.boolean() }) }),
  async (req, res) => {
    res.json(await admin.setDoctorListing(req.valid.params.id, req.valid.body.isAvailable));
  },
);

// Patients
router.get('/patients', validate({ query: listQuery(['active', 'inactive']) }), async (req, res) => {
  res.json(await admin.listPatients(req.valid.query));
});
router.post(
  '/patients',
  validate({ body: z.object({ ...account, password: passwordField, ...patientProfileFields }) }),
  async (req, res) => {
    res.status(201).json(await admin.createPatient(req.valid.body));
  },
);
router.put(
  '/patients/:id',
  validate({ params: idParam, body: z.object({ ...account, ...patientProfileFields }).partial() }),
  async (req, res) => {
    res.json(await admin.updatePatient(req.valid.params.id, req.valid.body));
  },
);

// Staff & accounts
router.post('/pharmacists', validate({ body: z.object({ ...account, password: passwordField }) }), async (req, res) => {
  res.status(201).json(await admin.createPharmacist(req.valid.body));
});
router.patch(
  '/users/:id/status',
  validate({ params: idParam, body: z.object({ isActive: z.boolean() }) }),
  async (req, res) => {
    res.json(await admin.setUserActive(req.user.id, req.valid.params.id, req.valid.body.isActive));
  },
);

// Reports
router.get(
  '/export',
  validate({ query: z.object({ type: z.enum(['appointments', 'patients', 'orders', 'doctors']) }) }),
  async (req, res) => {
    const { type } = req.valid.query;
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="medicare-${type}-${todayStr()}.csv"`);
    res.send(`﻿${await admin.exportCsv(type)}`); // BOM so Excel opens UTF-8 (₹) correctly
  },
);

export default router;
