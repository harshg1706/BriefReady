import dotenv from 'dotenv';

dotenv.config();

const DEFAULT_ORIGINS = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:5175',
  'http://127.0.0.1:5175',
];

function parseCorsOrigins(raw) {
  if (!raw || !raw.trim()) return DEFAULT_ORIGINS;
  return raw
    .split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean);
}

function isPlaceholderKey(key) {
  if (!key || !key.trim()) return true;
  const normalized = key.trim().toLowerCase();
  return (
    normalized.startsWith('your_') ||
    normalized.includes('placeholder') ||
    normalized === 'changeme'
  );
}

const aiProviderRaw = (process.env.AI_PROVIDER || 'gemini').toLowerCase();
const aiProvider = ['anthropic', 'openai', 'gemini', 'asi1'].includes(aiProviderRaw)
  ? aiProviderRaw
  : 'gemini';

const rawAsiOneBaseUrl = (process.env.ASI_ONE_BASE_URL || 'https://api.asi1.ai/v1').trim();
const asiOneBaseUrl = (rawAsiOneBaseUrl || 'https://api.asi1.ai/v1').replace(/\/+$/, '');

export const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  corsOrigins: parseCorsOrigins(process.env.CORS_ORIGIN),
  mongodbUri: process.env.MONGODB_URI || '',
  aiProvider,
  anthropicApiKey: isPlaceholderKey(process.env.ANTHROPIC_API_KEY)
    ? ''
    : process.env.ANTHROPIC_API_KEY.trim(),
  anthropicModel: process.env.ANTHROPIC_MODEL || 'claude-3-5-sonnet-latest',
  openaiApiKey: isPlaceholderKey(process.env.OPENAI_API_KEY)
    ? ''
    : process.env.OPENAI_API_KEY.trim(),
  openaiModel: process.env.OPENAI_MODEL || 'gpt-4o-mini',
  geminiApiKey: isPlaceholderKey(process.env.GEMINI_API_KEY)
    ? ''
    : process.env.GEMINI_API_KEY.trim(),
  geminiModel: process.env.GEMINI_MODEL || 'gemini-2.0-flash',
  asiOneApiKey: isPlaceholderKey(process.env.ASI_ONE_API_KEY)
    ? ''
    : process.env.ASI_ONE_API_KEY.trim(),
  asiOneBaseUrl,
  asiOneModel: (process.env.ASI_ONE_MODEL || 'asi1-mini').trim() || 'asi1-mini',
};

export function hasConfiguredAiKey(provider = env.aiProvider) {
  if (provider === 'anthropic') return Boolean(env.anthropicApiKey);
  if (provider === 'openai') return Boolean(env.openaiApiKey);
  if (provider === 'gemini') return Boolean(env.geminiApiKey);
  if (provider === 'asi1') return Boolean(env.asiOneApiKey);
  return false;
}
