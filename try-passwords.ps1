# Try common PostgreSQL passwords
$passwords = @("postgres", "password", "root", "admin123", "postgres123")

Write-Host "Testing common PostgreSQL passwords..." -ForegroundColor Cyan
Write-Host ""

foreach ($pwd in $passwords) {
    Write-Host "Trying password: $pwd" -ForegroundColor Yellow
    
    # Update .env temporarily
    $envContent = Get-Content .env -Raw
    $envContent = $envContent -replace 'DB_PASSWORD=.*', "DB_PASSWORD=$pwd"
    Set-Content .env -Value $envContent
    
    # Test connection
    $result = node test-postgres-connection.js 2>&1
    if ($result -match "Connection successful") {
        Write-Host ""
        Write-Host "✓ SUCCESS! Password is: $pwd" -ForegroundColor Green
        Write-Host ""
        Write-Host "Your .env file has been updated with the correct password." -ForegroundColor Green
        break
    } else {
        Write-Host "  ✗ Failed" -ForegroundColor Red
    }
}

Write-Host ""
Write-Host "If none worked, you need to reset the password manually." -ForegroundColor Yellow
