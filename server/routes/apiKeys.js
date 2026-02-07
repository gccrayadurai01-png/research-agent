const express = require('express');
const router = express.Router();
const { authenticate, requireAdmin } = require('../middleware/auth');
const { ApiKey } = require('../models');
const crypto = require('crypto');

// Helper function to encrypt/decrypt API keys (simple base64 for now, can be enhanced)
const encrypt = (text) => {
  // In production, use proper encryption
  return Buffer.from(text).toString('base64');
};

const decrypt = (encrypted) => {
  return Buffer.from(encrypted, 'base64').toString('utf8');
};

// Get all API keys
router.get('/', authenticate, requireAdmin, async (req, res) => {
  try {
    const keys = await ApiKey.findAll({
      where: { isActive: true },
      attributes: ['id', 'keyName', 'displayName', 'description', 'isActive', 'createdAt', 'updatedAt']
    });
    
    // Return keys without values for security (or with masked values)
    const safeKeys = keys.map(key => ({
      ...key.toJSON(),
      keyValue: key.keyValue ? '••••••••' : null,
      hasValue: !!key.keyValue
    }));
    
    res.json(safeKeys);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get specific API key (for editing)
router.get('/:keyName', authenticate, requireAdmin, async (req, res) => {
  try {
    const key = await ApiKey.findOne({
      where: { keyName: req.params.keyName, isActive: true }
    });
    
    if (!key) {
      return res.status(404).json({ error: 'API key not found' });
    }
    
    // Return with decrypted value
    res.json({
      ...key.toJSON(),
      keyValue: key.keyValue ? decrypt(key.keyValue) : ''
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create or update API key
router.post('/', authenticate, requireAdmin, async (req, res) => {
  try {
    const { keyName, displayName, keyValue, description } = req.body;

    if (!keyName || !displayName || !keyValue) {
      return res.status(400).json({ 
        error: 'keyName, displayName, and keyValue are required' 
      });
    }

    // Encrypt the key value
    const encryptedValue = encrypt(keyValue);

    const [apiKey, created] = await ApiKey.findOrCreate({
      where: { keyName },
      defaults: {
        keyName,
        displayName,
        keyValue: encryptedValue,
        description: description || '',
        isActive: true
      }
    });

    if (!created) {
      await apiKey.update({
        displayName,
        keyValue: encryptedValue,
        description: description || ''
      });
    }

    res.json({
      id: apiKey.id,
      keyName: apiKey.keyName,
      displayName: apiKey.displayName,
      description: apiKey.description,
      hasValue: true,
      message: created ? 'API key created successfully' : 'API key updated successfully'
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete API key (soft delete)
router.delete('/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    await ApiKey.update(
      { isActive: false },
      { where: { id: req.params.id } }
    );
    res.json({ message: 'API key deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get API key value for use in services (internal use)
router.get('/value/:keyName', authenticate, async (req, res) => {
  try {
    const key = await ApiKey.findOne({
      where: { keyName: req.params.keyName, isActive: true }
    });
    
    if (!key) {
      return res.status(404).json({ error: 'API key not found' });
    }
    
    // Return decrypted value
    res.json({ value: decrypt(key.keyValue) });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
