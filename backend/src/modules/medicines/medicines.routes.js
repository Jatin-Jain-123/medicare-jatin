import { Router } from 'express';
import { z } from 'zod';
import { authenticate, authorize } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { paginationQuery } from '../../utils/pagination.js';
import { dateField, idParam, moneyField, optionalText } from '../../utils/validators.js';
import * as medicines from './medicines.service.js';

const router = Router();
router.use(authenticate);

const listQuery = z.object({
  q: optionalText(100).transform((v) => v || undefined),
  category: optionalText(60).transform((v) => v || undefined),
  stock: z.enum(['low', 'out', 'in', 'expired', 'expiring']).optional().or(z.literal('').transform(() => undefined)),
  includeInactive: z.enum(['true', 'false']).optional().transform((v) => v === 'true'),
  sort: z.enum(['name', 'price_asc', 'price_desc', 'stock_asc', 'expiry']).default('name'),
  ...paginationQuery,
});

const medicineSchema = z.object({
  name: z.string().trim().min(2, 'Name is required').max(120),
  category: z.string().trim().min(2, 'Category is required').max(60),
  description: optionalText(500),
  manufacturer: optionalText(120),
  price: moneyField,
  stock: z.coerce.number().int('Stock must be a whole number').min(0, 'Stock cannot be negative').max(100000),
  expiryDate: dateField,
  isActive: z.boolean().optional(),
});

router.get('/', validate({ query: listQuery }), async (req, res) => {
  res.json(await medicines.list(req.user, req.valid.query));
});

router.get('/categories', async (_req, res) => {
  res.json(await medicines.categories());
});

router.get('/alerts', authorize('PHARMACIST', 'ADMIN'), async (_req, res) => {
  res.json(await medicines.alerts());
});

router.get('/:id', validate({ params: idParam }), async (req, res) => {
  res.json(await medicines.getOne(req.user, req.valid.params.id));
});

router.post('/', authorize('PHARMACIST', 'ADMIN'), validate({ body: medicineSchema }), async (req, res) => {
  res.status(201).json(await medicines.create(req.valid.body));
});

router.put(
  '/:id',
  authorize('PHARMACIST', 'ADMIN'),
  validate({ params: idParam, body: medicineSchema.partial() }),
  async (req, res) => {
    res.json(await medicines.update(req.valid.params.id, req.valid.body));
  },
);

router.delete('/:id', authorize('PHARMACIST', 'ADMIN'), validate({ params: idParam }), async (req, res) => {
  await medicines.remove(req.valid.params.id);
  res.status(204).end();
});

export default router;
