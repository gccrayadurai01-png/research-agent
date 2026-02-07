# Create New PostgreSQL Database

## Step 1: Access PostgreSQL

You have several options to create the database:

### Option A: Using pgAdmin (GUI - Easiest)
1. Open **pgAdmin** (if installed)
2. Connect to your PostgreSQL server
3. Right-click on "Databases" → "Create" → "Database"
4. Name: `research_agent`
5. Click "Save"

### Option B: Using Command Line (psql)
1. Open **Command Prompt** or **PowerShell**
2. Navigate to PostgreSQL bin directory (if not in PATH):
   ```cmd
   cd "C:\Program Files\PostgreSQL\[VERSION]\bin"
   ```
3. Connect to PostgreSQL:
   ```cmd
   psql -U postgres
   ```
4. Enter your PostgreSQL password when prompted
5. Create the database:
   ```sql
   CREATE DATABASE research_agent;
   ```
6. Verify it was created:
   ```sql
   \l
   ```
7. Exit:
   ```sql
   \q
   ```

### Option C: Using SQL Script
1. Open `create-database.sql` in a text editor
2. Copy the SQL commands
3. Run them in pgAdmin Query Tool or psql

## Step 2: Update .env File

After creating the database, make sure your `.env` file has:

```env
DB_NAME=research_agent
DB_USER=postgres
DB_PASSWORD=your_postgres_password
DB_HOST=localhost
DB_PORT=5432
```

## Step 3: Initialize the Database

Run the initialization script to create tables and insert default data:

```bash
npm run init-data
```

## Step 4: Create Admin User

```powershell
$body = @{
    email = "admin@example.com"
    password = "admin123"
    role = "admin"
} | ConvertTo-Json

Invoke-WebRequest -Uri "http://localhost:5000/api/auth/register" -Method POST -Body $body -ContentType "application/json"
```

## Troubleshooting

### If PostgreSQL is not installed:
1. Download from: https://www.postgresql.org/download/windows/
2. Install PostgreSQL
3. Remember the password you set during installation
4. Use that password in your `.env` file

### If you forgot the password:
1. Open pgAdmin
2. Right-click on PostgreSQL server → Properties
3. Check Connection tab for password
4. Or reset it using the command line method above

### If connection still fails:
- Verify PostgreSQL service is running
- Check firewall settings
- Verify the password in `.env` matches your PostgreSQL password
