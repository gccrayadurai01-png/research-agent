# Create New PostgreSQL Server

Since you deleted the server, here's how to create a new one:

## Option 1: Create Server in pgAdmin (If PostgreSQL is Installed)

1. **Open pgAdmin** (search in Start menu)

2. **Create New Server:**
   - Right-click on "Servers" in the left panel
   - Select "Create" → "Server..."

3. **General Tab:**
   - **Name**: PostgreSQL (or any name you want)

4. **Connection Tab:**
   - **Host name/address**: localhost
   - **Port**: 5432
   - **Maintenance database**: postgres
   - **Username**: postgres
   - **Password**: (the password you set during PostgreSQL installation, or try: postgres, admin, password)

5. **Click "Save"**

6. **If connection fails**, you may need to set a password first (see Option 2)

## Option 2: Set PostgreSQL Password via Command Line

1. **Open Command Prompt as Administrator**

2. **Navigate to PostgreSQL bin:**
   ```cmd
   cd "C:\Program Files\PostgreSQL\17\bin"
   ```

3. **Connect (try without password first):**
   ```cmd
   .\psql -U postgres
   ```
   If it asks for password, try: `postgres`, `admin`, `password`, or just press Enter

4. **Set password:**
   ```sql
   ALTER USER postgres PASSWORD 'admin123';
   \q
   ```

5. **Now create server in pgAdmin** with password: `admin123`

## Option 3: Reinstall PostgreSQL (If Not Installed)

1. **Download PostgreSQL:**
   - https://www.postgresql.org/download/windows/

2. **Run installer:**
   - Choose installation directory
   - **Set password for postgres user** (remember this!)
   - Complete installation

3. **Create server in pgAdmin** using the password you set

## After Creating Server

1. **Update your .env file:**
   ```env
   DB_NAME=research_agent
   DB_USER=postgres
   DB_PASSWORD=your_password
   DB_HOST=localhost
   DB_PORT=5432
   ```

2. **Test connection:**
   ```bash
   npm run test-db
   ```

3. **Create database:**
   ```bash
   npm run setup-db
   ```

4. **Initialize data:**
   ```bash
   npm run init-data
   ```
