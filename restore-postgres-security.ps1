# Restore PostgreSQL security (change back to password authentication)
# Run as Administrator

Write-Host "=== Restore PostgreSQL Security ===" -ForegroundColor Cyan
Write-Host ""

# Find pg_hba.conf
$pgHbaPath = "C:\Program Files\PostgreSQL\17\data\pg_hba.conf"
if (-not (Test-Path $pgHbaPath)) {
    $pgHbaPath = "C:\Program Files\PostgreSQL\14\data\pg_hba.conf"
}

if (-not (Test-Path $pgHbaPath)) {
    Write-Host "pg_hba.conf not found!" -ForegroundColor Red
    exit 1
}

# Read file
$content = Get-Content $pgHbaPath -Raw

# Change back to scram-sha-256
$newContent = $content -replace 'host\s+all\s+all\s+127\.0\.0\.1/32\s+trust', 'host    all             all             127.0.0.1/32            scram-sha-256'
$newContent = $newContent -replace 'host\s+all\s+all\s+::1/128\s+trust', 'host    all             all             ::1/128                 scram-sha-256'

Set-Content $pgHbaPath -Value $newContent -NoNewline
Write-Host "Changed authentication back to 'scram-sha-256'" -ForegroundColor Green

# Restart service
Write-Host ""
Write-Host "Restarting PostgreSQL..." -ForegroundColor Cyan
$service = Get-Service | Where-Object {$_.Name -like "postgresql-x64-*"} | Select-Object -First 1
if ($service) {
    Restart-Service $service.Name -Force
    Write-Host "Service restarted: $($service.Name)" -ForegroundColor Green
}

Write-Host ""
Write-Host "Security restored! Now use password to connect." -ForegroundColor Green
