ALFABETO = {"k", "g", "f", "x", "o"}
ALFABETO_TEXTO = "{k, g, f, x, o}"

ESTADO_INICIAL = "q0"
ESTADOS_ACEPTACION = {"q3"}
ORDEN_ESTADOS = ["q0", "q1", "q2", "q3"]

TRANSICIONES = {
    "q0": {
        "k": {"q0", "q1"},
        "g": {"q0"},
        "f": {"q0"},
        "x": {"q0"},
        "o": {"q0"},
    },
    "q1": {
        "g": {"q2"},
    },
    "q2": {
        "x": {"q2"},
        "f": {"q3"},
        "k": {"q2"},
        "g": {"q2"},
    },
    "q3": {
        "k": {"q3"},
        "g": {"q3"},
        "f": {"q3"},
        "x": {"q3"},
        "o": {"q3"},
    },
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
