# Reset PostgreSQL 14 Password Script
# Run as Administrator

Write-Host "=== Reset PostgreSQL 14 Password ===" -ForegroundColor Cyan
Write-Host ""

$pgHbaPath = "C:\Program Files\PostgreSQL\14\data\pg_hba.conf"
$psqlPath = "C:\Program Files\PostgreSQL\14\bin\psql.exe"

# Check if files exist
if (-not (Test-Path $pgHbaPath)) {
    Write-Host "Error: pg_hba.conf not found at: $pgHbaPath" -ForegroundColor Red
    Write-Host "Please provide the correct path:" -ForegroundColor Yellow
    $pgHbaPath = Read-Host "Path to pg_hba.conf"
}

if (-not (Test-Path $psqlPath)) {
    Write-Host "Error: psql.exe not found at: $psqlPath" -ForegroundColor Red
    exit 1
}

Write-Host "Found PostgreSQL 14 installation" -ForegroundColor Green
Write-Host ""

# Get new password
$newPassword = Read-Host "Enter new password for postgres user"
if ([string]::IsNullOrWhiteSpace($newPassword)) {
    Write-Host "Password cannot be empty!" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "Step 1: Creating backup of pg_hba.conf..." -ForegroundColor Cyan
$backupPath = $pgHbaPath + ".backup." + (Get-Date -Format "yyyyMMddHHmmss")
Copy-Item $pgHbaPath $backupPath -Force
Write-Host "Backup created: $backupPath" -ForegroundColor Green

Write-Host ""
Write-Host "Step 2: Changing authentication to 'trust'..." -ForegroundColor Cyan
$content = Get-Content $pgHbaPath -Raw
$newContent = $content -replace 'host\s+all\s+all\s+127\.0\.0\.1/32\s+scram-sha-256', 'host    all             all             127.0.0.1/32            trust'
$newContent = $newContent -replace 'host\s+all\s+all\s+::1/128\s+scram-sha-256', 'host    all             all             ::1/128                 trust'
Set-Content $pgHbaPath -Value $newContent -NoNewline
Write-Host "Authentication changed to 'trust'" -ForegroundColor Green

Write-Host ""
Write-Host "Step 3: Restarting PostgreSQL service..." -ForegroundColor Cyan
try {
    Restart-Service postgresql-x64-14 -Force
    Write-Host "Service restarted" -ForegroundColor Green
} catch {
    Write-Host "Error restarting service. Please restart manually:" -ForegroundColor Yellow
    Write-Host "  Restart-Service postgresql-x64-14" -ForegroundColor White
}

Write-Host ""
Write-Host "Step 4: Resetting password..." -ForegroundColor Cyan
Start-Sleep -Seconds 2

$sqlCommand = "ALTER USER postgres PASSWORD '$newPassword';"
try {
    $result = & $psqlPath -U postgres -d postgres -c $sqlCommand 2>&1
    if ($LASTEXITCODE -eq 0) {
        Write-Host "Password reset successfully!" -ForegroundColor Green
    } else {
        Write-Host "Error: $result" -ForegroundColor Red
    }
} catch {
    Write-Host "Error connecting: $_" -ForegroundColor Red
    Write-Host "You may need to run this manually:" -ForegroundColor Yellow
    Write-Host "  cd `"C:\Program Files\PostgreSQL\14\bin`"" -ForegroundColor White
    Write-Host "  .\psql -U postgres" -ForegroundColor White
    Write-Host "  ALTER USER postgres PASSWORD '$newPassword';" -ForegroundColor White
    Write-Host "  \q" -ForegroundColor White
}

Write-Host ""
Write-Host "Step 5: Restoring security (changing back to scram-sha-256)..." -ForegroundColor Cyan
$content = Get-Content $pgHbaPath -Raw
$newContent = $content -replace 'host\s+all\s+all\s+127\.0\.0\.1/32\s+trust', 'host    all             all             127.0.0.1/32            scram-sha-256'
$newContent = $newContent -replace 'host\s+all\s+all\s+::1/128\s+trust', 'host    all             all             ::1/128                 scram-sha-256'
Set-Content $pgHbaPath -Value $newContent -NoNewline
Write-Host "Security restored" -ForegroundColor Green

Write-Host ""
Write-Host "Step 6: Restarting service again..." -ForegroundColor Cyan
try {
    Restart-Service postgresql-x64-14 -Force
    Write-Host "Service restarted" -ForegroundColor Green
} catch {
    Write-Host "Please restart manually: Restart-Service postgresql-x64-14" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "=== Password Reset Complete ===" -ForegroundColor Green
Write-Host ""
Write-Host "New password: $newPassword" -ForegroundColor Yellow
Write-Host ""
Write-Host "Update your .env file:" -ForegroundColor Cyan
Write-Host "  DB_PASSWORD=$newPassword" -ForegroundColor White
Write-Host ""
Write-Host "Then restart your server and try saving API keys again." -ForegroundColor White
