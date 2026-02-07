# Setup New PostgreSQL Server

## Step 1: Create New PostgreSQL Server (if needed)

If you removed the server, you may need to:

### Option A: Reinstall PostgreSQL
1. Download PostgreSQL from: https://www.postgresql.org/download/windows/
2. Run the installer
3. **Remember the password you set for the postgres user**
4. Complete the installation

### Option B: Create New Server in pgAdmin
1. Open **pgAdmin**
2. Right-click on "Servers" → "Create" → "Server"
3. Fill in:
   - **Name**: PostgreSQL (or any name)
   - **Host**: localhost
   - **Port**: 5432
   - **Username**: postgres
   - **Password**: (the password you set)
4. Click "Save"

## Step 2: Configure Your .env File

Update your `.env` file with the new server credentials:

```env
# PostgreSQL Database
DB_NAME=research_agent
DB_USER=postgres
DB_PASSWORD=your_new_password
DB_HOST=localhost
DB_PORT=5432
```

## Step 3: Test Connection

```bash
npm run test-db
```

## Step 4: Create Database

```bash
npm run create-db
```

## Step 5: Initialize Data

```bash
npm run init-data
```
