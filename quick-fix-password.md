# Quick Fix: Reset PostgreSQL Password

The password "admin" didn't work. Here are quick ways to fix it:

## Method 1: Use PowerShell Script (Easiest)

1. **Open PowerShell as Administrator**
2. Navigate to your project:
   ```powershell
   cd "C:\Users\Rayadurai\Desktop\research agent"
   ```
3. Run the reset script:
   ```powershell
   .\reset-postgres-password.ps1
   ```
4. Enter a new password when prompted (e.g., `admin123`)
5. Update your `.env` file with the new password

## Method 2: Manual Reset via Command Line

1. **Open Command Prompt as Administrator**

2. Navigate to PostgreSQL bin (try version 17 first):
   ```cmd
   cd "C:\Program Files\PostgreSQL\17\bin"
   ```
   If that doesn't exist, try version 14:
   ```cmd
   cd "C:\Program Files\PostgreSQL\14\bin"
   ```

3. Connect to PostgreSQL (try common passwords):
   ```cmd
   psql -U postgres
   ```
   When prompted for password, try:
   - `postgres`
   - `admin`
   - `password`
   - `root`
   - (or the password you set during installation)

4. Once connected, reset the password:
   ```sql
   ALTER USER postgres PASSWORD 'admin123';
   ```

5. Exit:
   ```sql
   \q
   ```

6. Update your `.env` file:
   ```env
   DB_PASSWORD=admin123
   ```

## Method 3: Use pgAdmin (If Installed)

1. Open **pgAdmin**
2. Connect to your PostgreSQL server
3. Right-click on "Login/Group Roles" → "postgres" → "Properties"
4. Go to "Definition" tab
5. Set new password
6. Update your `.env` file

## Method 4: Try Different Common Passwords

Update your `.env` file and try these one by one:

```env
DB_PASSWORD=postgres
```

Or:
```env
DB_PASSWORD=password
```

Or:
```env
DB_PASSWORD=root
```

After each change, test with:
```bash
npm run test-db
```

## After Setting Password

1. Test connection:
   ```bash
   npm run test-db
   ```

2. Setup database:
   ```bash
   npm run setup-db
   ```
   (Use the new password when prompted)

3. Initialize data:
   ```bash
   npm run init-data
   ```
