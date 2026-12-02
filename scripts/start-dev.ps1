param(
    [ValidateRange(1, 65535)]
    [int]$BackendPort = 8000
)

$ErrorActionPreference = 'Stop'
. (Join-Path $PSScriptRoot 'dev-processes.ps1')

function Assert-BrewNestFreePort([int]$port) {
    $listeners = @(Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue)
    if ($listeners.Count) {
        $owners = foreach ($listener in $listeners) {
            $process = Get-Process -Id $listener.OwningProcess -ErrorAction SilentlyContinue
            "$($process.ProcessName) (PID $($listener.OwningProcess))"
        }
        throw "Port $port is already in use by $($owners -join ', '). Choose an unused port or close the known service from its own terminal."
    }

    $probe = [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Loopback, $port)
    try {
        $probe.Start()
    } catch [System.Net.Sockets.SocketException] {
        throw "Cannot bind 127.0.0.1:$port. Windows may have reserved the port. No existing process was stopped."
    } finally {
        $probe.Stop()
    }
}

function Wait-BrewNestHealth($entry, [string]$url, [int]$timeout) {
    $timer = [System.Diagnostics.Stopwatch]::StartNew()
    while ($timer.Elapsed.TotalSeconds -lt $timeout) {
        if (!(Get-BrewNestDevProcess $entry)) { break }
        try {
            $response = Invoke-WebRequest -UseBasicParsing -Uri $url -TimeoutSec 5
            if ($response.StatusCode -eq 200) { return }
        } catch {
            # The Django process may still be starting.
        }
        Start-Sleep -Milliseconds 400
    }
    throw "$($entry.Name) did not return HTTP 200 at $url. See $($entry.ErrorLog)."
}

function Start-BrewNestDevProcess($paths, $name, $executable, $arguments, $directory, $logName) {
    $out = Join-Path $paths.Directory "$logName.out.log"
    $errorLog = Join-Path $paths.Directory "$logName.err.log"
    $options = @{
        FilePath = $executable
        ArgumentList = $arguments
        WorkingDirectory = $directory
        RedirectStandardOutput = $out
        RedirectStandardError = $errorLog
        WindowStyle = 'Hidden'
        PassThru = $true
    }
    $process = Start-Process @options
    try {
        @{
            Name = $name
            Pid = $process.Id
            Executable = $process.Path
            StartedUtcTicks = $process.StartTime.ToUniversalTime().Ticks.ToString()
            ErrorLog = $errorLog
        }
    } catch {
        throw "$name exited before its startup could be recorded. See $errorLog."
    }
}

$paths = Get-BrewNestDevPaths
$lock = Enter-BrewNestDevLock $paths
$state = @{ Root = $paths.Root; BackendPort = $BackendPort; Processes = @() }
$colors = $env:DJANGO_COLORS
$backendUrl = "http://127.0.0.1:$BackendPort"
Push-Location -LiteralPath $paths.Root

try {
    $existing = Read-BrewNestDevState $paths
    if ($existing) {
        $active = @($existing.Processes | Where-Object { Get-BrewNestDevProcess $_ })
        if ($active.Count) {
            throw 'BrewNest already has a managed process. Use scripts/stop-dev.ps1 before restarting.'
        }
    }

    Assert-BrewNestFreePort $BackendPort

    $python = Join-Path $paths.Root 'backend/.venv/Scripts/python.exe'
    if (!(Test-Path -LiteralPath $python)) { throw 'Create backend/.venv and install from requirements.txt first.' }
    & $python -m pip check *> $null
    if ($LASTEXITCODE -ne 0) { throw 'Python dependencies are inconsistent. Install from requirements.txt.' }
    & $python -c 'import django, rest_framework, psycopg' *> $null
    if ($LASTEXITCODE -ne 0) { throw 'Install Django, DRF, and PostgreSQL dependencies from requirements.txt.' }

    $env:DJANGO_COLORS = 'nocolor'
    $databaseCheck = @'
from django.db import connection
assert connection.vendor == 'postgresql'
with connection.cursor() as cursor:
    cursor.execute('SELECT current_database()')
    print(cursor.fetchone()[0])
'@
    $database = & $python manage.py shell --verbosity 0 -c $databaseCheck 2>$null
    if ($LASTEXITCODE -ne 0) {
        throw 'Django could not connect to its PostgreSQL database. Check backend/.env and start the configured PostgreSQL service.'
    }
    & $python manage.py migrate --check *> $null
    if ($LASTEXITCODE -ne 0) { throw 'Run python manage.py migrate --noinput before starting.' }
    Write-Host "PostgreSQL database ready: $database"

    $djangoArguments = @('manage.py', 'runserver', "127.0.0.1:$BackendPort", '--noreload')
    $django = Start-BrewNestDevProcess $paths 'Django' $python $djangoArguments $paths.Root 'django'
    $state.Processes += $django
    Write-BrewNestDevState $paths $state
    Wait-BrewNestHealth $django "$backendUrl/" 45
    Wait-BrewNestHealth $django "$backendUrl/api/v1/categories/" 15

    Write-Host "Website     $backendUrl/"
    Write-Host "Django Admin $backendUrl/admin/"
    Write-Host "Catalog API  $backendUrl/api/v1/categories/"
    Write-Host "Logs         $($paths.Directory)"
} catch {
    if ($state.Processes.Count) {
        for ($index = $state.Processes.Count - 1; $index -ge 0; $index--) {
            try { Stop-BrewNestDevProcess $state.Processes[$index] } catch { Write-Warning $_ }
        }
        $state.Processes = @($state.Processes | Where-Object { Get-BrewNestDevProcess $_ })
        Write-BrewNestDevState $paths $state
    }
    throw
} finally {
    $env:DJANGO_COLORS = $colors
    Pop-Location
    $lock.Dispose()
}
