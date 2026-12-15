@echo off
rem Rebel Company (Windows): starts the server in the background (no black window, started by launcher.vbs) and opens the browser.
rem Log: %APPDATA%\RebelCompany\RebelCompany.log. To stop: "Ferma Rebel Company".
setlocal EnableExtensions
set "HERE=%~dp0"
set "PORT_=%PORT%"
if "%PORT_%"=="" set "PORT_=4377"
set "URL=http://localhost:%PORT_%/"
set "PATH=%HERE%;%APPDATA%\npm;%USERPROFILE%\.local\bin;%ProgramFiles%\nodejs;%PATH%"
if not defined OFFICE_DATA set "OFFICE_DATA=%APPDATA%\RebelCompany"
if not defined OFFICE_PROJECT_ROOT set "OFFICE_PROJECT_ROOT=%USERPROFILE%\Documents\Rebel Company"
if not exist "%OFFICE_DATA%" mkdir "%OFFICE_DATA%"
if not exist "%OFFICE_PROJECT_ROOT%" mkdir "%OFFICE_PROJECT_ROOT%"
cd /d "%HERE%app"

"%HERE%node.exe" bin\open-when-ready.js --check "%URL%"
if not errorlevel 1 (
  "%HERE%node.exe" bin\open-when-ready.js "%URL%"
  exit /b 0
)

rem Claude Code may still be missing: the getting started guide in the browser installs it and signs you in (no dialog, never stop here)

set "FLAG="
for /f "delims=" %%F in ('"%HERE%node.exe" bin\sqlite-flag.js') do set "FLAG=%%F"
start "" /b "%HERE%node.exe" bin\open-when-ready.js "%URL%"
rem after an update the server exits with code 75 and this loop starts it again. ONE block on purpose: an update replaces this very file while it runs.
set "REBEL_SUPERVISED=1"
for /l %%i in (1,1,100000) do (
  "%HERE%node.exe" %FLAG% server.js >> "%OFFICE_DATA%\RebelCompany.log" 2>&1
  if not errorlevel 75 exit /b 0
)
exit /b 0
