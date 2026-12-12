import Ajv from 'ajv';

const ajv = new Ajv({ allErrors: true, removeAdditional: false });

export const analysisJsonSchema = {
  type: 'object',
  additionalProperties: true,
  required: [
    'projectTitle',
    'summary',
    'projectType',
    'confirmed',
    'unclear',
    'missing',
    'scopeWarnings',
    'vagueTerms',
    'clarificationQuestions',
    'deliverables',
    'completeness',
  ],
  properties: {
    projectTitle: { type: 'string', minLength: 1 },
    summary: { type: 'string', minLength: 1 },
    projectType: { type: 'string', minLength: 1 },
    confirmed: {
      type: 'array',
      items: {
        type: 'object',
        required: ['id', 'title', 'description', 'status', 'sourceQuote'],
        properties: {
          id: { type: 'string', minLength: 1 },
          title: { type: 'string', minLength: 1 },
          description: { type: 'string' },
          status: { type: 'string', const: 'confirmed' },
          sourceQuote: { type: 'string' },
          answeredByClient: { type: 'boolean' },
        },
      },
    },
    unclear: {
      type: 'array',
      items: {
        type: 'object',
        required: ['id', 'title', 'description', 'status', 'sourceQuote', 'reason'],
        properties: {
          id: { type: 'string', minLength: 1 },
          title: { type: 'string', minLength: 1 },
          description: { type: 'string' },
          status: { type: 'string', const: 'unclear' },
          sourceQuote: { type: 'string' },
          reason: { type: 'string' },
        },
      },
    },
    missing: {
      type: 'array',
      items: {
        type: 'object',
        required: ['id', 'title', 'description', 'status', 'why'],
        properties: {
          id: { type: 'string', minLength: 1 },
          title: { type: 'string', minLength: 1 },
          description: { type: 'string' },
          status: { type: 'string', const: 'missing' },
          why: { type: 'string' },
        },
      },
    },
    scopeWarnings: {
      type: 'array',
      items: {
        type: 'object',
        required: ['id', 'message', 'reason', 'severity'],
        properties: {
          id: { type: 'string', minLength: 1 },
          message: { type: 'string', minLength: 1 },
          reason: { type: 'string', minLength: 1 },
          severity: { type: 'string', enum: ['low', 'medium', 'high'] },
        },
      },
    },
    vagueTerms: {
      type: 'array',
      items: { type: 'string' },
    },
    clarificationQuestions: {
      type: 'array',
      items: {
        type: 'object',
        required: [
          'id',
          'relatedRequirementId',
          'text',
          'options',
          'answer',
          'status',
          'answeredBy',
        ],
        properties: {
          id: { type: 'string', minLength: 1 },
          relatedRequirementId: { type: 'string' },
          text: { type: 'string', minLength: 1 },
          options: {
            type: 'array',
            items: { type: 'string' },
          },
          answer: { type: ['string', 'null'] },
          status: { type: 'string', enum: ['pending', 'answered'] },
          answeredBy: { type: ['string', 'null'], enum: ['client', null] },
        },
      },
    },
    deliverables: {
      type: 'array',
      items: {
        type: 'object',
        required: ['id', 'title', 'source', 'approved'],
        properties: {
          id: { type: 'string', minLength: 1 },
          title: { type: 'string', minLength: 1 },
          source: { type: 'string', enum: ['confirmed', 'ai_suggestion'] },
          approved: { type: 'boolean' },
        },
      },
    },
    completeness: {
      type: 'object',
      required: ['percentage', 'explanation'],
      properties: {
        percentage: { type: 'number', minimum: 0, maximum: 100 },
        explanation: { type: 'string', minLength: 1 },
      },
    },
  },
};

const validateFn = ajv.compile(analysisJsonSchema);

/**
 * Validates against ajv JSON Schema and enforces sourceQuote & pending integrity.
 */
export function validateAndNormalizeAnalysis(candidate, rawText) {
  const valid = validateFn(candidate);
  if (!valid) {
    const errors = (validateFn.errors || [])
      .map((e) => `${e.instancePath || '/'} ${e.message}`)
      .join('; ');
    return { valid: false, errors, data: null };
  }

  const normalizedRaw = typeof rawText === 'string' ? rawText : '';

  // Enforce exact substring rule on sourceQuote: drop fabricated quotes
  const enforceQuote = (quote) => {
    if (!quote || typeof quote !== 'string') return '';
    return normalizedRaw.includes(quote) ? quote : '';
  };

  const normalized = {
    ...candidate,
    confirmed: candidate.confirmed.map((item) => ({
      ...item,
      sourceQuote: enforceQuote(item.sourceQuote),
    })),
    unclear: candidate.unclear.map((item) => ({
      ...item,
      sourceQuote: enforceQuote(item.sourceQuote),
    })),
    vagueTerms: candidate.vagueTerms.filter(
      (term) => typeof term === 'string' && term.trim() && normalizedRaw.toLowerCase().includes(term.toLowerCase())
    ),
    clarificationQuestions: candidate.clarificationQuestions.map((q) => {
      const isAnswered = q.status === 'answered' && typeof q.answer === 'string' && q.answer.trim().length > 0;
      return {
        ...q,
        answer: isAnswered ? q.answer.trim() : null,
        status: isAnswered ? 'answered' : 'pending',
        answeredBy: isAnswered ? 'client' : null,
      };
    }),
    deliverables: candidate.deliverables.map((d) => ({
      ...d,
      approved: d.source === 'ai_suggestion' ? Boolean(d.approved) : true,
    })),
    completeness: {
      ...candidate.completeness,
      percentage: Math.round(Math.max(0, Math.min(100, candidate.completeness.percentage))),
    },
  };

  return { valid: true, errors: null, data: normalized };
}
