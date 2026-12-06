import { Router } from 'express';
import { z } from 'zod';
import { authenticate, authorize } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { paginationQuery } from '../../utils/pagination.js';
import { idParam, optionalText } from '../../utils/validators.js';
import * as orders from './orders.service.js';

const router = Router();
router.use(authenticate);

const placeSchema = z.object({
  items: z
    .array(
      z.object({
        medicineId: z.coerce.number().int().positive(),
        quantity: z.coerce.number().int('Quantity must be a whole number').min(1, 'Quantity must be at least 1').max(500),
      }),
    )
    .min(1, 'Cart is empty')
    .max(30),
  prescriptionId: z.coerce.number().int().positive().optional().nullable(),
  deliveryAddress: optionalText(300),
});

const listQuery = z.object({
  status: z.enum(['PENDING', 'DELIVERED', 'CANCELLED']).optional().or(z.literal('').transform(() => undefined)),
  q: optionalText(100).transform((v) => v || undefined),
  ...paginationQuery,
});

router.post('/', authorize('PATIENT'), validate({ body: placeSchema }), async (req, res) => {
  res.status(201).json(await orders.place(req.user, req.valid.body));
});

router.get('/', authorize('PATIENT', 'PHARMACIST', 'ADMIN'), validate({ query: listQuery }), async (req, res) => {
  res.json(await orders.list(req.user, req.valid.query));
});

router.get('/:id', authorize('PATIENT', 'PHARMACIST', 'ADMIN'), validate({ params: idParam }), async (req, res) => {
  res.json(await orders.getOne(req.user, req.valid.params.id));
});

router.patch(
  '/:id/status',
  authorize('PHARMACIST', 'ADMIN'),
  validate({ params: idParam, body: z.object({ status: z.enum(['DELIVERED', 'CANCELLED']) }) }),
  async (req, res) => {
    res.json(await orders.setStatus(req.user, req.valid.params.id, req.valid.body.status));
  },
);

router.patch('/:id/cancel', authorize('PATIENT'), validate({ params: idParam }), async (req, res) => {
  res.json(await orders.cancelOwn(req.user, req.valid.params.id));
});

export default router;
