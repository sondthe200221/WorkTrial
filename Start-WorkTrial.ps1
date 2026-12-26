param(
  [string]$RuntimeDir = $env:WORKTRIAL_RUNTIME,
  [switch]$NoBrowser,
  [switch]$TestRoles,
  [switch]$Offline,
  [switch]$ModelOnly
)
if(!$RuntimeDir){
  $runtimeHint=Join-Path $PSScriptRoot 'runtime.local.txt'
  if(Test-Path -LiteralPath $runtimeHint){$RuntimeDir=(Get-Content -LiteralPath $runtimeHint -Raw -Encoding UTF8).Trim()}
  else{$RuntimeDir=Join-Path $PSScriptRoot 'runtime'}
}
$ErrorActionPreference = 'Stop'
$base = 'http://127.0.0.1:18081'
$app = 'http://127.0.0.1:4173/'
function Invoke-RoleChecks {
  Push-Location -LiteralPath $PSScriptRoot
  try {
    & $node tests/live-roles.mjs
    if ($LASTEXITCODE -ne 0) { throw 'Check the failed role or connection above.' }
  } finally { Pop-Location }
}
function Test-MentorModel {
  try {
    $models = Invoke-RestMethod "$base/v1/models" -TimeoutSec 3
    return ($models.data.id -contains 'mentor-qwen')
  } catch { return $false }
}
function Test-WorkTrialPort([int]$PortNumber) {
  $probe = New-Object System.Net.Sockets.TcpClient
  try { $probe.Connect('127.0.0.1',$PortNumber); return $true } catch { return $false }
  finally { $probe.Dispose() }
}
$owned = $null
$web = $null
try {
  if (!$ModelOnly) {
    $node = (Get-Command node -CommandType Application -ErrorAction Stop | Select-Object -First 1).Source
    if (Test-WorkTrialPort 4173) {
      $running = Invoke-RestMethod ($app + 'api/status') -TimeoutSec 4
      if ($null -eq $running.enabled) { throw 'Port 4173 is occupied.' }
      Write-Host "WorkTrial already running at $app ($($running.provider))"
      if ($TestRoles) { Invoke-RoleChecks; return }
      if (!$NoBrowser) { Start-Process $app }
      return
    }
  }
  if (!$Offline) {
    if (!(Test-WorkTrialPort 18081)) {
      $llama = Join-Path $RuntimeDir 'llama\llama-server.exe'
      $model = Join-Path $RuntimeDir 'Qwen4-35B-A3B-UD-IQ2_XXS-00001-of-00002.gguf'
      foreach ($file in @($llama,$model,$model.Replace('00001-of','00002-of'))) {
        if (!(Test-Path -LiteralPath $file -PathType Leaf)) { throw "Missing $file. For offline mode, open index.html." }
      }
      Write-Host 'Loading local Qwen4-35B-A3B. Please wait...'
      $params = '-m "' + $model + '" --host 127.0.0.1 --port 18081 --alias mentor-qwen -c 16384 -np 1 -fa on -ctk q8_0 -ctv q8_0 --log-disable'
      $owned = Start-Process -FilePath $llama -WorkingDirectory (Split-Path $llama) -ArgumentList $params -WindowStyle Hidden -PassThru
    }
    $until = (Get-Date).AddMinutes(6)
    while (!(Test-MentorModel)) {
      if (($owned -and $owned.HasExited) -or (Get-Date) -gt $until) { throw 'Cannot load mentor-qwen on 127.0.0.1:18081. Check RAM, VRAM and port.' }
      Start-Sleep -Seconds 2
    }
    Write-Host 'mentor-qwen is ready on localhost.'
    $env:WORKTRIAL_ADAPTER = 'qwen4'
  } else { $env:WORKTRIAL_ADAPTER = 'offline' }
  if ($ModelOnly) { if ($owned) { $owned.WaitForExit() }; return }
  $env:PORT = '4173'
  $web = Start-Process -FilePath $node -WorkingDirectory $PSScriptRoot -ArgumentList 'server.mjs' -WindowStyle Hidden -PassThru
  Start-Sleep -Seconds 1
  if ($web.HasExited) { throw 'WorkTrial failed to start. Requires Node.js 20+.' }
  $status = Invoke-RestMethod ($app + 'api/status') -TimeoutSec 4
  Write-Host "WorkTrial $app ($($status.provider)). Keep this window open. Ctrl+C to stop."
  if ($TestRoles) { Invoke-RoleChecks; return }
  if (!$NoBrowser) { Start-Process $app }
  while (!$web.HasExited) { Start-Sleep -Seconds 2 }
} finally {
  foreach ($child in @($web,$owned)) {
    if ($child -and !$child.HasExited) { $child.Kill() }
  }
}
