import OpenAI from 'openai';
import type { IModelAdapter, ExecutionResult, HealthStatus, AdapterConfig, ModelCapabilities } from './base.adapter.js';

export class DeepSeekAdapter implements IModelAdapter {
  readonly provider = 'deepseek';
  readonly modelName: string;
  private client: OpenAI;

  constructor(config: AdapterConfig) {
    this.client = new OpenAI({
      apiKey: config.apiKey,
      baseURL: 'https://api.deepseek.com',
    });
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
    });

    const latencyMs = Date.now() - startTime;
    const choice = response.choices[0];
    const content = choice?.message?.content ?? '';

    const usage = response.usage;
    const costUsd = this.calculateCost(
      usage?.prompt_tokens ?? Math.ceil(prompt.length / 4),
      usage?.completion_tokens ?? Math.ceil(content.length / 4)
    );

    return {
      content,
      usage: {
        promptTokens: usage?.prompt_tokens ?? Math.ceil(prompt.length / 4),
        completionTokens: usage?.completion_tokens ?? Math.ceil(content.length / 4),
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
      return {
        status: err?.status === 401 ? 'unavailable' : 'degraded',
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
    if (this.modelName.includes('r1') || this.modelName.includes('reasoner')) {
      // DeepSeek R1 - strong reasoning
      return { code: 0.85, text: 0.88, logic: 0.95, creative: 0.80, structure: 0.88 };
    }
    // DeepSeek V3 - balanced
    return { code: 0.88, text: 0.90, logic: 0.92, creative: 0.82, structure: 0.85 };
  }

  isConfigured(): boolean {
    return this.client.apiKey.trim().length > 0;
  }

  private calculateCost(inputTokens: number, outputTokens: number): number {
    // DeepSeek V3: $0.27/M input, $1.10/M output
    // DeepSeek R1: $0.55/M input, $2.19/M output
    let inputRate = 0.27;
    let outputRate = 1.10;
    if (this.modelName.includes('r1')) {
      inputRate = 0.55;
      outputRate = 2.19;
    }
    return (inputTokens / 1_000_000) * inputRate + (outputTokens / 1_000_000) * outputRate;
  }
}
