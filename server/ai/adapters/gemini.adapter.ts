import { GoogleGenAI } from '@google/genai';
import type { IModelAdapter, ExecutionResult, HealthStatus, AdapterConfig, ModelCapabilities } from './base.adapter.js';

export class GeminiAdapter implements IModelAdapter {
  readonly provider = 'google';
  readonly modelName: string;
  private client: GoogleGenAI;
  private readonly apiKey: string;

  constructor(config: AdapterConfig) {
    this.client = new GoogleGenAI({ apiKey: config.apiKey });
    this.apiKey = config.apiKey;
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

    const response = await this.client.models.generateContent({
      model: this.modelName,
      contents: prompt,
      config: {
        systemInstruction: options?.systemPrompt,
        temperature: options?.temperature ?? 0.7,
        maxOutputTokens: options?.maxTokens ?? 2048,
      },
    });

    const latencyMs = Date.now() - startTime;
    const content = response.text ?? '';

    // Estimate tokens (Gemini doesn't return usage in older SDKs)
    const promptTokens = Math.ceil(prompt.length / 4);
    const completionTokens = Math.ceil(content.length / 4);
    const costUsd = this.calculateCost(promptTokens, completionTokens);

    return {
      content,
      usage: {
        promptTokens,
        completionTokens,
        totalTokens: promptTokens + completionTokens,
      },
      latencyMs,
      costUsd,
      finishReason: 'stop',
      raw: response,
    };
  }

  async healthCheck(): Promise<HealthStatus> {
    const startTime = Date.now();
    try {
      await this.client.models.generateContent({
        model: this.modelName,
        contents: 'ping',
        config: { maxOutputTokens: 5 },
      });
      return {
        status: 'healthy',
        latencyMs: Date.now() - startTime,
        errorRate: 0,
        lastChecked: new Date(),
      };
    } catch (err: any) {
      return {
        status: err?.status === 403 ? 'unavailable' : 'degraded',
        latencyMs: Date.now() - startTime,
        errorRate: 1,
        lastChecked: new Date(),
        errorMessage: err?.message ?? 'Unknown error',
      };
    }
  }

  estimateCost(prompt: string, maxTokens = 2048): number {
    const inputTokens = Math.ceil(prompt.length / 4);
    return this.calculateCost(inputTokens, maxTokens);
  }

  getCapabilities(): ModelCapabilities {
    // Gemini 2.0 Flash capabilities
    return { code: 0.82, text: 0.88, logic: 0.85, creative: 0.90, structure: 0.82 };
  }

  isConfigured(): boolean {
    return this.apiKey.trim().length > 0;
  }

  private calculateCost(inputTokens: number, outputTokens: number): number {
    // Gemini 2.0 Flash: $0.075/M input, $0.30/M output
    const inputCost = (inputTokens / 1_000_000) * 0.075;
    const outputCost = (outputTokens / 1_000_000) * 0.30;
    return inputCost + outputCost;
  }
}
