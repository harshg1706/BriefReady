import { z } from 'zod';

export const analyzeRequestSchema = z.object({
  rawText: z
    .string({ required_error: 'rawText is required.' })
    .trim()
    .min(10, 'Client request must be at least 10 characters.')
    .max(5000, 'Client request cannot exceed 5000 characters.'),
});

export const clarificationAnswerItemSchema = z.object({
  questionId: z.string().min(1),
  questionText: z.string().optional(),
  relatedRequirementId: z.string().optional(),
  answer: z.string().max(1000).nullable(),
  status: z.enum(['pending', 'answered']),
  answeredBy: z.enum(['client']).nullable().optional(),
});

export const clarificationsRequestSchema = z.object({
  briefId: z.string().optional(),
  rawText: z.string().trim().min(10).max(5000),
  analysis: z.object({}).passthrough(),
  answers: z.array(clarificationAnswerItemSchema),
});

export const listBriefsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(25),
  search: z.string().max(120).optional(),
  status: z.enum(['all', 'pending', 'completed']).optional().default('all'),
  dateFilter: z.enum(['all', 'today', '7d', '30d']).optional().default('all'),
});

export const briefUpsertSchema = z.object({
  id: z.string().min(1).max(120).optional(),
  title: z.string().trim().min(1).max(200),
  rawText: z.string().min(1).max(5000),
  status: z.enum(['pending', 'completed']).optional().default('pending'),
  currentStep: z.string().max(40).optional().default('analyze'),
  completedSteps: z.array(z.string().max(40)).optional().default(['input', 'analyze']),
  provider: z.string().max(40).optional().default('demo'),
  analysis: z.object({}).passthrough(),
  briefSections: z.object({}).passthrough().optional(),
});

export const briefIdParamSchema = z.object({
  id: z.string().trim().min(1).max(120),
});

const chatBriefItemSchema = z
  .object({
    id: z.string().max(120).optional(),
    title: z.string().max(300).optional(),
    description: z.string().max(1000).optional(),
    reason: z.string().max(1000).optional(),
    why: z.string().max(1000).optional(),
  })
  .passthrough();

const chatPendingQuestionSchema = z
  .object({
    id: z.string().min(1).max(120),
    text: z.string().max(600),
    options: z.array(z.string().max(300)).max(10).optional().default([]),
  })
  .passthrough();

export const chatRequestSchema = z.object({
  message: z
    .string({ required_error: 'Message is required.' })
    .trim()
    .min(1, 'Please enter a message.')
    .max(1500, 'Message cannot exceed 1500 characters.'),
  currentStep: z.string().trim().max(40).optional().default('dashboard'),
  history: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        content: z.string().max(2000),
      })
    )
    .max(10, 'History is capped at the last 10 messages.')
    .optional()
    .default([]),
  briefContext: z
    .object({
      id: z.string().max(120).optional(),
      title: z.string().max(200).optional(),
      rawText: z.string().max(5000).optional(),
      completenessPercentage: z.number().min(0).max(100).optional(),
      confirmed: z.array(chatBriefItemSchema).max(60).optional().default([]),
      unclear: z.array(chatBriefItemSchema).max(60).optional().default([]),
      missing: z.array(chatBriefItemSchema).max(60).optional().default([]),
      pendingQuestions: z.array(chatPendingQuestionSchema).max(40).optional().default([]),
    })
    .nullable()
    .optional()
    .default(null),
});
