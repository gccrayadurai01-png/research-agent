# Create PostgreSQL Server in pgAdmin

## Step-by-Step Guide

### Step 1: Open pgAdmin
- Search for "pgAdmin" in Windows Start menu
- Open pgAdmin 4 (or your version)

### Step 2: Create New Server
1. In the left panel, right-click on **"Servers"**
2. Select **"Create"** → **"Server..."**

### Step 3: General Tab
- **Name**: `PostgreSQL` (or any name you prefer)
- Click **"Next"**

### Step 4: Connection Tab
Fill in the connection details:

- **Host name/address**: `localhost`
- **Port**: `5432`
- **Maintenance database**: `postgres`
- **Username**: `postgres`
- **Password**: (enter your PostgreSQL password)
  - Try: `postgres`, `admin`, `admin123`, `password`
  - Or the password you set during installation

### Step 5: Save
- Click **"Save"**
- If connection succeeds, you'll see the server in the left panel

### Step 6: Create Database (if needed)
1. Expand your server
2. Right-click on **"Databases"**
3. Select **"Create"** → **"Database..."**
4. **Database name**: `research_agent`
5. Click **"Save"**

## Troubleshooting

### If Connection Fails:

**Error: "password authentication failed"**
- The password is wrong
- Try common passwords: `postgres`, `admin`, `password`
- Or reset password (see below)

**Error: "Connection refused"**
- PostgreSQL service not running
- Start it: `Get-Service postgresql*` then `Start-Service postgresql-x64-17`

**Reset Password (if needed):**
1. Open Command Prompt as Administrator
2. Run:
   ```cmd
   cd "C:\Program Files\PostgreSQL\17\bin"
   .\psql -U postgres
   ```
3. Enter current password (try: `postgres`, `admin`)
4. Once connected:
   ```sql
   ALTER USER postgres PASSWORD 'admin123';
   \q
   ```
5. Use `admin123` in pgAdmin connection

## After Creating Server

1. **Create the database** (if it doesn't exist):
   - Right-click "Databases" → Create → Database
   - Name: `research_agent`

2. **Update your .env file**:
   ```env
   DB_NAME=research_agent
   DB_USER=postgres
   DB_PASSWORD=admin123  (or your password)
   DB_HOST=localhost
   DB_PORT=5432
   ```

3. **Restart your server** and try saving API keys again
