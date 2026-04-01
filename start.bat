@echo off
echo ======================================
echo   Modello 730 - Avvio Applicazione
echo ======================================

where node >nul 2>&1
if errorlevel 1 (
  echo ERRORE: Node.js non trovato. Scaricalo da https://nodejs.org ^(versione 18+^)
  pause
  exit /b 1
)

where pnpm >nul 2>&1
if errorlevel 1 (
  echo Installazione pnpm...
  call npm install -g pnpm
)

rem Percorso assoluto del database
set SQLITE_PATH=%CD%\modello730.db

echo [1/4] Installazione dipendenze...
call pnpm install --no-frozen-lockfile

echo [2/4] Compilazione interfaccia grafica...
set PORT=8000
set BASE_PATH=/
cd artifacts\modello730
call pnpm run build
cd ..\..

echo [3/4] Compilazione server...
cd artifacts\api-server
call pnpm run build
cd ..\..

echo [4/4] Inizializzazione database locale...
cd lib\db
call pnpm run push-sqlite
cd ..\..

echo.
echo ======================================
echo   App pronta su http://localhost:8000
echo ======================================

set PORT=8000
node artifacts\api-server\dist\index.mjs
pause
