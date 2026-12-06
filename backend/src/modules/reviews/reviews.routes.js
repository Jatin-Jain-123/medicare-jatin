import { Router } from 'express';
import { z } from 'zod';
import { ApiError } from '../../lib/errors.js';
import { prisma } from '../../lib/prisma.js';
import { authenticate, authorize } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { optionalText } from '../../utils/validators.js';

const router = Router();

const reviewSchema = z.object({
  appointmentId: z.coerce.number().int().positive(),
  rating: z.coerce.number().int().min(1, 'Rating must be 1-5').max(5, 'Rating must be 1-5'),
  comment: optionalText(500),
});

/** Only a patient with a COMPLETED visit can review that doctor, once per visit. */
router.post('/', authenticate, authorize('PATIENT'), validate({ body: reviewSchema }), async (req, res) => {
  const { appointmentId, rating, comment } = req.valid.body;
  const appt = await prisma.appointment.findUnique({ where: { id: appointmentId }, include: { review: true } });
  if (!appt || appt.patientId !== req.user.patientId) throw ApiError.notFound('Appointment not found');
  if (appt.status !== 'COMPLETED') throw ApiError.badRequest('You can review a doctor only after a completed visit');
  if (appt.review) throw ApiError.conflict('You have already reviewed this visit');

  const review = await prisma.$transaction(async (tx) => {
    const created = await tx.review.create({
      data: { appointmentId, rating, comment, doctorId: appt.doctorId, patientId: appt.patientId },
    });
    const { _avg } = await tx.review.aggregate({ where: { doctorId: appt.doctorId }, _avg: { rating: true } });
    await tx.doctor.update({ where: { id: appt.doctorId }, data: { rating: Math.round(_avg.rating * 10) / 10 } });
    return created;
  });
  res.status(201).json(review);
});

export default router;
