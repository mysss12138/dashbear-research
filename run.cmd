@echo off
setlocal
pushd "%~dp0" || exit /b 1
call npm.cmd run desktop
set "result=%errorlevel%"
popd
if not "%result%"=="0" (
  echo Unable to start. Run install.cmd first.
  pause
)
exit /b %result%
