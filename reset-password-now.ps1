# Quick script to reset PostgreSQL password
# Run as Administrator

Write-Host "=== Reset PostgreSQL Password ===" -ForegroundColor Cyan
Write-Host ""

# Find pg_hba.conf
$pgHbaPath = "C:\Program Files\PostgreSQL\17\data\pg_hba.conf"
if (-not (Test-Path $pgHbaPath)) {
    $pgHbaPath = "C:\Program Files\PostgreSQL\14\data\pg_hba.conf"
}

if (-not (Test-Path $pgHbaPath)) {
    Write-Host "pg_hba.conf not found. Please provide path:" -ForegroundColor Yellow
    $pgHbaPath = Read-Host "Path"
}

Write-Host "Found: $pgHbaPath" -ForegroundColor Green

# Backup
$backup = $pgHbaPath + ".backup"
Copy-Item $pgHbaPath $backup -Force
Write-Host "Backup created: $backup" -ForegroundColor Green

# Read file
$content = Get-Content $pgHbaPath -Raw

# Change authentication method
$newContent = $content -replace 'host\s+all\s+all\s+127\.0\.0\.1/32\s+scram-sha-256', 'host    all             all             127.0.0.1/32            trust'
$newContent = $newContent -replace 'host\s+all\s+all\s+::1/128\s+scram-sha-256', 'host    all             all             ::1/128                 trust'

Set-Content $pgHbaPath -Value $newContent -NoNewline
Write-Host "Changed authentication to 'trust' (temporary)" -ForegroundColor Green

# Restart service
Write-Host ""
Write-Host "Restarting PostgreSQL..." -ForegroundColor Cyan
$service = Get-Service | Where-Object {$_.Name -like "postgresql-x64-*"} | Select-Object -First 1
if ($service) {
    Restart-Service $service.Name -Force
    Write-Host "Service restarted: $($service.Name)" -ForegroundColor Green
}

Write-Host ""
Write-Host "=== Next Steps ===" -ForegroundColor Cyan
Write-Host "1. Connect to PostgreSQL (no password needed):" -ForegroundColor White
Write-Host '   cd "C:\Program Files\PostgreSQL\17\bin"' -ForegroundColor Gray
Write-Host "   .\psql -U postgres" -ForegroundColor Gray
Write-Host ""
Write-Host "2. Reset password:" -ForegroundColor White
Write-Host "   ALTER USER postgres PASSWORD 'admin123';" -ForegroundColor Gray
Write-Host "   (then type: \q and press Enter)" -ForegroundColor Gray
Write-Host ""
Write-Host "3. After resetting, restore security by running:" -ForegroundColor White
Write-Host "   .\restore-postgres-security.ps1" -ForegroundColor Gray
