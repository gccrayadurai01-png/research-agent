import crypto from 'crypto';

const ALGORITHM = 'aes-256-gcm';
const IV_LENGTH = 16;
const AUTH_TAG_LENGTH = 16;
const SALT_LENGTH = 64;

/**
 * Get encryption key from environment or derive from tenant
 * In production, use proper key management (AWS KMS, HashiCorp Vault, etc.)
 */
function getEncryptionKey(tenantId?: string): Buffer {
  const keyString = process.env.TENANT_DATA_KEY || process.env.ENCRYPTION_KEY || 'default-key-change-in-production';
  
  if (tenantId && process.env.USE_TENANT_SPECIFIC_KEYS === 'true') {
    // Derive tenant-specific key (simplified - use proper KDF in production)
    return crypto.pbkdf2Sync(keyString, tenantId, 100000, 32, 'sha256');
  }
  
  // Use fixed key (32 bytes for AES-256)
  return crypto.scryptSync(keyString, 'salt', 32);
}

/**
 * Encrypt email using AES-256-GCM
 */
export function encryptEmail(email: string, tenantId?: string): string {
  const key = getEncryptionKey(tenantId);
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
  
  let encrypted = cipher.update(email, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  
  const authTag = cipher.getAuthTag();
  
  // Return: iv:authTag:encrypted (all hex)
  return `${iv.toString('hex')}:${authTag.toString('hex')}:${encrypted}`;
}

/**
 * Decrypt email using AES-256-GCM
 */
export function decryptEmail(encryptedData: string, tenantId?: string): string {
  const key = getEncryptionKey(tenantId);
  const parts = encryptedData.split(':');
  
  if (parts.length !== 3) {
    throw new Error('Invalid encrypted data format');
  }
  
  const iv = Buffer.from(parts[0], 'hex');
  const authTag = Buffer.from(parts[1], 'hex');
  const encrypted = parts[2];
  
  const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
  decipher.setAuthTag(authTag);
  
  let decrypted = decipher.update(encrypted, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  
  return decrypted;
}

/**
 * Normalize email: lowercase + trim
 */
export function normalizeEmail(email: string): string {
  return email.toLowerCase().trim();
}

/**
 * Hash email using SHA-256
 */
export function hashEmail(email: string): string {
  return crypto.createHash('sha256').update(normalizeEmail(email)).digest('hex');
}
