import { Router } from 'express';
import { z } from 'zod';
import { authenticate, authorize } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { paginationQuery } from '../../utils/pagination.js';
import { idParam, optionalText } from '../../utils/validators.js';
import * as prescriptions from './prescriptions.service.js';

const router = Router();
router.use(authenticate);

const itemSchema = z.object({
  medicineId: z.coerce.number().int().positive(),
  dose: z.string().trim().min(1, 'Dose is required').max(50),
  frequency: z.string().trim().min(1, 'Frequency is required').max(50),
  duration: z.string().trim().min(1, 'Duration is required').max(50),
  quantity: z.coerce.number().int().min(1, 'Quantity must be at least 1').max(500),
});

const bodySchema = z.object({
  diagnosis: optionalText(200),
  notes: optionalText(2000),
  items: z.array(itemSchema).min(1, 'Add at least one medicine').max(20),
  labTestIds: z.array(z.coerce.number().int().positive()).max(10).optional(),
});

router.post(
  '/',
  authorize('DOCTOR', 'ADMIN'),
  validate({ body: bodySchema.extend({ appointmentId: z.coerce.number().int().positive() }) }),
  async (req, res) => {
    res.status(201).json(await prescriptions.create(req.user, req.valid.body));
  },
);

router.put('/:id', authorize('DOCTOR', 'ADMIN'), validate({ params: idParam, body: bodySchema }), async (req, res) => {
  res.json(await prescriptions.update(req.user, req.valid.params.id, req.valid.body));
});

router.get(
  '/',
  validate({ query: z.object({ q: optionalText(100).transform((v) => v || undefined), ...paginationQuery }) }),
  async (req, res) => {
    res.json(await prescriptions.list(req.user, req.valid.query));
  },
);

router.get('/:id', validate({ params: idParam }), async (req, res) => {
  res.json(await prescriptions.getOne(req.user, req.valid.params.id));
});

export default router;
