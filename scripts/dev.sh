#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
STOPPED=0
STARTED=0

cleanup() {
  if [ "$STOPPED" -eq 1 ]; then
    return
  fi

  if [ "$STARTED" -eq 0 ]; then
    return
  fi

  STOPPED=1

  echo
  echo "Deteniendo servicios..."
  "$SCRIPT_DIR/detener_todos.sh"
}

on_interrupt() {
  cleanup
  exit 0
}

trap on_interrupt INT TERM
trap cleanup EXIT

cd "$PROJECT_ROOT"

"$SCRIPT_DIR/levantar_todos.sh"
STARTED=1
"$SCRIPT_DIR/abrir_frontends.sh"

echo
echo "Entorno listo. Presiona Ctrl+C para detener todos los backends."

while true; do
  sleep 1
done
