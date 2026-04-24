const endpointFromQuery = new URLSearchParams(window.location.search).get("backend");
const endpoint = endpointFromQuery || window.__BACKEND_ENDPOINT__ || "http://localhost:5000/validar";

const cadenaInput = document.getElementById("cadena");
const validarBtn = document.getElementById("validarBtn");
const estadoCarga = document.getElementById("estadoCarga");
const resultado = document.getElementById("resultado");
const estadoFinal = document.getElementById("estadoFinal");
const mensajeError = document.getElementById("mensajeError");
const trazaBody = document.getElementById("trazaBody");
const candado = document.getElementById("candado");

function getFallos(estado) {
  if (estado === "q0") return 0;
  if (estado === "q1") return 1;
  if (estado === "q2") return 2;
  if (estado === "q3") return 3;
  if (estado === "q4") return 4;
  return "?";
}

function setLoading(v) {
  estadoCarga.classList.toggle("hidden", !v);
  validarBtn.disabled = v;
}

function pintarCandado(estado) {
  candado.className = "lock";
  if (estado === "q0") {
    candado.textContent = "🔓";
    candado.classList.add("ok");
    return;
  }
  if (estado === "q4") {
    candado.textContent = "⛔";
    candado.classList.add("blocked");
    return;
  }
  candado.textContent = "🔒";
  candado.classList.add("warn");
}

function pintarTraza(traza) {
  if (!traza.length) {
    trazaBody.innerHTML = '<tr><td colspan="5" class="empty">Sin transiciones.</td></tr>';
    return;
  }

  trazaBody.innerHTML = traza
    .map(
      (p, i) => `
      <tr>
        <td>${i + 1}</td>
        <td>${p.simbolo}</td>
        <td>${p.estado_antes}</td>
        <td>${p.estado_despues}</td>
        <td>${getFallos(p.estado_despues)}</td>
      </tr>
    `
    )
    .join("");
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
      throw new Error(data.error || "Error de validacion");
    }

    const ok = data.resultado === "Accept";
    resultado.textContent = ok ? "Aceptado" : "Rechazado";
    resultado.className = `result ${ok ? "accept" : "reject"}`;
    estadoFinal.textContent = `Estado final: ${data.estado_final}`;
    pintarCandado(data.estado_final);
    pintarTraza(data.traza || []);
  } catch (error) {
    resultado.textContent = "Rechazado";
    resultado.className = "result reject";
    estadoFinal.textContent = "Estado final: N/A";
    candado.textContent = "⚠";
    candado.className = "lock warn";
    trazaBody.innerHTML = '<tr><td colspan="5" class="empty">No se pudo obtener traza.</td></tr>';
    mensajeError.textContent = error.message || "Error de red";
    mensajeError.classList.remove("hidden");
  } finally {
    setLoading(false);
  }
}

validarBtn.addEventListener("click", validar);
cadenaInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") validar();
});
