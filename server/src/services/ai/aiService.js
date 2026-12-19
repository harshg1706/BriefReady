import { env, hasConfiguredAiKey } from '../../config/env.js';
import { logger } from '../../config/logger.js';
import { AppError } from '../../middleware/errorHandler.js';
import {
  BRIEFREADY_SYSTEM_PROMPT,
  BRIEFBOT_SYSTEM_PROMPT,
  buildAnalyzePrompt,
  buildClarificationPrompt,
  buildRepairPrompt,
  buildChatPrompt,
} from '../../prompts/systemPrompts.js';
import { validateAndNormalizeAnalysis } from '../../schemas/analysisSchema.js';
import {
  buildServerDemoAnalysis,
  applyServerDemoClarifications,
} from './demoFallback.js';

const AI_REQUEST_TIMEOUT_MS = 30000;

async function fetchAiWithTimeout(url, options) {
  try {
    return await fetch(url, {
      ...options,
      signal: AbortSignal.timeout(AI_REQUEST_TIMEOUT_MS),
    });
  } catch (err) {
    if (err.name === 'TimeoutError' || err.name === 'AbortError') {
      throw new AppError(
        504,
        'AI_TIMEOUT',
        'The AI service took too long to respond. Your input is preserved—please retry.'
      );
    }
    throw new AppError(
      502,
      'AI_PROVIDER_ERROR',
      'Could not reach the AI service. Please retry in a moment.'
    );
  }
}

function extractJsonText(rawText) {
  if (!rawText || typeof rawText !== 'string') return '';
  const trimmed = rawText.trim();
  const fencedMatch = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  if (fencedMatch) return fencedMatch[1].trim();
  return trimmed;
}

async function handleProviderHttpError(provider, response) {
  const errBody = await response.json().catch(() => null);
  const errorType = errBody?.error?.type || '';
  const errorCode = errBody?.error?.code || errBody?.error?.status || '';

  logger.warn('AI provider returned non-OK status', {
    provider,
    status: response.status,
    errorType,
    errorCode,
  });

  if (response.status === 401 || response.status === 403) {
    throw new AppError(
      502,
      'AI_AUTH_ERROR',
      'AI provider rejected the configured API key (authentication failed). Check your key in server/.env.'
    );
  }

  if (response.status === 429) {
    const isQuota =
      errorType === 'insufficient_quota' ||
      errorCode === 'insufficient_quota' ||
      errorCode === 'credit_balance_exhausted';

    if (isQuota) {
      throw new AppError(
        429,
        'AI_QUOTA_EXCEEDED',
        'AI provider quota/credits are exhausted for the configured API key. Add billing credits or switch AI_PROVIDER.'
      );
    }

    throw new AppError(
      429,
      'AI_RATE_LIMITED',
      'AI provider rate limit reached. Please wait a moment and retry.'
    );
  }

  if (response.status === 400 || response.status === 404 || response.status === 422) {
    throw new AppError(
      502,
      'AI_REQUEST_ERROR',
      'AI provider rejected the request configuration (check the configured model name).'
    );
  }

  throw new AppError(502, 'AI_PROVIDER_ERROR', 'The AI service is temporarily unavailable. Please retry.');
}

async function callAnthropic(systemPrompt, userPrompt) {
  const response = await fetchAiWithTimeout('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': env.anthropicApiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: env.anthropicModel,
      max_tokens: 3000,
      temperature: 0.2,
      system: systemPrompt,
      messages: [{ role: 'user', content: userPrompt }],
    }),
  });

  if (!response.ok) {
    await handleProviderHttpError('anthropic', response);
  }

  const json = await response.json();
  return json?.content?.[0]?.text || '';
}

async function callOpenAICompatible({
  provider,
  endpointUrl,
  apiKey,
  model,
  systemPrompt,
  userPrompt,
}) {
  const response = await fetchAiWithTimeout(endpointUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.2,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
    }),
  });

  if (!response.ok) {
    await handleProviderHttpError(provider, response);
  }

  const json = await response.json();
  return json?.choices?.[0]?.message?.content || '';
}

async function callOpenAI(systemPrompt, userPrompt) {
  return callOpenAICompatible({
    provider: 'openai',
    endpointUrl: 'https://api.openai.com/v1/chat/completions',
    apiKey: env.openaiApiKey,
    model: env.openaiModel,
    systemPrompt,
    userPrompt,
  });
}

async function callAsiOne(systemPrompt, userPrompt) {
  return callOpenAICompatible({
    provider: 'asi1',
    endpointUrl: `${env.asiOneBaseUrl}/chat/completions`,
    apiKey: env.asiOneApiKey,
    model: env.asiOneModel,
    systemPrompt,
    userPrompt,
  });
}

async function callGemini(systemPrompt, userPrompt) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    env.geminiModel
  )}:generateContent?key=${encodeURIComponent(env.geminiApiKey)}`;

  const response = await fetchAiWithTimeout(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: {
        parts: [{ text: systemPrompt }],
      },
      contents: [
        {
          role: 'user',
          parts: [{ text: userPrompt }],
        },
      ],
      generationConfig: {
        temperature: 0.2,
        responseMimeType: 'application/json',
      },
    }),
  });

  if (!response.ok) {
    await handleProviderHttpError('gemini', response);
  }

  const json = await response.json();
  return json?.candidates?.[0]?.content?.parts?.[0]?.text || '';
}

async function invokeProvider(userPrompt, systemPrompt = BRIEFREADY_SYSTEM_PROMPT) {
  if (env.aiProvider === 'anthropic') {
    return callAnthropic(systemPrompt, userPrompt);
  }
  if (env.aiProvider === 'openai') {
    return callOpenAI(systemPrompt, userPrompt);
  }
  if (env.aiProvider === 'asi1') {
    return callAsiOne(systemPrompt, userPrompt);
  }
  return callGemini(systemPrompt, userPrompt);
}

/**
 * Calls the configured LLM, parses JSON, validates with ajv, and retries ONCE
 * with a repair prompt if parsing or validation fails.
 */
async function executeValidatedAiPipeline(userPrompt, rawText, requestId) {
  const attemptValidate = (rawResponse) => {
    const cleaned = extractJsonText(rawResponse);
    try {
      const parsed = JSON.parse(cleaned);
      return validateAndNormalizeAnalysis(parsed, rawText);
    } catch (err) {
      return { valid: false, errors: `Invalid JSON: ${err.message}`, data: null };
    }
  };

  const firstOutput = await invokeProvider(userPrompt);
  const firstCheck = attemptValidate(firstOutput);

  if (firstCheck.valid) {
    return firstCheck.data;
  }

  logger.warn('AI output failed validation; attempting single repair retry', {
    requestId,
    provider: env.aiProvider,
  });

  const repairPrompt = buildRepairPrompt(firstOutput, firstCheck.errors);
  const retryOutput = await invokeProvider(repairPrompt);
  const retryCheck = attemptValidate(retryOutput);

  if (retryCheck.valid) {
    return retryCheck.data;
  }

  logger.error('AI output failed validation after repair retry', {
    requestId,
    provider: env.aiProvider,
  });

  throw new AppError(
    502,
    'AI_OUTPUT_INVALID',
    'We could not structure the AI response cleanly. Please try again.'
  );
}

export const aiService = {
  isConfigured() {
    return hasConfiguredAiKey(env.aiProvider);
  },

  getProviderName() {
    return env.aiProvider;
  },

  async analyzeRequirements(rawText, requestId) {
    if (!this.isConfigured()) {
      logger.info('No LLM API key configured; returning labelled demo analysis', {
        requestId,
        provider: env.aiProvider,
      });
      return {
        isDemo: true,
        provider: 'demo',
        analysis: buildServerDemoAnalysis(rawText),
      };
    }

    const prompt = buildAnalyzePrompt(rawText);
    const analysis = await executeValidatedAiPipeline(prompt, rawText, requestId);

    return {
      isDemo: false,
      provider: env.aiProvider,
      analysis: { ...analysis, isDemo: false },
    };
  },

  async applyClarifications({ rawText, analysis, answers, requestId }) {
    if (!this.isConfigured()) {
      logger.info('No LLM API key configured; updating demo clarifications', {
        requestId,
        provider: env.aiProvider,
      });
      return {
        isDemo: true,
        provider: 'demo',
        analysis: applyServerDemoClarifications(analysis, answers),
      };
    }

    const prompt = buildClarificationPrompt(rawText, analysis, answers);
    const updated = await executeValidatedAiPipeline(prompt, rawText, requestId);

    return {
      isDemo: false,
      provider: env.aiProvider,
      analysis: { ...updated, isDemo: false },
    };
  },

  async chatWithBriefBot({ message, briefContext, history, currentStep, requestId }) {
    if (!this.isConfigured()) {
      logger.info('No LLM API key configured; returning labelled demo BriefBot reply', {
        requestId,
        provider: env.aiProvider,
      });
      return buildDemoChatResponse({ message, briefContext, currentStep });
    }

    const prompt = buildChatPrompt({ message, briefContext, history, currentStep });
    const rawOutput = await invokeProvider(prompt, BRIEFBOT_SYSTEM_PROMPT);
    const parsed = parseChatResponse(rawOutput, briefContext);

    return {
      isDemo: false,
      provider: env.aiProvider,
      reply: parsed.reply,
      suggestions: parsed.suggestions,
    };
  },
};

function sanitizeChatSuggestions(rawSuggestions, briefContext) {
  if (!Array.isArray(rawSuggestions) || !briefContext?.pendingQuestions?.length) {
    return [];
  }
  const validQuestionIds = new Set(
    briefContext.pendingQuestions.map((q) => q.id).filter(Boolean)
  );
  const seen = new Set();
  const clean = [];
  for (const item of rawSuggestions) {
    const qId = typeof item?.questionId === 'string' ? item.questionId.trim() : '';
    const opt = typeof item?.option === 'string' ? item.option.trim() : '';
    if (!qId || !opt || !validQuestionIds.has(qId)) continue;
    const dedupeKey = `${qId}::${opt.toLowerCase()}`;
    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);
    clean.push({ questionId: qId, option: opt.slice(0, 300) });
    if (clean.length >= 3) break;
  }
  return clean;
}

function parseChatResponse(rawOutput, briefContext) {
  const cleaned = extractJsonText(rawOutput);
  if (!cleaned) {
    throw new AppError(
      502,
      'AI_OUTPUT_INVALID',
      'BriefBot returned an empty response. Please try again.'
    );
  }
  try {
    const parsed = JSON.parse(cleaned);
    const reply =
      typeof parsed?.reply === 'string' && parsed.reply.trim()
        ? parsed.reply.trim()
        : '';
    if (!reply) {
      throw new Error('Missing reply string');
    }
    return {
      reply,
      suggestions: sanitizeChatSuggestions(parsed?.suggestions, briefContext),
    };
  } catch {
    return {
      reply: cleaned,
      suggestions: [],
    };
  }
}

function isOffTopicMessage(text) {
  const lower = text.toLowerCase();
  const offTopicSignals = [
    'weather',
    'recipe',
    'cook',
    'cricket',
    'football',
    'movie',
    'song',
    'poem',
    'joke',
    'stock price',
    'horoscope',
    'capital of',
  ];
  const briefSignals = [
    'brief',
    'client',
    'requirement',
    'scope',
    'deliverable',
    'missing',
    'unclear',
    'confirm',
    'pending',
    'question',
    'option',
    'timeline',
    'budget',
    'project',
    'clarif',
  ];
  return (
    offTopicSignals.some((w) => lower.includes(w)) &&
    !briefSignals.some((w) => lower.includes(w))
  );
}

function buildDemoChatResponse({ message, briefContext, currentStep }) {
  const prefix = 'Demo chatbot – no AI key configured';
  const lower = message.toLowerCase();

  if (isOffTopicMessage(message)) {
    return {
      isDemo: true,
      provider: 'demo',
      reply: `${prefix}. I can only help with your BriefReady project briefs—explaining requirements, spotting missing details, proposing clarification options, or wording questions for your client.`,
      suggestions: [],
    };
  }

  if (!briefContext) {
    return {
      isDemo: true,
      provider: 'demo',
      reply: `${prefix}. You are currently on the ${currentStep} screen with no active brief open. Open a brief from My Briefs or create a new one in Create New Brief, and I can explain its requirements, highlight missing details, or draft client questions.`,
      suggestions: [],
    };
  }

  const confirmed = briefContext.confirmed || [];
  const unclear = briefContext.unclear || [];
  const missing = briefContext.missing || [];
  const pendingQuestions = briefContext.pendingQuestions || [];

  if (lower.includes('suggest') || lower.includes('option')) {
    const firstPending = pendingQuestions[0];
    if (!firstPending) {
      return {
        isDemo: true,
        provider: 'demo',
        reply: `${prefix}. All clarification questions in "${briefContext.title || 'this brief'}" are already answered or none are pending right now.`,
        suggestions: [],
      };
    }

    const candidateOptions = (firstPending.options || [])
      .filter((opt) => opt && opt.toLowerCase() !== 'not sure')
      .slice(0, 2);
    const fallbackOptions =
      candidateOptions.length > 0
        ? candidateOptions
        : ['Clarify exact scope with client before quoting'];

    return {
      isDemo: true,
      provider: 'demo',
      reply: `${prefix}. For "${firstPending.text}", here are suggested options you can review and apply if they match your client's intent (nothing changes until you click Apply):`,
      suggestions: fallbackOptions.map((option) => ({
        questionId: firstPending.id,
        option,
      })),
    };
  }

  if (lower.includes('word') || lower.includes('client') || lower.includes('draft')) {
    const topItems = [
      ...pendingQuestions.slice(0, 3).map((q) => `- ${q.text}`),
      ...(pendingQuestions.length === 0
        ? missing.slice(0, 3).map((m) => `- Could you clarify: ${m.title}?`)
        : []),
    ];
    const bullets =
      topItems.length > 0
        ? topItems.join('\n')
        : '- Could you confirm your target launch timeline, budget range, and any must-have deliverables?';

    return {
      isDemo: true,
      provider: 'demo',
      reply: `${prefix}.\n\nHi! Thanks for sharing your project idea. Before we finalize the plan for "${briefContext.title || 'your project'}", could you confirm a few quick details?\n${bullets}\n\nOnce you confirm these, we can lock the deliverables and timeline.`,
      suggestions: [],
    };
  }

  if (
    lower.includes('missing') ||
    lower.includes('gap') ||
    lower.includes('deadline') ||
    lower.includes('budget')
  ) {
    const missingLines = missing.map(
      (m) => `• ${m.title}${m.why ? ` — ${m.why}` : ''}`
    );
    const unclearLines = unclear.map(
      (u) => `• ${u.title} (Unclear${u.reason ? `: ${u.reason}` : ''})`
    );
    const pendingLines = pendingQuestions.map((q) => `• Pending Q: ${q.text}`);

    const details = [...missingLines, ...unclearLines, ...pendingLines];
    if (details.length === 0) {
      return {
        isDemo: true,
        provider: 'demo',
        reply: `${prefix}. No missing or unclear items are currently flagged for "${briefContext.title || 'this brief'}". If any deadline or budget was not explicitly stated by the client, treat it as Not specified and confirm it before signing off.`,
        suggestions: [],
      };
    }

    return {
      isDemo: true,
      provider: 'demo',
      reply: `${prefix}. Items still missing or unresolved in "${briefContext.title || 'this brief'}" (unstated timelines or budgets are Not specified — ask the client):\n\n${details.slice(0, 8).join('\n')}`,
      suggestions: [],
    };
  }

  const confirmedSummary =
    confirmed.length > 0
      ? confirmed.slice(0, 4).map((c) => c.title).join(', ')
      : 'None confirmed yet';
  const unclearSummary =
    unclear.length > 0 ? unclear.slice(0, 3).map((u) => u.title).join(', ') : 'None';
  const missingSummary =
    missing.length > 0 ? missing.slice(0, 3).map((m) => m.title).join(', ') : 'None';

  return {
    isDemo: true,
    provider: 'demo',
    reply: `${prefix}. Here is a snapshot of "${briefContext.title || 'this brief'}" (step: ${currentStep}, completeness guide: ${briefContext.completenessPercentage ?? 0}%):\n\n• Confirmed (${confirmed.length}): ${confirmedSummary}\n• Unclear (${unclear.length}): ${unclearSummary}\n• Missing (${missing.length}): ${missingSummary}\n• Pending questions: ${pendingQuestions.length}\n\nAny timeline, budget, or requirement not in Confirmed is Not specified—confirm with your client before proceeding.`,
    suggestions: [],
  };
}
