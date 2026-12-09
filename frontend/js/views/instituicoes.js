import { PAPEIS } from "../config/abi.js";
import { autorizarInstituicao, descredenciarInstituicao, listarInstituicoes } from "../services/contract.js";
import { obterPapel } from "../state/session.js";
import { renderizarBloqueio } from "../ui/components.js";
import { mostrarAviso } from "../ui/toast.js";
import { escaparHtml } from "../utils/format.js";

function renderizarLinhaInstituicao({ carteira, nome, codigoEmec, autorizada }) {
  const classe = autorizada ? "Ativo" : "Anulado";
  const texto = autorizada ? "Autorizada" : "Descredenciada";
  return `<tr><td>${escaparHtml(nome)}</td><td>${codigoEmec}</td><td class="mono">${carteira}</td><td><span class="pill ${classe}">${texto}</span></td></tr>`;
}

function renderizarFormulario(ehRegulador) {
  if (!ehRegulador) {
    return renderizarBloqueio("Somente o órgão regulador (quem implantou o contrato) autoriza ou descredencia instituições.");
  }
  return `<div class="card"><h2>Autorizar ou descredenciar</h2><label>Carteira da instituição</label><input id="cart" class="mono" placeholder="0x…">
    <label>Nome</label><input id="nome"><label>Código e-MEC</label><input id="emec" type="number" min="1">
    <button id="aut">Autorizar</button> <button class="red" id="des">Descredenciar</button></div>`;
}

export async function renderizarInstituicoes(container) {
  const instituicoes = await listarInstituicoes();
  const linhas = instituicoes.map(renderizarLinhaInstituicao).join("");
  const ehRegulador = obterPapel() === PAPEIS.REGULADOR;
  const corpoTabela = linhas || '<tr><td colspan="4">Nenhuma instituição autorizada ainda.</td></tr>';

  container.innerHTML = `<h1>Gestão de instituições</h1>${renderizarFormulario(ehRegulador)}<div class="card"><h2>Instituições</h2><table><tr><th>Nome</th><th>e-MEC</th><th>Carteira</th><th>Situação</th></tr>${corpoTabela}</table></div>`;

  if (!ehRegulador) return;
  document.querySelector("#aut").onclick = async () => {
    const ok = await autorizarInstituicao(
      document.querySelector("#cart").value.trim(),
      document.querySelector("#nome").value.trim(),
      BigInt(document.querySelector("#emec").value || 0),
      mostrarAviso,
    );
    if (ok) renderizarInstituicoes(container);
  };
  document.querySelector("#des").onclick = async () => {
    if (await descredenciarInstituicao(document.querySelector("#cart").value.trim(), mostrarAviso)) {
      renderizarInstituicoes(container);
    }
  };
}
