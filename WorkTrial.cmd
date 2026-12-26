@echo off
if /i "%~1"=="--ai" goto ai
if exist "%~dp0index.html" (
  start "" "%~dp0index.html"
  exit /b 0
)
echo Extract the complete WorkTrial ZIP first. Open index.html or WorkTrial.html.
pause
exit /b 1
:ai
powershell.exe -NoProfile -ExecutionPolicy RemoteSigned -File "%~dp0Start-WorkTrial.ps1"
if errorlevel 1 pause
