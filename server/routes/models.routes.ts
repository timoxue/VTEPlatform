import { Router } from 'express';
import { z } from 'zod';
import prisma from '../db/client.js';
import { authenticate, optionalAuth, requireRole } from '../middleware/auth.js';
import { routeTask, buildTaskProfile } from '../ai/gateway/tams.router.js';

const router = Router();

// GET /api/models
router.get('/', async (req, res) => {
  const { provider, isActive } = req.query;

  const where: any = {};
  if (provider) where.provider = provider;
  if (isActive !== undefined) where.isActive = isActive === 'true';

  const models = await prisma.aIModel.findMany({
    where,
    include: {
      _count: { select: { executions: true, agents: true } },
    },
    orderBy: { displayName: 'asc' },
  });

  res.json({
    success: true,
    data: models.map((m) => ({
      id: m.id,
      provider: m.provider,
      name: m.name,
      displayName: m.displayName,
      apiEndpoint: m.apiEndpoint,
      capabilities: JSON.parse(m.capabilities),
      costPerMToken: m.costPerMToken,
      maxTokens: m.maxTokens,
      isActive: m.isActive,
      executionCount: m._count.executions,
      agentCount: m._count.agents,
      createdAt: m.createdAt,
    })),
  });
});

// GET /api/models/:id
router.get('/:id', async (req, res) => {
  const model = await prisma.aIModel.findUnique({
    where: { id: req.params.id },
    include: {
      agents: { select: { id: true, name: true, status: true } },
      usageStats: { orderBy: { date: 'desc' }, take: 30 },
    },
  });

  if (!model) {
    res.status(404).json({ success: false, error: 'Model not found' });
    return;
  }

  res.json({
    success: true,
    data: {
      ...model,
      capabilities: JSON.parse(model.capabilities),
      usageStats: model.usageStats.map((s) => ({
        ...s,
        totalCostUsd: parseFloat(s.totalCostUsd.toFixed(4)),
      })),
    },
  });
});

// GET /api/models/:id/status
router.get('/:id/status', async (req, res) => {
  const model = await prisma.aIModel.findUnique({ where: { id: req.params.id } });
  if (!model) {
    res.status(404).json({ success: false, error: 'Model not found' });
    return;
  }

  // Get recent usage stats
  const recentStats = await prisma.modelUsageStat.findMany({
    where: { modelId: req.params.id },
    orderBy: { date: 'desc' },
    take: 10,
  });

  const avgLatency =
    recentStats.length > 0
      ? Math.round(recentStats.reduce((sum, s) => sum + s.avgLatencyMs, 0) / recentStats.length)
      : null;

  const errorRate =
    recentStats.length > 0
      ? parseFloat(
          (
            recentStats.reduce((sum, s) => sum + s.errorCount, 0) /
            Math.max(1, recentStats.reduce((sum, s) => sum + s.requestCount, 0))
          ).toFixed(4)
        )
      : 0;

  const isConfigured = getApiKey(model) !== '';

  res.json({
    success: true,
    data: {
      id: model.id,
      displayName: model.displayName,
      provider: model.provider,
      isActive: model.isActive,
      isConfigured,
      status: !model.isActive ? 'disabled' : !isConfigured ? 'unconfigured' : 'ready',
      avgLatencyMs: avgLatency,
      errorRate,
      requestCount: recentStats.reduce((sum, s) => sum + s.requestCount, 0),
      totalCostUsd: parseFloat(recentStats.reduce((sum, s) => sum + s.totalCostUsd, 0).toFixed(4)),
    },
  });
});

// GET /api/models/:id/usage
router.get('/:id/usage', authenticate, async (req, res) => {
  const { period = 'daily', days = '30' } = req.query;
  const daysNum = parseInt(days as string);

  const stats = await prisma.modelUsageStat.findMany({
    where: {
      modelId: req.params.id,
      date: { gte: new Date(Date.now() - daysNum * 24 * 60 * 60 * 1000) },
    },
    orderBy: { date: 'asc' },
  });

  const total = stats.reduce(
    (acc, s) => ({
      requestCount: acc.requestCount + s.requestCount,
      totalTokens: acc.totalTokens + s.totalTokens,
      totalCostUsd: acc.totalCostUsd + s.totalCostUsd,
      errorCount: acc.errorCount + s.errorCount,
    }),
    { requestCount: 0, totalTokens: 0, totalCostUsd: 0, errorCount: 0 }
  );

  res.json({
    success: true,
    data: {
      period: stats.map((s) => ({
        date: s.date,
        requestCount: s.requestCount,
        totalTokens: s.totalTokens,
        costUsd: parseFloat(s.totalCostUsd.toFixed(4)),
        errorCount: s.errorCount,
        avgLatencyMs: s.avgLatencyMs,
      })),
      totals: { ...total, totalCostUsd: parseFloat(total.totalCostUsd.toFixed(4)) },
    },
  });
});

// POST /api/models/route - TAMS routing: { task } -> ranked model candidates
const routeSchema = z.object({
  domainTags: z.array(z.string()),
  complexity: z.number().int().min(1).max(5).default(3),
  budget: z.number().optional(),
  topN: z.number().int().min(1).max(10).default(5),
});

router.post('/route', optionalAuth, async (req, res) => {
  const { domainTags, complexity, budget, topN } = routeSchema.parse(req.body);

  const allModels = await prisma.aIModel.findMany({ where: { isActive: true } });
  const profile = buildTaskProfile({ domainTags, complexity, budget });

  const candidates = routeTask(allModels as any, profile, { topN });

  res.json({
    success: true,
    data: {
      routing: {
        domainTags,
        complexity,
        budget: budget ?? null,
      },
      candidates: candidates.map((c) => ({
        modelId: c.modelId,
        modelName: c.modelName,
        provider: c.provider,
        tamsScore: c.tamsScore,
        estimatedCostUsd: parseFloat(c.estimatedCostUsd.toFixed(4)),
        estimatedLatencyMs: c.estimatedLatencyMs,
        capabilities: c.capabilities,
      })),
    },
  });
});

// POST /api/models (admin only)
const createModelSchema = z.object({
  provider: z.enum(['anthropic', 'openai', 'google', 'deepseek', 'sedance', 'local']),
  name: z.string().min(1),
  displayName: z.string().min(1),
  apiEndpoint: z.string().optional(),
  apiKeyEnvVar: z.string().optional().default(''),
  capabilities: z.object({
    code: z.number().min(0).max(1),
    text: z.number().min(0).max(1),
    logic: z.number().min(0).max(1),
    creative: z.number().min(0).max(1),
    structure: z.number().min(0).max(1),
  }),
  costPerMToken: z.number().min(0).default(0),
  maxTokens: z.number().int().min(1).default(8192),
});

router.post('/', authenticate, requireRole('admin'), async (req, res) => {
  const data = createModelSchema.parse(req.body);

  const model = await prisma.aIModel.create({
    data: {
      ...data,
      capabilities: JSON.stringify(data.capabilities),
    },
  });

  res.status(201).json({ success: true, data: { ...model, capabilities: data.capabilities } });
});

// PUT /api/models/:id
router.put('/:id', authenticate, requireRole('admin'), async (req, res) => {
  const { isActive, displayName, apiEndpoint, capabilities, costPerMToken } = req.body as any;

  const model = await prisma.aIModel.update({
    where: { id: req.params.id },
    data: {
      ...(isActive !== undefined && { isActive }),
      ...(displayName && { displayName }),
      ...(apiEndpoint !== undefined && { apiEndpoint }),
      ...(capabilities && { capabilities: JSON.stringify(capabilities) }),
      ...(costPerMToken !== undefined && { costPerMToken }),
    },
  });

  res.json({ success: true, data: { ...model, capabilities: JSON.parse(model.capabilities) } });
});

function getApiKey(model: { provider: string; apiKeyEnvVar: string }): string {
  const envVarMap: Record<string, string> = {
    anthropic: 'ANTHROPIC_API_KEY',
    openai: 'OPENAI_API_KEY',
    google: 'GEMINI_API_KEY',
    deepseek: 'DEEPSEEK_API_KEY',
    sedance: 'SEDANCE_API_KEY',
  };
  const envVar = model.apiKeyEnvVar || envVarMap[model.provider];
  return process.env[envVar] || '';
}

export default router;
