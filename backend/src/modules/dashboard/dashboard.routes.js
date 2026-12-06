import { Router } from 'express';
import { authenticate, authorize } from '../../middleware/auth.js';
import * as dashboard from './dashboard.service.js';

const router = Router();
router.use(authenticate);

router.get('/patient', authorize('PATIENT'), async (req, res) => res.json(await dashboard.patientDashboard(req.user)));
router.get('/doctor', authorize('DOCTOR'), async (req, res) => res.json(await dashboard.doctorDashboard(req.user)));
router.get('/pharmacist', authorize('PHARMACIST', 'ADMIN'), async (_req, res) => res.json(await dashboard.pharmacistDashboard()));
router.get('/admin', authorize('ADMIN'), async (_req, res) => res.json(await dashboard.adminDashboard()));

export default router;
