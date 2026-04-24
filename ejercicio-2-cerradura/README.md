# Ejercicio 2 - Sistema de Seguridad IoT (Cerradura Inteligente)

## Backend
1. Crear y activar entorno virtual.
2. Instalar dependencias:
   ```bash
   cd backend
   pip install -r requirements.txt
   ```
3. Ejecutar servidor:
   ```bash
   python main.py
   ```

Por defecto, el backend queda disponible en `http://localhost:5000/validar`.

## Puerto dinámico
Puedes definir el puerto al ejecutar usando la variable de entorno `PORT`:

```bash
cd backend
PORT=5002 python main.py
```

Endpoint resultante de ejemplo: `http://localhost:5002/validar`.

## Levantar todos los ejercicios con puertos consecutivos
Desde la raíz del proyecto:

```bash
./levantar_todos.sh
```

Opcionalmente, puedes cambiar el puerto base:

```bash
BASE_PORT=5001 ./levantar_todos.sh
```

Con `BASE_PORT=5001`, este ejercicio usa el puerto `5002`.
