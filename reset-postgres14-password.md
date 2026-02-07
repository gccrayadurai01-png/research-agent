# Reset PostgreSQL 14 Password

## Method 1: Using pg_hba.conf (Easiest)

### Step 1: Edit pg_hba.conf
1. Find the file: `C:\Program Files\PostgreSQL\14\data\pg_hba.conf`
2. Right-click → **Open with Notepad** (Run as Administrator)
3. Find these lines (around line 90-95):
   ```
   host    all             all             127.0.0.1/32            scram-sha-256
   host    all             all             ::1/128                 scram-sha-256
   ```
4. Change them to:
   ```
   host    all             all             127.0.0.1/32            trust
   host    all             all             ::1/128                 trust
   ```
5. **Save the file**

### Step 2: Restart PostgreSQL Service
```powershell
Restart-Service postgresql-x64-14
```

### Step 3: Connect and Reset Password
```cmd
cd "C:\Program Files\PostgreSQL\14\bin"
.\psql -U postgres
```
(No password needed now)

Once connected, run:
```sql
ALTER USER postgres PASSWORD 'admin123';
\q
```

### Step 4: Restore Security
1. Edit `pg_hba.conf` again
2. Change back to:
   ```
   host    all             all             127.0.0.1/32            scram-sha-256
   host    all             all             ::1/128                 scram-sha-256
   ```
3. Save and restart service:
   ```powershell
   Restart-Service postgresql-x64-14
   ```

### Step 5: Update .env
```env
DB_PASSWORD=admin123
```

## Method 2: Using Windows Service Account

If PostgreSQL is running as a Windows service, you might be able to connect using the service account.
