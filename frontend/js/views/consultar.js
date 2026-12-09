import { consultarDiploma } from "../services/contract.js";
import { renderizarDetalheDiploma } from "../ui/components.js";
import { mostrarAviso } from "../ui/toast.js";
import { traduzirErro } from "../utils/errors.js";

async function aoConsultar() {
  const saida = document.querySelector("#out");
  try {
    const codigo = document.querySelector("#cod").value.trim();
    const { diploma, instituicao } = await consultarDiploma(codigo);
    saida.innerHTML = `<div class="card">${renderizarDetalheDiploma(diploma, instituicao.nome)}</div>`;
  } catch (erro) {
    saida.innerHTML = "";
    mostrarAviso(`Erro: ${traduzirErro(erro)}`, true);
  }
}

export function renderizarConsultar(container) {
  container.innerHTML = `<div class="card"><h1>Consultar diploma</h1><label>Código de validação</label><input id="cod" class="mono"><button id="ok">Consultar</button></div><div id="out"></div>`;
  document.querySelector("#ok").onclick = aoConsultar;
}
