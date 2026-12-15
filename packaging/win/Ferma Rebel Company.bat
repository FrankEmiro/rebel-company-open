@echo off
rem Stops Rebel Company (the server running in the background).
set "PORT_=%PORT%"
if "%PORT_%"=="" set "PORT_=4377"
set "FOUND="
for /f "tokens=5" %%P in ('netstat -ano ^| findstr /R /C:":%PORT_% .*LISTENING"') do (
  taskkill /PID %%P /F >nul 2>nul
  set "FOUND=1"
)
if defined FOUND (echo Rebel Company fermata.) else (echo Rebel Company non era in funzione.)
timeout /t 2 >nul
