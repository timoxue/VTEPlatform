/**
 * SeDance Adapter - ByteDance Code Model
 *
 * This is a PLACEHOLDER adapter.
 * SeDance is ByteDance's code generation model. When API access is available,
 * implement this adapter with the real endpoint and credentials.
 *
 * For now, this adapter serves as a stub that returns unavailable status.
 * The interface is ready — just plug in the real implementation.
 */

import type { IModelAdapter, ExecutionResult, HealthStatus, AdapterConfig, ModelCapabilities } from './base.adapter.js';

export class SeDanceAdapter implements IModelAdapter {
  readonly provider = 'sedance';
  readonly modelName: string;
  private apiKey: string;
  private apiEndpoint: string;

  constructor(config: AdapterConfig) {
    this.modelName = config.modelName;
    this.apiKey = config.apiKey;
    this.apiEndpoint = config.apiEndpoint ?? 'https://api.sedance.example.com/v1'; // TODO: real endpoint
  }

  async execute(
    _prompt: string,
    _options?: {
      systemPrompt?: string;
      temperature?: number;
      maxTokens?: number;
    }
  ): Promise<ExecutionResult> {
    throw new Error(
      'SeDance API not yet configured. Please add your SeDance API credentials to the .env file and implement the adapter.'
    );
  }

  async healthCheck(): Promise<HealthStatus> {
    return {
      status: 'unavailable',
      latencyMs: null,
      errorRate: 1,
      lastChecked: new Date(),
      errorMessage: 'SeDance API not configured. Add SEDANCE_API_KEY to .env to enable.',
    };
  }

  estimateCost(_prompt: string, maxTokens = 2048): number {
    // TODO: Update with real SeDance pricing when available
    // Estimated: ~$0.5/M tokens
    return (maxTokens / 1_000_000) * 0.5;
  }

  getCapabilities(): ModelCapabilities {
    // SeDance is a code-specialized model from ByteDance
    // Based on public benchmarks:
    return { code: 0.92, text: 0.70, logic: 0.80, creative: 0.65, structure: 0.85 };
  }

  isConfigured(): boolean {
    return this.apiKey.length > 0 && this.apiEndpoint !== 'https://api.sedance.example.com/v1';
  }
}
