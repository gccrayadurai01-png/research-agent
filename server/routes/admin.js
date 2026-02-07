const express = require('express');
const router = express.Router();
const { authenticate, requireAdmin } = require('../middleware/auth');
const { Product, EmailTemplate } = require('../models');

// Product Management

// Get all products
router.get('/products', authenticate, requireAdmin, async (req, res) => {
  try {
    const products = await Product.findAll();
    res.json(products);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create or update product
router.post('/products', authenticate, requireAdmin, async (req, res) => {
  try {
    const { name, displayName, description, features, useCases } = req.body;

    if (!name || !displayName || !description) {
      return res.status(400).json({ 
        error: 'Name, displayName, and description are required' 
      });
    }

    const [product, created] = await Product.findOrCreate({
      where: { name },
      defaults: {
        name,
        displayName,
        description,
        features: features || [],
        useCases: useCases || []
      }
    });

    if (!created) {
      await product.update({
        displayName,
        description,
        features: features || [],
        useCases: useCases || []
      });
    }

    res.json(product);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete product
router.delete('/products/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    await Product.destroy({ where: { id: req.params.id } });
    res.json({ message: 'Product deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Email Template Management

// Get all email templates
router.get('/templates', authenticate, requireAdmin, async (req, res) => {
  try {
    const templates = await EmailTemplate.findAll();
    res.json(templates);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get template by product
router.get('/templates/:productName', authenticate, requireAdmin, async (req, res) => {
  try {
    const template = await EmailTemplate.findOne({ 
      where: { 
        productName: req.params.productName,
        isActive: true 
      }
    });
    res.json(template);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create or update email template
router.post('/templates', authenticate, requireAdmin, async (req, res) => {
  try {
    const { productName, subject, body, variables } = req.body;

    if (!productName || !subject || !body) {
      return res.status(400).json({ 
        error: 'ProductName, subject, and body are required' 
      });
    }

    // Deactivate old template for this product
    await EmailTemplate.update(
      { isActive: false },
      { where: { productName, isActive: true } }
    );

    // Create new active template
    const template = await EmailTemplate.create({
      productName,
      subject,
      body,
      variables: variables || [],
      isActive: true
    });

    res.json(template);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete email template
router.delete('/templates/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    await EmailTemplate.destroy({ where: { id: req.params.id } });
    res.json({ message: 'Template deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
