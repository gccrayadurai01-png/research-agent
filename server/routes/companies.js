const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const apolloService = require('../services/apolloService');

// Get company information
router.post('/info', authenticate, async (req, res) => {
  try {
    const { companyName } = req.body;

    if (!companyName) {
      return res.status(400).json({ error: 'Company name is required' });
    }

    const companyInfo = await apolloService.getCompanyInfo(companyName);
    res.json(companyInfo);
  } catch (error) {
    console.error('Get company info error:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
