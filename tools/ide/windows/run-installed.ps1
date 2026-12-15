# run-installed.ps1 - install Chord Ava's Setup.exe on this machine, run the INSTALLED
# app's own exit-state run on a story, and write down what happened.
#
# Purpose: the real-path run of the Windows installer (the Windows plan's Phase 2,
# step 4; rule 13a). It is PowerShell because the clean machine has nothing else:
# no Git Bash, no .NET SDK, no Node. It judges nothing. tools/ide/windows/run-clean.sh
# reads the result folder back on the PC and hands the shell log to
# tools/ide/check-real-pages.sh --log, the same judge macOS and Linux use.
#
# Public interface:
#   powershell -ExecutionPolicy Bypass -File run-installed.ps1
#       -Setup <Setup.exe> -Story <folder holding a planted story copy>
#       -Result <folder to write> [-TimeoutSeconds 600] [-Uninstall]
#
#   Writes into -Result:
#     machine.txt      Windows edition and build, the WebView2 runtime, and whether
#                      node, dotnet, git or bash is on PATH (none should be)
#     setup.txt        Setup.exe's SHA-256, the command it was run with, its exit
#                      code, the installed folder, the shortcuts it made, and whether
#                      the app was running once Setup had returned
#     signature.txt    Windows' reading of the Authenticode signature on Setup.exe
#                      and on the installed app's executable: status, signer,
#                      and whether it carries a timestamp
#     toolchain.txt    the installed toolchain's `sharpee.cmd --version` line
#     shell-log.txt    the installed app's own log of its exit-state run
#     run.txt          the run's exit code, how long it took, and any node.exe or
#                      PaneHost.exe still running afterwards
#     uninstall.txt    with -Uninstall: the uninstaller's exit code and what is left
#     done.txt         written LAST; its one line is "ok" or the step that stopped
#
#   Exit 0 when every step ran (whatever the app's log says); 1 when a step could
#   not run. The reason is in done.txt, because nobody is watching the console.
#
# Kept to Windows PowerShell 5.1 and plain ASCII: that is what a clean Windows has,
# and 5.1 reads a script without a byte-order mark as ANSI.
#
# Owner context: tools/ide - Windows release tooling for the Avalonia desktop head.

param(
    [Parameter(Mandatory = $true)][string]$Setup,
    [Parameter(Mandatory = $true)][string]$Story,
    [Parameter(Mandatory = $true)][string]$Result,
    [int]$TimeoutSeconds = 600,
    [switch]$Uninstall
)

$ErrorActionPreference = 'Stop'
$PackId = 'ChordAva'
$MainExe = 'PaneHost.exe'
$InstallRoot = Join-Path $env:LOCALAPPDATA $PackId
$Installed = Join-Path $InstallRoot 'current'
$Utf8 = New-Object System.Text.UTF8Encoding($false)

New-Item -ItemType Directory -Force -Path $Result | Out-Null
$donePath = Join-Path $Result 'done.txt'
Remove-Item -Force -ErrorAction SilentlyContinue $donePath

function Write-Lines([string]$name, [string[]]$lines) {
    [System.IO.File]::WriteAllLines((Join-Path $Result $name), $lines, $Utf8)
}

function Stop-Run([string]$why) {
    [System.IO.File]::WriteAllLines($donePath, @("stopped: $why"), $Utf8)
    Write-Host "run-installed: stopped: $why"
    exit 1
}

function Get-Running([string]$name) {
    @(Get-Process -Name $name -ErrorAction SilentlyContinue | ForEach-Object { "$($_.ProcessName) pid $($_.Id) $($_.Path)" })
}

try {
    # --- 1. The machine -------------------------------------------------
    $os = Get-CimInstance Win32_OperatingSystem
    $webview = $null
    foreach ($key in @(
            'HKLM:\SOFTWARE\WOW6432Node\Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}',
            'HKLM:\SOFTWARE\Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}',
            'HKCU:\SOFTWARE\Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}')) {
        $pv = (Get-ItemProperty -Path $key -Name pv -ErrorAction SilentlyContinue).pv
        if ($pv) { $webview = "$pv ($key)"; break }
    }
    if (-not $webview) { $webview = 'NOT FOUND in the EdgeUpdate client keys' }
    $onPath = foreach ($tool in @('node', 'dotnet', 'git', 'bash', 'sharpee', 'pnpm')) {
        $found = Get-Command $tool -ErrorAction SilentlyContinue
        if ($found) { "on PATH: $tool -> $($found.Source)" } else { "on PATH: $tool -> no" }
    }
    Write-Lines 'machine.txt' (@(
            "windows: $($os.Caption) $($os.Version) build $($os.BuildNumber) $($os.OSArchitecture)",
            "computer: $env:COMPUTERNAME user: $env:USERNAME",
            "webview2 runtime: $webview",
            "documents: $([Environment]::GetFolderPath('MyDocuments'))"
        ) + $onPath)

    # --- 2. Install -----------------------------------------------------
    if (-not (Test-Path -LiteralPath $Setup -PathType Leaf)) { Stop-Run "no Setup.exe at $Setup" }
    $sha = (Get-FileHash -Algorithm SHA256 -LiteralPath $Setup).Hash.ToLowerInvariant()
    $before = Test-Path -LiteralPath $InstallRoot
    $install = Start-Process -FilePath $Setup -ArgumentList '--silent' -PassThru
    $install.Handle | Out-Null
    if (-not $install.WaitForExit(300000)) {
        try { $install.Kill() } catch { }
        Write-Lines 'setup.txt' @("sha256: $sha", 'command: Setup.exe --silent', 'exit: none - still running after 300 s, ended by the runner')
        Stop-Run 'Setup.exe --silent did not return in 300 s'
    }
    Start-Sleep -Seconds 3
    $runningAfterSetup = Get-Running 'PaneHost'
    $shortcuts = @()
    foreach ($folder in @([Environment]::GetFolderPath('Desktop'), [Environment]::GetFolderPath('StartMenu'), [Environment]::GetFolderPath('Programs'))) {
        if (Test-Path -LiteralPath $folder) {
            $shortcuts += @(Get-ChildItem -LiteralPath $folder -Filter '*.lnk' -Recurse -ErrorAction SilentlyContinue |
                    Where-Object { $_.Name -like '*Chord*' } | ForEach-Object { "shortcut: $($_.FullName)" })
        }
    }
    if ($shortcuts.Count -eq 0) { $shortcuts = @('shortcut: none found on the Desktop or in the Start menu') }
    $top = @()
    if (Test-Path -LiteralPath $InstallRoot) {
        $top = @(Get-ChildItem -LiteralPath $InstallRoot | ForEach-Object { "installed: $($_.Name)" })
    }
    $runningLines = @('app running once Setup returned: no')
    if ($runningAfterSetup.Count -gt 0) { $runningLines = @($runningAfterSetup | ForEach-Object { "app running once Setup returned: $_" }) }
    Write-Lines 'setup.txt' (@(
            "sha256: $sha",
            "bytes: $((Get-Item -LiteralPath $Setup).Length)",
            'command: Setup.exe --silent',
            "exit: $($install.ExitCode)",
            "install folder existed before: $before",
            "install folder: $InstallRoot"
        ) + $top + $shortcuts + $runningLines)
    # An app Setup started is closed here, so the exit-state run below is the only one.
    Get-Process -Name 'PaneHost' -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue

    $exe = Join-Path $Installed $MainExe
    if (-not (Test-Path -LiteralPath $exe -PathType Leaf)) { Stop-Run "Setup.exe exited $($install.ExitCode) and left no $exe" }

    # --- 2b. The signatures, as this machine reads them ------------------
    # Read here and not only on the PC that packed: this machine has no part in
    # the signing, so its reading is the one a reader's machine will make.
    $signatureLines = foreach ($signed in @(@('setup', $Setup), @('installed app', $exe))) {
        $sig = Get-AuthenticodeSignature -LiteralPath $signed[1]
        "$($signed[0]): $($sig.Status); signer: $($sig.SignerCertificate.Subject); timestamped: $([bool]$sig.TimeStamperCertificate)"
    }
    Write-Lines 'signature.txt' $signatureLines

    # --- 3. The installed toolchain's own line --------------------------
    $launcher = Join-Path $Installed 'toolchain\bin\sharpee.cmd'
    if (-not (Test-Path -LiteralPath $launcher -PathType Leaf)) { Stop-Run "the installed app has no $launcher" }
    [Console]::OutputEncoding = [System.Text.Encoding]::UTF8
    $versionLine = (& $launcher --version 2>&1 | Out-String).Trim()
    Write-Lines 'toolchain.txt' @("launcher: $launcher", "exit: $LASTEXITCODE", "version line: $versionLine")

    # --- 4. The installed app's exit-state run ---------------------------
    # On a copy under Documents: the run builds the story and edits its test tree.
    if (-not (Test-Path -LiteralPath $Story -PathType Container)) { Stop-Run "no story folder at $Story" }
    $work = Join-Path ([Environment]::GetFolderPath('MyDocuments')) ('Chord Ava Run\' + (Split-Path -Leaf $Story))
    if (Test-Path -LiteralPath $work) { Remove-Item -Recurse -Force -LiteralPath $work }
    New-Item -ItemType Directory -Force -Path (Split-Path -Parent $work) | Out-Null
    Copy-Item -Recurse -LiteralPath $Story -Destination $work
    $storyFile = @(Get-ChildItem -LiteralPath $work -Filter '*.story')[0]
    if (-not $storyFile) { Stop-Run "the story copy at $work holds no .story file" }

    $devOut = Join-Path $env:TEMP 'chord-ava-run-dev'
    if (Test-Path -LiteralPath $devOut) { Remove-Item -Recurse -Force -LiteralPath $devOut }
    $env:SHARPEE_IDE_DEV_OUT = $devOut
    # Nothing may point the installed app at a toolchain or a checkout: it must
    # resolve its own, which its log names as the tier it used.
    Remove-Item Env:\SHARPEE_IDE_TOOLCHAIN -ErrorAction SilentlyContinue
    Remove-Item Env:\SHARPEE_REPO -ErrorAction SilentlyContinue

    $clock = [System.Diagnostics.Stopwatch]::StartNew()
    $run = Start-Process -FilePath $exe -ArgumentList '--app-exit-state', ('"' + $storyFile.FullName + '"') -PassThru
    $run.Handle | Out-Null
    $exited = $run.WaitForExit($TimeoutSeconds * 1000)
    if (-not $exited) { try { $run.Kill() } catch { } }
    $clock.Stop()
    Start-Sleep -Seconds 3
    $left = @(Get-Running 'node') + @(Get-Running 'PaneHost')
    $leftLines = @('still running afterwards: nothing')
    if ($left.Count -gt 0) { $leftLines = @($left | ForEach-Object { "still running afterwards: $_" }) }
    $exitText = 'none - ended by the runner at the time limit'
    if ($exited) { $exitText = "$($run.ExitCode)" }
    Write-Lines 'run.txt' (@(
            "command: $exe --app-exit-state $($storyFile.FullName)",
            "exit: $exitText",
            "seconds: $([int]$clock.Elapsed.TotalSeconds) (limit $TimeoutSeconds)"
        ) + $leftLines)

    $log = Join-Path $devOut 'shell-log.txt'
    if (Test-Path -LiteralPath $log -PathType Leaf) {
        Copy-Item -LiteralPath $log -Destination (Join-Path $Result 'shell-log.txt') -Force
    }
    else {
        Stop-Run "the installed app's run left no $log (exit $exitText)"
    }

    # --- 5. Uninstall, when asked ----------------------------------------
    if ($Uninstall) {
        $update = Join-Path $InstallRoot 'Update.exe'
        if (-not (Test-Path -LiteralPath $update -PathType Leaf)) { Stop-Run "no $update to uninstall with" }
        $un = Start-Process -FilePath $update -ArgumentList '--uninstall', '--silent' -PassThru
        $un.Handle | Out-Null
        $unExited = $un.WaitForExit(120000)
        Start-Sleep -Seconds 5
        $remaining = @('left behind: nothing; the install folder is gone')
        if (Test-Path -LiteralPath $InstallRoot) {
            $remaining = @(Get-ChildItem -LiteralPath $InstallRoot -Recurse -ErrorAction SilentlyContinue | Select-Object -First 20 | ForEach-Object { "left behind: $($_.FullName)" })
            if ($remaining.Count -eq 0) { $remaining = @("left behind: the empty folder $InstallRoot") }
        }
        $unExit = 'none - still running after 120 s'
        if ($unExited) { $unExit = "$($un.ExitCode)" }
        Write-Lines 'uninstall.txt' (@('command: Update.exe --uninstall --silent', "exit: $unExit") + $remaining)
    }

    [System.IO.File]::WriteAllLines($donePath, @('ok'), $Utf8)
    Write-Host 'run-installed: ok'
    exit 0
}
catch {
    Stop-Run "an error the runner did not expect: $($_.Exception.Message)"
}
