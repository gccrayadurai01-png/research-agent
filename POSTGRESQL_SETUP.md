# PostgreSQL Setup Guide

The application has been migrated from MongoDB to PostgreSQL using Sequelize ORM.

## Prerequisites

1. **Install PostgreSQL**
   - Download and install PostgreSQL from https://www.postgresql.org/download/
   - Or use a cloud PostgreSQL service (AWS RDS, Heroku Postgres, etc.)

2. **Create Database**
   ```sql
   CREATE DATABASE research_agent;
   ```

## Configuration

Update your `.env` file with PostgreSQL connection details:

```env
# PostgreSQL Database
DB_NAME=research_agent
DB_USER=postgres
DB_PASSWORD=your_postgres_password
DB_HOST=localhost
DB_PORT=5432
```
   
## Setup Steps

1. **Install Dependencies** (if not already done)
   ```bash
   npm install
   ```

2. **Update .env file**
   - Copy `env.example` to `.env` if you haven't already
   - Update PostgreSQL connection details in `.env`

3. **Initialize Database**
   ```bash
   npm run init-data
   ```
   This will:
   - Create all necessary tables
   - Insert default ICP configuration
   - Insert default products (Cloudfuxe Manage, Cloudfuxe Migrate)
   - Insert default email templates

4. **Create Admin User**
   ```bash
   # Using PowerShell
   $body = @{
       email = "admin@example.com"
       password = "admin123"
       role = "admin"
   } | ConvertTo-Json
   
   Invoke-WebRequest -Uri "http://localhost:5000/api/auth/register" -Method POST -Body $body -ContentType "application/json"
   ```

5. **Start the Server**
   ```bash
   npm run dev
   ```

## Database Schema

The following tables will be created automatically:

- **users** - User accounts (email, password, role)
- **icps** - ICP configurations (job titles)
- **products** - Product information
- **email_templates** - Email templates for products

## Troubleshooting

### Connection Issues

1. **Check PostgreSQL is running**
   ```powershell
   Get-Service postgresql*
   ```

2. **Test connection**
   ```bash
   psql -U postgres -d research_agent
   ```

3. **Check connection string in .env**
   - Verify DB_NAME, DB_USER, DB_PASSWORD, DB_HOST, DB_PORT

4. **Common errors:**
   - "password authentication failed" - Check DB_PASSWORD in .env
   - "database does not exist" - Create database: `CREATE DATABASE research_agent;`
   - "connection refused" - Check PostgreSQL service is running

## Login Credentials

After creating the admin user:
- **Email:** admin@example.com
- **Password:** admin123

## Next Steps

1. Access the application at http://localhost:3000
2. Login with admin credentials
3. Configure ICP, products, and email templates in the Admin Panel
