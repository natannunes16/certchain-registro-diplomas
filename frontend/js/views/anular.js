import { PAPEIS } from "../config/abi.js";
import { anularDiploma } from "../services/contract.js";
import { obterPapel } from "../state/session.js";
import { renderizarBloqueio } from "../ui/components.js";
import { mostrarAviso } from "../ui/toast.js";

async function aoAnular() {
  if (!confirm("Anular este diploma? A ação fica registrada na blockchain.")) return;
  const codigo = document.querySelector("#cod").value.trim();
  const motivo = document.querySelector("#mot").value.trim();
  await anularDiploma(codigo, motivo, mostrarAviso);
}

export function renderizarAnular(container) {
  if (obterPapel() !== PAPEIS.INSTITUICAO) {
    container.innerHTML = renderizarBloqueio("Somente a instituição que registrou o diploma pode anulá-lo.");
    return;
  }
  container.innerHTML = `<div class="card"><h1>Anular diploma</h1><label>Código de validação</label><input id="cod" class="mono"><label>Motivo da anulação</label><input id="mot"><button class="red" id="ok">Anular diploma</button></div>`;
  document.querySelector("#ok").onclick = aoAnular;
}
