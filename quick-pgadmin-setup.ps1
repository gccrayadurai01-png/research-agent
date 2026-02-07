# Quick script to help set up pgAdmin server
Write-Host "=== PostgreSQL Server Setup for pgAdmin ===" -ForegroundColor Cyan
Write-Host ""

Write-Host "Connection Details:" -ForegroundColor Yellow
Write-Host "  Host: localhost" -ForegroundColor White
Write-Host "  Port: 5432" -ForegroundColor White
Write-Host "  Database: postgres" -ForegroundColor White
Write-Host "  Username: postgres" -ForegroundColor White
Write-Host ""

Write-Host "Common Passwords to Try:" -ForegroundColor Yellow
Write-Host "  - postgres" -ForegroundColor White
Write-Host "  - admin" -ForegroundColor White
Write-Host "  - admin123" -ForegroundColor White
Write-Host "  - password" -ForegroundColor White
Write-Host ""

$testPassword = Read-Host "Enter PostgreSQL password to test (or press Enter to skip)"

if ($testPassword) {
    Write-Host ""
    Write-Host "Testing connection..." -ForegroundColor Cyan
    
    # Try to test connection
    $pgPaths = @(
        "C:\Program Files\PostgreSQL\17\bin\psql.exe",
        "C:\Program Files\PostgreSQL\14\bin\psql.exe"
    )
    
    $psqlPath = $null
    foreach ($path in $pgPaths) {
        if (Test-Path $path) {
            $psqlPath = $path
            break
        }
    }
    
    if ($psqlPath) {
        $env:PGPASSWORD = $testPassword
        $result = & $psqlPath -U postgres -d postgres -c "SELECT version();" 2>&1
        
        if ($LASTEXITCODE -eq 0) {
            Write-Host "✓ Connection successful!" -ForegroundColor Green
            Write-Host ""
            Write-Host "Use this password in pgAdmin:" -ForegroundColor Yellow
            Write-Host "  Password: $testPassword" -ForegroundColor White
        } else {
            Write-Host "✗ Connection failed with that password" -ForegroundColor Red
            Write-Host ""
            Write-Host "Try resetting the password:" -ForegroundColor Yellow
            Write-Host "  1. cd `"C:\Program Files\PostgreSQL\17\bin`"" -ForegroundColor White
            Write-Host "  2. .\psql -U postgres" -ForegroundColor White
            Write-Host "  3. ALTER USER postgres PASSWORD 'admin123';" -ForegroundColor White
            Write-Host '  4. Type: \q' -ForegroundColor White
        }
    } else {
        Write-Host "psql.exe not found. Please set up pgAdmin manually." -ForegroundColor Yellow
    }
}

Write-Host ""
Write-Host "=== pgAdmin Setup Steps ===" -ForegroundColor Cyan
Write-Host "1. Open pgAdmin" -ForegroundColor White
Write-Host "2. Right-click 'Servers' → Create → Server" -ForegroundColor White
Write-Host "3. General tab: Name = 'PostgreSQL'" -ForegroundColor White
Write-Host "4. Connection tab:" -ForegroundColor White
Write-Host "   - Host: localhost" -ForegroundColor Gray
Write-Host "   - Port: 5432" -ForegroundColor Gray
Write-Host "   - Database: postgres" -ForegroundColor Gray
Write-Host "   - Username: postgres" -ForegroundColor Gray
Write-Host "   - Password: (use the password that worked above)" -ForegroundColor Gray
Write-Host "5. Click Save" -ForegroundColor White
Write-Host ""
Write-Host "6. Create database 'research_agent' if it doesn't exist" -ForegroundColor White
