const endpointFromQuery = new URLSearchParams(window.location.search).get("backend");
const endpoint = endpointFromQuery || window.__BACKEND_ENDPOINT__ || "http://localhost:5001/validar";

const cadenaInput = document.getElementById("cadena");
const validarBtn = document.getElementById("validarBtn");
const estadoCarga = document.getElementById("estadoCarga");
const resultado = document.getElementById("resultado");
const estadoFinal = document.getElementById("estadoFinal");
const mensajeError = document.getElementById("mensajeError");
const trazaBody = document.getElementById("trazaBody");

function setLoading(isLoading) {
  estadoCarga.classList.toggle("hidden", !isLoading);
  validarBtn.disabled = isLoading;
}

function pintarTraza(traza = []) {
  if (!traza.length) {
    trazaBody.innerHTML = '<tr><td colspan="4" class="empty">Sin transiciones.</td></tr>';
    return;
  }

  trazaBody.innerHTML = traza
    .map((paso, i) => {
      const cls = /q3/.test(paso.estado_despues)
        ? "ok"
        : /qE|qError/.test(paso.estado_despues)
          ? "bad"
          : "";

      return `
        <tr>
          <td>${i + 1}</td>
          <td>${paso.simbolo}</td>
          <td>${paso.estado_antes}</td>
          <td class="${cls}">${paso.estado_despues}</td>
        </tr>
      `;
    })
    .join("");
}

function pintarResultado(data) {
  const isAccept = data.resultado === "Accept";
  resultado.textContent = isAccept ? "Aceptado" : "Rechazado";
  resultado.className = `result ${isAccept ? "accept" : "reject"}`;
  estadoFinal.textContent = `Estado final: ${data.estado_final ?? "N/A"}`;
}

async function validar() {
  const cadena = cadenaInput.value.trim();
  mensajeError.classList.add("hidden");

  setLoading(true);
  try {
    const resp = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cadena }),
    });

    const data = await resp.json();

    if (!resp.ok) {
      throw new Error(data.error || "Error al validar la cadena");
    }

    pintarResultado(data);
    pintarTraza(data.traza);
  } catch (error) {
    resultado.textContent = "Rechazado";
    resultado.className = "result reject";
    estadoFinal.textContent = "Estado final: N/A";
    trazaBody.innerHTML = '<tr><td colspan="4" class="empty">No se pudo obtener traza.</td></tr>';
    mensajeError.textContent = error.message || "Error de red al conectar con backend.";
    mensajeError.classList.remove("hidden");
  } finally {
    setLoading(false);
  }
}

validarBtn.addEventListener("click", validar);
cadenaInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    validar();
  }
});
