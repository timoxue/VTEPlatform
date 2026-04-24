import { Router } from 'express';
import { z } from 'zod';
import prisma from '../db/client.js';
import { authenticate, optionalAuth, requireRole } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';

const router = Router();

// GET /api/agents
router.get('/', optionalAuth, async (req, res) => {
  const { status, platform, securityLevel, hot } = req.query;

  const where: any = {};
  if (status) where.status = status;
  if (platform) where.platform = platform;
  if (securityLevel) where.securityLevel = securityLevel;
  if (hot !== undefined) where.hot = hot === 'true';

  const agents = await prisma.agent.findMany({
    where,
    include: {
      model: { select: { id: true, name: true, displayName: true, provider: true } },
      _count: { select: { tasks: true, metrics: true } },
    },
    orderBy: { createdAt: 'asc' },
  });

  // Parse JSON fields and format response
  const formatted = agents.map((a) => ({
    id: a.id,
    name: a.name,
    role: a.role,
    description: a.description,
    platform: a.platform,
    status: a.status,
    securityLevel: a.securityLevel,
    skills: JSON.parse(a.skills),
    databases: JSON.parse(a.databases),
    scope: a.scope,
    hot: a.hot,
    icon: a.icon,
    model: a.model,
    taskCount: a._count.tasks,
    metricsCount: a._count.metrics,
    createdAt: a.createdAt,
    updatedAt: a.updatedAt,
  }));

  res.json({ success: true, data: formatted });
});

// GET /api/agents/:id
router.get('/:id', optionalAuth, async (req, res) => {
  const agent = await prisma.agent.findUnique({
    where: { id: req.params.id },
    include: {
      model: true,
      metrics: { orderBy: { timestamp: 'desc' }, take: 30 },
      tasks: {
        orderBy: { createdAt: 'desc' },
        take: 20,
        select: { id: true, title: true, status: true, priority: true, createdAt: true },
      },
    },
  });

  if (!agent) {
    res.status(404).json({ success: false, error: 'Agent not found' });
    return;
  }

  res.json({
    success: true,
    data: {
      id: agent.id,
      name: agent.name,
      role: agent.role,
      description: agent.description,
      platform: agent.platform,
      status: agent.status,
      securityLevel: agent.securityLevel,
      skills: JSON.parse(agent.skills),
      databases: JSON.parse(agent.databases),
      scope: agent.scope,
      hot: agent.hot,
      icon: agent.icon,
      model: {
        ...agent.model,
        capabilities: agent.model ? JSON.parse(agent.model.capabilities) : null,
      },
      metrics: agent.metrics.map((m) => ({
        ...m,
        compositeScore: parseFloat(m.compositeScore.toFixed(2)),
        kpiGrade: m.kpiGrade,
      })),
      recentTasks: agent.tasks,
      createdAt: agent.createdAt,
      updatedAt: agent.updatedAt,
    },
  });
});

// GET /api/agents/:id/profile - capability fingerprint + VMI/AEI
router.get('/:id/profile', authenticate, async (req, res) => {
  const agent = await prisma.agent.findUnique({
    where: { id: req.params.id },
    include: {
      model: true,
      metrics: { orderBy: { timestamp: 'desc' }, take: 7 },
    },
  });

  if (!agent) {
    res.status(404).json({ success: false, error: 'Agent not found' });
    return;
  }

  const latestMetric = agent.metrics[0];
  const capabilities = agent.model ? JSON.parse(agent.model.capabilities) : null;

  res.json({
    success: true,
    data: {
      id: agent.id,
      name: agent.name,
      role: agent.role,
      status: agent.status,
      vmi: latestMetric?.vmi ?? 0,
      aei: latestMetric?.aei ?? 0,
      compositeScore: latestMetric?.compositeScore ?? 0,
      kpiGrade: latestMetric?.kpiGrade ?? 'N/A',
      capabilities,
      skills: JSON.parse(agent.skills),
      model: agent.model
        ? { id: agent.model.id, displayName: agent.model.displayName, provider: agent.model.provider }
        : null,
      recentPerformance: agent.metrics.map((m) => ({
        date: m.timestamp,
        vmi: parseFloat(m.vmi.toFixed(2)),
        aei: parseFloat(m.aei.toFixed(2)),
        compositeScore: parseFloat(m.compositeScore.toFixed(2)),
        kpiGrade: m.kpiGrade,
      })),
    },
  });
});

// GET /api/agents/:id/metrics
router.get('/:id/metrics', authenticate, async (req, res) => {
  const { period = 'daily', days = '30' } = req.query;
  const daysNum = parseInt(days as string);

  const metrics = await prisma.agentMetric.findMany({
    where: {
      agentId: req.params.id,
      periodType: period as string,
      timestamp: { gte: new Date(Date.now() - daysNum * 24 * 60 * 60 * 1000) },
    },
    orderBy: { timestamp: 'asc' },
  });

  res.json({
    success: true,
    data: metrics.map((m) => ({
      ...m,
      vmi: parseFloat(m.vmi.toFixed(2)),
      aei: parseFloat(m.aei.toFixed(2)),
      compositeScore: parseFloat(m.compositeScore.toFixed(2)),
      successRate: parseFloat(m.successRate.toFixed(2)),
    })),
  });
});

// GET /api/agents/:id/performance
router.get('/:id/performance', authenticate, async (req, res) => {
  const agent = await prisma.agent.findUnique({
    where: { id: req.params.id },
    include: { metrics: { orderBy: { timestamp: 'desc' }, take: 1 } },
  });

  if (!agent) {
    res.status(404).json({ success: false, error: 'Agent not found' });
    return;
  }

  const latest = agent.metrics[0];

  // Calculate 6 dimensions
  const dimensionScores = {
    taskCompletion: latest
      ? parseFloat(
          (
            0.4 * (latest.successRate / 100) +
            0.25 * (latest.avgQualityScore / 100) +
            0.2 * (1 - latest.errorRecurrenceRate / 100)
          ).toFixed(2)
        )
      : 0,
    efficiency: latest
      ? parseFloat(
          (
            0.3 * Math.min(latest.tasksCompleted / 20, 1) +
            0.3 * Math.max(0, 1 - latest.avgLatencyMs / 10000) +
            0.25 * Math.min(latest.vmi / 100, 1)
          ).toFixed(2)
        )
      : 0,
    valueContribution: latest
      ? parseFloat(
          (
            0.4 * Math.min(latest.compositeScore / 100, 1) +
            0.3 * Math.min(latest.vmi / 100, 1) +
            0.3 * Math.min(latest.aei / 100, 1)
          ).toFixed(2)
        )
      : 0,
    collaboration: 0.75, // placeholder until multi-agent data exists
    learning: latest ? parseFloat((latest.aei / 100).toFixed(2)) : 0,
    compliance: 0.95, // placeholder
  };

  const composite =
    dimensionScores.taskCompletion * 0.3 +
    dimensionScores.efficiency * 0.2 +
    dimensionScores.valueContribution * 0.25 +
    dimensionScores.collaboration * 0.1 +
    dimensionScores.learning * 0.1 +
    dimensionScores.compliance * 0.05;

  res.json({
    success: true,
    data: {
      agentId: agent.id,
      compositeScore: parseFloat(composite.toFixed(2)),
      kpiGrade: getGrade(composite),
      dimensions: dimensionScores,
      latestMetric: latest
        ? {
            vmi: parseFloat(latest.vmi.toFixed(2)),
            aei: parseFloat(latest.aei.toFixed(2)),
            successRate: parseFloat(latest.successRate.toFixed(2)),
            avgLatencyMs: latest.avgLatencyMs,
            avgQualityScore: parseFloat(latest.avgQualityScore.toFixed(2)),
            tasksCompleted: latest.tasksCompleted,
            computeCostUsd: parseFloat(latest.computeCostUsd.toFixed(2)),
            valueGenerated: parseFloat(latest.valueGenerated.toFixed(2)),
          }
        : null,
    },
  });
});

// PUT /api/agents/:id/status
router.put('/:id/status', authenticate, async (req, res) => {
  const { status } = z.object({ status: z.enum(['online', 'busy', 'offline']) }).parse(req.body);

  const agent = await prisma.agent.update({
    where: { id: req.params.id },
    data: { status },
  });

  res.json({ success: true, data: { id: agent.id, status: agent.status } });
});

// PUT /api/agents/:id (admin only)
const updateAgentSchema = z.object({
  name: z.string().min(1).optional(),
  role: z.string().min(1).optional(),
  description: z.string().optional(),
  platform: z.string().optional(),
  securityLevel: z.string().optional(),
  skills: z.array(z.string()).optional(),
  databases: z.array(z.string()).optional(),
  scope: z.string().optional(),
  hot: z.boolean().optional(),
  icon: z.string().optional(),
  primaryModelId: z.string().nullable().optional(),
});

router.put('/:id', authenticate, requireRole('admin'), async (req, res) => {
  const data = updateAgentSchema.parse(req.body);

  const existing = await prisma.agent.findUnique({ where: { id: req.params.id } });
  if (!existing) {
    res.status(404).json({ success: false, error: 'Agent not found' });
    return;
  }

  const agent = await prisma.agent.update({
    where: { id: req.params.id },
    data: {
      ...(data.name && { name: data.name }),
      ...(data.role && { role: data.role }),
      ...(data.description !== undefined && { description: data.description }),
      ...(data.platform && { platform: data.platform }),
      ...(data.securityLevel && { securityLevel: data.securityLevel }),
      ...(data.skills && { skills: JSON.stringify(data.skills) }),
      ...(data.databases && { databases: JSON.stringify(data.databases) }),
      ...(data.scope !== undefined && { scope: data.scope }),
      ...(data.hot !== undefined && { hot: data.hot }),
      ...(data.icon && { icon: data.icon }),
      ...(data.primaryModelId !== undefined && { primaryModelId: data.primaryModelId }),
    },
    include: {
      model: { select: { id: true, name: true, displayName: true, provider: true } },
    },
  });

  res.json({
    success: true,
    data: { ...agent, skills: JSON.parse(agent.skills), databases: JSON.parse(agent.databases) },
  });
});

// DELETE /api/agents/:id (admin only) — sets status to offline instead of hard delete
router.delete('/:id', authenticate, requireRole('admin'), async (req, res) => {
  const existing = await prisma.agent.findUnique({ where: { id: req.params.id } });
  if (!existing) {
    res.status(404).json({ success: false, error: 'Agent not found' });
    return;
  }

  // Soft-decommission: set status to offline, unassign pending tasks
  await prisma.$transaction([
    prisma.agent.update({ where: { id: req.params.id }, data: { status: 'offline' } }),
    prisma.task.updateMany({
      where: { agentId: req.params.id, status: { in: ['todo'] } },
      data: { agentId: null },
    }),
  ]);

  res.json({ success: true, data: { id: req.params.id, status: 'offline', message: 'Agent decommissioned' } });
});

// POST /api/agents (admin only)
const createAgentSchema = z.object({
  name: z.string().min(1),
  role: z.string().min(1),
  description: z.string().optional().default(''),
  platform: z.string().optional().default('Custom'),
  securityLevel: z.string().optional().default('S2'),
  skills: z.array(z.string()).optional().default([]),
  databases: z.array(z.string()).optional().default([]),
  scope: z.string().optional(),
  hot: z.boolean().optional().default(false),
  icon: z.string().optional().default('Cpu'),
  primaryModelId: z.string().optional(),
});

router.post('/', authenticate, requireRole('admin'), async (req, res) => {
  const data = createAgentSchema.parse(req.body);

  const agent = await prisma.agent.create({
    data: {
      ...data,
      skills: JSON.stringify(data.skills),
      databases: JSON.stringify(data.databases),
    },
  });

  res.status(201).json({ success: true, data: agent });
});

function getGrade(score: number): string {
  if (score >= 90) return 'A+';
  if (score >= 80) return 'A';
  if (score >= 65) return 'B';
  if (score >= 50) return 'C';
  if (score >= 30) return 'D';
  return 'F';
}

export default router;
