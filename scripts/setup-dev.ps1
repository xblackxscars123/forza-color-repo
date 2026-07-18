# Forza Color Repo - Dev Environment Setup
# Installs Node.js (if missing) and runs npm install.
#
# Usage (from repo root):
#   .\scripts\setup-dev.ps1
#
# Or from anywhere:
#   powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\setup-dev.ps1

$ErrorActionPreference = 'Stop'

$RepoRoot = Split-Path -Parent $PSScriptRoot
$NodePackageId = 'OpenJS.NodeJS.LTS'

function Write-Step {
    param([string]$Message)
    Write-Host ""
    Write-Host $Message -ForegroundColor Cyan
}

function Refresh-SessionPath {
    $machinePath = [System.Environment]::GetEnvironmentVariable('Path', 'Machine')
    $userPath = [System.Environment]::GetEnvironmentVariable('Path', 'User')
    $env:Path = "$machinePath;$userPath"
}

function Get-NodeCommand {
    Refresh-SessionPath
    return Get-Command node -ErrorAction SilentlyContinue
}

function Get-NpmCommand {
    Refresh-SessionPath
    return Get-Command npm -ErrorAction SilentlyContinue
}

function Install-NodeJs {
    if (-not (Get-Command winget -ErrorAction SilentlyContinue)) {
        Write-Host "winget is not available. Install Node.js LTS manually:" -ForegroundColor Red
        Write-Host "  https://nodejs.org/" -ForegroundColor Yellow
        exit 1
    }

    Write-Step "Installing Node.js LTS via winget (skipping broken msstore source)..."

    # msstore often fails with certificate errors; the winget source works fine.
    winget install $NodePackageId `
        --source winget `
        --accept-package-agreements `
        --accept-source-agreements `
        -h

    if ($LASTEXITCODE -ne 0) {
        Write-Host "Node.js install failed (exit code $LASTEXITCODE)." -ForegroundColor Red
        Write-Host "Try manually: winget install $NodePackageId --source winget" -ForegroundColor Yellow
        exit 1
    }

    Refresh-SessionPath
}

function Ensure-NodeJs {
    $node = Get-NodeCommand
    if ($node) {
        Write-Step "Node.js already installed: $(node --version)"
        Write-Host "npm: $(npm --version)"
        return
    }

    Install-NodeJs

    $node = Get-NodeCommand
    if (-not $node) {
        Write-Host "Node.js was installed but is not on PATH in this session." -ForegroundColor Red
        Write-Host "Close and reopen your terminal, then run this script again." -ForegroundColor Yellow
        exit 1
    }

    Write-Step "Node.js ready: $(node --version)"
    Write-Host "npm: $(npm --version)"
}

function Install-NpmDependencies {
    Write-Step "Installing npm dependencies in $RepoRoot ..."

    Push-Location $RepoRoot
    try {
        npm install
        if ($LASTEXITCODE -ne 0) {
            Write-Host "npm install failed (exit code $LASTEXITCODE)." -ForegroundColor Red
            exit 1
        }
    }
    finally {
        Pop-Location
    }
}

Write-Host "=== Forza Color Repo - Dev Setup ===" -ForegroundColor Green

Ensure-NodeJs

if (-not (Get-NpmCommand)) {
    Write-Host "npm was not found after Node.js setup." -ForegroundColor Red
    exit 1
}

Install-NpmDependencies

Write-Step "Done. You can now run:"
Write-Host "  npm run dev" -ForegroundColor Yellow
Write-Host "  npm run build" -ForegroundColor Yellow
