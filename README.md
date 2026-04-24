# Practica3-Teoria-de-Automatas

## Estructura de scripts

Los scripts operativos ahora estan centralizados en `scripts/`:

- `scripts/setup_entornos.sh`: crea/actualiza entornos virtuales e instala dependencias.
- `scripts/levantar_todos.sh`: levanta los 6 backends en puertos consecutivos.
- `scripts/abrir_frontends.sh`: abre los 6 frontends en el navegador por defecto.
- `scripts/detener_todos.sh`: detiene todos los backends levantados.
- `scripts/dev.sh`: comando orquestador para levantar todo y detener con `Ctrl+C`.

Tambien se mantienen wrappers en raiz para compatibilidad (`setup_entornos.sh`, `levantar_todos.sh`, `abrir_frontends.sh`, `detener_todos.sh`).

## Flujo rapido (un solo comando)

Desde la raiz del proyecto:

```bash
./todo.sh
```

Este comando:

1. Levanta todos los backends con puertos dinamicos consecutivos.
2. Actualiza la configuracion runtime de cada frontend para apuntar al backend correcto.
3. Abre todos los frontends en el navegador por defecto.
4. Queda en ejecucion hasta que presiones `Ctrl+C`.

Garantia de sincronia frontend-backend:

- El script solo escribe la configuracion dinamica del frontend cuando confirma que el backend correspondiente quedo iniciado.
- Si algun backend falla al arrancar (por ejemplo, puerto ocupado), el flujo se detiene con error y no continua con una configuracion inconsistente.

Al presionar `Ctrl+C`, se ejecuta automaticamente la detencion de todos los backends y se restaura la configuracion por defecto de frontends.

## Comandos manuales (opcionales)

```bash
./setup_entornos.sh
./levantar_todos.sh
./abrir_frontends.sh
./detener_todos.sh
```

## Configuracion dinamica de backend para frontends

Cada frontend carga un archivo `runtime-config.js` con el endpoint backend a usar.

- Valor por defecto (modo individual): `http://localhost:5000/validar`
- Al ejecutar `./levantar_todos.sh`: se sobreescribe `runtime-config.js` de cada ejercicio con su puerto dinamico (`BASE_PORT + indice`).
- Al ejecutar `./detener_todos.sh`: se restaura la configuracion por defecto a puerto `5000`.

De esta forma, los frontends cambian automaticamente al puerto dinamico cuando se levantan todos los backends.
