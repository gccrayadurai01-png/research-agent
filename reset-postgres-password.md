# Reset PostgreSQL Password

## Method 1: Using pgAdmin (Easiest)

1. Open **pgAdmin** (search for it in Start menu)
2. Connect to your PostgreSQL server (you may need to enter the master password)
3. Right-click on "PostgreSQL" server → **Properties**
4. Go to **Connection** tab
5. You can see/change the password there

## Method 2: Using Command Line

1. Open **Command Prompt as Administrator**

2. Navigate to PostgreSQL bin directory:
   ```cmd
   cd "C:\Program Files\PostgreSQL\17\bin"
   ```
   (Use version 14 if you prefer: `cd "C:\Program Files\PostgreSQL\14\bin"`)

3. Connect to PostgreSQL:
   ```cmd
   psql -U postgres
   ```
   If it asks for a password, try common ones: `postgres`, `admin`, `password`

4. Once connected, reset the password:
   ```sql
   ALTER USER postgres PASSWORD 'newpassword123';
   ```

5. Exit:
   ```sql
   \q
   ```

6. Update your `.env` file:
   ```env
   DB_PASSWORD=newpassword123
   ```

## Method 3: Try Common Passwords

Try these common default passwords in your `.env` file:
- `postgres`
- `admin`
- `password`
- `root`
- (or the password you remember setting during installation)

## After Setting Password

1. Test connection:
   ```bash
   npm run test-db
   ```

2. Create database:
   ```bash
   npm run create-db
   ```

3. Initialize data:
   ```bash
   npm run init-data
   ```
