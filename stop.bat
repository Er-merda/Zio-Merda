@echo off
echo ======================================
echo   Modello 730 - Arresto Applicazione
echo ======================================

set STOPPED=0

rem Cerca il processo in ascolto sulla porta 8000 e termina
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":8000 " ^| findstr "LISTENING" 2^>nul') do (
  echo Arresto server su porta 8000 (PID: %%a)...
  taskkill /PID %%a /F >nul 2>&1
  set STOPPED=1
)

rem Cerca eventuali processi node.exe legati all'app
for /f "tokens=2" %%a in ('tasklist /fi "imagename eq node.exe" /fo list 2^>nul ^| findstr "PID"') do (
  echo Arresto processo Node.js (PID: %%a)...
  taskkill /PID %%a /F >nul 2>&1
  set STOPPED=1
)

echo.
if "%STOPPED%"=="1" (
  echo Applicazione arrestata.
) else (
  echo Nessun processo attivo trovato.
)
pause
