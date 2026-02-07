# PowerShell script to reset PostgreSQL password
# Run this as Administrator

Write-Host "=== Reset PostgreSQL Password ===" -ForegroundColor Cyan
Write-Host ""

# Find PostgreSQL installation
$pgPaths = @(
    "C:\Program Files\PostgreSQL\17\bin",
    "C:\Program Files\PostgreSQL\16\bin",
    "C:\Program Files\PostgreSQL\15\bin",
    "C:\Program Files\PostgreSQL\14\bin",
    "C:\Program Files\PostgreSQL\13\bin"
)

$psqlPath = $null
foreach ($path in $pgPaths) {
    if (Test-Path $path) {
        $psqlPath = Join-Path $path "psql.exe"
        if (Test-Path $psqlPath) {
            Write-Host "Found PostgreSQL at: $path" -ForegroundColor Green
            break
        }
    }
}

if (-not $psqlPath) {
    Write-Host "PostgreSQL not found in standard locations." -ForegroundColor Red
    Write-Host "Please provide the path to psql.exe:" -ForegroundColor Yellow
    $customPath = Read-Host "Path"
    if (Test-Path $customPath) {
        $psqlPath = $customPath
    } else {
        Write-Host "Path not found. Exiting." -ForegroundColor Red
        exit 1
    }
}

Write-Host ""
Write-Host "This will reset the postgres user password." -ForegroundColor Yellow
$newPassword = Read-Host "Enter new password for postgres user"

if ([string]::IsNullOrWhiteSpace($newPassword)) {
    Write-Host "Password cannot be empty. Exiting." -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "Attempting to reset password..." -ForegroundColor Cyan
Write-Host "You may be prompted for the current password." -ForegroundColor Yellow
Write-Host "If you don't know it, try: postgres, admin, password, or root" -ForegroundColor Yellow
Write-Host ""

# Try to connect and reset password
$env:PGPASSWORD = $newPassword
$sqlCommand = "ALTER USER postgres PASSWORD '$newPassword';"

try {
    & $psqlPath -U postgres -d postgres -c $sqlCommand
    Write-Host ""
    Write-Host "✓ Password reset successfully!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Update your .env file with:" -ForegroundColor Cyan
    Write-Host "DB_PASSWORD=$newPassword" -ForegroundColor White
} catch {
    Write-Host ""
    Write-Host "✗ Failed to reset password." -ForegroundColor Red
    Write-Host "Error: $_" -ForegroundColor Red
    Write-Host ""
    Write-Host "Alternative method:" -ForegroundColor Yellow
    Write-Host "1. Open Command Prompt as Administrator" -ForegroundColor White
    Write-Host "2. Run: cd `"$($psqlPath | Split-Path -Parent)`"" -ForegroundColor White
    Write-Host "3. Run: psql -U postgres" -ForegroundColor White
    Write-Host "4. Enter current password when prompted" -ForegroundColor White
    Write-Host "5. Run: ALTER USER postgres PASSWORD '$newPassword';" -ForegroundColor White
    Write-Host "6. Run: \q" -ForegroundColor White
}
