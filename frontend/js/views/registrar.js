import { PAPEIS } from "../config/abi.js";
import { registrarDiploma } from "../services/contract.js";
import { obterPapel } from "../state/session.js";
import { renderizarBloqueio } from "../ui/components.js";
import { conectarCampoHash, renderizarCampoHash } from "../ui/hashField.js";
import { mostrarAviso } from "../ui/toast.js";

async function aoRegistrar() {
  const codigo = document.querySelector("#cod").value.trim();
  const hash = document.querySelector("#h").value.trim();
  const emec = BigInt(document.querySelector("#emec").value || 0);
  if (await registrarDiploma(codigo, hash, emec, mostrarAviso)) {
    location.hash = "painel";
  }
}

export function renderizarRegistrar(container) {
  if (obterPapel() !== PAPEIS.INSTITUICAO) {
    container.innerHTML = renderizarBloqueio("Apenas instituições autorizadas pelo órgão regulador podem registrar diplomas. Troque de conta na MetaMask.");
    return;
  }
  container.innerHTML = `<div class="card"><h1>Registrar diploma</h1><label>Código de validação</label><input id="cod" class="mono">${renderizarCampoHash("h")}
  <label>Código e-MEC da registradora</label><input id="emec" type="number" min="1"><button id="ok">Registrar diploma</button></div>`;
  conectarCampoHash("h");
  document.querySelector("#ok").onclick = aoRegistrar;
}
