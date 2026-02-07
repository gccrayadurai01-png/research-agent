const sequelize = require('../config/database');
const User = require('./User')(sequelize);
const ICP = require('./ICP')(sequelize);
const Product = require('./Product')(sequelize);
const EmailTemplate = require('./EmailTemplate')(sequelize);
const ApiKey = require('./ApiKey')(sequelize);

// Define associations if needed
// User.hasMany(ICP, { foreignKey: 'updatedBy', as: 'icpUpdates' });

const db = {
  sequelize,
  Sequelize: require('sequelize'),
  User,
  ICP,
  Product,
  EmailTemplate,
  ApiKey
};

module.exports = db;
