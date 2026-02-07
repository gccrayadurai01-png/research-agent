import { ApiKey } from '../models';
import crypto from 'crypto';

// Helper to decrypt API keys
const decrypt = (encrypted: string): string => {
  return Buffer.from(encrypted, 'base64').toString('utf8');
};

/**
 * Get API key value by key name
 * Falls back to environment variable if not in database
 */
export async function getApiKey(keyName: string): Promise<string | null> {
  try {
    // Try database first (if using Sequelize models)
    try {
      const { ApiKey: ApiKeyModel } = require('../models');
      const key = await ApiKeyModel.findOne({
        where: { keyName, isActive: true }
      });
      
      if (key && key.keyValue) {
        return decrypt(key.keyValue);
      }
    } catch (dbError) {
      // Database model not available, fall through to env
    }
    
    // Fallback to environment variable
    return process.env[keyName] || null;
  } catch (error) {
    console.error(`Error fetching API key ${keyName}:`, error);
    // Fallback to environment variable
    return process.env[keyName] || null;
  }
}
