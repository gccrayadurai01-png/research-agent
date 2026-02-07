const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const db = require('./models');

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/contacts', require('./routes/contacts'));
app.use('/api/companies', require('./routes/companies'));
app.use('/api/icp', require('./routes/icp'));
app.use('/api/emails', require('./routes/emails'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/api-keys', require('./routes/apiKeys'));
app.use('/api/apollo', require('./routes/apollo'));

// Enrichment routes (TypeScript - requires ts-node or compilation)
// For now, comment out if TypeScript not set up
// Uncomment after running: npm install -g ts-node && npm install ts-node --save-dev
// Then use: node -r ts-node/register server/index.js
// Or compile TypeScript first: npx tsc
try {
  // Try to load compiled JavaScript version first
  const enrichRouter = require('./routes/enrich');
  app.use('/api/enrich', enrichRouter.default || enrichRouter);
} catch (err) {
  console.warn('Enrichment routes not available. TypeScript needs to be compiled or ts-node installed.');
  console.warn('Error:', err.message);
}

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Research Agent API is running' });
});

// Database connection
db.sequelize.authenticate()
  .then(() => {
    console.log('PostgreSQL connected');
    // Sync database (create tables if they don't exist)
    return db.sequelize.sync({ alter: false });
  })
  .then(() => {
    console.log('Database synced');
  })
  .catch(err => {
    console.error('Database connection error:', err);
  });

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
