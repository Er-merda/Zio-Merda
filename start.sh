#!/usr/bin/env bash
set -e

echo "======================================"
echo "  Modello 730 – Avvio Applicazione"
echo "======================================"

# Controlla Node.js
if ! command -v node &>/dev/null; then
  echo "ERRORE: Node.js non trovato. Scaricalo da https://nodejs.org (versione 18+)"
  exit 1
fi

# Controlla pnpm (installa se assente)
if ! command -v pnpm &>/dev/null; then
  echo "Installazione pnpm..."
  npm install -g pnpm
fi

# Percorso assoluto del database (usato sia da push-sqlite che dal server)
export SQLITE_PATH="$(pwd)/modello730.db"

echo "[1/4] Installazione dipendenze..."
pnpm install --no-frozen-lockfile

echo "[2/4] Compilazione interfaccia grafica..."
export PORT=8000
export BASE_PATH=/
cd artifacts/modello730
pnpm run build
cd ../..

echo "[3/4] Compilazione server..."
cd artifacts/api-server
pnpm run build
cd ../..

echo "[4/4] Inizializzazione database locale (SQLite)..."
cd lib/db
pnpm run push-sqlite || true
cd ../..

echo ""
echo "======================================"
echo "  App pronta su http://localhost:8000"
echo "======================================"

PORT=8000 node artifacts/api-server/dist/index.mjs
