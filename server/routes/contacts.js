const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const apolloService = require('../services/apolloService');

// Verify email and get contact info
router.post('/verify', authenticate, async (req, res) => {
  try {
    const { email, isBusiness } = req.body;

    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }

    if (!isBusiness) {
      return res.json({
        verified: false,
        message: 'Personal email - business data not available'
      });
    }

    // Verify email with Apollo
    const verification = await apolloService.verifyEmail(email);
    
    if (!verification.verified) {
      return res.json({
        verified: false,
        message: 'Email not found in Apollo database. This email may not be in Apollo\'s records, or it might be a personal email address. Try a different business email address.',
        suggestion: 'Try searching for a known business email address, or search by company name instead.'
      });
    }

    // Get detailed contact information
    const contactInfo = await apolloService.getContactInfo(email);

    res.json({
      verified: true,
      contact: contactInfo
    });
  } catch (error) {
    console.error('Contact verification error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get contact information
router.post('/info', authenticate, async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }

    const contactInfo = await apolloService.getContactInfo(email);
    res.json(contactInfo);
  } catch (error) {
    console.error('Get contact info error:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
