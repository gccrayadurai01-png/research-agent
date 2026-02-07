# Quick Fix: PostgreSQL Connection for API Keys

The error "password authentication failed for user 'postgres'" means your `.env` file has the wrong PostgreSQL password.

## Quick Fix Steps:

### Step 1: Update .env File

Open your `.env` file and update the PostgreSQL password:

```env
DB_PASSWORD=your_actual_postgres_password
```

**Common passwords to try:**
- `postgres`
- `admin`
- `admin123`
- `password`
- (or the password you set during PostgreSQL installation)

### Step 2: Test Connection

After updating `.env`, restart your server and try saving the API key again.

### Step 3: If Password Still Wrong

**Option A: Reset PostgreSQL Password**
1. Open Command Prompt as Administrator
2. Run:
   ```cmd
   cd "C:\Program Files\PostgreSQL\17\bin"
   .\psql -U postgres
   ```
3. Enter current password (try: postgres, admin, password)
4. Once connected:
   ```sql
   ALTER USER postgres PASSWORD 'admin123';
   \q
   ```
5. Update `.env`:
   ```env
   DB_PASSWORD=admin123
   ```

**Option B: Use Environment Variable for API Key (Temporary)**
If you can't fix PostgreSQL right now, you can add Apollo API key directly to `.env`:
```env
APOLLO_API_KEY=your-apollo-api-key-here
```
Then restart the server. The Apollo service will use this key from the environment.

## After Fixing:

1. Restart your server: `npm run server`
2. Go back to Admin Panel → API Keys
3. Try saving your Apollo API key again
