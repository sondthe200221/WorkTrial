@echo off
setlocal
pushd "%~dp0"
where node.exe >nul 2>nul || goto failed
call npm.cmd ci --omit=dev --ignore-scripts --no-fund --no-audit
if errorlevel 1 goto failed
call npm.cmd install --prefix runtime --ignore-scripts --no-fund --no-audit --save-exact @embedded-postgres/windows-x64@17.12.0-beta.19
if errorlevel 1 goto failed
call WorkTrial-Web.cmd
popd
exit /b 0
:failed
echo Setup failed. Check Node.js 24, npm and the Internet connection.
popd
pause
exit /b 1
