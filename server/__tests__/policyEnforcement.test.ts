import { getTenantPolicy } from '../services/tenantPolicy';
import prisma from '../lib/prisma';

// Mock Prisma
jest.mock('../lib/prisma', () => ({
  tenantPolicy: {
    findUnique: jest.fn()
  }
}));

describe('Tenant Policy Enforcement', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should return defaults when no policy exists', async () => {
    (prisma.tenantPolicy.findUnique as jest.Mock).mockResolvedValue(null);
    
    const policy = await getTenantPolicy('tenant1');
    
    expect(policy.allowApollo).toBe(false);
    expect(policy.allowLlm).toBe(false);
    expect(policy.allowLlmAuto).toBe(true);
  });

  it('should return stored policy when exists', async () => {
    (prisma.tenantPolicy.findUnique as jest.Mock).mockResolvedValue({
      tenantId: 'tenant1',
      allowApollo: true,
      allowLlm: true,
      allowLlmAuto: false
    });
    
    const policy = await getTenantPolicy('tenant1');
    
    expect(policy.allowApollo).toBe(true);
    expect(policy.allowLlm).toBe(true);
    expect(policy.allowLlmAuto).toBe(false);
  });
});
