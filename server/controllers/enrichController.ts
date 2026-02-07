import { Request, Response } from 'express';
import prisma from '../lib/prisma';
import { normalizeEmail, hashEmail, encryptEmail } from '../services/emailCrypto';
import { getTenantPolicy } from '../services/tenantPolicy';
import { logAudit } from '../services/auditLogger';
import { apolloQueue, llmQueue } from '../workers/queues';
import { z } from 'zod';
import crypto from 'crypto';

// Zod schemas for validation
const createJobSchema = z.object({
  email: z.string().email().min(1).max(255)
});

const apolloConsentSchema = z.object({
  consent: z.literal(true)
});

const llmRequestSchema = z.object({
  provider: z.enum(['openai', 'gemini'])
});

// Extend Express Request to include user
interface AuthRequest extends Request {
  user?: {
    id: string;
    tenantId: string;
    role: string;
  };
}

/**
 * POST /api/enrich/jobs
 * Create enrichment job
 */
export async function createJob(req: AuthRequest, res: Response) {
  try {
    const user = req.user;
    if (!user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // Validate input
    const { email } = createJobSchema.parse(req.body);
    const normalized = normalizeEmail(email);
    const emailHash = hashEmail(normalized);
    const emailEncrypted = encryptEmail(normalized, user.tenantId);

    // Check if job already exists
    const existing = await prisma.enrichJob.findFirst({
      where: {
        tenantId: user.tenantId,
        emailHash,
        status: { not: 'DELETED' }
      }
    });

    if (existing) {
      // Return existing job
      const results = await prisma.enrichResult.findMany({
        where: { jobId: existing.id }
      });
      const summaries = await prisma.enrichSummary.findMany({
        where: { jobId: existing.id }
      });

      return res.json({
        jobId: existing.id,
        status: existing.status,
        statuses: {
          apollo: results.find(r => r.provider === 'APOLLO')?.status || 'NOT_STARTED',
          openai: summaries.find(s => s.provider === 'OPENAI')?.status || 'NOT_STARTED',
          gemini: summaries.find(s => s.provider === 'GEMINI')?.status || 'NOT_STARTED'
        }
      });
    }

    // Create new job
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 30); // 30 days TTL

    const job = await prisma.enrichJob.create({
      data: {
        tenantId: user.tenantId,
        userId: user.id,
        emailHash,
        emailEncrypted,
        status: 'CREATED',
        expiresAt,
        results: {
          create: [
            { provider: 'APOLLO', status: 'NOT_STARTED' },
            { provider: 'OPENAI', status: 'NOT_STARTED' },
            { provider: 'GEMINI', status: 'NOT_STARTED' }
          ]
        }
      },
      include: {
        results: true
      }
    });

    res.status(201).json({
      jobId: job.id,
      status: job.status,
      statuses: {
        apollo: 'NOT_STARTED',
        openai: 'NOT_STARTED',
        gemini: 'NOT_STARTED'
      }
    });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Invalid input', details: error.errors });
    }
    console.error('Create job error:', error);
    res.status(500).json({ error: 'Failed to create job' });
  }
}

/**
 * GET /api/enrich/jobs/:jobId
 * Get job status and results (no PII)
 */
export async function getJob(req: AuthRequest, res: Response) {
  try {
    const user = req.user;
    if (!user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const jobId = parseInt(req.params.jobId);
    if (isNaN(jobId)) {
      return res.status(400).json({ error: 'Invalid job ID' });
    }

    const job = await prisma.enrichJob.findFirst({
      where: {
        id: jobId,
        tenantId: user.tenantId
      },
      include: {
        results: true,
        summaries: true
      }
    });

    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }

    // Return job without PII
    res.json({
      jobId: job.id,
      status: job.status,
      createdAt: job.createdAt,
      expiresAt: job.expiresAt,
      results: job.results.map(r => ({
        provider: r.provider,
        status: r.status,
        redactedJson: r.redactedJson,
        errorMessage: r.errorMessage,
        updatedAt: r.updatedAt
      })),
      summaries: job.summaries.map(s => ({
        provider: s.provider,
        summaryText: s.summaryText,
        status: s.status,
        updatedAt: s.updatedAt
      }))
    });
  } catch (error) {
    console.error('Get job error:', error);
    res.status(500).json({ error: 'Failed to get job' });
  }
}

/**
 * POST /api/enrich/jobs/:jobId/apollo
 * Trigger Apollo lookup (requires consent)
 */
export async function triggerApollo(req: AuthRequest, res: Response) {
  try {
    const user = req.user;
    if (!user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // Validate consent
    const { consent } = apolloConsentSchema.parse(req.body);
    if (!consent) {
      return res.status(400).json({ error: 'Consent required' });
    }

    // Check tenant policy
    const policy = await getTenantPolicy(user.tenantId);
    if (!policy.allowApollo) {
      return res.status(403).json({ error: 'Apollo not allowed for this tenant' });
    }

    const jobId = parseInt(req.params.jobId);
    if (isNaN(jobId)) {
      return res.status(400).json({ error: 'Invalid job ID' });
    }

    const job = await prisma.enrichJob.findFirst({
      where: {
        id: jobId,
        tenantId: user.tenantId
      }
    });

    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }

    // Update result status
    await prisma.enrichResult.updateMany({
      where: {
        jobId,
        provider: 'APOLLO'
      },
      data: {
        status: 'PENDING'
      }
    });

    // Enqueue Apollo job
    const requestId = crypto.randomUUID();
    await apolloQueue.add('apollo_lookup', {
      jobId,
      tenantId: user.tenantId,
      userId: user.id,
      requestId,
      consent: true
    }, {
      attempts: 3,
      backoff: {
        type: 'exponential',
        delay: 2000
      }
    });

    // Log audit
    await logAudit({
      tenantId: user.tenantId,
      userId: user.id,
      jobId,
      provider: 'APOLLO',
      action: 'LOOKUP',
      endpoint: '/api/enrich/jobs/:jobId/apollo',
      requestId,
      consentFlag: true,
      payload: { jobId, emailHash: job.emailHash }
    });

    res.status(202).json({
      message: 'Apollo lookup queued',
      requestId
    });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Invalid input', details: error.errors });
    }
    console.error('Trigger Apollo error:', error);
    res.status(500).json({ error: 'Failed to trigger Apollo lookup' });
  }
}

/**
 * POST /api/enrich/jobs/:jobId/llm
 * Trigger LLM summary (manual)
 */
export async function triggerLLM(req: AuthRequest, res: Response) {
  try {
    const user = req.user;
    if (!user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // Validate input
    const { provider } = llmRequestSchema.parse(req.body);

    // Check tenant policy
    const policy = await getTenantPolicy(user.tenantId);
    if (!policy.allowLlm) {
      return res.status(403).json({ error: 'LLM not allowed for this tenant' });
    }

    const jobId = parseInt(req.params.jobId);
    if (isNaN(jobId)) {
      return res.status(400).json({ error: 'Invalid job ID' });
    }

    // Check if Apollo result exists
    const apolloResult = await prisma.enrichResult.findFirst({
      where: {
        jobId,
        provider: 'APOLLO',
        status: 'COMPLETED'
      }
    });

    if (!apolloResult || !apolloResult.redactedJson) {
      return res.status(400).json({ error: 'Apollo result required before LLM summary' });
    }

    // Enqueue LLM job
    const requestId = crypto.randomUUID();
    await llmQueue.add('llm_summary', {
      jobId,
      tenantId: user.tenantId,
      userId: user.id,
      provider: provider.toUpperCase(),
      requestId
    }, {
      attempts: 3,
      backoff: {
        type: 'exponential',
        delay: 2000
      }
    });

    // Log audit
    await logAudit({
      tenantId: user.tenantId,
      userId: user.id,
      jobId,
      provider: provider.toUpperCase() as 'OPENAI' | 'GEMINI',
      action: 'SUMMARY',
      endpoint: '/api/enrich/jobs/:jobId/llm',
      requestId,
      consentFlag: false,
      payload: { jobId, provider }
    });

    res.status(202).json({
      message: `${provider} summary queued`,
      requestId
    });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Invalid input', details: error.errors });
    }
    console.error('Trigger LLM error:', error);
    res.status(500).json({ error: 'Failed to trigger LLM summary' });
  }
}

/**
 * DELETE /api/enrich/jobs/:jobId
 * Purge job and all related data
 */
export async function deleteJob(req: AuthRequest, res: Response) {
  try {
    const user = req.user;
    if (!user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const jobId = parseInt(req.params.jobId);
    if (isNaN(jobId)) {
      return res.status(400).json({ error: 'Invalid job ID' });
    }

    // Verify ownership
    const job = await prisma.enrichJob.findFirst({
      where: {
        id: jobId,
        tenantId: user.tenantId
      }
    });

    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }

    // Delete job (cascade will delete results, summaries, audit logs)
    await prisma.enrichJob.delete({
      where: { id: jobId }
    });

    res.json({ message: 'Job deleted successfully' });
  } catch (error) {
    console.error('Delete job error:', error);
    res.status(500).json({ error: 'Failed to delete job' });
  }
}
