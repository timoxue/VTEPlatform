import Anthropic from '@anthropic-ai/sdk';
import type { IModelAdapter, ExecutionResult, HealthStatus, AdapterConfig, ModelCapabilities } from './base.adapter.js';

export class ClaudeAdapter implements IModelAdapter {
  readonly provider = 'anthropic';
  readonly modelName: string;
  private client: Anthropic;

  constructor(config: AdapterConfig) {
    this.modelName = config.modelName;
    this.client = new Anthropic({
      apiKey: config.apiKey,
      timeout: config.timeoutMs ?? 60000,
    });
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

    const response = await this.client.messages.create({
      model: this.modelName,
      max_tokens: options?.maxTokens ?? 4096,
      temperature: options?.temperature ?? 0.7,
      stop_sequences: options?.stopSequences,
      system: options?.systemPrompt,
      messages: [{ role: 'user', content: prompt }],
    });

    const latencyMs = Date.now() - startTime;
    const textBlocks = response.content.filter((b) => b.type === 'text') as { type: 'text'; text: string }[];
    const textContent = textBlocks.map((block) => block.text).join('');

    const usage = response.usage;
    const costUsd = this.calculateCost(usage.input_tokens, usage.output_tokens);

    return {
      content: textContent,
      usage: {
        promptTokens: usage.input_tokens,
        completionTokens: usage.output_tokens,
        totalTokens: usage.input_tokens + usage.output_tokens,
      },
      latencyMs,
      costUsd,
      finishReason: response.stop_reason ?? 'end_turn',
      raw: response,
    };
  }

  async healthCheck(): Promise<HealthStatus> {
    const startTime = Date.now();
    try {
      await this.client.messages.create({
        model: this.modelName,
        max_tokens: 10,
        messages: [{ role: 'user', content: 'ping' }],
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
    const inputTokens = Math.ceil(prompt.length / 4); // rough estimate
    return this.calculateCost(inputTokens, maxTokens);
  }

  getCapabilities(): ModelCapabilities {
    return {
      code: 0.90,
      text: 0.95,
      logic: 0.92,
      creative: 0.85,
      structure: 0.88,
    };
  }

  isConfigured(): boolean {
    return (this.client.apiKey?.length ?? 0) > 0;
  }

  private calculateCost(inputTokens: number, outputTokens: number): number {
    // Claude 3.5 Sonnet pricing: $3/M input, $15/M output
    const inputCost = (inputTokens / 1_000_000) * 3.0;
    const outputCost = (outputTokens / 1_000_000) * 15.0;
    return inputCost + outputCost;
  }
}
