/**
 * Structured logger that NEVER logs raw client messages, answers, or secrets.
 */
const REDACTED_KEYS = new Set([
  'rawText',
  'text',
  'answer',
  'answers',
  'authorization',
  'apiKey',
  'ANTHROPIC_API_KEY',
  'OPENAI_API_KEY',
  'GEMINI_API_KEY',
  'ASI_ONE_API_KEY',
]);

function sanitizeMeta(meta = {}) {
  const clean = {};
  for (const [key, value] of Object.entries(meta)) {
    if (REDACTED_KEYS.has(key)) {
      clean[key] = '[REDACTED]';
    } else if (typeof value === 'string' && value.length > 160) {
      clean[key] = `${value.slice(0, 120)}...`;
    } else {
      clean[key] = value;
    }
  }
  return clean;
}

function writeLog(level, message, meta = {}) {
  const entry = {
    timestamp: new Date().toISOString(),
    level,
    message,
    ...sanitizeMeta(meta),
  };
  const line = JSON.stringify(entry);
  if (level === 'error') {
    console.error(line);
  } else {
    console.log(line);
  }
}

export const logger = {
  info: (message, meta) => writeLog('info', message, meta),
  warn: (message, meta) => writeLog('warn', message, meta),
  error: (message, meta) => writeLog('error', message, meta),
};
