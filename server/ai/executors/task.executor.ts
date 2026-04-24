/**
 * Task Executor - Orchestrates end-to-end AI task execution
 *
 * Flow:
 * 1. Validate cost limits
 * 2. Route via TAMS (or use agent's primary model)
 * 3. Execute via ModelGateway adapter
 * 4. Persist TaskExecution to DB
 * 5. Record cost in CostTracker
 * 6. Update task status
 */

import prisma from '../../db/client.js';
import { modelGateway } from '../gateway/model.gateway.js';
import { costTracker } from '../gateway/cost.tracker.js';
import { routeTask, buildTaskProfile } from '../gateway/tams.router.js';
import type { TamsResult } from '../gateway/tams.router.js';
import config from '../../config/env.js';

export interface ExecutionOptions {
  modelId?: string;       // Force specific model
  autoExecute?: boolean;  // Run immediately (default: true)
}

export interface ExecutionResult {
  executionId: string;
  modelId: string;
  modelName: string;
  tamsScore: number;
  promptTokens: number;
  completionTokens: number;
  costUsd: number;
  latencyMs: number;
  result: string;
  steps: ExecutionStep[];
  status: 'success' | 'failed' | 'timeout';
  errorMessage?: string;
}

export interface ExecutionStep {
  timestamp: string;
  action: string;
  detail: string;
}

function now() { return new Date().toISOString(); }

function makeStep(action: string, detail: string): ExecutionStep {
  return { timestamp: now(), action, detail };
}

/**
 * Execute a task with automatic model selection (TAMS) or forced model
 */
export async function executeTask(
  taskId: string,
  options: ExecutionOptions = {}
): Promise<ExecutionResult> {
  const steps: ExecutionStep[] = [];

  // 1. Load task
  steps.push(makeStep('init', `Starting execution for task ${taskId}`));
  const task = await prisma.task.findUnique({
    where: { id: taskId },
    include: { agent: { include: { model: true } } },
  });

  if (!task) throw new Error(`Task not found: ${taskId}`);
  if (!task.prompt) throw new Error(`Task ${taskId} has no prompt to execute`);

  // 2. Resolve model
  let selectedModel: TamsResult | null = null;
  let modelDbRecord: any = null;

  if (options.modelId) {
    // Force specific model
    modelDbRecord = await prisma.aIModel.findUnique({ where: { id: options.modelId } });
    if (!modelDbRecord) throw new Error(`Model not found: ${options.modelId}`);
    const caps = JSON.parse(modelDbRecord.capabilities);
    selectedModel = {
      modelId: modelDbRecord.id,
      modelName: modelDbRecord.displayName,
      provider: modelDbRecord.provider,
      tamsScore: 0,
      estimatedCostUsd: 0,
      estimatedLatencyMs: 0,
      capabilities: caps,
    };
    steps.push(makeStep('model_selected', `Forced model: ${modelDbRecord.displayName}`));
  } else if (task.agent?.primaryModelId) {
    // Use agent's primary model
    modelDbRecord = await prisma.aIModel.findUnique({ where: { id: task.agent.primaryModelId } });
    if (modelDbRecord) {
      const caps = JSON.parse(modelDbRecord.capabilities);
      selectedModel = {
        modelId: modelDbRecord.id,
        modelName: modelDbRecord.displayName,
        provider: modelDbRecord.provider,
        tamsScore: 0,
        estimatedCostUsd: 0,
        estimatedLatencyMs: 0,
        capabilities: caps,
      };
      steps.push(makeStep('model_selected', `Agent primary model: ${modelDbRecord.displayName}`));
    }
  }

  // 3. TAMS routing (if no model resolved yet)
  if (!selectedModel) {
    steps.push(makeStep('tams_routing', 'No forced/primary model — running TAMS routing'));
    const allModels = await prisma.aIModel.findMany({ where: { isActive: true } });
    const domainTags = JSON.parse(task.domainTags) as string[];
    const profile = buildTaskProfile({
      domainTags,
      complexity: task.complexity,
    });

    const candidates = routeTask(allModels as any, profile, { topN: 3 });
    if (candidates.length === 0) throw new Error('No active models available for TAMS routing');

    selectedModel = candidates[0];
    modelDbRecord = await prisma.aIModel.findUnique({ where: { id: selectedModel.modelId } });
    steps.push(makeStep(
      'tams_routed',
      `Selected ${selectedModel.modelName} (score: ${selectedModel.tamsScore}, cost: $${selectedModel.estimatedCostUsd.toFixed(4)})`
    ));
  }

  // 4. Validate cost limits
  const estimatedCost = modelDbRecord
    ? ((2048 * 2) / 1_000_000) * modelDbRecord.costPerMToken
    : selectedModel.estimatedCostUsd;

  const canProceed = await costTracker.canProceed(estimatedCost);
  if (!canProceed.allowed) {
    throw new Error(`Cost limit exceeded: ${canProceed.reason}`);
  }

  // 5. Create TaskExecution record
  const execution = await prisma.taskExecution.create({
    data: {
      taskId,
      modelId: selectedModel.modelId,
      tamsScore: selectedModel.tamsScore,
      steps: JSON.stringify(steps),
      status: 'running',
    },
  });
  steps.push(makeStep('execution_started', `Execution record created: ${execution.id}`));

  // 6. Execute via adapter
  const adapter = modelGateway.getAdapter(selectedModel.modelId);
  if (!adapter) {
    // Register adapter on the fly
    modelGateway.registerFromDbModel(modelDbRecord);
  }

  let result: any;
  let execStatus: 'success' | 'failed' | 'timeout' = 'success';
  let errorMessage: string | undefined;

  try {
    steps.push(makeStep('adapter_call', `Calling ${modelDbRecord.provider} adapter...`));
    const startTime = Date.now();

    result = await modelGateway.execute(selectedModel.modelId, task.prompt, {
      maxTokens: modelDbRecord.maxTokens,
      temperature: 0.3,
    });

    const latencyMs = Date.now() - startTime;
    const { promptTokens, completionTokens, costUsd, content } = result;

    steps.push(makeStep('adapter_response', `Got response: ${promptTokens} in, ${completionTokens} out, ${latencyMs}ms`));

    // 7. Update execution record
    await prisma.taskExecution.update({
      where: { id: execution.id },
      data: {
        promptTokens,
        completionTokens,
        costUsd,
        latencyMs,
        result: typeof content === 'string' ? content : JSON.stringify(content),
        steps: JSON.stringify(steps),
        status: 'success',
        completedAt: new Date(),
      },
    });

    // 8. Record cost
    await costTracker.recordRequest({
      modelId: selectedModel.modelId,
      promptTokens,
      completionTokens,
      costUsd,
      latencyMs,
      success: true,
    });

    // 9. Update task status
    await prisma.task.update({
      where: { id: taskId },
      data: { status: 'review', subStatus: 'completed' },
    });

    steps.push(makeStep('done', `Task ${taskId} completed successfully`));

    return {
      executionId: execution.id,
      modelId: selectedModel.modelId,
      modelName: selectedModel.modelName,
      tamsScore: selectedModel.tamsScore,
      promptTokens,
      completionTokens,
      costUsd,
      latencyMs,
      result: typeof content === 'string' ? content : JSON.stringify(content),
      steps,
      status: 'success',
    };
  } catch (err: any) {
    const err2 = err as Error;
    execStatus = (err2.message?.includes('timeout') ?? false) ? 'timeout' : 'failed';
    errorMessage = err2.message ?? 'Unknown execution error';
    steps.push(makeStep('error', errorMessage));

    // Update execution with failure
    await prisma.taskExecution.update({
      where: { id: execution.id },
      data: {
        steps: JSON.stringify(steps),
        status: execStatus,
        errorMessage,
        completedAt: new Date(),
      },
    });

    // Record failed cost (0 cost but still track the attempt)
    await costTracker.recordRequest({
      modelId: selectedModel.modelId,
      promptTokens: 0,
      completionTokens: 0,
      costUsd: 0,
      latencyMs: 0,
      success: false,
    });

    // Update task status
    await prisma.task.update({
      where: { id: taskId },
      data: { status: 'failed', subStatus: execStatus },
    });

    steps.push(makeStep('done', `Task ${taskId} failed: ${errorMessage}`));

    return {
      executionId: execution.id,
      modelId: selectedModel.modelId,
      modelName: selectedModel.modelName,
      tamsScore: selectedModel.tamsScore,
      promptTokens: 0,
      completionTokens: 0,
      costUsd: 0,
      latencyMs: 0,
      result: '',
      steps,
      status: execStatus,
      errorMessage,
    };
  }
}

/**
 * Preview TAMS routing for a task (no execution)
 */
export async function previewRouting(taskId: string): Promise<TamsResult[]> {
  const task = await prisma.task.findUnique({ where: { id: taskId } });
  if (!task) throw new Error(`Task not found: ${taskId}`);

  const allModels = await prisma.aIModel.findMany({ where: { isActive: true } });
  const domainTags = JSON.parse(task.domainTags) as string[];
  const profile = buildTaskProfile({ domainTags, complexity: task.complexity });

  return routeTask(allModels as any, profile, { topN: 5 });
}

/**
 * Register all active model adapters from DB on startup
 */
export async function registerAdaptersFromDb(): Promise<{ registered: number; failed: string[] }> {
  const models = await prisma.aIModel.findMany({ where: { isActive: true } });
  const failed: string[] = [];

  for (const model of models) {
    try {
      modelGateway.registerFromDbModel(model);
    } catch (err: any) {
      failed.push(`${model.displayName}: ${err.message}`);
    }
  }

  return { registered: models.length - failed.length, failed };
}
