import { Router } from 'express';
import { z } from 'zod';
import { authenticate, authorize } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { paginationQuery } from '../../utils/pagination.js';
import { dateField, idParam, optionalText, timeField } from '../../utils/validators.js';
import * as appointments from './appointments.service.js';

const router = Router();
router.use(authenticate);

const bookSchema = z.object({
  doctorId: z.coerce.number().int().positive(),
  date: dateField,
  time: timeField,
  reason: z.string().trim().min(3, 'Please describe the reason (min 3 characters)').max(500),
  patientId: z.coerce.number().int().positive().optional(), // admin booking on behalf of a patient
});

const listQuery = z.object({
  scope: z.enum(['upcoming', 'past', 'all']).default('all'),
  status: z.enum(['CONFIRMED', 'COMPLETED', 'CANCELLED', 'NO_SHOW']).optional().or(z.literal('').transform(() => undefined)),
  q: optionalText(100).transform((v) => v || undefined),
  date: dateField.optional().or(z.literal('').transform(() => undefined)),
  doctorId: z.coerce.number().int().positive().optional(),
  ...paginationQuery,
});

router.post('/', authorize('PATIENT', 'ADMIN'), validate({ body: bookSchema }), async (req, res) => {
  res.status(201).json(await appointments.book(req.user, req.valid.body));
});

router.get('/', authorize('PATIENT', 'DOCTOR', 'ADMIN'), validate({ query: listQuery }), async (req, res) => {
  res.json(await appointments.list(req.user, req.valid.query));
});

router.get(
  '/queue',
  authorize('DOCTOR'),
  validate({ query: z.object({ date: dateField.optional() }) }),
  async (req, res) => {
    res.json(await appointments.queue(req.user, req.valid.query.date));
  },
);

router.get('/:id', authorize('PATIENT', 'DOCTOR', 'ADMIN'), validate({ params: idParam }), async (req, res) => {
  res.json(await appointments.getOne(req.user, req.valid.params.id));
});

router.patch('/:id/cancel', authorize('PATIENT', 'ADMIN'), validate({ params: idParam }), async (req, res) => {
  res.json(await appointments.cancel(req.user, req.valid.params.id));
});

router.patch(
  '/:id/reschedule',
  authorize('PATIENT', 'ADMIN'),
  validate({ params: idParam, body: z.object({ date: dateField, time: timeField }) }),
  async (req, res) => {
    res.json(await appointments.reschedule(req.user, req.valid.params.id, req.valid.body));
  },
);

router.patch(
  '/:id/status',
  authorize('DOCTOR', 'ADMIN'),
  validate({ params: idParam, body: z.object({ status: z.enum(['COMPLETED', 'NO_SHOW']) }) }),
  async (req, res) => {
    res.json(await appointments.setOutcome(req.user, req.valid.params.id, req.valid.body.status));
  },
);

export default router;
