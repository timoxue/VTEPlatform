import { Router } from 'express';
import prisma from '../db/client.js';
import { optionalAuth } from '../middleware/auth.js';

const router = Router();

// GET /api/analytics/performance
router.get('/performance', optionalAuth, async (req, res) => {
  const { days = '30' } = req.query;
  const daysNum = parseInt(days as string);
  const since = new Date(Date.now() - daysNum * 24 * 60 * 60 * 1000);

  const [agents, modelStats, taskStats] = await Promise.all([
    prisma.agent.findMany({
      include: { metrics: { where: { timestamp: { gte: since } }, orderBy: { timestamp: 'desc' } } },
    }),
    prisma.modelUsageStat.aggregate({
      where: { date: { gte: since } },
      _sum: { totalCostUsd: true, totalTokens: true, requestCount: true, errorCount: true },
    }),
    prisma.task.groupBy({
      by: ['status'],
      _count: true,
    }),
  ]);

  const agentScores = agents.map((a) => {
    const latest = a.metrics[0];
    return {
      id: a.id,
      name: a.name,
      status: a.status,
      compositeScore: latest ? parseFloat(latest.compositeScore.toFixed(2)) : 0,
      kpiGrade: latest?.kpiGrade ?? 'N/A',
      vmi: latest ? parseFloat(latest.vmi.toFixed(2)) : 0,
      aei: latest ? parseFloat(latest.aei.toFixed(2)) : 0,
    };
  });

  const totalTasks = taskStats.reduce((sum, t) => sum + t._count, 0);
  const completedTasks = taskStats.find((t) => t.status === 'done')?._count ?? 0;
  const taskStatusBreakdown = taskStats.map((t) => ({ status: t.status, count: t._count }));

  res.json({
    success: true,
    data: {
      summary: {
        totalAgents: agents.length,
        onlineAgents: agents.filter((a) => a.status === 'online').length,
        avgCompositeScore:
          agentScores.length > 0
            ? parseFloat((agentScores.reduce((sum, a) => sum + a.compositeScore, 0) / agentScores.length).toFixed(2))
            : 0,
        totalTasks,
        completedTasks,
        completionRate: totalTasks > 0 ? parseFloat(((completedTasks / totalTasks) * 100).toFixed(1)) : 0,
      },
      agents: agentScores,
      costs: {
        totalUsd: parseFloat((modelStats._sum.totalCostUsd ?? 0).toFixed(2)),
        totalTokens: modelStats._sum.totalTokens ?? 0,
        totalRequests: modelStats._sum.requestCount ?? 0,
        errorCount: modelStats._sum.errorCount ?? 0,
      },
      taskStatusBreakdown,
    },
  });
});

// GET /api/analytics/costs
router.get('/costs', optionalAuth, async (req, res) => {
  const { days = '30' } = req.query;
  const daysNum = parseInt(days as string);
  const since = new Date(Date.now() - daysNum * 24 * 60 * 60 * 1000);

  const byModel = await prisma.modelUsageStat.groupBy({
    by: ['modelId'],
    where: { date: { gte: since } },
    _sum: { totalCostUsd: true, totalTokens: true, requestCount: true },
  });

  const models = await prisma.aIModel.findMany({ where: { id: { in: byModel.map((m) => m.modelId) } } });

  const byDepartment = await prisma.task.groupBy({
    by: ['initiatorId'],
    _count: true,
  });

  res.json({
    success: true,
    data: {
      byModel: byModel.map((m) => {
        const model = models.find((m2) => m2.id === m.modelId);
        return {
          modelId: m.modelId,
          modelName: model?.displayName ?? m.modelId,
          provider: model?.provider ?? 'unknown',
          totalCostUsd: parseFloat((m._sum.totalCostUsd ?? 0).toFixed(2)),
          totalTokens: m._sum.totalTokens ?? 0,
          requestCount: m._sum.requestCount ?? 0,
        };
      }),
      totalCostUsd: parseFloat(
        byModel.reduce((sum, m) => sum + (m._sum.totalCostUsd ?? 0), 0).toFixed(2)
      ),
    },
  });
});

// GET /api/analytics/value
router.get('/value', optionalAuth, async (req, res) => {
  const benchmarks = await prisma.valueBenchmark.findMany({ orderBy: { dimension: 'asc' } });

  const byDimension = {
    labor: benchmarks.filter((b) => b.dimension === 'labor'),
    efficiency: benchmarks.filter((b) => b.dimension === 'efficiency'),
    risk: benchmarks.filter((b) => b.dimension === 'risk'),
  };

  // Sum benchmark values (in 万元) for each dimension
  const totalValueRmb = benchmarks.reduce((sum, b) => sum + b.value, 0);

  // If no benchmarks exist, estimate from completed task execution costs × a value multiplier
  let estimatedValueRmb = totalValueRmb;
  if (benchmarks.length === 0) {
    const costStats = await prisma.modelUsageStat.aggregate({ _sum: { totalCostUsd: true } });
    const costRmb = (costStats._sum.totalCostUsd ?? 0) * 7.2;
    // Conservative 10× ROI assumption when no benchmarks configured
    estimatedValueRmb = parseFloat((costRmb * 10 / 10000).toFixed(2));
  }

  const costStats = await prisma.modelUsageStat.aggregate({
    where: { date: { gte: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000) } },
    _sum: { totalCostUsd: true },
  });
  const costRmb = (costStats._sum.totalCostUsd ?? 0) * 7.2;
  const roi = costRmb > 0
    ? parseFloat(((estimatedValueRmb * 10000 - costRmb) / costRmb * 100).toFixed(1))
    : 0;

  res.json({
    success: true,
    data: {
      totalValueRmb: parseFloat(estimatedValueRmb.toFixed(2)),
      roi: roi > 0 ? roi : 0,
      benchmarkCount: benchmarks.length,
      byDimension,
    },
  });
});

// GET /api/analytics/roi
router.get('/roi', optionalAuth, async (req, res) => {
  const since = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000);

  const [costStats, benchmarks] = await Promise.all([
    prisma.modelUsageStat.aggregate({
      where: { date: { gte: since } },
      _sum: { totalCostUsd: true },
    }),
    prisma.valueBenchmark.findMany(),
  ]);

  const costUsd = costStats._sum.totalCostUsd ?? 0;
  const costRmb = costUsd * 7.2;
  const totalValueRmb = benchmarks.reduce((sum, b) => sum + b.value, 0);
  const roi = costRmb > 0 && totalValueRmb > 0
    ? parseFloat(((totalValueRmb * 10000 - costRmb) / costRmb * 100).toFixed(1))
    : 0;

  // Monthly cost trend from DB
  const monthlyCosts = await prisma.modelUsageStat.findMany({
    where: { date: { gte: since } },
    select: { date: true, totalCostUsd: true },
    orderBy: { date: 'asc' },
  });

  const trendMap = new Map<string, number>();
  for (const s of monthlyCosts) {
    const monthKey = s.date.toISOString().substring(0, 7); // "YYYY-MM"
    trendMap.set(monthKey, (trendMap.get(monthKey) ?? 0) + s.totalCostUsd * 7.2);
  }
  const trend = Array.from(trendMap.entries()).map(([month, tco]) => ({
    month,
    tco: parseFloat(tco.toFixed(2)),
    value: totalValueRmb > 0 ? parseFloat((totalValueRmb * (tco / costRmb || 0)).toFixed(2)) : 0,
  }));

  res.json({
    success: true,
    data: {
      tcoRmb: parseFloat(costRmb.toFixed(2)),
      totalValueRmb: parseFloat(totalValueRmb.toFixed(2)),
      roi,
      roiFormatted: `${roi >= 0 ? '+' : ''}${roi}%`,
      breakEvenMonths: costRmb > 0 && totalValueRmb > 0
        ? Math.ceil(costRmb / ((totalValueRmb * 10000) / 90))
        : 0,
      trend,
    },
  });
});

// GET /api/analytics/evolution
router.get('/evolution', optionalAuth, async (req, res) => {
  const { days = '90' } = req.query;
  const daysNum = parseInt(days as string);
  const since = new Date(Date.now() - daysNum * 24 * 60 * 60 * 1000);

  const metrics = await prisma.agentMetric.findMany({
    where: { timestamp: { gte: since }, periodType: 'daily' },
    orderBy: { timestamp: 'asc' },
  });

  // Group by date
  const byDate = new Map<string, { vmi: number[]; aei: number[]; composite: number[] }>();
  for (const m of metrics) {
    const dateKey = m.timestamp.toISOString().substring(0, 10);
    if (!byDate.has(dateKey)) byDate.set(dateKey, { vmi: [], aei: [], composite: [] });
    const entry = byDate.get(dateKey)!;
    entry.vmi.push(m.vmi);
    entry.aei.push(m.aei);
    entry.composite.push(m.compositeScore);
  }

  const trend = Array.from(byDate.entries())
    .map(([date, data]) => ({
      date,
      avgVmi: parseFloat((data.vmi.reduce((a, b) => a + b, 0) / data.vmi.length).toFixed(2)),
      avgAei: parseFloat((data.aei.reduce((a, b) => a + b, 0) / data.aei.length).toFixed(2)),
      avgComposite: parseFloat((data.composite.reduce((a, b) => a + b, 0) / data.composite.length).toFixed(2)),
    }))
    .sort((a, b) => a.date.localeCompare(b.date));

  res.json({ success: true, data: trend });
});

// GET /api/analytics/collaboration (CRA - Collaboration Resonance Analysis)
// Computes resonance based on shared domain-tag overlap across task assignments
router.get('/collaboration', optionalAuth, async (req, res) => {
  const [agents, tasks] = await Promise.all([
    prisma.agent.findMany({ select: { id: true, name: true, status: true } }),
    prisma.task.findMany({
      where: { agentId: { not: null }, status: { in: ['done', 'review'] } },
      select: { agentId: true, domainTags: true, initiatorId: true },
    }),
  ]);

  // Build per-agent domain tag fingerprint (set of tags)
  const agentTags = new Map<string, Set<string>>();
  const agentTaskCount = new Map<string, number>();
  for (const task of tasks) {
    if (!task.agentId) continue;
    const tags: string[] = JSON.parse(task.domainTags);
    if (!agentTags.has(task.agentId)) agentTags.set(task.agentId, new Set());
    tags.forEach((t) => agentTags.get(task.agentId!)!.add(t));
    agentTaskCount.set(task.agentId, (agentTaskCount.get(task.agentId) ?? 0) + 1);
  }

  // Jaccard similarity as resonance score between two agents
  function jaccard(a: Set<string>, b: Set<string>): number {
    if (a.size === 0 && b.size === 0) return 0;
    const intersection = new Set([...a].filter((x) => b.has(x)));
    const union = new Set([...a, ...b]);
    return union.size > 0 ? intersection.size / union.size : 0;
  }

  const matrix = agents.map((a) =>
    agents.map((b) => {
      if (a.id === b.id) {
        return { fromId: a.id, fromName: a.name, toId: b.id, toName: b.name, resonanceScore: 1, collaborationCount: 0 };
      }
      const tagsA = agentTags.get(a.id) ?? new Set<string>();
      const tagsB = agentTags.get(b.id) ?? new Set<string>();
      const score = parseFloat(jaccard(tagsA, tagsB).toFixed(2));
      // Estimate collaboration count as the number of shared initiators across their tasks
      const tasksA = tasks.filter((t) => t.agentId === a.id);
      const tasksB = tasks.filter((t) => t.agentId === b.id);
      const initiatorsA = new Set(tasksA.map((t) => t.initiatorId));
      const sharedInitiators = tasksB.filter((t) => initiatorsA.has(t.initiatorId)).length;
      return { fromId: a.id, fromName: a.name, toId: b.id, toName: b.name, resonanceScore: score, collaborationCount: sharedInitiators };
    })
  );

  const flatPairs = matrix.flat().filter((m) => m.fromId !== m.toId);
  const bestPairs = [...flatPairs].sort((a, b) => b.resonanceScore - a.resonanceScore).slice(0, 5);
  const avgResonance = flatPairs.length > 0
    ? parseFloat((flatPairs.reduce((s, m) => s + m.resonanceScore, 0) / flatPairs.length).toFixed(2))
    : 0;

  res.json({
    success: true,
    data: { matrix, bestPairs, avgResonance },
  });
});

export default router;
