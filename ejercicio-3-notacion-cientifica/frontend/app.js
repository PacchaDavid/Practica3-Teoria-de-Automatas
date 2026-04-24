const endpointFromQuery = new URLSearchParams(window.location.search).get("backend");
const endpoint = endpointFromQuery || window.__BACKEND_ENDPOINT__ || "http://localhost:5000/validar";

const numeroRealInput = document.getElementById("numeroReal");
const validarBtn = document.getElementById("validarBtn");
const conversion = document.getElementById("conversion");
const estadoCarga = document.getElementById("estadoCarga");
const resultado = document.getElementById("resultado");
const estadoFinal = document.getElementById("estadoFinal");
const mensajeError = document.getElementById("mensajeError");
const trazaBody = document.getElementById("trazaBody");

function classFromChar(ch) {
  if (ch >= "0" && ch <= "9") return { symbol: "d", label: "digito" };
  if (ch === "+" || ch === "-") return { symbol: "s", label: "signo" };
  if (ch === ".") return { symbol: "p", label: "punto decimal" };
  if (ch === "e" || ch === "E") return { symbol: "e", label: "exponente" };
  return null;
}

function convertir(numeroReal) {
  const symbols = [];
  const mapping = [];

  for (const ch of numeroReal) {
    const clas = classFromChar(ch);
    if (!clas) {
      return { error: `Caracter invalido: '${ch}'` };
    }
    symbols.push(clas.symbol);
    mapping.push({ char: ch, label: clas.label, symbol: clas.symbol });
  }

  return {
    cadenaSimbolica: symbols.join(""),
    mapping,
  };
}

function setLoading(v) {
  estadoCarga.classList.toggle("hidden", !v);
  validarBtn.disabled = v;
}

function pintarTraza(traza, mapping) {
  if (!traza.length) {
    trazaBody.innerHTML = '<tr><td colspan="5" class="empty">Sin transiciones.</td></tr>';
    return;
  }

  trazaBody.innerHTML = traza
    .map((paso, i) => {
      const m = mapping[i] || { char: "-", label: "-" };
      return `
        <tr>
          <td>${i + 1}</td>
          <td>${m.char}</td>
          <td>${m.label} (${paso.simbolo})</td>
          <td>${paso.estado_antes}</td>
          <td>${paso.estado_despues}</td>
        </tr>
      `;
    })
    .join("");
}

async function validar() {
  const numeroReal = numeroRealInput.value.trim();
  mensajeError.classList.add("hidden");

  const conv = convertir(numeroReal);
  if (conv.error) {
    conversion.textContent = "Conversion: -";
    resultado.textContent = "Rechazado";
    resultado.className = "result reject";
    estadoFinal.textContent = "Estado final: N/A";
    trazaBody.innerHTML = '<tr><td colspan="5" class="empty">No se pudo convertir la entrada.</td></tr>';
    mensajeError.textContent = conv.error;
    mensajeError.classList.remove("hidden");
    return;
  }

  conversion.textContent = `Conversion: ${numeroReal || "(vacio)"} -> ${conv.cadenaSimbolica || "(vacio)"}`;

  setLoading(true);
  try {
    const resp = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cadena: conv.cadenaSimbolica }),
    });

    const data = await resp.json();
    if (!resp.ok) {
      throw new Error(data.error || "Error de validacion");
    }

    const ok = data.resultado === "Accept";
    resultado.textContent = ok ? "Aceptado" : "Rechazado";
    resultado.className = `result ${ok ? "accept" : "reject"}`;
    estadoFinal.textContent = `Estado final: ${data.estado_final}`;
    pintarTraza(data.traza || [], conv.mapping);
  } catch (error) {
    resultado.textContent = "Rechazado";
    resultado.className = "result reject";
    estadoFinal.textContent = "Estado final: N/A";
    trazaBody.innerHTML = '<tr><td colspan="5" class="empty">No se pudo obtener traza.</td></tr>';
    mensajeError.textContent = error.message || "Error de red";
    mensajeError.classList.remove("hidden");
  } finally {
    setLoading(false);
  }
}

validarBtn.addEventListener("click", validar);
numeroRealInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") validar();
});
