ALFABETO = {"a", "c", "l", "x"}
ALFABETO_TEXTO = "{a, c, l, x}"

ESTADO_INICIAL = "q0"
ESTADOS_ACEPTACION = {"q3"}

DESCRIPCIONES = {
    "q0": "Inicial",
    "q1": "Autorizado",
    "q2": "Capturado",
    "q3": "Completado",
    "qE": "Cancelado",
    "qError": "Inválido",
}

TRANSICIONES = {
    ("q0", "a"): "q1",
    ("q1", "c"): "q2",
    ("q2", "l"): "q3",
    ("q1", "x"): "qE",
    ("q2", "x"): "qE",
}


def _transicionar(estado: str, simbolo: str) -> str:
    if estado in {"q3", "qE", "qError"}:
        return "qError"
    return TRANSICIONES.get((estado, simbolo), "qError")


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

    resultado = "Accept" if estado_actual in ESTADOS_ACEPTACION else "Reject"
    estado_final = f"{estado_actual} ({DESCRIPCIONES.get(estado_actual, 'Desconocido')})"

    return {
        "resultado": resultado,
        "estado_final": estado_final,
        "traza": traza,
    }