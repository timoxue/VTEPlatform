/**
 * Local Adapter - Ollama / vLLM
 *
 * Connects to locally deployed models via Ollama REST API.
 * Supports any Ollama-compatible model (Qwen, Llama, CodeLlama, etc.)
 *
 * Setup:
 *   1. Install Ollama: https://ollama.ai
 *   2. Pull a model:   ollama pull qwen2.5-coder
 *   3. Ollama runs on:  http://localhost:11434
 */

import type { IModelAdapter, ExecutionResult, HealthStatus, AdapterConfig, ModelCapabilities } from './base.adapter.js';

interface OllamaResponse {
  model: string;
  response: string;
  done: boolean;
  context?: number[];
  total_duration?: number;
  load_duration?: number;
  prompt_eval_count?: number;
  eval_count?: number;
}

export class LocalAdapter implements IModelAdapter {
  readonly provider = 'local';
  readonly modelName: string;
  private baseUrl: string;

  constructor(config: AdapterConfig) {
    // Default Ollama URL, can be overridden via apiEndpoint
    this.baseUrl = (config.apiEndpoint ?? 'http://localhost:11434').replace(/\/$/, '');
    this.modelName = config.modelName;
  }

  async execute(
    prompt: string,
    options?: {
      systemPrompt?: string;
      temperature?: number;
      maxTokens?: number;
    }
  ): Promise<ExecutionResult> {
    const startTime = Date.now();
    const fullPrompt = options?.systemPrompt
      ? `${options.systemPrompt}\n\nUser: ${prompt}`
      : prompt;

    const response = await fetch(`${this.baseUrl}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: this.modelName,
        prompt: fullPrompt,
        stream: false,
        options: {
          temperature: options?.temperature ?? 0.7,
          num_predict: options?.maxTokens ?? 2048,
        },
      }),
    });

    if (!response.ok) {
      throw new Error(`Ollama request failed: ${response.status} ${response.statusText}`);
    }

    const data: OllamaResponse = await response.json() as OllamaResponse;
    const latencyMs = Date.now() - startTime;

    const promptTokens = data.prompt_eval_count ?? Math.ceil(prompt.length / 4);
    const completionTokens = data.eval_count ?? Math.ceil((data.response ?? '').length / 4);
    const costUsd = 0; // Local models are free (compute cost only)

    return {
      content: data.response ?? '',
      usage: { promptTokens, completionTokens, totalTokens: promptTokens + completionTokens },
      latencyMs,
      costUsd,
      finishReason: data.done ? 'stop' : 'length',
      raw: data,
    };
  }

  async healthCheck(): Promise<HealthStatus> {
    const startTime = Date.now();
    try {
      const response = await fetch(`${this.baseUrl}/api/tags`, {
        method: 'GET',
        signal: AbortSignal.timeout(5000),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return {
        status: 'healthy',
        latencyMs: Date.now() - startTime,
        errorRate: 0,
        lastChecked: new Date(),
      };
    } catch (err: any) {
      return {
        status: err?.name === 'AbortError' || err?.message?.includes('timeout')
          ? 'degraded'
          : 'unavailable',
        latencyMs: Date.now() - startTime,
        errorRate: 1,
        lastChecked: new Date(),
        errorMessage: err?.message ?? 'Cannot connect to Ollama',
      };
    }
  }

  estimateCost(prompt: string, maxTokens = 2048): number {
    return 0; // Local compute cost tracked separately
  }

  getCapabilities(): ModelCapabilities {
    // Default for Qwen/CodeLlama family
    // In production, this would be loaded from config or Ollama model info
    return { code: 0.80, text: 0.75, logic: 0.78, creative: 0.70, structure: 0.72 };
  }

  isConfigured(): boolean {
    return true; // Local adapter always available if Ollama is running
  }
}
