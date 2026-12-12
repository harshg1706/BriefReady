import { z } from 'zod';

const deviceIdSchema = z
  .string({ required_error: 'X-Device-Id header is required.' })
  .trim()
  .uuid('X-Device-Id header must be a valid UUID.');

/**
 * Validates the X-Device-Id header on brief endpoints.
 * Note: This provides per-browser separation, not authentication.
 */
export function requireDeviceId(req, res, next) {
  const rawHeader = req.get('X-Device-Id');
  const parsed = deviceIdSchema.safeParse(rawHeader);

  if (!parsed.success) {
    return res.status(400).json({
      error: {
        code: 'INVALID_DEVICE_ID',
        message: parsed.error.errors[0]?.message || 'Invalid X-Device-Id header.',
      },
    });
  }

  req.deviceId = parsed.data;
  next();
}
