import { Router } from 'express';
import { requireDeviceId } from '../middleware/deviceId.js';
import { analyzeRateLimiter } from '../middleware/rateLimiter.js';
import {
  analyzeBrief,
  submitClarifications,
  listBriefs,
  createBrief,
  getBriefById,
  updateBriefById,
  deleteBriefById,
  clearDeviceBriefs,
} from '../controllers/briefController.js';

const router = Router();

router.use(requireDeviceId);

router.post('/analyze', analyzeRateLimiter, analyzeBrief);
router.post('/clarifications', analyzeRateLimiter, submitClarifications);

router.get('/', listBriefs);
router.post('/', createBrief);
router.delete('/', clearDeviceBriefs);
router.get('/:id', getBriefById);
router.put('/:id', updateBriefById);
router.delete('/:id', deleteBriefById);

export default router;
