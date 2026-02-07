# Fix PostgreSQL Connection Error

The error "password authentication failed for user 'postgres'" means your `.env` file has the wrong PostgreSQL password.

## Quick Fix Options:

### Option 1: Find Your PostgreSQL Password
If you set a password during PostgreSQL installation, use that password in your `.env` file.

### Option 2: Reset PostgreSQL Password (Windows)

1. **Open Command Prompt as Administrator**

2. **Navigate to PostgreSQL bin directory** (usually):
   ```cmd
   cd "C:\Program Files\PostgreSQL\15\bin"
   ```
   (Replace `15` with your PostgreSQL version number)

3. **Reset the password**:
   ```cmd
   psql -U postgres
   ```
   Then in psql:
   ```sql
   ALTER USER postgres PASSWORD 'newpassword';
   \q
   ```

4. **Update your `.env` file**:
   ```env
   DB_PASSWORD=newpassword
   ```

### Option 3: Use a Different User
If you have another PostgreSQL user, update `.env`:
```env
DB_USER=your_username
DB_PASSWORD=your_password
```

### Option 4: Use Trust Authentication (Development Only)
⚠️ **Only for local development!**

Edit PostgreSQL config file: `pg_hba.conf`
- Location: Usually `C:\Program Files\PostgreSQL\15\data\pg_hba.conf`
- Find line: `host    all             all             127.0.0.1/32            scram-sha-256`
- Change to: `host    all             all             127.0.0.1/32            trust`
- Restart PostgreSQL service

## Steps to Fix:

1. **Check your `.env` file** - Make sure it has:
   ```env
   DB_NAME=research_agent
   DB_USER=postgres
   DB_PASSWORD=your_actual_postgres_password
   DB_HOST=localhost
   DB_PORT=5432
   ```

2. **Test connection** (if psql is in your PATH):
   ```cmd
   psql -U postgres -d postgres
   ```
   Enter your password when prompted.

3. **Create the database** (if it doesn't exist):
   ```sql
   CREATE DATABASE research_agent;
   ```

4. **Restart your server**:
   ```bash
   npm run dev
   ```

## Alternative: Use SQLite for Development
If you want to avoid PostgreSQL setup, I can help you switch to SQLite which doesn't require a password.
