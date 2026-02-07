import { Worker, Job } from 'bullmq';
import IORedis from 'ioredis';
import prisma from '../lib/prisma';
import { decryptEmail } from '../services/emailCrypto';
import { apolloAdapter } from '../adapters/apolloAdapter';
import { redactApolloResponse } from '../services/redactor';
import { getTenantPolicy } from '../services/tenantPolicy';
import { logAudit } from '../services/auditLogger';
import { llmQueue } from './queues';
import crypto from 'crypto';

const connection = new IORedis({
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379'),
  password: process.env.REDIS_PASSWORD,
  maxRetriesPerRequest: null
});

interface ApolloJobData {
  jobId: number;
  tenantId: string;
  userId: string;
  requestId: string;
  consent: boolean;
}

export const apolloWorker = new Worker<ApolloJobData>(
  'apollo_lookup',
  async (job: Job<ApolloJobData>) => {
    const { jobId, tenantId, userId, requestId, consent } = job.data;

    try {
      // Verify consent
      if (!consent) {
        throw new Error('Consent required for Apollo lookup');
      }

      // Check tenant policy
      const policy = await getTenantPolicy(tenantId);
      if (!policy.allowApollo) {
        throw new Error('Apollo not allowed for tenant');
      }

      // Get job
      const enrichJob = await prisma.enrichJob.findUnique({
        where: { id: jobId }
      });

      if (!enrichJob) {
        throw new Error('Job not found');
      }

      // Update status
      await prisma.enrichResult.updateMany({
        where: {
          jobId,
          provider: 'APOLLO'
        },
        data: {
          status: 'PENDING'
        }
      });

      // Decrypt email (only for Apollo call)
      const email = decryptEmail(enrichJob.emailEncrypted, tenantId);

      // Call Apollo
      const result = await apolloAdapter.lookupByEmail(email);

      // Log audit with payload hash (includes email)
      const payloadHash = crypto.createHash('sha256')
        .update(JSON.stringify({ email, jobId }))
        .digest('hex');

      await logAudit({
        tenantId,
        userId,
        jobId,
        provider: 'APOLLO',
        action: 'LOOKUP',
        endpoint: 'apollo.io/v1/mixed_people/search',
        requestId,
        consentFlag: true,
        payload: { emailHash: enrichJob.emailHash, payloadHash }
      });

      if (!result.success) {
        // Update status to failed
        await prisma.enrichResult.updateMany({
          where: {
            jobId,
            provider: 'APOLLO'
          },
          data: {
            status: 'FAILED',
            errorMessage: result.error
          }
        });

        await logAudit({
          tenantId,
          userId,
          jobId,
          provider: 'APOLLO',
          action: 'LOOKUP',
          endpoint: 'apollo.io/v1/mixed_people/search',
          requestId,
          consentFlag: true,
          payload: { emailHash: enrichJob.emailHash },
          errorCode: 'APOLLO_ERROR'
        });

        return { success: false, error: result.error };
      }

      // Redact response (remove all PII)
      const redacted = redactApolloResponse(result.data);

      // Store redacted result
      await prisma.enrichResult.updateMany({
        where: {
          jobId,
          provider: 'APOLLO'
        },
        data: {
          status: 'COMPLETED',
          redactedJson: redacted as any
        }
      });

      // Auto-trigger LLM summaries if allowed
      if (policy.allowLlm && policy.allowLlmAuto) {
        // Enqueue both LLM jobs
        const llmRequestId = crypto.randomUUID();
        
        await llmQueue.add('llm_summary', {
          jobId,
          tenantId,
          userId,
          provider: 'OPENAI',
          requestId: llmRequestId
        });

        await llmQueue.add('llm_summary', {
          jobId,
          tenantId,
          userId,
          provider: 'GEMINI',
          requestId: crypto.randomUUID()
        });
      }

      return { success: true, redacted };
    } catch (error: any) {
      console.error('Apollo worker error:', error);

      // Update status to failed
      await prisma.enrichResult.updateMany({
        where: {
          jobId,
          provider: 'APOLLO'
        },
        data: {
          status: 'FAILED',
          errorMessage: error.message
        }
      });

      await logAudit({
        tenantId,
        userId,
        jobId,
        provider: 'APOLLO',
        action: 'LOOKUP',
        requestId,
        consentFlag: consent,
        payload: { jobId },
        errorCode: error.message
      });

      throw error;
    }
  },
  {
    connection,
    concurrency: 5,
    limiter: {
      max: 10,
      duration: 60000 // 10 jobs per minute
    }
  }
);

apolloWorker.on('completed', (job) => {
  console.log(`Apollo job ${job.id} completed`);
});

apolloWorker.on('failed', (job, err) => {
  console.error(`Apollo job ${job?.id} failed:`, err);
});
