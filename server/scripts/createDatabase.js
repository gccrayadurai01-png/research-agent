const { Sequelize } = require('sequelize');
const dotenv = require('dotenv');

dotenv.config();

// Connect to default postgres database to create our database
const sequelize = new Sequelize(
  'postgres', // Connect to default postgres database
  process.env.DB_USER || 'postgres',
  process.env.DB_PASSWORD || 'postgres',
  {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    dialect: 'postgres',
    logging: console.log
  }
);

async function createDatabase() {
  try {
    await sequelize.authenticate();
    console.log('Connected to PostgreSQL');

    const dbName = process.env.DB_NAME || 'research_agent';
    
    // Check if database exists
    const [results] = await sequelize.query(
      `SELECT 1 FROM pg_database WHERE datname = '${dbName}'`
    );

    if (results.length > 0) {
      console.log(`Database "${dbName}" already exists.`);
    } else {
      // Create database
      await sequelize.query(`CREATE DATABASE ${dbName}`);
      console.log(`✓ Database "${dbName}" created successfully!`);
    }

    await sequelize.close();
    process.exit(0);
  } catch (error) {
    console.error('Error creating database:', error.message);
    console.error('\nPlease make sure:');
    console.error('1. PostgreSQL is installed and running');
    console.error('2. Your .env file has the correct DB_USER and DB_PASSWORD');
    console.error('3. The postgres user has permission to create databases');
    process.exit(1);
  }
}

createDatabase();
