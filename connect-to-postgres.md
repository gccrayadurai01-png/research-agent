# How to Connect and Reset PostgreSQL Password

## Important: You Must Be INSIDE psql to Run SQL Commands

### Step 1: Connect to PostgreSQL
```powershell
.\psql -U postgres
```

### Step 2: When Prompted for Password
- If you don't know the password, try: `postgres`, `password`, `root`, or just press Enter
- If none work, you'll need to use Method 2 below

### Step 3: Once Connected (You'll see `postgres=#` prompt)
Now you're INSIDE psql. Run:
```sql
ALTER USER postgres PASSWORD 'admin123';
\q
```

The `\q` exits psql and returns you to PowerShell.

---

## Method 2: If Password Authentication Keeps Failing

If you can't connect because you don't know the password, you can temporarily allow passwordless access:

### Step 1: Edit pg_hba.conf
1. Find the file: `C:\Program Files\PostgreSQL\17\data\pg_hba.conf`
2. Open it as Administrator (right-click → Run as Administrator)
3. Find the line that says:
   ```
   host    all             all             127.0.0.1/32            scram-sha-256
   ```
4. Change it to:
   ```
   host    all             all             127.0.0.1/32            trust
   ```
5. Save the file

### Step 2: Restart PostgreSQL Service
```powershell
Restart-Service postgresql-x64-17
```

### Step 3: Now Connect Without Password
```powershell
cd "C:\Program Files\PostgreSQL\17\bin"
.\psql -U postgres
```
(No password needed now)

### Step 4: Reset Password
```sql
ALTER USER postgres PASSWORD 'admin123';
\q
```

### Step 5: Change pg_hba.conf Back (For Security)
Change it back to:
```
host    all             all             127.0.0.1/32            scram-sha-256
```
Then restart the service again.

### Step 6: Update .env
```env
DB_PASSWORD=admin123
```
