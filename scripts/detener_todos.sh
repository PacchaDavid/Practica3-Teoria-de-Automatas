#!/usr/bin/env bash
set -euo pipefail

PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
PID_FILE="$PROJECT_ROOT/.pids_ejercicios"

if [ ! -f "$PID_FILE" ]; then
  echo "No existe archivo de PIDs: $PID_FILE"
  exit 0
fi

while IFS='|' read -r pid ejercicio port; do
  if [ -n "${pid:-}" ] && kill -0 "$pid" >/dev/null 2>&1; then
    kill "$pid"
    echo "[OK] detenido $ejercicio en puerto $port (PID $pid)"
  else
    echo "[INFO] PID no activo para $ejercicio (PID ${pid:-N/A})"
  fi

  runtime_config="$PROJECT_ROOT/$ejercicio/frontend/runtime-config.js"
  if [ -d "$PROJECT_ROOT/$ejercicio/frontend" ]; then
    cat > "$runtime_config" <<EOF
window.__BACKEND_ENDPOINT__ = "http://localhost:5000/validar";
window.__BACKEND_PORT_DYNAMIC__ = false;
EOF
    echo "[OK] restaurada configuracion runtime: $runtime_config"
  fi
done < "$PID_FILE"

rm -f "$PID_FILE"
echo "Detencion completada."
