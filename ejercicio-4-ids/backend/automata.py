ALFABETO = {"s", "a", "r", "o"}
ALFABETO_TEXTO = "{s, a, r, o}"

ESTADO_INICIAL = "q0"
ESTADOS_ACEPTACION = {"q3"}
ORDEN_ESTADOS = ["q0", "q1", "q2", "q3", "qE"]

TRANSICIONES = {
    "q0": {
        "s": {"q0", "q1"},
        "a": {"q0"},
        "r": {"q0"},
        "o": {"q0"},
    },
    "q1": {
        "a": {"q2"},
        "o": {"qE"},
    },
    "q2": {
        "a": {"q2"},
        "r": {"q3"},
        "o": {"qE"},
    },
    "q3": {},
    "qE": {},
}


def _ordenar_estados(estados: set[str]) -> list[str]:
    return sorted(estados, key=lambda e: ORDEN_ESTADOS.index(e))


def simular(cadena: str) -> dict:
    estados_activos = {ESTADO_INICIAL}
    traza = []

    for simbolo in cadena:
        estados_antes = _ordenar_estados(estados_activos)
        nuevos_estados = set()

        for estado in estados_activos:
            nuevos_estados.update(TRANSICIONES.get(estado, {}).get(simbolo, set()))

        estados_despues = _ordenar_estados(nuevos_estados)
        traza.append(
            {
                "simbolo": simbolo,
                "estados_antes": estados_antes,
                "estados_despues": estados_despues,
            }
        )
        estados_activos = nuevos_estados

    estado_final = _ordenar_estados(estados_activos)
    resultado = "Accept" if any(e in ESTADOS_ACEPTACION for e in estados_activos) else "Reject"

    return {
        "resultado": resultado,
        "estado_final": estado_final,
        "traza": traza,
    }
