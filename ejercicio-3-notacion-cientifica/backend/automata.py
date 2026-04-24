ALFABETO = {"d", "s", "p", "e"}
ALFABETO_TEXTO = "{d, s, p, e}"

ESTADO_INICIAL = "q0"
ESTADOS_ACEPTACION = {"q2", "q3", "q7"}

TRANSICIONES = {
    ("q0", "s"): "q1",
    ("q0", "d"): "q2",
    ("q0", "p"): "q4",
    ("q1", "d"): "q2",
    ("q1", "p"): "q4",
    ("q2", "d"): "q2",
    ("q2", "p"): "q3",
    ("q2", "e"): "q5",
    ("q3", "d"): "q3",
    ("q3", "e"): "q5",
    ("q4", "d"): "q3",
    ("q5", "s"): "q6",
    ("q5", "d"): "q7",
    ("q6", "d"): "q7",
    ("q7", "d"): "q7",
}


def _transicionar(estado: str, simbolo: str) -> str:
    if estado == "qE":
        return "qE"
    return TRANSICIONES.get((estado, simbolo), "qE")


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
