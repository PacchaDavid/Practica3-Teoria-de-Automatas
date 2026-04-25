const endpointFromQuery = new URLSearchParams(window.location.search).get("backend");
const endpoint = endpointFromQuery || window.__BACKEND_ENDPOINT__ || "http://localhost:5000/validar";

const cadenaInput = document.getElementById("cadena");
const validarBtn = document.getElementById("validarBtn");
const estadoCarga = document.getElementById("estadoCarga");
const resultado = document.getElementById("resultado");
const estadoFinal = document.getElementById("estadoFinal");
const mensajeError = document.getElementById("mensajeError");
const trazaBody = document.getElementById("trazaBody");
const secuenciaCeldas = document.getElementById("secuenciaCeldas");

function setLoading(v) {
  estadoCarga.classList.toggle("hidden", !v);
  validarBtn.disabled = v;
}

function getMatchIndices(cadena) {
  const chars = [...cadena];
  for (let i = 0; i < chars.length; i += 1) {
    if (chars[i] !== "k") continue;
    if (i + 1 >= chars.length || chars[i + 1] !== "g") continue;

    for (let j = i + 2; j < chars.length; j += 1) {
      if (chars[j] === "f") {
        const indices = [];
        for (let k = i; k <= j; k += 1) indices.push(k);
        return indices;
      }
    }
  }
  return [];
}

function pintarCeldas(cadena) {
  const chars = [...cadena];
  if (!chars.length) {
    secuenciaCeldas.innerHTML = '<span class="empty">Sin secuencia.</span>';
    return;
  }

  const marked = new Set(getMatchIndices(cadena));
  secuenciaCeldas.innerHTML = chars
    .map((ch, i) => `<span class="cell ${marked.has(i) ? "match" : ""}">${ch}</span>`)
    .join("");
}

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
  pintarCeldas(cadena);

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

pintarCeldas("");
