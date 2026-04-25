ALFABETO = {"h", "t", "m", "c"}
ALFABETO_TEXTO = "{h, t, m, c}"

ESTADO_INICIAL = "q0"
ESTADOS_ACEPTACION = {"q2"}
ORDEN_ESTADOS = ["q0", "q1", "q2"]

TRANSICIONES = {
    "q0": {
        "h": {"q1"},
        "t": set(),
        "m": set(),
        "c": set(),
    },
    "q1": {
        "t": {"q1"},
        "m": {"q1"},
        "c": {"q2"},
    },
    "q2": {
        "h": set(),
        "t": set(),
        "m": set(),
        "c": set(),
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
