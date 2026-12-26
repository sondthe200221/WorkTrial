param([switch]$Stop, [switch]$NoBrowser, [switch]$AI, [switch]$Reload)
# Desktop demo only. All child services are loopback-only and run as the current user.
$ErrorActionPreference = 'Stop'
$base = 'http://127.0.0.1:4273'
$root = if ($env:WORKTRIAL_DEMO_DIR) { [IO.Path]::GetFullPath($env:WORKTRIAL_DEMO_DIR) } else { Join-Path $env:LOCALAPPDATA 'WorkTrialLab' }
$cluster = Join-Path $root 'postgres-17'
$vault = Join-Path $root 'credentials.dpapi'
$record = Join-Path $root 'session.json'
$log = Join-Path $root 'postgres.log'
$bin = Join-Path $PSScriptRoot 'runtime\pg\bin'
if (!(Test-Path -LiteralPath "$bin\pg_ctl.exe")) {
  $bin = Join-Path $PSScriptRoot 'runtime\node_modules\@embedded-postgres\windows-x64\native\bin'
}
if (!(Test-Path -LiteralPath "$bin\pg_ctl.exe")) {
  $bin = Join-Path $PSScriptRoot '..\..\work\pg-local\node_modules\@embedded-postgres\windows-x64\native\bin'
}
$ctl = Join-Path $bin 'pg_ctl.exe'
$node = Join-Path $PSScriptRoot 'runtime\node.exe'
if (!(Test-Path -LiteralPath $node)) { $node = (Get-Command node.exe -CommandType Application | Select-Object -First 1).Source }
if (!(Test-Path -LiteralPath $ctl)) { throw 'Missing PostgreSQL runtime. Extract the complete WorkTrial Windows package.' }
$node = (Resolve-Path -LiteralPath $node).Path

function Test-WorkTrialPort([int]$Port) {
  $tcp = [Net.Sockets.TcpClient]::new()
  try { $tcp.Connect('127.0.0.1', $Port); return $true }
  catch { return $false }
  finally { $tcp.Dispose() }
}

function Test-WorkTrialReady {
  try {
    $ready = Invoke-RestMethod -Uri "$base/readyz" -TimeoutSec 3
    if (!$ready.ready) { return $false }
    $html = (Invoke-WebRequest -Uri "$base/lab.html" -UseBasicParsing -TimeoutSec 5).Content
    return ($html.Contains('window.LABS') -and $html.Contains('window.Progress') -and $html.Contains('WorkTrial'))
  } catch { return $false }
}

function Get-WorkTrialWeb {
  if (!(Test-Path -LiteralPath $record)) { return }
  $info = Get-Content -LiteralPath $record -Raw | ConvertFrom-Json
  if ($info.root -ne $PSScriptRoot -or $info.exe -ne $node) { return }
  $web = Get-Process -Id $info.pid -ErrorAction SilentlyContinue
  if ($web -and $web.Path -eq $node -and $web.StartTime.ToUniversalTime().Ticks.ToString() -eq $info.utcTicks) { return $web }
}

function Test-WorkTrialDatabase {
  if (!(Test-Path -LiteralPath "$cluster\PG_VERSION") -or !(Test-Path -LiteralPath $vault)) { return $false }
  & $ctl -D $cluster status *> $null
  return ($LASTEXITCODE -eq 0)
}

function Stop-WorkTrialDatabase {
  if (Test-WorkTrialDatabase) {
    & $ctl -D $cluster -w -m fast stop
    if ($LASTEXITCODE -ne 0) { throw 'Could not stop the WorkTrial PostgreSQL cluster.' }
  }
}

function Initialize-WorkTrialData {
  if (!(Test-Path -LiteralPath $vault)) {
    if ((Test-Path -LiteralPath $root) -and (Get-ChildItem -LiteralPath $root -Force | Select-Object -First 1)) {
      throw 'The demo folder is not empty and has no WorkTrial credentials. Choose an empty WORKTRIAL_DEMO_DIR.'
    }
    $null = [IO.Directory]::CreateDirectory($root)
    $bytes = New-Object byte[] 48
    $rng = [Security.Cryptography.RandomNumberGenerator]::Create()
    try { $rng.GetBytes($bytes) } finally { $rng.Dispose() }
    $secret = [BitConverter]::ToString($bytes).Replace('-','').ToLowerInvariant()
    ConvertFrom-SecureString (ConvertTo-SecureString $secret -AsPlainText -Force) | Set-Content -LiteralPath $vault -Encoding ASCII
  }
  $protected = ConvertTo-SecureString (Get-Content -LiteralPath $vault -Raw).Trim()
  $secret = [Net.NetworkCredential]::new('', $protected).Password
  if ($secret -notmatch '^[0-9a-f]{96}$') { throw 'WorkTrial credentials are not valid.' }
  if (!(Test-Path -LiteralPath "$cluster\PG_VERSION")) {
    Write-Host 'Preparing the local PostgreSQL database for first use...'
    $file = Join-Path $root ('worktrial-init-' + [guid]::NewGuid().ToString('N') + '.tmp')
    try {
      $null = New-Item -Path $file -ItemType File
      $acl = New-Object Security.AccessControl.FileSecurity
      $acl.SetAccessRuleProtection($true,$false)
      $acl.AddAccessRule([Security.AccessControl.FileSystemAccessRule]::new([Security.Principal.WindowsIdentity]::GetCurrent().User,'FullControl','Allow'))
      Set-Acl -LiteralPath $file -AclObject $acl
      [IO.File]::WriteAllText($file,$secret.Substring(0,48),[Text.Encoding]::ASCII)
      & "$bin\initdb.exe" -D $cluster -A scram-sha-256 -U wtadmin --encoding=UTF8 --locale=C "--pwfile=$file" --no-instructions
      if ($LASTEXITCODE -ne 0) { throw 'Could not initialize PostgreSQL. Existing files were not overwritten.' }
    } finally {
      if (Test-Path -LiteralPath $file) { Remove-Item -LiteralPath $file }
    }
  }
  $env:APP_PASSWORD = $secret.Substring(48)
  $env:WORKTRIAL_DATABASE_URL = 'postgres://wtadmin:' + $secret.Substring(0,48) + '@127.0.0.1:55473/postgres'
}

$mutex = [Threading.Mutex]::new($false, 'Local\WorkTrialLab4273')
try { $acquired = $mutex.WaitOne(0) } catch [Threading.AbandonedMutexException] { $acquired = $true }
if (!$acquired) { throw 'Another WorkTrial launcher is busy. Please wait.' }
$startedDb = $false
$startedWeb = $null
Push-Location -LiteralPath $PSScriptRoot
try {
  $web = Get-WorkTrialWeb
  if ($Stop -or $Reload) {
    if ($web) {
      Stop-Process -InputObject $web
      $null = $web.WaitForExit(5000)
    } elseif (Test-WorkTrialPort 4273) {
      throw 'Port 4273 belongs to another process or WorkTrial installation. Nothing was stopped.'
    }
    $web=$null
    if($Stop){
      Stop-WorkTrialDatabase
      & powershell.exe -NoProfile -ExecutionPolicy RemoteSigned -File "$PSScriptRoot\mentor-local.ps1" -Stop
      Write-Host 'WorkTrial stopped. Saved work was retained.'
      exit 0
    }
  }
  if (!$web) {
    if (Test-WorkTrialPort 4273) { throw 'Port 4273 is already occupied. WorkTrial did not replace the existing service.' }
    if (!(Test-Path -LiteralPath 'node_modules\pg\package.json')) { throw 'Missing pg. Extract the Windows package or run npm ci.' }
    if (!(Test-WorkTrialDatabase)) {
      if (Test-WorkTrialPort 55473) { throw 'Port 55473 is occupied. No other database will be used.' }
      Initialize-WorkTrialData
      & $ctl -D $cluster -w -l $log -o '-h 127.0.0.1 -p 55473 -c shared_buffers=64MB -c max_connections=60' start
      if ($LASTEXITCODE -ne 0) { throw "Database startup failed. See $log" }
      $startedDb = $true
    } else {
      Initialize-WorkTrialData
    }
    & $node bootstrap.mjs *> $null
    if ($LASTEXITCODE -ne 0) { throw 'WorkTrial could not initialize application tables or permissions.' }
    $env:WORKTRIAL_DATABASE_URL = 'postgres://wt_app:' + $env:APP_PASSWORD + '@127.0.0.1:55473/postgres'
    $env:APP_PASSWORD = $null
    $env:WORKTRIAL_ORIGIN = $null
    $env:WORKTRIAL_CONTAINER = $null
    $env:WORKTRIAL_INVITE = $null
    $env:WORKTRIAL_ADAPTER = 'offline'
    if($AI){$env:WORKTRIAL_ADAPTER='qwen4'}
    $env:PORT = '4273'
    $startedWeb = Start-Process -FilePath $node -ArgumentList 'server.mjs' -WorkingDirectory $PSScriptRoot -WindowStyle Hidden -PassThru
    $web = $startedWeb
    @{pid=$web.Id;utcTicks=$web.StartTime.ToUniversalTime().Ticks.ToString();exe=$node;root=$PSScriptRoot} | ConvertTo-Json | Set-Content -LiteralPath $record -Encoding UTF8
  }
  $deadline = (Get-Date).AddSeconds(25)
  while (!(Test-WorkTrialReady)) {
    if ($web.HasExited -or (Get-Date) -gt $deadline) { throw 'Web server is not ready. Check that the whole application was extracted.' }
    Start-Sleep -Milliseconds 300
  }
  if ($web.HasExited) { throw 'WorkTrial web server exited.' }
  Write-Host "WorkTrial ready at $base/  |  Stop with WorkTrial-Web.cmd stop"
} catch {
  if ($startedWeb -and !$startedWeb.HasExited) { Stop-Process -InputObject $startedWeb }
  if ($startedDb) { Stop-WorkTrialDatabase }
  throw
} finally {
  $env:WORKTRIAL_DATABASE_URL = $null
  $env:APP_PASSWORD = $null
  Pop-Location
  $mutex.ReleaseMutex()
  $mutex.Dispose()
}
if (!$NoBrowser) { Start-Process "$base/" }
