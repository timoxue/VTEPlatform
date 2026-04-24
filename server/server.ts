import { createApp } from './app.js';
import config from './config/env.js';
import prisma from './db/client.js';
import { registerAdaptersFromDb } from './ai/executors/task.executor.js';

async function startServer() {
  const app = createApp();
  const PORT = config.server.port;

  // Test database connection
  try {
    await prisma.$connect();
    console.log('✅ Database connected');
  } catch (err) {
    console.error('❌ Database connection failed:', err);
    process.exit(1);
  }

  // Register AI model adapters from DB
  try {
    const { registered, failed } = await registerAdaptersFromDb();
    console.log(`✅ AI Adapters registered: ${registered} active models`);
    if (failed.length > 0) {
      console.warn('⚠️  Adapter failures:');
      failed.forEach((f) => console.warn(`   - ${f}`));
    }
  } catch (err) {
    console.warn('⚠️  Could not register adapters:', err);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 VTE Backend running on http://localhost:${PORT}`);
    console.log(`   API: http://localhost:${PORT}/api`);
    console.log(`   Health: http://localhost:${PORT}/api/health`);
    console.log(`   Gateway: http://localhost:${PORT}/api/gateway/health`);
    console.log('');
    console.log('Demo accounts:');
    console.log('  Admin: admin@vte.local / admin123');
    console.log('  User:  demo@vte.local / demo123');
  });

  // Graceful shutdown
  process.on('SIGTERM', async () => {
    console.log('\nShutting down gracefully...');
    await prisma.$disconnect();
    process.exit(0);
  });
}

startServer();
