const { Sequelize } = require('sequelize');
const readline = require('readline');
const dotenv = require('dotenv');
const fs = require('fs');

dotenv.config();

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function question(query) {
  return new Promise(resolve => rl.question(query, resolve));
}

async function setupServer() {
  console.log('=== PostgreSQL Server Setup ===\n');
  
  try {
    // Get server details
    const host = await question('PostgreSQL Host [localhost]: ') || 'localhost';
    const port = await question('PostgreSQL Port [5432]: ') || '5432';
    const user = await question('PostgreSQL User [postgres]: ') || 'postgres';
    const password = await question('PostgreSQL Password: ');
    const dbName = await question('Database Name [research_agent]: ') || 'research_agent';
    
    if (!password) {
      console.error('\nError: Password is required!');
      rl.close();
      process.exit(1);
    }

    console.log('\nTesting connection...');
    
    // Test connection
    const testSequelize = new Sequelize(
      'postgres', // Connect to default postgres database first
      user,
      password,
      {
        host,
        port: parseInt(port),
        dialect: 'postgres',
        logging: false
      }
    );

    await testSequelize.authenticate();
    console.log('✓ Connection successful!');

    // Check if database exists
    const [databases] = await testSequelize.query(
      `SELECT 1 FROM pg_database WHERE datname = '${dbName}'`
    );

    if (databases.length > 0) {
      console.log(`\nDatabase "${dbName}" already exists.`);
      const recreate = await question('Do you want to recreate it? (y/N): ');
      if (recreate.toLowerCase() === 'y') {
        await testSequelize.query(`DROP DATABASE ${dbName}`);
        console.log(`✓ Dropped existing database "${dbName}"`);
      } else {
        console.log('Keeping existing database.');
        await testSequelize.close();
        rl.close();
        process.exit(0);
      }
    }

    // Create database
    await testSequelize.query(`CREATE DATABASE ${dbName}`);
    console.log(`✓ Database "${dbName}" created successfully!`);

    await testSequelize.close();

    // Update .env file
    console.log('\nUpdating .env file...');
    let envContent = '';
    if (fs.existsSync('.env')) {
      envContent = fs.readFileSync('.env', 'utf8');
    }

    // Remove old database config
    envContent = envContent.replace(/# PostgreSQL Database[\s\S]*?DB_PORT=\d+/g, '');
    envContent = envContent.replace(/DB_NAME=.*\n/g, '');
    envContent = envContent.replace(/DB_USER=.*\n/g, '');
    envContent = envContent.replace(/DB_PASSWORD=.*\n/g, '');
    envContent = envContent.replace(/DB_HOST=.*\n/g, '');
    envContent = envContent.replace(/DB_PORT=.*\n/g, '');

    // Add new database config
    const dbConfig = `# PostgreSQL Database
DB_NAME=${dbName}
DB_USER=${user}
DB_PASSWORD=${password}
DB_HOST=${host}
DB_PORT=${port}
`;

    // Find where to insert (after NODE_ENV or at the beginning)
    if (envContent.includes('NODE_ENV=')) {
      envContent = envContent.replace(/(NODE_ENV=.*\n)/, `$1\n${dbConfig}`);
    } else {
      envContent = dbConfig + '\n' + envContent;
    }

    fs.writeFileSync('.env', envContent);
    console.log('✓ .env file updated!');

    console.log('\n=== Setup Complete ===');
    console.log('\nNext steps:');
    console.log('1. Run: npm run init-data');
    console.log('2. Create admin user via API');
    console.log('3. Start server: npm run dev');

    rl.close();
    process.exit(0);
  } catch (error) {
    console.error('\n✗ Error:', error.message);
    console.error('\nPlease check:');
    console.error('1. PostgreSQL is installed and running');
    console.error('2. The credentials are correct');
    console.error('3. The postgres user has permission to create databases');
    rl.close();
    process.exit(1);
  }
}

setupServer();
