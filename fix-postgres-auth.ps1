# PowerShell script to temporarily allow passwordless PostgreSQL access
# Run as Administrator

Write-Host "=== Fix PostgreSQL Authentication ===" -ForegroundColor Cyan
Write-Host ""

# Find pg_hba.conf
$pgDataPaths = @(
    "C:\Program Files\PostgreSQL\17\data\pg_hba.conf",
    "C:\Program Files\PostgreSQL\16\data\pg_hba.conf",
    "C:\Program Files\PostgreSQL\15\data\pg_hba.conf",
    "C:\Program Files\PostgreSQL\14\data\pg_hba.conf"
)

$pgHbaPath = $null
foreach ($path in $pgDataPaths) {
    if (Test-Path $path) {
        $pgHbaPath = $path
        Write-Host "Found pg_hba.conf at: $path" -ForegroundColor Green
        break
    }
}

if (-not $pgHbaPath) {
    Write-Host "pg_hba.conf not found. Please provide the path:" -ForegroundColor Yellow
    $pgHbaPath = Read-Host "Path"
    if (-not (Test-Path $pgHbaPath)) {
        Write-Host "File not found. Exiting." -ForegroundColor Red
        exit 1
    }
}

Write-Host ""
Write-Host "This will temporarily change authentication to 'trust' (no password required)." -ForegroundColor Yellow
Write-Host "After resetting password, we'll change it back for security." -ForegroundColor Yellow
$confirm = Read-Host "Continue? (y/N)"
if ($confirm -ne 'y' -and $confirm -ne 'Y') {
    Write-Host "Cancelled." -ForegroundColor Yellow
    exit 0
}

# Backup original file
$backupPath = $pgHbaPath + ".backup"
Copy-Item $pgHbaPath $backupPath
Write-Host "✓ Backup created: $backupPath" -ForegroundColor Green

# Read and modify file
$content = Get-Content $pgHbaPath -Raw
$originalContent = $content

# Change scram-sha-256 to trust for localhost
$content = $content -replace 'host\s+all\s+all\s+127\.0\.0\.1/32\s+scram-sha-256', 'host    all             all             127.0.0.1/32            trust'
$content = $content -replace 'host\s+all\s+all\s+::1/128\s+scram-sha-256', 'host    all             all             ::1/128                 trust'

if ($content -eq $originalContent) {
    Write-Host "Warning: No changes made. File might already be set to trust or have different format." -ForegroundColor Yellow
} else {
    Set-Content $pgHbaPath -Value $content
    Write-Host "✓ pg_hba.conf updated" -ForegroundColor Green
}

# Restart PostgreSQL service
Write-Host ""
Write-Host "Restarting PostgreSQL service..." -ForegroundColor Cyan
$services = Get-Service | Where-Object {$_.Name -like "postgresql*"}
foreach ($service in $services) {
    if ($service.Status -eq 'Running') {
        Restart-Service $service.Name -Force
        Write-Host "✓ Restarted: $($service.Name)" -ForegroundColor Green
    }
}

Write-Host ""
Write-Host "=== Next Steps ===" -ForegroundColor Cyan
Write-Host "1. Connect to PostgreSQL (no password needed now):" -ForegroundColor White
Write-Host "   cd `"C:\Program Files\PostgreSQL\17\bin`"" -ForegroundColor Gray
Write-Host "   .\psql -U postgres" -ForegroundColor Gray
Write-Host ""
Write-Host "2. Reset password:" -ForegroundColor White
Write-Host "   ALTER USER postgres PASSWORD 'admin123';" -ForegroundColor Gray
Write-Host '   \q' -ForegroundColor Gray
Write-Host ""
Write-Host "3. After resetting password, change pg_hba.conf back to scram-sha-256 and restart service" -ForegroundColor White
