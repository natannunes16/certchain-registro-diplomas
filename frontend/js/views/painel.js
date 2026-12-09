import { STATUS_DIPLOMA } from "../config/abi.js";
import { listarRecentes } from "../services/contract.js";
import { escaparHtml, formatarData } from "../utils/format.js";

function renderizarLinhaRecente({ diploma, nomeInstituicao }) {
  const status = STATUS_DIPLOMA[diploma.status];
  return `<tr><td class="mono">${escaparHtml(diploma.codigoValidacao)}</td><td>${escaparHtml(nomeInstituicao)}</td><td>${formatarData(diploma.dataRegistro)}</td><td><span class="pill ${status}">${status}</span></td></tr>`;
}

export async function renderizarPainel(container) {
  const { totalAtivos, totalAnulados, totalDiplomas, recentes } = await listarRecentes();
  const linhas = recentes.map(renderizarLinhaRecente).join("");
  const corpoTabela = linhas || '<tr><td colspan="4">Nenhum diploma registrado ainda. Use "Registrar diploma".</td></tr>';

  container.innerHTML = `<h1>Painel de Registro de Diplomas</h1><p>Visão geral dos diplomas gravados no contrato.</p>
  <div class="grid"><div class="card">Diplomas ativos<div class="n">${totalAtivos}</div></div><div class="card">Diplomas anulados<div class="n">${totalAnulados}</div></div><div class="card">Total registrado<div class="n">${totalDiplomas}</div></div></div>
  <div class="card"><h2>Registros recentes</h2><table><tr><th>Código</th><th>Instituição</th><th>Data</th><th>Status</th></tr>${corpoTabela}</table></div>`;
}
