const endpointFromQuery = new URLSearchParams(window.location.search).get("backend");
const endpoint = endpointFromQuery || window.__BACKEND_ENDPOINT__ || "http://localhost:5000/validar";

const cadenaInput = document.getElementById("cadena");
const validarBtn = document.getElementById("validarBtn");
const limpiarBtn = document.getElementById("limpiarBtn");
const sequenceView = document.getElementById("secuenciaVisual");
const chipButtons = document.querySelectorAll(".chip[data-symbol]");
const estadoCarga = document.getElementById("estadoCarga");
const resultado = document.getElementById("resultado");
const estadoFinal = document.getElementById("estadoFinal");
const mensajeError = document.getElementById("mensajeError");
const trazaBody = document.getElementById("trazaBody");

function setLoading(v) {
  estadoCarga.classList.toggle("hidden", !v);
  validarBtn.disabled = v;
}

function updateSequence() {
  const cadena = cadenaInput.value;
  sequenceView.textContent = `Secuencia: ${cadena || "(vacia)"}`;
}

chipButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    cadenaInput.value += btn.dataset.symbol;
    updateSequence();
  });
});

limpiarBtn.addEventListener("click", () => {
  cadenaInput.value = "";
  updateSequence();
});

cadenaInput.addEventListener("input", updateSequence);

function asTags(estados) {
  if (!estados || !estados.length) return "{}";
  return estados.map((e) => `<span class="tag">${e}</span>`).join("");
}

function pintarTraza(traza) {
  if (!traza.length) {
    trazaBody.innerHTML = '<tr><td colspan="4" class="empty">Sin transiciones.</td></tr>';
    return;
  }

  trazaBody.innerHTML = traza
    .map(
      (p, i) => `
      <tr>
        <td>${i + 1}</td>
        <td>${p.simbolo}</td>
        <td>${asTags(p.estados_antes)}</td>
        <td>${asTags(p.estados_despues)}</td>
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
    estadoFinal.textContent = `Estados finales activos: ${(data.estado_final || []).join(", ") || "{}"}`;
    pintarTraza(data.traza || []);
  } catch (error) {
    resultado.textContent = "Rechazado";
    resultado.className = "result reject";
    estadoFinal.textContent = "Estados finales activos: {}";
    trazaBody.innerHTML = '<tr><td colspan="4" class="empty">No se pudo obtener traza.</td></tr>';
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

updateSequence();
