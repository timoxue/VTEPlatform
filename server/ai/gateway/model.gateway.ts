import type { IModelAdapter, ExecutionResult, HealthStatus } from '../adapters/base.adapter.js';
import { ClaudeAdapter } from '../adapters/claude.adapter.js';
import { OpenAIAdapter } from '../adapters/openai.adapter.js';
import { GeminiAdapter } from '../adapters/gemini.adapter.js';
import { DeepSeekAdapter } from '../adapters/deepseek.adapter.js';
import { SeDanceAdapter } from '../adapters/sedance.adapter.js';
import { LocalAdapter } from '../adapters/local.adapter.js';
import config from '../../config/env.js';
import type { AIModel } from '@prisma/client';

// Map provider name -> adapter class
const ADAPTER_MAP: Record<string, new (config: any) => IModelAdapter> = {
  anthropic: ClaudeAdapter,
  openai: OpenAIAdapter,
  google: GeminiAdapter,
  deepseek: DeepSeekAdapter,
  sedance: SeDanceAdapter,
  local: LocalAdapter,
};

// Map provider -> env var name for API key
const API_KEY_ENV_MAP: Record<string, string> = {
  anthropic: 'ANTHROPIC_API_KEY',
  openai: 'OPENAI_API_KEY',
  google: 'GEMINI_API_KEY',
  deepseek: 'DEEPSEEK_API_KEY',
  sedance: 'SEDANCE_API_KEY',
};

function getApiKey(provider: string, modelConfig?: { apiKeyEnvVar?: string }): string {
  const envVar = modelConfig?.apiKeyEnvVar ?? API_KEY_ENV_MAP[provider] ?? '';
  return process.env[envVar] ?? '';
}

export class ModelGateway {
  private adapters = new Map<string, IModelAdapter>();
  private healthCache = new Map<string, { health: HealthStatus; timestamp: number }>();
  private readonly healthCacheTtlMs = 30_000; // 30 seconds

  /**
   * Register an adapter from a database AIModel config
   */
  registerFromDbModel(model: AIModel): IModelAdapter {
    const adapterClass = ADAPTER_MAP[model.provider];
    if (!adapterClass) {
      throw new Error(`Unknown AI provider: ${model.provider}`);
    }

    const adapter = new adapterClass({
      apiKey: getApiKey(model.provider, model),
      apiEndpoint: model.apiEndpoint ?? undefined,
      modelName: model.name,
      timeoutMs: 60_000,
    });

    this.adapters.set(model.id, adapter);
    return adapter;
  }

  /**
   * Get adapter by model ID
   */
  getAdapter(modelId: string): IModelAdapter | undefined {
    return this.adapters.get(modelId);
  }

  /**
   * Get all registered adapters
   */
  getAllAdapters(): Map<string, IModelAdapter> {
    return this.adapters;
  }

  /**
   * Execute with a specific model by ID
   */
  async execute(modelId: string, prompt: string, options?: {
    systemPrompt?: string;
    temperature?: number;
    maxTokens?: number;
  }): Promise<ExecutionResult> {
    const adapter = this.adapters.get(modelId);
    if (!adapter) {
      throw new Error(`Model adapter not registered: ${modelId}`);
    }
    return adapter.execute(prompt, options);
  }

  /**
   * Get health status for a model (with caching)
   */
  async getHealth(modelId: string): Promise<HealthStatus> {
    const cached = this.healthCache.get(modelId);
    if (cached && Date.now() - cached.timestamp < this.healthCacheTtlMs) {
      return cached.health;
    }

    const adapter = this.adapters.get(modelId);
    if (!adapter) {
      return {
        status: 'unavailable',
        latencyMs: null,
        errorRate: 1,
        lastChecked: new Date(),
        errorMessage: 'Model not registered',
      };
    }

    const health = await adapter.healthCheck();
    this.healthCache.set(modelId, { health, timestamp: Date.now() });
    return health;
  }

  /**
   * Get health status for all models (parallel, not sequential)
   */
  async getAllHealth(): Promise<Map<string, HealthStatus>> {
    const modelIds = Array.from(this.adapters.keys());
    const healthResults = await Promise.all(modelIds.map((id) => this.getHealth(id)));
    const results = new Map<string, HealthStatus>();
    modelIds.forEach((id, i) => results.set(id, healthResults[i]));
    return results;
  }

  /**
   * Clear health cache (force fresh check)
   */
  clearHealthCache(modelId?: string): void {
    if (modelId) {
      this.healthCache.delete(modelId);
    } else {
      this.healthCache.clear();
    }
  }
}

// Singleton instance
export const modelGateway = new ModelGateway();
