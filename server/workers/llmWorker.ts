import { Worker, Job } from 'bullmq';
import IORedis from 'ioredis';
import prisma from '../lib/prisma';
import { openaiAdapter } from '../adapters/openaiAdapter';
import { geminiAdapter } from '../adapters/geminiAdapter';
import { sanitizeForLLM } from '../services/redactor';
import { validateLLMPayload } from '../services/piiGuard';
import { getTenantPolicy } from '../services/tenantPolicy';
import { logAudit } from '../services/auditLogger';
import crypto from 'crypto';

const connection = new IORedis({
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379'),
  password: process.env.REDIS_PASSWORD,
  maxRetriesPerRequest: null
});

interface LLMJobData {
  jobId: number;
  tenantId: string;
  userId: string;
  provider: 'OPENAI' | 'GEMINI';
  requestId: string;
}

export const llmWorker = new Worker<LLMJobData>(
  'llm_summary',
  async (job: Job<LLMJobData>) => {
    const { jobId, tenantId, userId, provider, requestId } = job.data;

    try {
      // Check tenant policy
      const policy = await getTenantPolicy(tenantId);
      if (!policy.allowLlm) {
        throw new Error('LLM not allowed for tenant');
      }

      // Get Apollo result (required)
      const apolloResult = await prisma.enrichResult.findFirst({
        where: {
          jobId,
          provider: 'APOLLO',
          status: 'COMPLETED'
        }
      });

      if (!apolloResult || !apolloResult.redactedJson) {
        throw new Error('Apollo result required');
      }

      // Sanitize data for LLM
      const sanitized = sanitizeForLLM(apolloResult.redactedJson);

      // Run PII guard
      const validation = validateLLMPayload(sanitized);
      if (!validation.valid) {
        // Block LLM call
        await prisma.enrichSummary.create({
          data: {
            jobId,
            provider,
            summaryText: '',
            status: 'PII_BLOCKED',
            provenanceJson: { error: validation.error } as any
          }
        });

        await logAudit({
          tenantId,
          userId,
          jobId,
          provider,
          action: 'SUMMARY',
          requestId,
          consentFlag: false,
          payload: sanitized,
          errorCode: 'PII_BLOCKED'
        });

        return { success: false, error: validation.error };
      }

      // Call LLM adapter
      let result;
      if (provider === 'OPENAI') {
        result = await openaiAdapter.generateSummary(sanitized);
      } else {
        result = await geminiAdapter.generateSummary(sanitized);
      }

      // Log audit
      const payloadHash = crypto.createHash('sha256')
        .update(JSON.stringify(sanitized))
        .digest('hex');

      await logAudit({
        tenantId,
        userId,
        jobId,
        provider,
        action: 'SUMMARY',
        requestId,
        consentFlag: false,
        payload: { jobId, payloadHash }
      });

      if (!result.success) {
        await prisma.enrichSummary.create({
          data: {
            jobId,
            provider,
            summaryText: '',
            status: 'FAILED',
            provenanceJson: { error: result.error } as any
          }
        });

        await logAudit({
          tenantId,
          userId,
          jobId,
          provider,
          action: 'SUMMARY',
          requestId,
          consentFlag: false,
          payload: { jobId },
          errorCode: result.error
        });

        return { success: false, error: result.error };
      }

      // Store summary
      await prisma.enrichSummary.create({
        data: {
          jobId,
          provider,
          summaryText: result.summary || '',
          status: 'COMPLETED',
          provenanceJson: {
            source: 'apollo_redacted',
            timestamp: new Date().toISOString()
          } as any
        }
      });

      return { success: true, summary: result.summary };
    } catch (error: any) {
      console.error('LLM worker error:', error);

      await prisma.enrichSummary.create({
        data: {
          jobId,
          provider,
          summaryText: '',
          status: 'FAILED',
          provenanceJson: { error: error.message } as any
        }
      });

      await logAudit({
        tenantId,
        userId,
        jobId,
        provider,
        action: 'SUMMARY',
        requestId,
        consentFlag: false,
        payload: { jobId },
        errorCode: error.message
      });

      throw error;
    }
  },
  {
    connection,
    concurrency: 3,
    limiter: {
      max: 5,
      duration: 60000 // 5 jobs per minute
    }
  }
);

llmWorker.on('completed', (job) => {
  console.log(`LLM job ${job.id} completed`);
});

llmWorker.on('failed', (job, err) => {
  console.error(`LLM job ${job?.id} failed:`, err);
});
