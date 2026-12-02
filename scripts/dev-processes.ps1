function Get-BrewNestDevPaths {
    $root = [System.IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..'))
    $directory = Join-Path $root 'backend/test-artifacts/local-dev'
    [void][System.IO.Directory]::CreateDirectory($directory)

    @{
        Root = $root
        Directory = $directory
        Lock = Join-Path $directory 'lifecycle.lock'
        State = Join-Path $directory 'processes.json'
    }
}

function Enter-BrewNestDevLock($paths) {
    try {
        [System.IO.File]::Open($paths.Lock, 'OpenOrCreate', 'ReadWrite', 'None')
    } catch [System.IO.IOException] {
        throw 'Another BrewNest start or stop operation is in progress.'
    }
}

function Read-BrewNestDevState($paths) {
    if (!(Test-Path -LiteralPath $paths.State)) { return }
    $state = Get-Content -Raw -LiteralPath $paths.State | ConvertFrom-Json
    if ($state.Root -ne $paths.Root) {
        throw "The recorded BrewNest state belongs to another checkout. Inspect $($paths.State)."
    }
    $state
}

function Write-BrewNestDevState($paths, $state) {
    $temporary = "$($paths.State).tmp"
    $state | ConvertTo-Json -Depth 5 | Set-Content -LiteralPath $temporary -Encoding UTF8
    Move-Item -LiteralPath $temporary -Destination $paths.State -Force
}

function Get-BrewNestDevProcess($entry) {
    # Recognize Next.js records from the earlier combined launcher for safe rollback.
    if ($entry.Name -notin @('Django', 'Next.js')) { return }
    $process = Get-Process -Id $entry.Pid -ErrorAction SilentlyContinue
    if (!$process) { return }
    try {
        if ($process.Path -ieq $entry.Executable -and
            $process.StartTime.ToUniversalTime().Ticks.ToString() -eq $entry.StartedUtcTicks) {
            $process
        }
    } catch {
        # An exited or inaccessible process cannot be safely matched.
    }
}

function Stop-BrewNestDevProcess($entry) {
    $process = Get-BrewNestDevProcess $entry
    if (!$process) { return }
    # The Windows Python launcher may have a worker descendant.
    & taskkill.exe /PID $process.Id /T /F | Out-Null
    if ($LASTEXITCODE -ne 0 -and (Get-BrewNestDevProcess $entry)) {
        throw "Could not stop the recorded $($entry.Name) process (PID $($entry.Pid))."
    }
}
