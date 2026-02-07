# Simple script to reset PostgreSQL 14 password to 'admin123'
# Run as Administrator

Write-Host "=== Resetting PostgreSQL 14 Password to 'admin123' ===" -ForegroundColor Cyan
Write-Host ""

$pgHbaPath = "C:\Program Files\PostgreSQL\14\data\pg_hba.conf"
$psqlPath = "C:\Program Files\PostgreSQL\14\bin\psql.exe"
$newPassword = "admin123"

# Step 1: Backup and modify pg_hba.conf
Write-Host "Step 1: Modifying pg_hba.conf..." -ForegroundColor Cyan
$backupPath = $pgHbaPath + ".backup"
Copy-Item $pgHbaPath $backupPath -Force
$content = Get-Content $pgHbaPath -Raw
$newContent = $content -replace 'host\s+all\s+all\s+127\.0\.0\.1/32\s+scram-sha-256', 'host    all             all             127.0.0.1/32            trust'
$newContent = $newContent -replace 'host\s+all\s+all\s+::1/128\s+scram-sha-256', 'host    all             all             ::1/128                 trust'
Set-Content $pgHbaPath -Value $newContent -NoNewline
Write-Host "OK - pg_hba.conf modified" -ForegroundColor Green

# Step 2: Restart service
Write-Host "Step 2: Restarting PostgreSQL service..." -ForegroundColor Cyan
Restart-Service postgresql-x64-14 -Force
Start-Sleep -Seconds 3
Write-Host "OK - Service restarted" -ForegroundColor Green

# Step 3: Reset password
Write-Host "Step 3: Resetting password..." -ForegroundColor Cyan
$sqlCommand = "ALTER USER postgres PASSWORD '$newPassword';"
$result = & $psqlPath -U postgres -d postgres -c $sqlCommand 2>&1
if ($LASTEXITCODE -eq 0) {
    Write-Host "OK - Password reset to: $newPassword" -ForegroundColor Green
} else {
    Write-Host "Error: $result" -ForegroundColor Red
}

# Step 4: Restore security
Write-Host "Step 4: Restoring security..." -ForegroundColor Cyan
$content = Get-Content $pgHbaPath -Raw
$newContent = $content -replace 'host\s+all\s+all\s+127\.0\.0\.1/32\s+trust', 'host    all             all             127.0.0.1/32            scram-sha-256'
$newContent = $newContent -replace 'host\s+all\s+all\s+::1/128\s+trust', 'host    all             all             ::1/128                 scram-sha-256'
Set-Content $pgHbaPath -Value $newContent -NoNewline
Restart-Service postgresql-x64-14 -Force
Write-Host "OK - Security restored" -ForegroundColor Green

Write-Host ""
Write-Host "=== Complete ===" -ForegroundColor Green
Write-Host "New password: $newPassword" -ForegroundColor Yellow
Write-Host ""
Write-Host "Update .env file: DB_PASSWORD=$newPassword" -ForegroundColor Cyan
