#requires -Version 7
<#
.SYNOPSIS
Builds the project and packages it.
#>
[CmdletBinding()]
param(
    [ValidateSet('Debug', 'Release')]
    [string]$Configuration = 'Release',
    [switch]$Clean
)

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$out = Join-Path $root "build\$Configuration"

function Invoke-Step([string]$Name, [scriptblock]$Action) {
    $timer = [System.Diagnostics.Stopwatch]::StartNew()
    Write-Host "==> $Name" -ForegroundColor Cyan
    try {
        & $Action
    }
    catch {
        Write-Error "$Name failed: $($_.Exception.Message)"
        exit 1
    }
    finally {
        Write-Verbose ("{0} took {1:n1}s" -f $Name, $timer.Elapsed.TotalSeconds)
    }
}

if ($Clean -and (Test-Path $out)) {
    Remove-Item $out -Recurse -Force
}

Invoke-Step 'Configure' {
    cmake -S $root -B $out -G Ninja "-DCMAKE_BUILD_TYPE=$Configuration"
}
Invoke-Step 'Build' { cmake --build $out --parallel }

$files = Get-ChildItem $out -Filter *.dll -Recurse |
    Where-Object { $_.Length -gt 1kb } |
    Sort-Object Name

$summary = @{
    Configuration = $Configuration
    Files         = $files.Count
    Size          = ($files | Measure-Object Length -Sum).Sum
}

switch -Wildcard ($env:OS) {
    'Windows*' { $archive = "$out.zip" }
    default    { $archive = "$out.tar.gz" }
}

Compress-Archive -Path $files.FullName -DestinationPath $archive -Force
$summary | ConvertTo-Json | Set-Content (Join-Path $out 'summary.json')
