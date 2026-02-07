# Run the Fix Script

The script is in your project directory, not the PostgreSQL folder.

## Steps:

1. **Navigate to your project directory:**
   ```powershell
   cd "C:\Users\Rayadurai\Desktop\research agent"
   ```

2. **Run the script as Administrator:**
   ```powershell
   .\fix-postgres-auth.ps1
   ```

3. **Follow the prompts** - it will:
   - Find pg_hba.conf automatically
   - Create a backup
   - Change authentication to 'trust' temporarily
   - Restart PostgreSQL service

4. **Then connect to PostgreSQL:**
   ```powershell
   cd "C:\Program Files\PostgreSQL\17\bin"
   .\psql -U postgres
   ```
   (No password needed now)

5. **Reset the password:**
   ```sql
   ALTER USER postgres PASSWORD 'admin123';
   \q
   ```

6. **Update your .env file:**
   ```env
   DB_PASSWORD=admin123
   ```
