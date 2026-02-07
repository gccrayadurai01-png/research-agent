import { redactApolloResponse, sanitizeForLLM } from '../services/redactor';

describe('Redactor Service', () => {
  describe('redactApolloResponse', () => {
    it('should remove PII and keep only safe fields', () => {
      const rawResponse = {
        person: {
          first_name: 'John',
          last_name: 'Doe',
          email: 'john@example.com',
          phone_numbers: [{ raw_number: '1234567890' }],
          linkedin_url: 'https://linkedin.com/in/johndoe',
          title: 'Software Engineer',
          department: 'Engineering',
          organization: {
            name: 'Acme Corp',
            website_url: 'https://acme.com',
            industry: 'Technology',
            city: 'San Francisco',
            state: 'CA',
            country: 'USA'
          }
        }
      };

      const redacted = redactApolloResponse(rawResponse);

      // Should NOT contain PII
      expect(redacted).not.toHaveProperty('email');
      expect(redacted).not.toHaveProperty('phone');
      expect(redacted).not.toHaveProperty('linkedinUrl');
      expect(redacted).not.toHaveProperty('firstName');
      expect(redacted).not.toHaveProperty('lastName');

      // Should contain safe fields
      expect(redacted.companyName).toBe('Acme Corp');
      expect(redacted.jobTitle).toBe('Software Engineer');
      expect(redacted.companyIndustry).toBe('Technology');
    });

    it('should handle missing fields gracefully', () => {
      const redacted = redactApolloResponse({});
      expect(redacted).toEqual({ dataSource: 'apollo' });
    });
  });

  describe('sanitizeForLLM', () => {
    it('should redact email patterns', () => {
      const data = { description: 'Contact us at support@example.com' };
      const sanitized = sanitizeForLLM(data);
      expect(sanitized.description).toBe('[REDACTED_EMAIL]');
    });

    it('should redact phone patterns', () => {
      const data = { phone: '123-456-7890' };
      const sanitized = sanitizeForLLM(data);
      expect(sanitized.phone).toBe('[REDACTED_PHONE]');
    });

    it('should redact URL patterns', () => {
      const data = { website: 'https://example.com' };
      const sanitized = sanitizeForLLM(data);
      expect(sanitized.website).toBe('[REDACTED_URL]');
    });

    it('should preserve safe data', () => {
      const data = { companyName: 'Acme Corp', industry: 'Technology' };
      const sanitized = sanitizeForLLM(data);
      expect(sanitized.companyName).toBe('Acme Corp');
      expect(sanitized.industry).toBe('Technology');
    });
  });
});
