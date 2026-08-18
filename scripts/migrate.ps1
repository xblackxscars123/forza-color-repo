# Turso Database Migration Runner for PowerShell
# Uses Node.js + @libsql/client directly (no Turso CLI required)

param(
    [switch]$SkipVerify = $false
)

Write-Host "🚀 Running Turso database migrations..." -ForegroundColor Cyan
Write-Host ""

# Ensure we're in the project root
$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$projectRoot = Split-Path -Parent $scriptDir
Set-Location $projectRoot

# Check if node_modules exists
if (-not (Test-Path "node_modules")) {
    Write-Host "📦 Installing dependencies..." -ForegroundColor Yellow
    npm install
}

# Run the Node.js migration script
Write-Host "📊 Database: $env:TURSO_DATABASE_URL" -ForegroundColor Green
Write-Host ""

$env:NODE_ENV = "development"
npx tsx scripts/migrate-turso.ts

if ($LASTEXITCODE -ne 0) {
    Write-Host ""
    Write-Host "❌ Migration failed. Check your database connection." -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "✅ Done!" -ForegroundColor Green