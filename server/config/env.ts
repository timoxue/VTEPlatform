// Centralized environment configuration
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

function getEnv(key: string, defaultValue?: string): string {
  const value = process.env[key];
  if (value === undefined) {
    if (defaultValue !== undefined) return defaultValue;
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
}

function getOptionalEnv(key: string, defaultValue?: string): string {
  return process.env[key] ?? defaultValue ?? '';
}

const jwtSecret = getEnv('JWT_SECRET', 'vte-dev-secret');
const nodeEnv = getOptionalEnv('NODE_ENV', 'development');

if (nodeEnv === 'production' && jwtSecret === 'vte-dev-secret') {
  console.error('FATAL: JWT_SECRET is using the insecure default value in production. Set a strong secret in .env');
  process.exit(1);
}

export const config = {
  server: {
    port: parseInt(getOptionalEnv('PORT', '3001')),
    nodeEnv,
    isProduction: () => nodeEnv === 'production',
  },
  database: {
    url: getOptionalEnv('DATABASE_URL', 'file:./dev.db'),
  },
  jwt: {
    secret: jwtSecret,
    expiresIn: getOptionalEnv('JWT_EXPIRES_IN', '7d'),
  },
  models: {
    anthropicApiKey: () => getOptionalEnv('ANTHROPIC_API_KEY', ''),
    openaiApiKey: () => getOptionalEnv('OPENAI_API_KEY', ''),
    openaiApiEndpoint: () => getOptionalEnv('OPENAI_API_ENDPOINT', 'https://api.openai.com/v1'),
    geminiApiKey: () => getOptionalEnv('GEMINI_API_KEY', ''),
    deepseekApiKey: () => getOptionalEnv('DEEPSEEK_API_KEY', ''),
    sedanceApiKey: () => getOptionalEnv('SEDANCE_API_KEY', ''),
    sedanceApiEndpoint: () => getOptionalEnv('SEDANCE_API_ENDPOINT', ''),
    ollamaBaseUrl: () => getOptionalEnv('OLLAMA_BASE_URL', 'http://localhost:11434'),
  },
  costLimits: {
    maxPerRequestUsd: parseFloat(getOptionalEnv('MAX_COST_PER_REQUEST_USD', '5')),
    monthlyLimitUsd: parseFloat(getOptionalEnv('MONTHLY_COST_LIMIT_USD', '500')),
  },
};

export default config;
