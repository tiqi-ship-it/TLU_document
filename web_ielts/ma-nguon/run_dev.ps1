<#
.SYNOPSIS
    Development launcher for LexiLibre (FastAPI --reload + Vite HMR dev server).

.DESCRIPTION
    Starts the FastAPI backend with auto-reload (default http://127.0.0.1:8000)
    and the Vite React/TypeScript dev server (default http://127.0.0.1:5173)
    using the project's Python 3.13 .venv and bundled .tools\node toolchain.

    Vite proxies /api/* requests to http://127.0.0.1:8000 (configured in
    frontend/vite.config.ts). Press Ctrl+C to stop both dev servers cleanly.

.PARAMETER BindHost
    Interface address for both servers (default: 127.0.0.1).

.PARAMETER BackendPort
    Port for FastAPI / Uvicorn --reload (default: 8000).

.PARAMETER FrontendPort
    Port for Vite dev server (default: 5173).

.PARAMETER BackendOnly
    Start only the FastAPI backend with --reload in the current terminal.

.PARAMETER FrontendOnly
    Start only the Vite frontend dev server in the current terminal.

.PARAMETER PrintCommands
    Print the exact manual two-terminal commands and exit without starting servers.

.EXAMPLE
    .\run_dev.ps1

.EXAMPLE
    .\run_dev.ps1 -BackendOnly

.EXAMPLE
    .\run_dev.ps1 -PrintCommands
#>

[CmdletBinding()]
param(
    [string]$BindHost = '127.0.0.1',

    [ValidateRange(1, 65535)]
    [int]$BackendPort = 8000,

    [ValidateRange(1, 65535)]
    [int]$FrontendPort = 5173,

    [switch]$BackendOnly,

    [switch]$FrontendOnly,

    [switch]$PrintCommands
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

if ($BackendOnly.IsPresent -and $FrontendOnly.IsPresent) {
    Write-Host "[ERROR] Cannot specify both -BackendOnly and -FrontendOnly." -ForegroundColor Red
    exit 1
}

$ProjectRoot = $PSScriptRoot
$VenvPython  = Join-Path $ProjectRoot '.venv\Scripts\python.exe'
$BackendDir  = Join-Path $ProjectRoot 'backend'
$FrontendDir = Join-Path $ProjectRoot 'frontend'
$NodeDir     = Join-Path $ProjectRoot '.tools\node'
$EnvFile     = Join-Path $ProjectRoot '.env'

function Import-DotEnvFile {
    param([string]$Path)
    if (-not (Test-Path -LiteralPath $Path)) {
        return
    }
    Write-Host "[ENV] Loading optional overrides from .env" -ForegroundColor DarkCyan
    foreach ($rawLine in (Get-Content -LiteralPath $Path -Encoding UTF8)) {
        $line = $rawLine.Trim()
        if ([string]::IsNullOrWhiteSpace($line) -or $line.StartsWith('#')) {
            continue
        }
        $eqIndex = $line.IndexOf('=')
        if ($eqIndex -lt 1) {
            continue
        }
        $key = $line.Substring(0, $eqIndex).Trim()
        $val = $line.Substring($eqIndex + 1).Trim()
        if ($val.Length -ge 2) {
            if (($val.StartsWith('"') -and $val.EndsWith('"')) -or
                ($val.StartsWith("'") -and $val.EndsWith("'"))) {
                $val = $val.Substring(1, $val.Length - 2)
            }
        }
        if ([string]::IsNullOrWhiteSpace($key)) {
            continue
        }
        $existing = [Environment]::GetEnvironmentVariable($key, 'Process')
        if ([string]::IsNullOrEmpty($existing) -and -not [string]::IsNullOrEmpty($val)) {
            [Environment]::SetEnvironmentVariable($key, $val, 'Process')
        }
    }
}

function Resolve-NodeDirectory {
    param([string]$BundledNodeDir)
    $bundledNpm = Join-Path $BundledNodeDir 'npm.cmd'
    if (Test-Path -LiteralPath $bundledNpm) {
        return $BundledNodeDir
    }
    $sysNpm = Get-Command 'npm.cmd' -ErrorAction SilentlyContinue
    if ($null -ne $sysNpm) {
        return (Split-Path -Parent $sysNpm.Source)
    }
    return $null
}

function Show-ManualDevCommands {
    Write-Host ""
    Write-Host "=== LexiLibre Two-Terminal Development Commands ===" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "Terminal 1 -- FastAPI Backend (auto-reload on http://${BindHost}:${BackendPort}):" -ForegroundColor Yellow
    Write-Host "    .\.venv\Scripts\python.exe -m uvicorn app.main:app --app-dir backend --host $BindHost --port $BackendPort --reload" -ForegroundColor White
    Write-Host ""
    Write-Host "Terminal 2 -- Vite React/TypeScript Frontend (HMR on http://${BindHost}:${FrontendPort}):" -ForegroundColor Yellow
    Write-Host '    $env:PATH = "$PWD\.tools\node;$env:PATH"' -ForegroundColor White
    Write-Host "    Push-Location frontend" -ForegroundColor White
    Write-Host "    npm run dev -- --host $BindHost --port $FrontendPort" -ForegroundColor White
    Write-Host "    Pop-Location" -ForegroundColor White
    Write-Host ""
    Write-Host "Notes:" -ForegroundColor DarkGray
    Write-Host "  - frontend/vite.config.ts proxies /api/* to http://127.0.0.1:8000." -ForegroundColor DarkGray
    Write-Host "  - Always use .\.venv\Scripts\python.exe (NEVER bare MSYS2 'python')." -ForegroundColor DarkGray
    Write-Host ""
}

if ($PrintCommands.IsPresent) {
    Show-ManualDevCommands
    exit 0
}

Import-DotEnvFile -Path $EnvFile

$runBackend  = -not $FrontendOnly.IsPresent
$runFrontend = -not $BackendOnly.IsPresent

# 1. Verify Python 3.13 venv if starting backend
if ($runBackend) {
    if (-not (Test-Path -LiteralPath $VenvPython)) {
        Write-Host "[ERROR] Project virtual environment not found at: $VenvPython" -ForegroundColor Red
        Write-Host "Bootstrap it with Python 3.13 (NEVER bare MSYS2 'python'):" -ForegroundColor Yellow
        Write-Host "    py -3.13 -m venv .venv" -ForegroundColor White
        Write-Host "    .\.venv\Scripts\python.exe -m pip install -r backend\requirements.txt" -ForegroundColor White
        exit 1
    }

    $DataDir = if (-not [string]::IsNullOrWhiteSpace($env:VOCAB_DATA_DIR)) {
        $env:VOCAB_DATA_DIR
    } else {
        Join-Path $ProjectRoot 'data'
    }
    $DictDbPath = Join-Path $DataDir 'dictionary.db'
    if (-not (Test-Path -LiteralPath $DictDbPath)) {
        Write-Host "[WARN] dictionary.db not found at $DictDbPath." -ForegroundColor Yellow
        Write-Host "       Populate it first with: .\.venv\Scripts\python.exe scripts\ingest_datasets.py" -ForegroundColor Yellow
    }
}

# 2. Verify Node.js (.tools\node preferred) if starting frontend
$resolvedNodeDir = $null
if ($runFrontend) {
    $resolvedNodeDir = Resolve-NodeDirectory -BundledNodeDir $NodeDir
    if ($null -eq $resolvedNodeDir) {
        Write-Host "[ERROR] Neither .tools\node\npm.cmd nor system npm was found." -ForegroundColor Red
        Write-Host "Install Node.js LTS or place portable Node.js in .\.tools\node\." -ForegroundColor Yellow
        exit 1
    }
}

if ($BackendOnly.IsPresent) {
    Write-Host "[DEV] Starting FastAPI backend (--reload) on http://${BindHost}:${BackendPort} ..." -ForegroundColor Cyan
    Push-Location -LiteralPath $ProjectRoot
    try {
        & $VenvPython -m uvicorn app.main:app --app-dir backend --host $BindHost --port $BackendPort --reload
        exit $LASTEXITCODE
    }
    finally {
        Pop-Location
    }
}

function Invoke-ViteDevServer {
    param([string]$NodeBinDir)
    $originalPath = $env:PATH
    $env:PATH = "$NodeBinDir;$originalPath"
    $npmCmd = Join-Path $NodeBinDir 'npm.cmd'
    Push-Location -LiteralPath $FrontendDir
    try {
        $nodeModulesDir = Join-Path $FrontendDir 'node_modules'
        if (-not (Test-Path -LiteralPath $nodeModulesDir)) {
            Write-Host "[FRONTEND] Installing npm dependencies ..." -ForegroundColor DarkCyan
            & $npmCmd install
            if ($LASTEXITCODE -ne 0) {
                throw "npm install failed with exit code $LASTEXITCODE"
            }
        }
        & $npmCmd run dev -- --host $BindHost --port $FrontendPort
        return $LASTEXITCODE
    }
    finally {
        Pop-Location
        $env:PATH = $originalPath
    }
}

if ($FrontendOnly.IsPresent) {
    Write-Host "[DEV] Starting Vite dev server on http://${BindHost}:${FrontendPort} (Node: $resolvedNodeDir) ..." -ForegroundColor Cyan
    $code = Invoke-ViteDevServer -NodeBinDir $resolvedNodeDir
    exit $code
}

# 3. Run both backend (--reload) and Vite HMR together, cleaning up on Ctrl+C
if ($BackendPort -ne 8000) {
    Write-Host "[WARN] BackendPort is $BackendPort, but frontend/vite.config.ts proxies /api to http://127.0.0.1:8000." -ForegroundColor Yellow
}

Write-Host ""
Write-Host "==================================================================" -ForegroundColor Cyan
Write-Host "  LexiLibre -- Full-Stack Development Mode" -ForegroundColor Cyan
Write-Host "==================================================================" -ForegroundColor Cyan
Write-Host "  Frontend HMR : http://${BindHost}:${FrontendPort}  (open this URL)" -ForegroundColor Green
Write-Host "  Backend API  : http://${BindHost}:${BackendPort}   (--reload)" -ForegroundColor White
Write-Host "  Swagger Docs : http://${BindHost}:${BackendPort}/docs" -ForegroundColor White
Write-Host "  Node Runtime : $resolvedNodeDir" -ForegroundColor DarkGray
Write-Host "  Python Venv  : $VenvPython" -ForegroundColor DarkGray
Write-Host "==================================================================" -ForegroundColor Cyan
Write-Host "  Tip: Run '.\run_dev.ps1 -PrintCommands' to see separate-terminal commands." -ForegroundColor DarkGray
Write-Host "  Press Ctrl+C to stop both dev servers." -ForegroundColor DarkGray
Write-Host ""

$backendArgs = @(
    '-m', 'uvicorn', 'app.main:app',
    '--app-dir', 'backend',
    '--host', $BindHost,
    '--port', "$BackendPort",
    '--reload'
)

$backendProc = $null
try {
    $backendProc = Start-Process -FilePath $VenvPython `
        -ArgumentList $backendArgs `
        -WorkingDirectory $ProjectRoot `
        -NoNewWindow `
        -PassThru

    Write-Host "[BACKEND] Started uvicorn --reload (PID $($backendProc.Id))" -ForegroundColor DarkCyan
    $exitCode = Invoke-ViteDevServer -NodeBinDir $resolvedNodeDir
    exit $exitCode
}
finally {
    if ($null -ne $backendProc -and -not $backendProc.HasExited) {
        Write-Host ""
        Write-Host "[CLEANUP] Stopping backend reloader process tree (PID $($backendProc.Id)) ..." -ForegroundColor DarkCyan
        & taskkill /PID $backendProc.Id /T /F 2>$null | Out-Null
    }
}
