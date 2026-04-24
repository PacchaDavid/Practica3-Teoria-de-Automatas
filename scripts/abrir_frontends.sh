#!/usr/bin/env bash
set -euo pipefail

PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
PID_FILE="$PROJECT_ROOT/.pids_ejercicios"

FRONTENDS=(
  "ejercicio-1-transacciones/frontend/index.html"
  "ejercicio-2-cerradura/frontend/index.html"
  "ejercicio-3-notacion-cientifica/frontend/index.html"
  "ejercicio-4-ids/frontend/index.html"
  "ejercicio-5-iot-telemetria/frontend/index.html"
  "ejercicio-6-bioinformatica/frontend/index.html"
)

open_with_default_browser() {
  local target="$1"

  if command -v xdg-open >/dev/null 2>&1; then
    xdg-open "$target" >/dev/null 2>&1 &
    return 0
  fi

  if command -v open >/dev/null 2>&1; then
    open "$target" >/dev/null 2>&1 &
    return 0
  fi

  if command -v start >/dev/null 2>&1; then
    start "$target" >/dev/null 2>&1 &
    return 0
  fi

  echo "[ERROR] No se encontro un comando para abrir el navegador por defecto (xdg-open/open/start)."
  return 1
}

urlencode() {
  local raw="$1"
  local encoded=""
  local i ch

  for ((i = 0; i < ${#raw}; i++)); do
    ch="${raw:i:1}"
    case "$ch" in
      [a-zA-Z0-9.~_-]) encoded+="$ch" ;;
      *) encoded+=$(printf '%%%02X' "'${ch}") ;;
    esac
  done

  printf '%s' "$encoded"
}

declare -A PORT_BY_EJERCICIO=()

if [ -f "$PID_FILE" ]; then
  while IFS='|' read -r _pid ejercicio port; do
    if [ -n "${ejercicio:-}" ] && [ -n "${port:-}" ]; then
      PORT_BY_EJERCICIO["$ejercicio"]="$port"
    fi
  done < "$PID_FILE"
fi

echo "Abriendo frontends en el navegador por defecto..."

for frontend_rel in "${FRONTENDS[@]}"; do
  frontend_abs="$PROJECT_ROOT/$frontend_rel"
  ejercicio="${frontend_rel%%/*}"
  port="${PORT_BY_EJERCICIO[$ejercicio]:-5000}"
  backend_endpoint="http://localhost:$port/validar"
  backend_query="$(urlencode "$backend_endpoint")"
  file_url="file://$frontend_abs?backend=$backend_query"

  if [ ! -f "$frontend_abs" ]; then
    echo "[WARN] No existe: $frontend_abs"
    continue
  fi

  open_with_default_browser "$file_url"
  echo "[OK] abierto: $frontend_rel (backend $backend_endpoint)"
done

echo "Listo."
