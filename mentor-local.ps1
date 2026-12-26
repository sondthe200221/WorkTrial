param([switch]$Stop,[string]$RuntimeDir=$env:WORKTRIAL_RUNTIME)
if(!$RuntimeDir){
  $runtimeHint=Join-Path $PSScriptRoot 'runtime.local.txt'
  if(Test-Path -LiteralPath $runtimeHint){$RuntimeDir=(Get-Content -LiteralPath $runtimeHint -Raw -Encoding UTF8).Trim()}
  else{$RuntimeDir=Join-Path $PSScriptRoot 'runtime'}
}
$ErrorActionPreference='Stop'
$root = if ($env:WORKTRIAL_DEMO_DIR) { [IO.Path]::GetFullPath($env:WORKTRIAL_DEMO_DIR) } else { Join-Path $env:LOCALAPPDATA 'WorkTrialLab' }
$record=Join-Path $root 'mentor-process.json'
$llama=Join-Path $RuntimeDir 'llama\llama-server.exe'
$model=Join-Path $RuntimeDir 'Qwen4-35B-A3B-UD-IQ2_XXS-00001-of-00002.gguf'
function Test-WorkTrialMentor {
  try {
    $health=Invoke-RestMethod 'http://127.0.0.1:18081/health' -TimeoutSec 3
    $models=Invoke-RestMethod 'http://127.0.0.1:18081/v1/models' -TimeoutSec 3
    return ($health.status -eq 'ok' -and $models.data.id -contains 'mentor-qwen')
  } catch {return $false}
}
$owned=$null
if(Test-Path -LiteralPath $record){
  $info=Get-Content -LiteralPath $record -Raw | ConvertFrom-Json
  $service=Get-Process -Id $info.pid -ErrorAction SilentlyContinue
  if($service -and $service.Path -eq $llama -and $service.StartTime.ToUniversalTime().Ticks.ToString() -eq $info.ticks){$owned=$service}
}
if($Stop){
  if($owned){Stop-Process -InputObject $owned; $null=$owned.WaitForExit(5000)}
  exit 0
}
if(Test-WorkTrialMentor){Write-Host 'Local mentor already available.';exit 0}
if(!$owned){
  $probe=[Net.Sockets.TcpClient]::new()
  try {$probe.Connect('127.0.0.1',18081)}catch{} 
  $occupied=$probe.Connected
  $probe.Dispose()
  if($occupied){throw 'Port 18081 in use. No service was replaced.'}
  foreach($part in @($llama,$model,$model.Replace('00001-of','00002-of'))){
    if(!(Test-Path -LiteralPath $part -PathType Leaf)){throw "Missing $part"}
  }
  $null=[IO.Directory]::CreateDirectory($root)
  $params='-m "'+$model+'" --host 127.0.0.1 --port 18081 --alias mentor-qwen -c 8192 -np 1 -fa on -ctk q8_0 -ctv q8_0 --log-disable'
  $owned=Start-Process -FilePath $llama -WorkingDirectory (Split-Path $llama) -ArgumentList $params -WindowStyle Hidden -PassThru
  @{pid=$owned.Id;ticks=$owned.StartTime.ToUniversalTime().Ticks.ToString()}|ConvertTo-Json|Set-Content -LiteralPath $record -Encoding UTF8
}
$deadline=(Get-Date).AddMinutes(6)
while(!(Test-WorkTrialMentor)){
 if($owned.HasExited -or (Get-Date) -gt $deadline){throw 'Local Qwen failed to start. Check available memory.'}
 Start-Sleep -Seconds 2
}
Write-Host 'mentor-qwen ready on loopback 18081.'
