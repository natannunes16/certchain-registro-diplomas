import { consultarDiploma, validarDiploma } from "../services/contract.js";
import { renderizarDetalheDiploma } from "../ui/components.js";
import { conectarCampoHash, renderizarCampoHash } from "../ui/hashField.js";
import { mostrarAviso } from "../ui/toast.js";
import { traduzirErro } from "../utils/errors.js";
import { escaparHtml } from "../utils/format.js";

async function aoValidar() {
  try {
    const codigo = document.querySelector("#cod").value.trim();
    const hash = document.querySelector("#h").value.trim();
    const { valido, mensagem } = await validarDiploma(codigo, hash);

    let extra = "";
    let classe = valido ? "ok" : "warn";
    const titulo = valido ? "Diploma válido e autêntico" : "Diploma não validado";

    if (valido || /anulado/.test(mensagem)) {
      const { diploma, instituicao } = await consultarDiploma(codigo);
      extra = renderizarDetalheDiploma(diploma, instituicao.nome);
      if (!valido) classe = "no";
    } else if (/inexistente/.test(mensagem)) {
      classe = "no";
    }

    document.querySelector("#out").innerHTML = `<div class="res ${classe}"><h2>${escaparHtml(titulo)}</h2><p>${escaparHtml(mensagem)}</p>${extra}</div>`;
  } catch (erro) {
    mostrarAviso(`Erro: ${traduzirErro(erro)}`, true);
  }
}

export function renderizarValidar(container) {
  container.innerHTML = `<div class="card"><h1>Validar diploma</h1><p>Confira a autenticidade e o status de um diploma registrado.</p>
  <label>Código de validação</label><input id="cod" class="mono">${renderizarCampoHash("h")}<button id="ok">Validar</button></div><div id="out"></div>`;
  conectarCampoHash("h");
  document.querySelector("#ok").onclick = aoValidar;
}
