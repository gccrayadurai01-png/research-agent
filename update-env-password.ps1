# Update .env file with new password
$envFile = ".env"
$newPassword = "admin123"

if (Test-Path $envFile) {
    $content = Get-Content $envFile -Raw
    if ($content -match "DB_PASSWORD=") {
        $content = $content -replace "DB_PASSWORD=.*", "DB_PASSWORD=$newPassword"
        Set-Content $envFile -Value $content -NoNewline
        Write-Host "✓ .env file updated with DB_PASSWORD=$newPassword" -ForegroundColor Green
    } else {
        # Add if not exists
        $content += "`nDB_PASSWORD=$newPassword`n"
        Set-Content $envFile -Value $content -NoNewline
        Write-Host "✓ Added DB_PASSWORD=$newPassword to .env" -ForegroundColor Green
    }
} else {
    Write-Host ".env file not found. Creating new one..." -ForegroundColor Yellow
    $newContent = @"
DB_NAME=research_agent
DB_USER=postgres
DB_PASSWORD=$newPassword
DB_HOST=localhost
DB_PORT=5432
"@
    Set-Content $envFile -Value $newContent
    Write-Host "✓ Created .env file with password" -ForegroundColor Green
}

Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "1. Restart PostgreSQL service (as Administrator):" -ForegroundColor White
Write-Host "   Restart-Service postgresql-x64-14" -ForegroundColor Gray
Write-Host "2. Restart your server: npm run server" -ForegroundColor White
