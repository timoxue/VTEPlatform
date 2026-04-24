import type { IModelAdapter, ModelCapabilities } from '../adapters/base.adapter.js';
import type { AIModel } from '@prisma/client';

export interface TamsResult {
  modelId: string;
  modelName: string;
  provider: string;
  tamsScore: number;
  estimatedCostUsd: number;
  estimatedLatencyMs: number;
  capabilities: ModelCapabilities;
}

export interface TaskProfile {
  domainTags: string[];        // e.g. ['code', 'safety', 'finance']
  complexity: number;           // 1-5
  maxCostBudget?: number;      // optional cost limit
  preferredCapability?: string; // override capability priority
}

/**
 * TAMS Router - Task-Algorithm Matching Score
 *
 * Calculates the best model for a given task based on:
 * 1. Domain-capability alignment (which model is best at this task type)
 * 2. Complexity fit (complexity 5 tasks need frontier models)
 * 3. Cost efficiency (within budget constraint)
 * 4. Current load/health
 *
 * Score formula:
 * TAMS = Σ(domain_weight_i * capability_score_i) / complexity_penalty
 *
 * domain_weight_i: how important this capability is for this task
 * capability_score_i: model's capability score (0-1)
 * complexity_penalty: harder tasks require higher overall capability
 */

export function calculateTams(
  capabilities: ModelCapabilities,
  taskProfile: TaskProfile
): number {
  const { domainTags, complexity } = taskProfile;

  // Map each domain tag to a capability dimension
  const capabilityWeights: Record<keyof ModelCapabilities, number> = {
    code: 0,
    text: 0,
    logic: 0,
    creative: 0,
    structure: 0,
  };

  for (const tag of domainTags) {
    switch (tag.toLowerCase()) {
      case 'code':
      case 'programming':
      case 'debug':
      case 'refactor':
        capabilityWeights.code += 0.4;
        capabilityWeights.logic += 0.2;
        capabilityWeights.structure += 0.1;
        break;
      case 'architecture':
      case 'diagram':
      case 'flowchart':
      case 'extraction':
        capabilityWeights.structure += 0.4;
        capabilityWeights.logic += 0.2;
        break;
      case 'presentation':
      case 'ppt':
      case 'creative':
        capabilityWeights.creative += 0.4;
        capabilityWeights.text += 0.2;
        break;
      case 'writing':
      case 'document':
      case 'report':
      case 'summary':
      case 'translation':
        capabilityWeights.text += 0.4;
        capabilityWeights.creative += 0.2;
        break;
      case 'audit':
      case 'analysis':
      case 'reasoning':
      case 'planning':
      case 'safety':
      case 'compliance':
      case 'finance':
      case 'risk':
        capabilityWeights.logic += 0.5;
        capabilityWeights.text += 0.1;
        break;
      default:
        capabilityWeights.text += 0.3;
        capabilityWeights.logic += 0.2;
        capabilityWeights.code += 0.1;
    }
  }

  // Normalize weights to sum to 1
  const totalWeight = Object.values(capabilityWeights).reduce((a, b) => a + b, 0) || 1;
  for (const key of Object.keys(capabilityWeights) as (keyof ModelCapabilities)[]) {
    capabilityWeights[key] /= totalWeight;
  }

  // Calculate weighted capability score
  let score =
    capabilityWeights.code * capabilities.code +
    capabilityWeights.text * capabilities.text +
    capabilityWeights.logic * capabilities.logic +
    capabilityWeights.creative * capabilities.creative +
    capabilityWeights.structure * capabilities.structure;

  // Apply complexity penalty
  // Higher complexity tasks need higher overall capability
  const complexityPenalty = 1 + (complexity - 1) * 0.1;
  score /= complexityPenalty;

  return Math.round(score * 100) / 100;
}

/**
 * Route a task to the best models and return ranked results
 */
export function routeTask(
  models: (AIModel & { capabilities: ModelCapabilities })[],
  taskProfile: TaskProfile,
  options?: {
    topN?: number;
    includeAll?: boolean;
  }
): TamsResult[] {
  const topN = options?.topN ?? 5;

  // Default env var names per provider
  const DEFAULT_API_KEY_ENV: Record<string, string> = {
    anthropic: 'ANTHROPIC_API_KEY',
    openai: 'OPENAI_API_KEY',
    google: 'GEMINI_API_KEY',
    deepseek: 'DEEPSEEK_API_KEY',
    sedance: 'SEDANCE_API_KEY',
  };

  function hasApiKey(model: AIModel): boolean {
    if (model.provider === 'local') return true; // Local needs no API key
    const envVar = model.apiKeyEnvVar || DEFAULT_API_KEY_ENV[model.provider] || '';
    return (process.env[envVar] ?? '').trim().length > 0;
  }

  const results: TamsResult[] = models
    .filter((m) => m.isActive && hasApiKey(m))
    .map((model) => {
      const capabilities = typeof model.capabilities === 'string'
        ? (JSON.parse(model.capabilities) as ModelCapabilities)
        : model.capabilities;

      const tamsScore = calculateTams(capabilities, taskProfile);
      const costEstimate = estimateCost(model, taskProfile.complexity);

      // Latency estimate based on complexity
      const latencyEstimate = estimateLatency(taskProfile.complexity, model.provider);

      return {
        modelId: model.id,
        modelName: model.displayName,
        provider: model.provider,
        tamsScore,
        estimatedCostUsd: costEstimate,
        estimatedLatencyMs: latencyEstimate,
        capabilities,
      };
    })
    .filter((r) => !taskProfile.maxCostBudget || r.estimatedCostUsd <= taskProfile.maxCostBudget)
    .sort((a, b) => b.tamsScore - a.tamsScore)
    .slice(0, topN);

  return results;
}

function estimateCost(model: AIModel, complexity: number): number {
  const baseTokens = { 1: 500, 2: 1000, 3: 2000, 4: 3000, 5: 4000 };
  const outputTokens = baseTokens[complexity as keyof typeof baseTokens] ?? 2000;
  const inputTokens = outputTokens;
  return ((inputTokens + outputTokens) / 1_000_000) * model.costPerMToken;
}

function estimateLatency(complexity: number, provider: string): number {
  // Rough latency estimates in ms per output token
  const perTokenMs: Record<string, number> = {
    anthropic: 20,
    openai: 15,
    deepseek: 18,
    google: 12,
    sedance: 20,
    local: 50,
  };
  const perToken = perTokenMs[provider] ?? 20;
  const outputTokens = { 1: 500, 2: 1000, 3: 2000, 4: 3000, 5: 4000 }[complexity] ?? 2000;
  return perToken * outputTokens;
}

/**
 * Build task profile from task data
 */
export function buildTaskProfile(params: {
  domainTags: string[];
  complexity: number;
  budget?: number;
}): TaskProfile {
  return {
    domainTags: params.domainTags,
    complexity: params.complexity,
    maxCostBudget: params.budget,
  };
}
