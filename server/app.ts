import express, { type Express } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { modelGateway } from './ai/gateway/model.gateway.js';
import prisma from './db/client.js';
import { registerAdaptersFromDb } from './ai/executors/task.executor.js';

// Import routes
import authRoutes from './routes/auth.routes.js';
import agentsRoutes from './routes/agents.routes.js';
import tasksRoutes from './routes/tasks.routes.js';
import modelsRoutes from './routes/models.routes.js';
import analyticsRoutes from './routes/analytics.routes.js';
import auditLogsRoutes from './routes/audit-logs.routes.js';

export function createApp(): Express {
  const app = express();
  const __dirname = path.dirname(fileURLToPath(import.meta.url));
  const distDir = path.resolve(__dirname, '../dist');
  const indexHtml = path.join(distDir, 'index.html');

  // Middleware
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true }));

  // CORS for development
  app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, PATCH, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
    if (req.method === 'OPTIONS') {
      res.sendStatus(200);
    } else {
      next();
    }
  });

  // Health check
  app.get('/api/health', (_req, res) => {
    res.json({ success: true, data: { status: 'ok', timestamp: new Date().toISOString() } });
  });

  // Gateway health
  app.get('/api/gateway/health', async (_req, res) => {
    try {
      const allHealth = await modelGateway.getAllHealth();
      const models = await prisma.aIModel.findMany({ where: { isActive: true } });

      const providerMap = new Map<string, { name: string; status: string; latencies: number[] }>();
      let connected = 0;
      let unavailable = 0;
      let issues = 0;

      for (const model of models) {
        const health = allHealth.get(model.id);
        const entry = providerMap.get(model.provider) ?? {
          name: model.provider,
          status: 'connected',
          latencies: [],
        };
        if (health) {
          if (health.status === 'healthy') connected++;
          else if (health.status === 'unavailable') unavailable++;
          else issues++;
          if (health.latencyMs != null) entry.latencies.push(health.latencyMs);
        }
        providerMap.set(model.provider, entry);
      }

      const providers = Array.from(providerMap.values()).map((p) => ({
        name: p.name,
        status: p.latencies.length > 0 ? 'connected' : 'degraded',
        avgLatency:
          p.latencies.length > 0
            ? Math.round(p.latencies.reduce((a, b) => a + b, 0) / p.latencies.length)
            : null,
      }));

      res.json({
        success: true,
        data: {
          status: unavailable === models.length ? 'disconnected' : issues > 0 ? 'degraded' : 'connected',
          configured: models.length,
          connected,
          unavailable,
          issues,
          throughput: '0/天',
          errorRate: '0.0%',
          providers,
        },
      });
    } catch {
      res.status(500).json({ success: false, error: 'Failed to fetch gateway health' });
    }
  });

  // API Routes
  app.use('/api/auth', authRoutes);
  app.use('/api/agents', agentsRoutes);
  app.use('/api/tasks', tasksRoutes);
  app.use('/api/models', modelsRoutes);
  app.use('/api/analytics', analyticsRoutes);
  app.use('/api/audit-logs', auditLogsRoutes);

  // Serve the built frontend when dist is available.
  if (fs.existsSync(indexHtml)) {
    app.use(express.static(distDir));
    app.get(/^\/(?!api(?:\/|$)).*/, (_req, res) => {
      res.sendFile(indexHtml);
    });
  }

  // 404 handler
  app.use(notFoundHandler);

  // Error handler
  app.use(errorHandler);

  return app;
}
