const { Sequelize } = require('sequelize');
const dotenv = require('dotenv');

dotenv.config();

console.log('Testing PostgreSQL connection...');
console.log('DB_USER:', process.env.DB_USER || 'postgres');
console.log('DB_HOST:', process.env.DB_HOST || 'localhost');
console.log('DB_PORT:', process.env.DB_PORT || 5432);
console.log('DB_PASSWORD:', process.env.DB_PASSWORD ? '***' : 'NOT SET');

const sequelize = new Sequelize(
  'postgres', // Connect to default postgres database
  process.env.DB_USER || 'postgres',
  process.env.DB_PASSWORD || 'postgres',
  {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    dialect: 'postgres',
    logging: false
  }
);

async function testConnection() {
  try {
    await sequelize.authenticate();
    console.log('\n✓ Connection successful!');
    console.log('Your PostgreSQL credentials are correct.');
    
    // List databases
    const [databases] = await sequelize.query("SELECT datname FROM pg_database WHERE datistemplate = false");
    console.log('\nAvailable databases:');
    databases.forEach(db => console.log(`  - ${db.datname}`));
    
    await sequelize.close();
    process.exit(0);
  } catch (error) {
    console.error('\n✗ Connection failed!');
    console.error('Error:', error.message);
    console.error('\nPlease check your .env file and update:');
    console.error('  DB_USER=postgres');
    console.error('  DB_PASSWORD=your_actual_password');
    console.error('\nTo find your password:');
    console.error('  1. Check pgAdmin (if installed)');
    console.error('  2. Try the password you set during PostgreSQL installation');
    console.error('  3. Common defaults: postgres, admin, password');
    process.exit(1);
  }
}

testConnection();
