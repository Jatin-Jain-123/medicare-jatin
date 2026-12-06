import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import { config } from './config.js';
import { errorHandler, notFoundHandler } from './middleware/error.js';
import { prisma } from './lib/prisma.js';
import adminRoutes from './modules/admin/admin.routes.js';
import appointmentRoutes from './modules/appointments/appointments.routes.js';
import authRoutes from './modules/auth/auth.routes.js';
import dashboardRoutes from './modules/dashboard/dashboard.routes.js';
import doctorRoutes from './modules/doctors/doctors.routes.js';
import labRoutes from './modules/lab/lab.routes.js';
import medicineRoutes from './modules/medicines/medicines.routes.js';
import orderRoutes from './modules/orders/orders.routes.js';
import prescriptionRoutes from './modules/prescriptions/prescriptions.routes.js';
import reviewRoutes from './modules/reviews/reviews.routes.js';

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(cors({ origin: config.corsOrigin, exposedHeaders: ['Content-Disposition'] }));
  app.use(express.json({ limit: '100kb' }));
  if (process.env.NODE_ENV !== 'test') app.use(morgan('dev'));

  app.get('/api/health', async (_req, res) => {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ status: 'ok', db: 'up', time: new Date().toISOString() });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/doctors', doctorRoutes);
  app.use('/api/appointments', appointmentRoutes);
  app.use('/api/prescriptions', prescriptionRoutes);
  app.use('/api/medicines', medicineRoutes);
  app.use('/api/orders', orderRoutes);
  app.use('/api', labRoutes); // /api/lab-tests, /api/lab-bookings
  app.use('/api/reviews', reviewRoutes);
  app.use('/api/dashboard', dashboardRoutes);
  app.use('/api/admin', adminRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
