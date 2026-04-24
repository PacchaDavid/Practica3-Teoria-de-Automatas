ALFABETO = {"c", "f"}
ALFABETO_TEXTO = "{c, f}"

ESTADO_INICIAL = "q0"
ESTADOS_ACEPTACION = {"q0"}

TRANSICIONES = {
    ("q0", "c"): "q0",
    ("q0", "f"): "q1",
    ("q1", "c"): "q0",
    ("q1", "f"): "q2",
    ("q2", "c"): "q0",
    ("q2", "f"): "q3",
    ("q3", "c"): "q3",
    ("q3", "f"): "q3"
}


def _transicionar(estado: str, simbolo: str) -> str:
    return TRANSICIONES.get((estado, simbolo), "q3")


def simular(cadena: str) -> dict:
    estado_actual = ESTADO_INICIAL
    traza = []

    for simbolo in cadena:
        estado_antes = estado_actual
        estado_actual = _transicionar(estado_actual, simbolo)
        traza.append(
            {
                "simbolo": simbolo,
                "estado_antes": estado_antes,
                "estado_despues": estado_actual,
            }
        )

    return {
        "resultado": "Accept" if estado_actual in ESTADOS_ACEPTACION else "Reject",
        "estado_final": estado_actual,
        "traza": traza,
    }