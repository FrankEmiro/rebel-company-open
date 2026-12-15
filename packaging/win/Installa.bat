@echo off
rem Installs Rebel Company for this Windows user (no admin needed): copies the files to %LOCALAPPDATA%\Programs\RebelCompany,
rem creates the Start menu and desktop shortcuts and starts it. Run it again to update; your data is never touched.
setlocal EnableExtensions
set "SRC=%~dp0"
set "DEST=%LOCALAPPDATA%\Programs\RebelCompany"
title Installazione di Rebel Company
echo Installo Rebel Company in: %DEST%
if exist "%DEST%\Ferma Rebel Company.bat" call "%DEST%\Ferma Rebel Company.bat" >nul 2>nul
if not exist "%DEST%" mkdir "%DEST%"
robocopy "%SRC%." "%DEST%" /E /NFL /NDL /NJH /NJS /NP /XF Installa.bat >nul
if errorlevel 8 (
  echo Copia non riuscita. Chiudi Rebel Company e riprova.
  pause
  exit /b 1
)
powershell -NoProfile -Command "$s=New-Object -ComObject WScript.Shell; $d='%DEST%'; foreach($p in @([Environment]::GetFolderPath('Programs'),[Environment]::GetFolderPath('Desktop'))){ $l=$s.CreateShortcut($p+'\Rebel Company.lnk'); $l.TargetPath=$env:WINDIR+'\System32\wscript.exe'; $l.Arguments='\"'+$d+'\launcher.vbs\"'; $l.IconLocation=$d+'\icon.ico'; $l.WorkingDirectory=$d; $l.Save() }; $l=$s.CreateShortcut([Environment]::GetFolderPath('Programs')+'\Ferma Rebel Company.lnk'); $l.TargetPath=$d+'\Ferma Rebel Company.bat'; $l.IconLocation=$d+'\icon.ico'; $l.Save()"
echo.
echo Fatto. Trovi "Rebel Company" sul desktop e nel menu Start. La avvio ora.
start "" "%WINDIR%\System32\wscript.exe" "%DEST%\launcher.vbs"
timeout /t 4 >nul
