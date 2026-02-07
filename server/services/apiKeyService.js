const { ApiKey } = require('../models');
const crypto = require('crypto');

// Helper to decrypt API keys
const decrypt = (encrypted) => {
  return Buffer.from(encrypted, 'base64').toString('utf8');
};

// Get API key value by key name
async function getApiKey(keyName) {
  try {
    // Try database first
    const { ApiKey } = require('../models');
    const key = await ApiKey.findOne({
      where: { keyName, isActive: true }
    });
    
    if (key && key.keyValue) {
      return decrypt(key.keyValue);
    }
    
    // Fallback to environment variable
    return process.env[keyName] || null;
  } catch (error) {
    console.error(`Error fetching API key ${keyName}:`, error);
    // Fallback to environment variable
    return process.env[keyName] || null;
  }
}

module.exports = { getApiKey };
