// Base interface for all AI model adapters
// Each adapter implements this interface and is registered in the Model Gateway

export interface ModelCapabilities {
  code: number;      // 0-1: Code generation capability
  text: number;      // 0-1: Text/general reasoning
  logic: number;     // 0-1: Logical reasoning
  creative: number;  // 0-1: Creative generation
  structure: number; // 0-1: Structured output extraction
}

export interface ExecutionResult {
  content: string;
  usage: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
  latencyMs: number;
  costUsd: number;
  finishReason: string;
  raw?: unknown; // provider-specific raw response
}

export interface HealthStatus {
  status: 'healthy' | 'degraded' | 'unavailable';
  latencyMs: number | null;
  errorRate: number; // 0-1
  lastChecked: Date;
  errorMessage?: string;
}

export interface AdapterConfig {
  apiKey: string;
  apiEndpoint?: string; // custom endpoint (for proxy)
  modelName: string;
  maxTokens?: number;
  timeoutMs?: number;
}

export interface IModelAdapter {
  readonly provider: string;
  readonly modelName: string;

  /**
   * Execute a prompt and return the result
   */
  execute(prompt: string, options?: {
    systemPrompt?: string;
    temperature?: number;
    maxTokens?: number;
    stopSequences?: string[];
    stream?: boolean;
  }): Promise<ExecutionResult>;

  /**
   * Check health status of this model endpoint
   */
  healthCheck(): Promise<HealthStatus>;

  /**
   * Estimate cost for a given prompt (before execution)
   */
  estimateCost(prompt: string, maxTokens?: number): number;

  /**
   * Get the capabilities/capabilities profile of this model
   */
  getCapabilities(): ModelCapabilities;

  /**
   * Whether this adapter is properly configured (has API key, etc.)
   */
  isConfigured(): boolean;
}

// Domain tag -> capability weights for TAMS routing
export const DOMAIN_CAPABILITY_MAP: Record<string, keyof ModelCapabilities> = {
  'code': 'code',
  'programming': 'code',
  'debug': 'code',
  'refactor': 'code',
  'architecture': 'structure',
  'diagram': 'structure',
  'flowchart': 'structure',
  'presentation': 'creative',
  'ppt': 'creative',
  'creative': 'creative',
  'writing': 'text',
  'document': 'text',
  'report': 'text',
  'audit': 'logic',
  'analysis': 'logic',
  'reasoning': 'logic',
  'planning': 'logic',
  'extraction': 'structure',
  'summary': 'text',
  'translation': 'text',
  'safety': 'logic',    // EHS hazards
  'compliance': 'logic',
  'finance': 'logic',
  'risk': 'logic',
};

// Complexity to maxTokens mapping for estimation
export const COMPLEXITY_TOKENS: Record<number, { input: number; output: number }> = {
  1: { input: 500, output: 500 },
  2: { input: 1000, output: 1000 },
  3: { input: 2000, output: 2000 },
  4: { input: 4000, output: 3000 },
  5: { input: 8000, output: 4000 },
};
