@echo off
setlocal
set "options="
if /i "%~1"=="ai" (
  powershell.exe -NoProfile -ExecutionPolicy RemoteSigned -File "%~dp0mentor-local.ps1"
  if errorlevel 1 (
    echo Cannot start Qwen. Run WorkTrial-Web.cmd without ai for classroom mode.
    pause
    exit /b 1
  )
  set "options=-AI -Reload"
)
if /i "%~1"=="stop" set "options=-Stop"
if /i "%~1"=="-Stop" set "options=-Stop"
if /i "%~1"=="-NoBrowser" set "options=-NoBrowser"
powershell.exe -NoProfile -ExecutionPolicy RemoteSigned -File "%~dp0launch-web.ps1" %options%
if errorlevel 1 (
  echo WorkTrial could not start or stop. Extract the entire Windows package first.
  pause
  exit /b 1
)
