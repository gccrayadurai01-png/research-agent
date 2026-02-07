import prisma from '../lib/prisma';
import crypto from 'crypto';

export interface AuditLogEntry {
  tenantId: string;
  userId: string;
  jobId?: number;
  provider: 'APOLLO' | 'OPENAI' | 'GEMINI';
  action: string;
  endpoint?: string;
  requestId?: string;
  consentFlag: boolean;
  payload: any; // Will be hashed
  errorCode?: string;
}

/**
 * Hash payload for audit log
 */
function hashPayload(payload: any): string {
  // Sort keys for consistent hashing
  const sorted = JSON.stringify(payload, Object.keys(payload).sort());
  return crypto.createHash('sha256').update(sorted).digest('hex');
}

/**
 * Create audit log entry
 */
export async function logAudit(entry: AuditLogEntry): Promise<void> {
  try {
    const fieldsSentHash = hashPayload(entry.payload);

    await prisma.auditLog.create({
      data: {
        tenantId: entry.tenantId,
        userId: entry.userId,
        jobId: entry.jobId,
        provider: entry.provider,
        action: entry.action,
        endpoint: entry.endpoint,
        requestId: entry.requestId || crypto.randomUUID(),
        consentFlag: entry.consentFlag,
        fieldsSentHash,
        errorCode: entry.errorCode
      }
    });
  } catch (error) {
    // Don't fail the request if audit logging fails, but log the error
    console.error('Audit logging failed:', error);
  }
}
