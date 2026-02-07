import express from 'express';
import rateLimit from 'express-rate-limit';
import * as enrichController from '../controllers/enrichController';
import { enrichAuth } from '../middleware/enrichAuth';

const router = express.Router();

// Apply auth middleware
router.use(enrichAuth);

// Rate limiting per tenant/user
const enrichLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 10, // 10 requests per minute
  keyGenerator: (req: any) => {
    return req.user?.tenantId || req.ip;
  },
  message: 'Too many requests, please try again later'
});

// Apply rate limiting to all routes
router.use(enrichLimiter);

// Routes
router.post('/jobs', enrichController.createJob);
router.get('/jobs/:jobId', enrichController.getJob);
router.post('/jobs/:jobId/apollo', enrichController.triggerApollo);
router.post('/jobs/:jobId/llm', enrichController.triggerLLM);
router.delete('/jobs/:jobId', enrichController.deleteJob);

export default router;
