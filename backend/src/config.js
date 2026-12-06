export const config = {
  port: Number(process.env.PORT) || 4000,
  corsOrigin: (process.env.CORS_ORIGIN || 'http://localhost:5173').split(',').map((o) => o.trim()),
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1d',
  timezone: process.env.APP_TIMEZONE || 'Asia/Kolkata',
  isProduction: process.env.NODE_ENV === 'production',
};

export function assertConfig() {
  if (!config.jwtSecret || config.jwtSecret.length < 16) {
    throw new Error('JWT_SECRET must be set (min 16 chars). Copy backend/.env.example to backend/.env.');
  }
  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL must be set. Copy backend/.env.example to backend/.env.');
  }
}
