<#
.SYNOPSIS
    One-command launcher for LexiLibre (Unlimited Vocabulary Lookup Platform).

.DESCRIPTION
    Starts the LexiLibre FastAPI server serving both the REST API (/api/v1/*)
    and the production React frontend bundle (frontend/dist) on a single origin.

    - Strictly uses .\.venv\Scripts\python.exe (NEVER bare MSYS2 `python`).
    - Automatically loads optional environment overrides from .\.env if present.
    - Verifies data\dictionary.db exists (offers to run Tier-1 dataset ingestion).
    - Verifies frontend\dist\index.html exists (builds with .tools\node if missing).

.PARAMETER Port
    TCP port for Uvicorn to listen on (default: 8000).

.PARAMETER BindHost
    Interface address to bind (default: 127.0.0.1).

.PARAMETER RebuildFrontend
    Force rebuilding frontend\dist before starting the server.

.PARAMETER Ingest
    Automatically run scripts\ingest_datasets.py if dictionary.db is missing
    (no interactive prompt).

.EXAMPLE
    .\run.ps1

.EXAMPLE
    .\run.ps1 -Port 8080 -RebuildFrontend
#>

[CmdletBinding()]
param(
    [ValidateRange(1, 65535)]
    [int]$Port = 8000,

    [string]$BindHost = '127.0.0.1',

    [switch]$RebuildFrontend,

    [switch]$Ingest
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

$ProjectRoot = $PSScriptRoot
$VenvPython  = Join-Path $ProjectRoot '.venv\Scripts\python.exe'
$BackendDir  = Join-Path $ProjectRoot 'backend'
$FrontendDir = Join-Path $ProjectRoot 'frontend'
$DistIndex   = Join-Path $FrontendDir 'dist\index.html'
$NodeDir     = Join-Path $ProjectRoot '.tools\node'
$IngestPy    = Join-Path $ProjectRoot 'scripts\ingest_datasets.py'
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

# 1. Load optional .env (core unlimited lookups require zero env vars or API keys)
Import-DotEnvFile -Path $EnvFile

# 2. Verify Python 3.13 virtual environment (NEVER invoke bare MSYS2 `python`)
if (-not (Test-Path -LiteralPath $VenvPython)) {
    Write-Host ""
    Write-Host "[ERROR] Project virtual environment not found at: $VenvPython" -ForegroundColor Red
    Write-Host ""
    Write-Host "IMPORTANT (Windows): Do NOT use bare 'python' (it may resolve to MSYS2 without pip)." -ForegroundColor Yellow
    Write-Host "Bootstrap the Python 3.13 virtual environment with:" -ForegroundColor Cyan
    Write-Host "    py -3.13 -m venv .venv" -ForegroundColor White
    Write-Host "    .\.venv\Scripts\python.exe -m pip install -r backend\requirements.txt" -ForegroundColor White
    Write-Host ""
    exit 1
}

& $VenvPython -c "import fastapi, uvicorn" 2>$null
if ($LASTEXITCODE -ne 0) {
    Write-Host "[ERROR] Backend Python packages are missing from .venv." -ForegroundColor Red
    Write-Host "Install them with:" -ForegroundColor Cyan
    Write-Host "    .\.venv\Scripts\python.exe -m pip install -r backend\requirements.txt" -ForegroundColor White
    exit 1
}

# 3. Verify dictionary.db exists (respecting optional VOCAB_DATA_DIR override)
$DataDir = if (-not [string]::IsNullOrWhiteSpace($env:VOCAB_DATA_DIR)) {
    $env:VOCAB_DATA_DIR
} else {
    Join-Path $ProjectRoot 'data'
}
$DictDbPath = Join-Path $DataDir 'dictionary.db'

$dictExists = (Test-Path -LiteralPath $DictDbPath) -and ((Get-Item -LiteralPath $DictDbPath).Length -gt 0)
if (-not $dictExists) {
    Write-Host "[WARN] Local dictionary database not found: $DictDbPath" -ForegroundColor Yellow
    $shouldIngest = $Ingest.IsPresent
    if (-not $shouldIngest) {
        $answer = Read-Host "Run Tier-1 open-source dataset ingestion now (~33.5 MB download, ~60s)? [Y/n]"
        if ([string]::IsNullOrWhiteSpace($answer) -or $answer.Trim().ToLowerInvariant().StartsWith('y')) {
            $shouldIngest = $true
        }
    }

    if ($shouldIngest) {
        Write-Host "[INGEST] Running scripts\ingest_datasets.py ..." -ForegroundColor Cyan
        Push-Location -LiteralPath $ProjectRoot
        try {
            & $VenvPython $IngestPy
            if ($LASTEXITCODE -ne 0) {
                Write-Host "[ERROR] Dataset ingestion failed with exit code $LASTEXITCODE." -ForegroundColor Red
                exit $LASTEXITCODE
            }
        }
        finally {
            Pop-Location
        }
    }
    else {
        Write-Host "[INFO] Skipping ingestion. You can populate dictionary.db anytime with:" -ForegroundColor Yellow
        Write-Host "    .\.venv\Scripts\python.exe scripts\ingest_datasets.py" -ForegroundColor White
    }
}

# 4. Verify frontend\dist\index.html exists (build cleanly with .tools\node if missing)
$needBuild = $RebuildFrontend.IsPresent -or (-not (Test-Path -LiteralPath $DistIndex))
if ($needBuild) {
    $resolvedNodeDir = Resolve-NodeDirectory -BundledNodeDir $NodeDir
    if ($null -ne $resolvedNodeDir) {
        Write-Host "[FRONTEND] Building production SPA bundle in frontend\dist ..." -ForegroundColor Cyan
        $originalPath = $env:PATH
        $env:PATH = "$resolvedNodeDir;$originalPath"
        $npmCmd = Join-Path $resolvedNodeDir 'npm.cmd'
        Push-Location -LiteralPath $FrontendDir
        try {
            $nodeModulesDir = Join-Path $FrontendDir 'node_modules'
            if (-not (Test-Path -LiteralPath $nodeModulesDir)) {
                $lockFile = Join-Path $FrontendDir 'package-lock.json'
                if (Test-Path -LiteralPath $lockFile) {
                    Write-Host "[FRONTEND] Installing npm dependencies (npm ci) ..." -ForegroundColor DarkCyan
                    & $npmCmd ci
                }
                else {
                    Write-Host "[FRONTEND] Installing npm dependencies (npm install) ..." -ForegroundColor DarkCyan
                    & $npmCmd install
                }
                if ($LASTEXITCODE -ne 0) {
                    Write-Host "[ERROR] npm install failed with exit code $LASTEXITCODE." -ForegroundColor Red
                    exit $LASTEXITCODE
                }
            }

            & $npmCmd run build
            if ($LASTEXITCODE -ne 0) {
                Write-Host "[ERROR] Frontend build failed with exit code $LASTEXITCODE." -ForegroundColor Red
                exit $LASTEXITCODE
            }
        }
        finally {
            Pop-Location
            $env:PATH = $originalPath
        }
    }
    else {
        Write-Host "[WARN] frontend\dist\index.html is missing and neither .tools\node nor system npm was found." -ForegroundColor Yellow
        Write-Host "       Backend API will still start cleanly at http://${BindHost}:${Port}/docs" -ForegroundColor Yellow
    }
}

# 5. Launch LexiLibre via Uvicorn
$aiFlag = if ($env:AI_ENHANCE_ENABLED -and $env:AI_ENHANCE_ENABLED.ToLowerInvariant() -in @('1', 'true', 'yes', 'on') -and -not [string]::IsNullOrWhiteSpace($env:AI_API_KEY)) {
    'ENABLED (optional server-side)'
} else {
    'OFF (default -- core lookups require zero API keys)'
}

Write-Host ""
Write-Host "==================================================================" -ForegroundColor Cyan
Write-Host "  LexiLibre -- Permanent Unlimited Vocabulary Lookup Platform" -ForegroundColor Cyan
Write-Host "==================================================================" -ForegroundColor Cyan
Write-Host "  App URL      : http://${BindHost}:${Port}" -ForegroundColor Green
Write-Host "  API Docs     : http://${BindHost}:${Port}/docs" -ForegroundColor White
Write-Host "  Health Check : http://${BindHost}:${Port}/api/v1/health" -ForegroundColor White
Write-Host "  Python Venv  : $VenvPython" -ForegroundColor DarkGray
Write-Host "  Data Dir     : $DataDir" -ForegroundColor DarkGray
Write-Host "  AI Helper    : $aiFlag" -ForegroundColor DarkGray
Write-Host "  Policy       : PERMANENT UNLIMITED (Zero Quotas / Zero Paywalls)" -ForegroundColor Green
Write-Host "==================================================================" -ForegroundColor Cyan
Write-Host "  Press Ctrl+C to stop the server." -ForegroundColor DarkGray
Write-Host ""

Push-Location -LiteralPath $ProjectRoot
try {
    & $VenvPython -m uvicorn app.main:app --app-dir backend --host $BindHost --port $Port
    exit $LASTEXITCODE
}
finally {
    Pop-Location
}
