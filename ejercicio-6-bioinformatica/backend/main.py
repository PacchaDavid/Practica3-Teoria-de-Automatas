import os

from flask import Flask, jsonify, request
from flask_cors import CORS

from automata import ALFABETO, ALFABETO_TEXTO, simular

app = Flask(__name__)
CORS(app)


@app.post("/validar")
def validar():
    data = request.get_json(silent=True) or {}
    cadena = data.get("cadena")

    if not isinstance(cadena, str):
        return jsonify({"error": "El campo 'cadena' es obligatorio y debe ser string"}), 400

    for simbolo in cadena:
        if simbolo not in ALFABETO:
            return jsonify(
                {"error": f"Símbolo '{simbolo}' no pertenece al alfabeto {ALFABETO_TEXTO}"}
            ), 400

    return jsonify(simular(cadena)), 200


if __name__ == "__main__":
    port = int(os.getenv("PORT", "5000"))
    app.run(host="0.0.0.0", port=port, debug=False, use_reloader=False)
