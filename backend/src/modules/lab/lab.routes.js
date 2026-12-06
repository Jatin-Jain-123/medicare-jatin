import { Router } from 'express';
import { z } from 'zod';
import { authenticate, authorize } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { paginationQuery } from '../../utils/pagination.js';
import { dateField, idParam, optionalText } from '../../utils/validators.js';
import { writeLabReportPdf } from './lab-report.js';
import * as lab from './lab.service.js';

const router = Router();
// Mounted at /api, so scope auth to this module's paths (unknown routes must still 404).
router.use(['/lab-tests', '/lab-bookings'], authenticate);

router.get(
  '/lab-tests',
  validate({ query: z.object({ q: optionalText(100).transform((v) => v || undefined) }) }),
  async (req, res) => {
    res.json(await lab.listTests(req.valid.query));
  },
);

router.post(
  '/lab-bookings',
  authorize('PATIENT', 'DOCTOR'),
  validate({
    body: z.object({
      labTestId: z.coerce.number().int().positive(),
      bookingDate: dateField,
      patientId: z.coerce.number().int().positive().optional(),
      appointmentId: z.coerce.number().int().positive().optional(),
    }),
  }),
  async (req, res) => {
    res.status(201).json(await lab.book(req.user, req.valid.body));
  },
);

router.get(
  '/lab-bookings',
  authorize('PATIENT', 'DOCTOR', 'ADMIN'),
  validate({
    query: z.object({
      status: z.enum(['BOOKED', 'SAMPLE_COLLECTED', 'REPORT_READY']).optional().or(z.literal('').transform(() => undefined)),
      q: optionalText(100).transform((v) => v || undefined),
      ...paginationQuery,
    }),
  }),
  async (req, res) => {
    res.json(await lab.list(req.user, req.valid.query));
  },
);

router.patch(
  '/lab-bookings/:id/status',
  authorize('ADMIN'),
  validate({
    params: idParam,
    body: z.object({ status: z.enum(['SAMPLE_COLLECTED', 'REPORT_READY']), resultSummary: optionalText(500) }),
  }),
  async (req, res) => {
    res.json(await lab.advance(req.valid.params.id, req.valid.body));
  },
);

router.get('/lab-bookings/:id/report', authorize('PATIENT', 'DOCTOR', 'ADMIN'), validate({ params: idParam }), async (req, res) => {
  writeLabReportPdf(res, await lab.getForReport(req.user, req.valid.params.id));
});

export default router;
