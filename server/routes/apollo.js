const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const apolloService = require('../services/apolloService');

/**
 * Test Apollo API connection
 */
router.post('/test', authenticate, async (req, res) => {
  try {
    const { email } = req.body;
    
    if (!email) {
      return res.status(400).json({ error: 'Email is required for testing' });
    }

    // Test API key by making a simple call
    const apiKey = await apolloService.getApiKey();
    
    if (!apiKey) {
      return res.status(400).json({ 
        error: 'Apollo API key not configured',
        message: 'Please add your Apollo API key in Admin Panel → API Keys or set APOLLO_API_KEY in .env'
      });
    }

    // Try to verify the email
    const result = await apolloService.verifyEmail(email);
    
    res.json({
      success: true,
      message: 'Apollo API is connected and working!',
      apiKeyConfigured: true,
      testResult: result
    });
  } catch (error) {
    console.error('Apollo test error:', error);
    res.status(500).json({ 
      error: 'Apollo API test failed',
      message: error.message,
      details: error.response?.data || 'Check your API key and Apollo account status'
    });
  }
});

/**
 * Get Apollo API status
 */
router.get('/status', authenticate, async (req, res) => {
  try {
    const apiKey = await apolloService.getApiKey();
    
    res.json({
      configured: !!apiKey,
      source: apiKey ? 'database' : 'environment',
      message: apiKey 
        ? 'Apollo API key is configured' 
        : 'Apollo API key not found. Add it in Admin Panel → API Keys or set APOLLO_API_KEY in .env'
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
