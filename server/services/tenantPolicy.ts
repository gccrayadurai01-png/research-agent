import prisma from '../lib/prisma';

export interface TenantPolicy {
  tenantId: string;
  allowApollo: boolean;
  allowLlm: boolean;
  allowLlmAuto: boolean;
}

/**
 * Get tenant policy (with defaults)
 */
export async function getTenantPolicy(tenantId: string): Promise<TenantPolicy> {
  const policy = await prisma.tenantPolicy.findUnique({
    where: { tenantId }
  });

  if (policy) {
    return {
      tenantId: policy.tenantId,
      allowApollo: policy.allowApollo,
      allowLlm: policy.allowLlm,
      allowLlmAuto: policy.allowLlmAuto
    };
  }

  // Return defaults if no policy exists
  return {
    tenantId,
    allowApollo: false,
    allowLlm: false,
    allowLlmAuto: true
  };
}

/**
 * Create or update tenant policy
 */
export async function setTenantPolicy(policy: TenantPolicy): Promise<void> {
  await prisma.tenantPolicy.upsert({
    where: { tenantId: policy.tenantId },
    update: {
      allowApollo: policy.allowApollo,
      allowLlm: policy.allowLlm,
      allowLlmAuto: policy.allowLlmAuto
    },
    create: policy
  });
}
