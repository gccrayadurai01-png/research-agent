const express = require('express');
const router = express.Router();
const { authenticate, requireAdmin } = require('../middleware/auth');
const { ICP } = require('../models');
const apolloService = require('../services/apolloService');

// Get ICP contacts for a company
router.post('/contacts', authenticate, async (req, res) => {
  try {
    const { companyName } = req.body;

    if (!companyName) {
      return res.status(400).json({ error: 'Company name is required' });
    }

    // Get active ICP configuration
    const icpConfig = await ICP.findOne({ where: { isActive: true } });
    if (!icpConfig || !icpConfig.jobTitles || icpConfig.jobTitles.length === 0) {
      return res.status(404).json({ error: 'ICP configuration not found' });
    }

    const contacts = await apolloService.getICPContacts(
      companyName,
      icpConfig.jobTitles,
      5
    );

    res.json({ contacts, count: contacts.length });
  } catch (error) {
    console.error('Get ICP contacts error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get ICP configuration (admin only)
router.get('/config', authenticate, requireAdmin, async (req, res) => {
  try {
    let icpConfig = await ICP.findOne({ where: { isActive: true } });
    if (!icpConfig) {
      // Create default ICP if none exists
      icpConfig = await ICP.create({
        jobTitles: [
          'IT Manager',
          'System Admin',
          'Infrastructure Manager',
          'Head of IT',
          'CIO',
          'Cloud Architect'
        ]
      });
      return res.json(icpConfig);
    }
    res.json(icpConfig);
  } catch (error) {
    console.error('Get ICP config error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Update ICP configuration (admin only)
router.put('/config', authenticate, requireAdmin, async (req, res) => {
  try {
    const { jobTitles } = req.body;

    if (!jobTitles || !Array.isArray(jobTitles)) {
      return res.status(400).json({ error: 'Job titles array is required' });
    }

    // Deactivate old ICP
    await ICP.update({ isActive: false }, { where: { isActive: true } });

    // Create new active ICP
    const newICP = await ICP.create({
      jobTitles,
      updatedBy: req.user.userId
    });

    res.json(newICP);
  } catch (error) {
    console.error('Update ICP config error:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
