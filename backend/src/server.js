import { createApp } from './app.js';
import { assertConfig, config } from './config.js';
import { prisma } from './lib/prisma.js';

assertConfig();

const app = createApp();
const server = app.listen(config.port, () => {
  console.log(`MediCare API listening on http://localhost:${config.port}/api (TZ ${config.timezone})`);
});

async function shutdown() {
  server.close();
  await prisma.$disconnect();
  process.exit(0);
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
