@echo off
rem Start Rebel Company on Windows: double-click. Close this window to turn everything off.
rem Needs Node 22.5+ and the Claude Code CLI; if something is missing it says so and opens the page to install it.
setlocal EnableExtensions
cd /d "%~dp0"
title Rebel Company - chiudi questa finestra per spegnere tutto
set "PORT_=%PORT%"
if "%PORT_%"=="" set "PORT_=4377"
set "URL=http://localhost:%PORT_%/"
set "PATH=%PATH%;%ProgramFiles%\nodejs;%APPDATA%\npm;%USERPROFILE%\.local\bin"

where node >nul 2>nul
if errorlevel 1 (
  call :problem "Manca Node.js, il programma che fa girare Rebel Company. Premi Si per aprire la pagina di download (versione LTS), installalo e poi riapri Rebel Company." "https://nodejs.org/"
  exit /b 1
)
node bin\node-ok.js
if errorlevel 1 (
  call :problem "La tua versione di Node.js e troppo vecchia: serve la 22.5 o piu recente. Premi Si per aprire la pagina di download, installala e poi riapri Rebel Company." "https://nodejs.org/"
  exit /b 1
)
where claude >nul 2>nul
if errorlevel 1 (
  call :problem "Manca Claude Code, il programma che fa lavorare i dipendenti. Premi Si per aprire la pagina di installazione, installalo, aprilo una volta e accedi con il tuo abbonamento. Poi riapri Rebel Company." "https://claude.com/claude-code"
  exit /b 1
)

node bin\open-when-ready.js --check "%URL%"
if not errorlevel 1 (
  node bin\open-when-ready.js "%URL%"
  exit /b 0
)

set "FLAG="
for /f "delims=" %%F in ('node bin\sqlite-flag.js') do set "FLAG=%%F"
echo Rebel Company si sta avviando... Chiudi questa finestra per spegnere tutto.
start "" /b node bin\open-when-ready.js "%URL%"
rem REBEL_SUPERVISED: after an update the server exits with code 75 and this window starts it again (same window, nothing to click).
rem The loop is ONE block on purpose: cmd reads a batch file piece by piece, and an update replaces this very file while it runs.
set "REBEL_SUPERVISED=1"
for /l %%i in (1,1,100000) do (
  node %FLAG% server.js
  if not errorlevel 75 (
    echo.
    echo Rebel Company si e fermata. Premi un tasto per chiudere.
    pause >nul
    exit /b 0
  )
  echo Rebel Company si riavvia...
)
exit /b 0

:problem
powershell -NoProfile -Command "Add-Type -AssemblyName PresentationFramework; $r=[System.Windows.MessageBox]::Show('%~1','Rebel Company','YesNo','Warning'); if($r -eq 'Yes'){Start-Process '%~2'}"
exit /b 0
