# Update .env file with Apollo API key
$envFile = ".env"
$apolloKey = "nzAy_VuhO5EtjvTxA8-GjA"

if (Test-Path $envFile) {
    $content = Get-Content $envFile -Raw
    
    # Update or add APOLLO_API_KEY
    if ($content -match "APOLLO_API_KEY=") {
        $content = $content -replace "APOLLO_API_KEY=.*", "APOLLO_API_KEY=$apolloKey"
        Write-Host "Updated APOLLO_API_KEY in .env" -ForegroundColor Green
    } else {
        # Add if not exists
        if ($content -notmatch "APOLLO_API_KEY") {
            $content += "`nAPOLLO_API_KEY=$apolloKey`n"
            Write-Host "Added APOLLO_API_KEY to .env" -ForegroundColor Green
        }
    }
    
    Set-Content $envFile -Value $content -NoNewline
} else {
    # Create new .env file
    $newContent = @"
PORT=5000
NODE_ENV=development

APOLLO_API_KEY=$apolloKey

SENDGRID_API_KEY=your-sendgrid-api-key
FROM_EMAIL=noreply@cloudfuxe.com

JWT_SECRET=your-secret-key-change-this-in-production
"@
    Set-Content $envFile -Value $newContent
    Write-Host "Created .env file with Apollo API key" -ForegroundColor Green
}

Write-Host ""
Write-Host "Apollo API key saved: $apolloKey" -ForegroundColor Cyan
Write-Host "Restart your server to use the new API key" -ForegroundColor Yellow
