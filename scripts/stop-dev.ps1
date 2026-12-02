$ErrorActionPreference = 'Stop'
. (Join-Path $PSScriptRoot 'dev-processes.ps1')

$paths = Get-BrewNestDevPaths
$lock = Enter-BrewNestDevLock $paths

try {
    $state = Read-BrewNestDevState $paths
    if (!$state -or !$state.Processes.Count) {
        Write-Host 'No managed BrewNest development server is recorded.'
        return
    }

    for ($index = $state.Processes.Count - 1; $index -ge 0; $index--) {
        Stop-BrewNestDevProcess $state.Processes[$index]
    }
    $state.Processes = @($state.Processes | Where-Object { Get-BrewNestDevProcess $_ })
    Write-BrewNestDevState $paths $state
    if ($state.Processes.Count) { throw 'A recorded BrewNest process is still shutting down. Try again.' }
    Write-Host 'Managed BrewNest development server stopped. PostgreSQL was left running.'
} finally {
    $lock.Dispose()
}
