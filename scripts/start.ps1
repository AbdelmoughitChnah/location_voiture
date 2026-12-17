param([switch]$NoBrowser)

$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path -Parent $PSScriptRoot
$backendPath = Join-Path $projectRoot 'locationR'
$frontendPath = Join-Path $projectRoot 'location-react'
$runtimePath = Join-Path $projectRoot '.runtime'
$phpPath = (Get-Command php -ErrorAction Stop).Source
$nodePath = (Get-Command node -ErrorAction Stop).Source

if (!(Test-Path (Join-Path $backendPath 'vendor/autoload.php'))) { throw 'Run composer install in locationR first.' }
if (!(Test-Path (Join-Path $backendPath '.env'))) { throw 'Configure locationR/.env first. See README.md.' }
if (!(Test-Path (Join-Path $frontendPath 'node_modules/react-scripts/bin/react-scripts.js'))) { throw 'Run npm ci in location-react first.' }
New-Item -ItemType Directory -Path $runtimePath -Force | Out-Null

if (!(Get-NetTCPConnection -LocalPort 8001 -State Listen -ErrorAction SilentlyContinue)) {
    Start-Process -FilePath $phpPath -ArgumentList 'artisan','serve','--host=127.0.0.1','--port=8001' -WorkingDirectory $backendPath -WindowStyle Hidden -RedirectStandardOutput (Join-Path $runtimePath 'backend.log') -RedirectStandardError (Join-Path $runtimePath 'backend.error.log') | Out-Null
}

if (!(Get-NetTCPConnection -LocalPort 3000 -State Listen -ErrorAction SilentlyContinue)) {
    $savedBrowser = $env:BROWSER
    $savedHostSetting = $env:HOST
    $savedPort = $env:PORT
    try {
        $env:BROWSER = 'none'
        $env:HOST = '127.0.0.1'
        $env:PORT = '3000'
        Start-Process -FilePath $nodePath -ArgumentList 'node_modules/react-scripts/bin/react-scripts.js','start' -WorkingDirectory $frontendPath -WindowStyle Hidden -RedirectStandardOutput (Join-Path $runtimePath 'frontend.log') -RedirectStandardError (Join-Path $runtimePath 'frontend.error.log') | Out-Null
    } finally {
        $env:BROWSER = $savedBrowser
        $env:HOST = $savedHostSetting
        $env:PORT = $savedPort
    }
}

$ready = $false
for ($attempt = 0; $attempt -lt 25; $attempt++) {
    try {
        $frontend = Invoke-WebRequest 'http://127.0.0.1:3000' -Headers @{Accept='text/html'} -TimeoutSec 2 -UseBasicParsing
        $backend = Invoke-WebRequest 'http://127.0.0.1:8001/api/vehicles' -Headers @{Accept='application/json'} -TimeoutSec 2 -UseBasicParsing
        if ($frontend.Content -match 'Car Dealer' -and $backend.StatusCode -eq 200) { $ready = $true; break }
    } catch { }
    Start-Sleep -Milliseconds 500
}
if (!$ready) { throw "The application did not become ready. Check logs in $runtimePath and ensure ports 3000 and 8001 are available." }
Write-Output 'Website: http://127.0.0.1:3000'
Write-Output 'Administration: http://127.0.0.1:3000/admin'
if (!$NoBrowser) { Start-Process 'http://127.0.0.1:3000' }
