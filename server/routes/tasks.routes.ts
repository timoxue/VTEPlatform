import { Router } from 'express';
import { z } from 'zod';
import prisma from '../db/client.js';
import { authenticate, optionalAuth } from '../middleware/auth.js';
import { executeTask, previewRouting } from '../ai/executors/task.executor.js';

const router = Router();

const createTaskSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  prompt: z.string().optional(),
  priority: z.enum(['low', 'medium', 'high']).default('medium'),
  complexity: z.number().int().min(1).max(5).default(3),
  domainTags: z.array(z.string()).default([]),
  agentId: z.string().optional(),
});

const updateTaskSchema = z.object({
  title: z.string().min(1).optional(),
  description: z.string().optional(),
  status: z.enum(['todo', 'in-progress', 'review', 'done', 'failed']).optional(),
  priority: z.enum(['low', 'medium', 'high']).optional(),
  agentId: z.string().nullable().optional(),
  subStatus: z.string().optional(),
});

const feedbackSchema = z.object({
  quality: z.number().int().min(1).max(5),
  accuracy: z.number().int().min(1).max(5),
  usefulness: z.number().int().min(1).max(5),
  comment: z.string().optional(),
});

// GET /api/tasks
router.get('/', optionalAuth, async (req, res) => {
  const { status, agentId, priority, initiatorId } = req.query;

  const where: any = {};
  if (status) where.status = status;
  if (agentId) where.agentId = agentId;
  if (priority) where.priority = priority;
  if (initiatorId) where.initiatorId = initiatorId;

  const page = parseInt((req.query.page as string) || '1');
  const pageSize = parseInt((req.query.pageSize as string) || '20');
  const skip = (page - 1) * pageSize;

  const [tasks, total] = await Promise.all([
    prisma.task.findMany({
      where,
      include: {
        agent: { select: { id: true, name: true, icon: true, status: true } },
        initiator: { select: { id: true, name: true, email: true } },
        _count: { select: { executions: true, feedbacks: true } },
      },
      orderBy: [{ priority: 'desc' }, { createdAt: 'desc' }],
      skip,
      take: pageSize,
    }),
    prisma.task.count({ where }),
  ]);

  res.json({
    success: true,
    data: tasks.map((t) => ({
      id: t.id,
      title: t.title,
      description: t.description,
      status: t.status,
      priority: t.priority,
      complexity: t.complexity,
      subStatus: t.subStatus,
      domainTags: JSON.parse(t.domainTags),
      agent: t.agent,
      initiator: t.initiator,
      executionCount: t._count.executions,
      feedbackCount: t._count.feedbacks,
      createdAt: t.createdAt,
      updatedAt: t.updatedAt,
      completedAt: t.completedAt,
    })),
    meta: { page, pageSize, total, totalPages: Math.ceil(total / pageSize) },
  });
});

// GET /api/tasks/search?q=keyword
router.get('/search', optionalAuth, async (req, res) => {
  const { q, status, agentId } = req.query;
  if (!q || typeof q !== 'string' || q.trim().length === 0) {
    res.status(400).json({ success: false, error: 'Query parameter "q" is required' });
    return;
  }

  const where: any = {
    OR: [
      { title: { contains: q } },
      { description: { contains: q } },
      { prompt: { contains: q } },
    ],
  };
  if (status) where.status = status;
  if (agentId) where.agentId = agentId;

  const tasks = await prisma.task.findMany({
    where,
    include: {
      agent: { select: { id: true, name: true, icon: true, status: true } },
      initiator: { select: { id: true, name: true } },
    },
    orderBy: { createdAt: 'desc' },
    take: 50,
  });

  res.json({
    success: true,
    data: tasks.map((t) => ({
      id: t.id,
      title: t.title,
      description: t.description,
      status: t.status,
      priority: t.priority,
      domainTags: JSON.parse(t.domainTags),
      agent: t.agent,
      initiator: t.initiator,
      createdAt: t.createdAt,
    })),
  });
});

// GET /api/tasks/queue
router.get('/queue', optionalAuth, async (req, res) => {
  const agents = await prisma.agent.findMany({
    include: {
      _count: { select: { tasks: { where: { status: { in: ['todo', 'in-progress'] } } } } },
      tasks: {
        where: { status: { in: ['todo', 'in-progress'] } },
        orderBy: [{ priority: 'desc' }, { createdAt: 'asc' }],
        take: 5,
        select: { id: true, title: true, status: true, priority: true },
      },
    },
    orderBy: { name: 'asc' },
  });

  res.json({
    success: true,
    data: agents.map((a) => ({
      agent: { id: a.id, name: a.name, icon: a.icon, status: a.status },
      queueCount: a._count.tasks,
      pendingTasks: a.tasks,
    })),
  });
});

// GET /api/tasks/:id
router.get('/:id', optionalAuth, async (req, res) => {
  const task = await prisma.task.findUnique({
    where: { id: req.params.id },
    include: {
      agent: { select: { id: true, name: true, icon: true, status: true, role: true } },
      initiator: { select: { id: true, name: true, email: true } },
      executions: {
        orderBy: { startedAt: 'desc' },
        include: { model: { select: { id: true, displayName: true, provider: true } } },
      },
      feedbacks: {
        orderBy: { createdAt: 'desc' },
        include: { user: { select: { id: true, name: true } } },
      },
    },
  });

  if (!task) {
    res.status(404).json({ success: false, error: 'Task not found' });
    return;
  }

  res.json({
    success: true,
    data: {
      id: task.id,
      title: task.title,
      description: task.description,
      prompt: task.prompt,
      status: task.status,
      priority: task.priority,
      complexity: task.complexity,
      subStatus: task.subStatus,
      domainTags: JSON.parse(task.domainTags),
      agent: task.agent,
      initiator: task.initiator,
      executions: task.executions.map((e) => ({
        id: e.id,
        model: e.model,
        tamsScore: e.tamsScore,
        promptTokens: e.promptTokens,
        completionTokens: e.completionTokens,
        costUsd: parseFloat(e.costUsd.toFixed(4)),
        latencyMs: e.latencyMs,
        status: e.status,
        steps: JSON.parse(e.steps),
        startedAt: e.startedAt,
        completedAt: e.completedAt,
      })),
      feedbacks: task.feedbacks.map((f) => ({
        id: f.id,
        user: f.user,
        quality: f.quality,
        accuracy: f.accuracy,
        usefulness: f.usefulness,
        comment: f.comment,
        createdAt: f.createdAt,
      })),
      createdAt: task.createdAt,
      updatedAt: task.updatedAt,
      completedAt: task.completedAt,
    },
  });
});

// POST /api/tasks
router.post('/', authenticate, async (req, res) => {
  const data = createTaskSchema.parse(req.body);

  const task = await prisma.task.create({
    data: {
      title: data.title,
      description: data.description,
      prompt: data.prompt,
      priority: data.priority,
      complexity: data.complexity,
      domainTags: JSON.stringify(data.domainTags),
      initiatorId: req.user!.userId,
      agentId: data.agentId,
      status: 'todo',
    },
    include: {
      agent: { select: { id: true, name: true, icon: true } },
      initiator: { select: { id: true, name: true } },
    },
  });

  // Audit log
  await prisma.auditLog.create({
    data: {
      userId: req.user!.userId,
      taskId: task.id,
      action: 'task.created',
      resource: `task:${task.id}`,
      details: JSON.stringify({ title: task.title }),
      ipAddress: req.ip,
    },
  });

  res.status(201).json({
    success: true,
    data: {
      id: task.id,
      title: task.title,
      status: task.status,
      priority: task.priority,
      agent: task.agent,
      initiator: task.initiator,
      createdAt: task.createdAt,
    },
  });
});

// PUT /api/tasks/:id
router.put('/:id', authenticate, async (req, res) => {
  const data = updateTaskSchema.parse(req.body);

  const existing = await prisma.task.findUnique({ where: { id: req.params.id } });
  if (!existing) {
    res.status(404).json({ success: false, error: 'Task not found' });
    return;
  }

  const task = await prisma.task.update({
    where: { id: req.params.id },
    data: {
      ...(data.status && { status: data.status, completedAt: ['done', 'failed'].includes(data.status) ? new Date() : null }),
      ...(data.agentId !== undefined && { agentId: data.agentId }),
      ...(data.title && { title: data.title }),
      ...(data.description && { description: data.description }),
      ...(data.priority && { priority: data.priority }),
      ...(data.subStatus && { subStatus: data.subStatus }),
    },
    include: {
      agent: { select: { id: true, name: true, icon: true } },
      initiator: { select: { id: true, name: true } },
    },
  });

  // Audit log for status changes
  if (data.status && data.status !== existing.status) {
    await prisma.auditLog.create({
      data: {
        userId: req.user!.userId,
        taskId: task.id,
        action: 'status_change',
        resource: `task:${task.id}`,
        details: JSON.stringify({ from: existing.status, to: data.status }),
        ipAddress: req.ip,
      },
    });
  }

  res.json({ success: true, data: task });
});

// POST /api/tasks/:id/feedback
router.post('/:id/feedback', authenticate, async (req, res) => {
  const data = feedbackSchema.parse(req.body);

  const task = await prisma.task.findUnique({ where: { id: req.params.id } });
  if (!task) {
    res.status(404).json({ success: false, error: 'Task not found' });
    return;
  }

  const feedback = await prisma.taskFeedback.create({
    data: {
      taskId: req.params.id,
      userId: req.user!.userId,
      quality: data.quality,
      accuracy: data.accuracy,
      usefulness: data.usefulness,
      comment: data.comment,
    },
    include: { user: { select: { id: true, name: true } } },
  });

  res.status(201).json({ success: true, data: feedback });
});

// POST /api/tasks/:id/execute - Execute task via AI
router.post('/:id/execute', authenticate, async (req, res) => {
  const { modelId, autoExecute } = req.body as { modelId?: string; autoExecute?: boolean };

  const task = await prisma.task.findUnique({ where: { id: req.params.id } });
  if (!task) {
    res.status(404).json({ success: false, error: 'Task not found' });
    return;
  }

  // Audit log
  await prisma.auditLog.create({
    data: {
      userId: req.user!.userId,
      taskId: task.id,
      action: 'task.execute',
      resource: `task:${task.id}`,
      details: JSON.stringify({ modelId: modelId ?? 'auto' }),
      ipAddress: req.ip,
    },
  });

  // Update task to in-progress
  await prisma.task.update({
    where: { id: task.id },
    data: { status: 'in-progress', subStatus: 'executing' },
  });

  // Execute asynchronously (don't await for large tasks)
  executeTask(task.id, { modelId, autoExecute: autoExecute ?? true })
    .then((result) => {
      console.log(`✅ Task ${task.id} execution complete: ${result.status}`);
    })
    .catch((err) => {
      console.error(`❌ Task ${task.id} execution failed:`, err.message);
    });

  res.status(202).json({
    success: true,
    data: {
      taskId: task.id,
      status: 'in-progress',
      message: 'Task execution started',
    },
  });
});

// POST /api/tasks/:id/cancel - Cancel a running or queued task
router.post('/:id/cancel', authenticate, async (req, res) => {
  const task = await prisma.task.findUnique({ where: { id: req.params.id } });
  if (!task) {
    res.status(404).json({ success: false, error: 'Task not found' });
    return;
  }

  if (['done', 'failed'].includes(task.status)) {
    res.status(400).json({ success: false, error: `Cannot cancel a task with status "${task.status}"` });
    return;
  }

  await prisma.$transaction([
    prisma.task.update({
      where: { id: req.params.id },
      data: { status: 'failed', subStatus: '已取消', completedAt: new Date() },
    }),
    prisma.taskExecution.updateMany({
      where: { taskId: req.params.id, status: 'running' },
      data: { status: 'failed', errorMessage: 'Cancelled by user', completedAt: new Date() },
    }),
    prisma.auditLog.create({
      data: {
        userId: req.user!.userId,
        taskId: req.params.id,
        action: 'task.cancelled',
        resource: `task:${req.params.id}`,
        details: JSON.stringify({ previousStatus: task.status }),
        ipAddress: req.ip,
      },
    }),
  ]);

  res.json({ success: true, data: { id: req.params.id, status: 'failed', subStatus: '已取消' } });
});

// GET /api/tasks/:id/routing - Preview TAMS routing before execution
router.get('/:id/routing', optionalAuth, async (req, res) => {
  try {
    const candidates = await previewRouting(req.params.id);
    res.json({
      success: true,
      data: {
        taskId: req.params.id,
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
  } catch (err: any) {
    res.status(400).json({ success: false, error: err.message });
  }
});

export default router;
