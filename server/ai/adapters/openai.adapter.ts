import OpenAI from 'openai';
import type { IModelAdapter, ExecutionResult, HealthStatus, AdapterConfig, ModelCapabilities } from './base.adapter.js';

export class OpenAIAdapter implements IModelAdapter {
  readonly provider = 'openai';
  readonly modelName: string;
  private client: OpenAI;

  constructor(config: AdapterConfig) {
    // Support custom endpoint for proxy (e.g. your own proxy URL)
    this.client = new OpenAI({
      apiKey: config.apiKey,
      baseURL: config.apiEndpoint || undefined,
      timeout: config.timeoutMs ?? 60000,
      defaultHeaders: config.apiEndpoint ? { 'x-api-key': config.apiKey } : undefined,
    });
    this.modelName = config.modelName;
  }

  async execute(
    prompt: string,
    options?: {
      systemPrompt?: string;
      temperature?: number;
      maxTokens?: number;
      stopSequences?: string[];
    }
  ): Promise<ExecutionResult> {
    const startTime = Date.now();

    const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [];
    if (options?.systemPrompt) {
      messages.push({ role: 'system', content: options.systemPrompt });
    }
    messages.push({ role: 'user', content: prompt });

    const response = await this.client.chat.completions.create({
      model: this.modelName,
      messages,
      temperature: options?.temperature ?? 0.7,
      max_tokens: options?.maxTokens ?? 2048,
      stop: options?.stopSequences,
    });

    const latencyMs = Date.now() - startTime;
    const choice = response.choices[0];
    const content = choice?.message?.content ?? '';

    const usage = response.usage;
    const costUsd = this.calculateCost(usage?.prompt_tokens ?? 0, usage?.completion_tokens ?? 0);

    return {
      content,
      usage: {
        promptTokens: usage?.prompt_tokens ?? 0,
        completionTokens: usage?.completion_tokens ?? 0,
        totalTokens: (usage?.prompt_tokens ?? 0) + (usage?.completion_tokens ?? 0),
      },
      latencyMs,
      costUsd,
      finishReason: choice?.finish_reason ?? 'stop',
      raw: response,
    };
  }

  async healthCheck(): Promise<HealthStatus> {
    const startTime = Date.now();
    try {
      await this.client.chat.completions.create({
        model: this.modelName,
        messages: [{ role: 'user', content: 'ping' }],
        max_tokens: 5,
      });
      return {
        status: 'healthy',
        latencyMs: Date.now() - startTime,
        errorRate: 0,
        lastChecked: new Date(),
      };
    } catch (err: any) {
      const status =
        err?.status === 401 || err?.status === 403 ? 'unavailable' : 'degraded';
      return {
        status,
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
    // GPT-4o capabilities
    if (this.modelName.startsWith('gpt-4o')) {
      return { code: 0.88, text: 0.92, logic: 0.90, creative: 0.88, structure: 0.85 };
    }
    // o1/Codex capabilities
    if (this.modelName.startsWith('o1') || this.modelName.includes('codex')) {
      return { code: 0.95, text: 0.75, logic: 0.85, creative: 0.70, structure: 0.80 };
    }
    // Default
    return { code: 0.85, text: 0.90, logic: 0.88, creative: 0.85, structure: 0.82 };
  }

  isConfigured(): boolean {
    return this.client.apiKey.trim().length > 0;
  }

  private calculateCost(inputTokens: number, outputTokens: number): number {
    // GPT-4o: $2.5/M input, $10/M output
    // o1: $15/M input, $60/M output
    let inputRate = 2.5;
    let outputRate = 10.0;
    if (this.modelName.startsWith('o1')) {
      inputRate = 15.0;
      outputRate = 60.0;
    }
    return (inputTokens / 1_000_000) * inputRate + (outputTokens / 1_000_000) * outputRate;
  }
}
