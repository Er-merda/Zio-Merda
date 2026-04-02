#!/usr/bin/env bash

echo "======================================"
echo "  Modello 730 – Arresto Applicazione"
echo "======================================"

STOPPED=0

# Cerca e termina il processo Node.js che serve l'app sulla porta 8000
PIDS=$(lsof -ti tcp:8000 2>/dev/null)
if [ -n "$PIDS" ]; then
  echo "Arresto server su porta 8000 (PID: $PIDS)..."
  kill -TERM $PIDS 2>/dev/null
  sleep 1
  # Forza l'uscita se ancora in esecuzione
  kill -KILL $PIDS 2>/dev/null || true
  STOPPED=1
fi

# Cerca eventuali processi node legati all'app per nome file
NODE_PIDS=$(pgrep -f "artifacts/api-server/dist/index.mjs" 2>/dev/null)
if [ -n "$NODE_PIDS" ]; then
  echo "Arresto processo server (PID: $NODE_PIDS)..."
  kill -TERM $NODE_PIDS 2>/dev/null
  sleep 1
  kill -KILL $NODE_PIDS 2>/dev/null || true
  STOPPED=1
fi

if [ "$STOPPED" -eq 1 ]; then
  echo ""
  echo "Applicazione arrestata."
else
  echo ""
  echo "Nessun processo attivo trovato."
fi
