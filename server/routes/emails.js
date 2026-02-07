const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { EmailTemplate, Product } = require('../models');
const emailService = require('../services/emailService');

// Generate personalized email
router.post('/generate', authenticate, async (req, res) => {
  try {
    const { contactData, companyData, productName } = req.body;

    if (!contactData || !companyData || !productName) {
      return res.status(400).json({ 
        error: 'Contact data, company data, and product name are required' 
      });
    }

    // Get email template for the product
    const template = await EmailTemplate.findOne({ 
      where: { 
        productName,
        isActive: true 
      }
    });

    if (!template) {
      return res.status(404).json({ 
        error: `Email template not found for ${productName}` 
      });
    }

    // Get product data
    const product = await Product.findOne({ where: { name: productName } });
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    // Generate personalized email
    const email = emailService.generatePersonalizedEmail(
      template,
      contactData,
      companyData,
      product
    );

    res.json(email);
  } catch (error) {
    console.error('Generate email error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Send email
router.post('/send', authenticate, async (req, res) => {
  try {
    const { to, subject, body, html } = req.body;

    if (!to || !subject || !body) {
      return res.status(400).json({ 
        error: 'To, subject, and body are required' 
      });
    }

    const result = await emailService.sendEmail({
      to,
      subject,
      text: body,
      html: html || body
    });

    res.json(result);
  } catch (error) {
    console.error('Send email error:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
