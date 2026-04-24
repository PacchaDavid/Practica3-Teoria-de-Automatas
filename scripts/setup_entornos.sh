#!/usr/bin/env bash
set -euo pipefail

PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
BASE_DIR="$PROJECT_ROOT"
PYTHON_BIN="${PYTHON_BIN:-python3}"

if ! command -v "$PYTHON_BIN" >/dev/null 2>&1; then
  echo "Error: no se encontro '$PYTHON_BIN'. Exporta PYTHON_BIN con un ejecutable valido."
  exit 1
fi

if [ ! -d "$BASE_DIR" ]; then
  echo "Error: no se encontro el directorio $BASE_DIR"
  exit 1
fi

echo "Iniciando configuracion de entornos virtuales..."

for backend_dir in "$BASE_DIR"/ejercicio-*/backend; do
  [ -d "$backend_dir" ] || continue

  req_file="$backend_dir/requirements.txt"
  venv_dir="$backend_dir/.venv"

  echo
  echo "==> Procesando: $backend_dir"

  if [ ! -f "$req_file" ]; then
    echo "    - Omitido: no existe requirements.txt"
    continue
  fi

  if [ ! -d "$venv_dir" ]; then
    echo "    - Creando entorno virtual en $venv_dir"
    "$PYTHON_BIN" -m venv "$venv_dir"
  else
    echo "    - Entorno virtual ya existe en $venv_dir"
  fi

  echo "    - Instalando dependencias"
  "$venv_dir/bin/python" -m pip install --upgrade pip
  "$venv_dir/bin/python" -m pip install -r "$req_file"
done

echo

echo "Configuracion completada."
