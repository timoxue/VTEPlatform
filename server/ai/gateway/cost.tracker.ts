import prisma from '../../db/client.js';
import config from '../../config/env.js';

/**
 * Cost Tracker - tracks per-request and aggregate AI costs
 *
 * Tracks:
 * - Per-request costs (logged with each TaskExecution)
 * - Daily/monthly model usage (ModelUsageStat)
 * - Platform-wide cost limits
 */

export class CostTracker {
  private dailyCostCache = new Map<string, { cost: number; date: string }>();

  /**
   * Record a completed AI request's cost
   */
  async recordRequest(params: {
    modelId: string;
    promptTokens: number;
    completionTokens: number;
    costUsd: number;
    latencyMs: number;
    success: boolean;
  }): Promise<void> {
    const today = new Date().toISOString().substring(0, 10);

    // Upsert daily usage stat — note: date must be a day-boundary value for the unique index
    const todayDate = new Date();
    todayDate.setHours(0, 0, 0, 0);

    const stat = await prisma.modelUsageStat.upsert({
      where: { modelId_date: { modelId: params.modelId, date: todayDate } },
      create: {
        modelId: params.modelId,
        date: todayDate,
        requestCount: 1,
        totalTokens: params.promptTokens + params.completionTokens,
        totalCostUsd: params.costUsd,
        errorCount: params.success ? 0 : 1,
        avgLatencyMs: params.latencyMs,
      },
      update: {
        requestCount: { increment: 1 },
        totalTokens: { increment: params.promptTokens + params.completionTokens },
        totalCostUsd: { increment: params.costUsd },
        errorCount: { increment: params.success ? 0 : 1 },
      },
    });

    // Update rolling average latency separately (cannot do inline with Prisma increment)
    if (stat.requestCount > 1) {
      await prisma.modelUsageStat.update({
        where: { modelId_date: { modelId: params.modelId, date: todayDate } },
        data: {
          avgLatencyMs: Math.round(
            (stat.avgLatencyMs * (stat.requestCount - 1) + params.latencyMs) / stat.requestCount
          ),
        },
      });
    }

    // Update cache
    const cached = this.dailyCostCache.get(params.modelId);
    if (cached?.date === today) {
      cached.cost += params.costUsd;
    } else {
      this.dailyCostCache.set(params.modelId, { cost: params.costUsd, date: today });
    }
  }

  /**
   * Get today's cost for a model
   */
  getTodayCost(modelId: string): number {
    const today = new Date().toISOString().substring(0, 10);
    const cached = this.dailyCostCache.get(modelId);
    if (cached?.date === today) return cached.cost;
    return 0;
  }

  /**
   * Get today's cost for all models combined
   */
  getTodayTotalCost(): number {
    const today = new Date().toISOString().substring(0, 10);
    let total = 0;
    for (const [, cached] of this.dailyCostCache) {
      if (cached.date === today) total += cached.cost;
    }
    return total;
  }

  /**
   * Check if a request would exceed cost limits
   */
  async canProceed(estimatedCostUsd: number): Promise<{ allowed: boolean; reason?: string }> {
    // Per-request limit
    if (estimatedCostUsd > config.costLimits.maxPerRequestUsd) {
      return {
        allowed: false,
        reason: `Estimated cost $${estimatedCostUsd.toFixed(4)} exceeds per-request limit of $${config.costLimits.maxPerRequestUsd}`,
      };
    }

    // Monthly limit (check from DB)
    const monthStart = new Date();
    monthStart.setDate(1);
    monthStart.setHours(0, 0, 0, 0);

    const monthlyTotal = await prisma.modelUsageStat.aggregate({
      where: { date: { gte: monthStart } },
      _sum: { totalCostUsd: true },
    });

    const projectedMonthly = (monthlyTotal._sum.totalCostUsd ?? 0) + estimatedCostUsd;
    if (projectedMonthly > config.costLimits.monthlyLimitUsd) {
      return {
        allowed: false,
        reason: `Monthly cost would exceed limit: $${projectedMonthly.toFixed(2)} > $${config.costLimits.monthlyLimitUsd}`,
      };
    }

    return { allowed: true };
  }

  /**
   * Get cost breakdown by model for a time period
   */
  async getCostBreakdown(days = 30): Promise<{
    byModel: Map<string, number>;
    total: number;
    daily: { date: string; cost: number }[];
  }> {
    const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    const stats = await prisma.modelUsageStat.findMany({
      where: { date: { gte: since } },
      select: { modelId: true, totalCostUsd: true, date: true },
    });

    const byModel = new Map<string, number>();
    const daily = new Map<string, number>();
    let total = 0;

    for (const s of stats) {
      byModel.set(s.modelId, (byModel.get(s.modelId) ?? 0) + s.totalCostUsd);
      const dateKey = s.date.toISOString().substring(0, 10);
      daily.set(dateKey, (daily.get(dateKey) ?? 0) + s.totalCostUsd);
      total += s.totalCostUsd;
    }

    return {
      byModel,
      total,
      daily: Array.from(daily.entries())
        .map(([date, cost]) => ({ date, cost }))
        .sort((a, b) => a.date.localeCompare(b.date)),
    };
  }
}

export const costTracker = new CostTracker();
