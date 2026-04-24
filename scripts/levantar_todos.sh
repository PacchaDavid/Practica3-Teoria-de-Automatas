#!/usr/bin/env bash
set -euo pipefail

PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
BASE_PORT="${BASE_PORT:-5001}"
LOG_DIR="$PROJECT_ROOT/.logs"
PID_FILE="$PROJECT_ROOT/.pids_ejercicios"

EJERCICIOS=(
  "ejercicio-1-transacciones"
  "ejercicio-2-cerradura"
  "ejercicio-3-notacion-cientifica"
  "ejercicio-4-ids"
  "ejercicio-5-iot-telemetria"
  "ejercicio-6-bioinformatica"
)

wait_backend_started() {
  local pid="$1"

  # Espera breve para detectar arranques fallidos (por ejemplo, puerto ocupado).
  for _ in {1..15}; do
    if kill -0 "$pid" >/dev/null 2>&1; then
      sleep 0.2
      continue
    fi
    return 1
  done

  kill -0 "$pid" >/dev/null 2>&1
}

mkdir -p "$LOG_DIR"
: > "$PID_FILE"

echo "Iniciando servicios en puertos consecutivos desde $BASE_PORT"

for i in "${!EJERCICIOS[@]}"; do
  ejercicio="${EJERCICIOS[$i]}"
  backend_dir="$PROJECT_ROOT/$ejercicio/backend"
  frontend_dir="$PROJECT_ROOT/$ejercicio/frontend"
  port=$((BASE_PORT + i))

  if [ ! -d "$backend_dir" ]; then
    echo "[WARN] No existe: $backend_dir"
    continue
  fi

  if [ -x "$backend_dir/.venv/bin/python" ]; then
    python_cmd="$backend_dir/.venv/bin/python"
  else
    python_cmd="python3"
  fi

  log_file="$LOG_DIR/$ejercicio.log"
  runtime_config="$frontend_dir/runtime-config.js"
  pid_capture="$LOG_DIR/$ejercicio.pid"

  (
    cd "$backend_dir"
    FLASK_DEBUG=0 PORT="$port" "$python_cmd" main.py >"$log_file" 2>&1 &
    echo $! > "$pid_capture"
  ) &

  wrapper_pid=$!
  pid=""

  for _ in {1..25}; do
    if [ -s "$pid_capture" ]; then
      pid="$(cat "$pid_capture")"
      break
    fi
    sleep 0.1
  done

  rm -f "$pid_capture"

  if [ -z "$pid" ]; then
    echo "[ERROR] No se pudo capturar el PID real de $ejercicio. Revisa: $log_file"
    kill "$wrapper_pid" >/dev/null 2>&1 || true
    exit 1
  fi

  if ! wait_backend_started "$pid"; then
    echo "[ERROR] $ejercicio no pudo iniciar en puerto $port. Revisa: $log_file"
    kill "$pid" >/dev/null 2>&1 || true
    kill "$wrapper_pid" >/dev/null 2>&1 || true
    exit 1
  fi

  if [ -d "$frontend_dir" ]; then
    cat > "$runtime_config" <<EOF
window.__BACKEND_ENDPOINT__ = "http://localhost:$port/validar";
window.__BACKEND_PORT_DYNAMIC__ = true;
EOF
  else
    echo "[WARN] No existe frontend para $ejercicio: $frontend_dir"
  fi

  echo "$pid|$ejercicio|$port" >> "$PID_FILE"
  echo "[OK] $ejercicio -> http://localhost:$port (PID $pid)"
done

echo
echo "Servicios levantados."
echo "PIDs guardados en: $PID_FILE"
echo "Logs en: $LOG_DIR"
