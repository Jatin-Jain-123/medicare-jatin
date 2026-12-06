import { Router } from 'express';
import { z } from 'zod';
import { authenticate, authorize } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { paginationQuery } from '../../utils/pagination.js';
import { dateField, idParam } from '../../utils/validators.js';
import * as doctors from './doctors.service.js';

const router = Router();
router.use(authenticate, authorize('PATIENT', 'ADMIN'));

const searchQuery = z.object({
  q: z.string().trim().max(100).optional().transform((v) => v || undefined),
  specialization: z.string().trim().max(80).optional().transform((v) => v || undefined),
  minFee: z.coerce.number().min(0).optional(),
  maxFee: z.coerce.number().min(0).optional(),
  minRating: z.coerce.number().min(0).max(5).optional(),
  minExperience: z.coerce.number().int().min(0).optional(),
  availability: z.enum(['today', 'tomorrow']).optional().or(z.literal('').transform(() => undefined)),
  sort: z.enum(['rating', 'fee_asc', 'fee_desc', 'experience', 'name']).default('rating'),
  ...paginationQuery,
});

const excludeQuery = { excludeAppointmentId: z.coerce.number().int().positive().optional() };

router.get('/', validate({ query: searchQuery }), async (req, res) => {
  res.json(await doctors.searchDoctors(req.valid.query));
});

router.get('/specializations', async (_req, res) => {
  res.json(await doctors.listSpecializations());
});

router.get('/:id', validate({ params: idParam }), async (req, res) => {
  res.json(await doctors.getDoctor(req.valid.params.id, { allowHidden: req.user.role === 'ADMIN' }));
});

router.get(
  '/:id/slots',
  validate({ params: idParam, query: z.object({ date: dateField, ...excludeQuery }) }),
  async (req, res) => {
    const { date, excludeAppointmentId } = req.valid.query;
    res.json(await doctors.getSlots(req.valid.params.id, date, { excludeAppointmentId }));
  },
);

router.get(
  '/:id/availability',
  validate({
    params: idParam,
    query: z.object({ month: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Month must be YYYY-MM'), ...excludeQuery }),
  }),
  async (req, res) => {
    const { month, excludeAppointmentId } = req.valid.query;
    res.json(await doctors.getMonthAvailability(req.valid.params.id, month, { excludeAppointmentId }));
  },
);

export default router;
