import { aiService } from '../services/ai/aiService.js';
import { chatRequestSchema } from '../validators/briefValidators.js';
import { AppError } from '../middleware/errorHandler.js';

export async function postChatMessage(req, res, next) {
  try {
    const parsed = chatRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(
        400,
        'VALIDATION_ERROR',
        parsed.error.errors[0]?.message || 'Invalid chat request payload.'
      );
    }

    const { message, briefContext, history, currentStep } = parsed.data;
    const result = await aiService.chatWithBriefBot({
      message,
      briefContext,
      history: history.slice(-10),
      currentStep,
      requestId: req.requestId,
    });

    res.status(200).json({
      reply: result.reply,
      suggestions: result.suggestions || [],
      meta: {
        isDemo: Boolean(result.isDemo),
        provider: result.provider,
        requestId: req.requestId,
      },
    });
  } catch (err) {
    next(err);
  }
}
