import { normalizeEmail, hashEmail, encryptEmail, decryptEmail } from '../services/emailCrypto';

describe('Email Crypto Service', () => {
  describe('normalizeEmail', () => {
    it('should lowercase and trim email', () => {
      expect(normalizeEmail('  Test@Example.COM  ')).toBe('test@example.com');
      expect(normalizeEmail('USER@DOMAIN.COM')).toBe('user@domain.com');
    });
  });

  describe('hashEmail', () => {
    it('should produce consistent hash', () => {
      const hash1 = hashEmail('test@example.com');
      const hash2 = hashEmail('test@example.com');
      expect(hash1).toBe(hash2);
      expect(hash1).toHaveLength(64); // SHA-256 hex
    });

    it('should produce different hash for different emails', () => {
      const hash1 = hashEmail('test1@example.com');
      const hash2 = hashEmail('test2@example.com');
      expect(hash1).not.toBe(hash2);
    });
  });

  describe('encryptEmail / decryptEmail', () => {
    it('should encrypt and decrypt email correctly', () => {
      const email = 'test@example.com';
      const tenantId = 'tenant123';
      
      const encrypted = encryptEmail(email, tenantId);
      expect(encrypted).not.toContain(email);
      expect(encrypted).toContain(':'); // Format: iv:authTag:encrypted
      
      const decrypted = decryptEmail(encrypted, tenantId);
      expect(decrypted).toBe(email);
    });

    it('should produce different encrypted values for same email', () => {
      const email = 'test@example.com';
      const encrypted1 = encryptEmail(email);
      const encrypted2 = encryptEmail(email);
      expect(encrypted1).not.toBe(encrypted2); // Different IVs
    });
  });
});
