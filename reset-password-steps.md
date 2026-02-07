# Reset PostgreSQL Password - Correct Steps

## Step 1: Open PowerShell as Administrator

## Step 2: Navigate to PostgreSQL bin
```powershell
cd "C:\Program Files\PostgreSQL\17\bin"
```

## Step 3: Connect to PostgreSQL
Use `.\psql` (with the dot and backslash) instead of just `psql`:

```powershell
.\psql -U postgres
```

When prompted for password, try:
- `postgres`
- `password` 
- `root`
- Or just press Enter

## Step 4: Once Connected, Reset Password
```sql
ALTER USER postgres PASSWORD 'admin123';
\q
```

## Step 5: Update .env File
Set in your `.env` file:
```env
DB_PASSWORD=admin123
```

## Step 6: Test and Setup
```bash
npm run test-db
npm run setup-db
npm run init-data
```
