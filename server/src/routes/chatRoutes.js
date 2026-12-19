import { Router } from 'express';
import { requireDeviceId } from '../middleware/deviceId.js';
import { chatRateLimiter } from '../middleware/rateLimiter.js';
import { postChatMessage } from '../controllers/chatController.js';

const router = Router();

router.use(requireDeviceId);
router.post('/', chatRateLimiter, postChatMessage);

export default router;
