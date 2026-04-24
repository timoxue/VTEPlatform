import { Router } from 'express';
import prisma from '../db/client.js';
import { optionalAuth } from '../middleware/auth.js';

const router = Router();

// GET /api/audit-logs
router.get('/', optionalAuth, async (req, res) => {
  const { limit = '50', offset = '0', action, userId, taskId } = req.query;

  const where: any = {};
  if (action) where.action = action;
  if (userId) where.userId = userId as string;
  if (taskId) where.taskId = taskId as string;

  const [logs, total] = await Promise.all([
    prisma.auditLog.findMany({
      where,
      include: {
        user: { select: { id: true, name: true } },
        task: { select: { id: true, title: true } },
      },
      orderBy: { timestamp: 'desc' },
      take: parseInt(limit as string),
      skip: parseInt(offset as string),
    }),
    prisma.auditLog.count({ where }),
  ]);

  res.json({
    success: true,
    data: logs,
    meta: { total, limit: parseInt(limit as string), offset: parseInt(offset as string) },
  });
});

export default router;
