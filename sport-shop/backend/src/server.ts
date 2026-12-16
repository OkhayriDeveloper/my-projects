import app from './app';
import { env } from './config/env';
import { prisma } from './config/prisma';

const server = app.listen(env.PORT, () => {
  console.log(`🚀 SPORT SHOP API آماده است: http://localhost:${env.PORT}/api/health`);
});

const shutdown = (signal: string) => {
  console.log(`\n${signal} دریافت شد؛ در حال خاموش شدن...`);
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
