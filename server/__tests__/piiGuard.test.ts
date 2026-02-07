import { checkPII, validateLLMPayload } from '../services/piiGuard';

describe('PII Guard', () => {
  describe('checkPII', () => {
    it('should block payloads with email', () => {
      const payload = { data: 'Contact us at test@example.com' };
      const result = checkPII(payload);
      expect(result.blocked).toBe(true);
      expect(result.reasons).toContain('EMAIL_DETECTED');
    });

    it('should block payloads with phone', () => {
      const payload = { phone: '123-456-7890' };
      const result = checkPII(payload);
      expect(result.blocked).toBe(true);
      expect(result.reasons).toContain('PHONE_DETECTED');
    });

    it('should block payloads with URLs', () => {
      const payload = { website: 'https://example.com' };
      const result = checkPII(payload);
      expect(result.blocked).toBe(true);
      expect(result.reasons).toContain('URL_DETECTED');
    });

    it('should allow safe payloads', () => {
      const payload = {
        companyName: 'Acme Corp',
        industry: 'Technology',
        companySize: '100-500'
      };
      const result = checkPII(payload);
      expect(result.blocked).toBe(false);
    });
  });

  describe('validateLLMPayload', () => {
    it('should reject payloads with PII', () => {
      const payload = { email: 'test@example.com' };
      const result = validateLLMPayload(payload);
      expect(result.valid).toBe(false);
      expect(result.error).toContain('EMAIL_DETECTED');
    });

    it('should accept safe payloads', () => {
      const payload = { companyName: 'Acme Corp', industry: 'Tech' };
      const result = validateLLMPayload(payload);
      expect(result.valid).toBe(true);
    });
  });
});
