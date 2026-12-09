import { STATUS_DIPLOMA } from "../config/abi.js";
import { escaparHtml, formatarData } from "../utils/format.js";

export function renderizarPar(rotulo, valor, mono = false) {
  return `<div class="kv"><b>${rotulo}</b><span class="${mono ? "mono" : ""}">${escaparHtml(valor)}</span></div>`;
}

export function renderizarDetalheDiploma(diploma, nomeInstituicao) {
  const base =
    renderizarPar("Código de validação", diploma.codigoValidacao, true) +
    renderizarPar("Status", STATUS_DIPLOMA[diploma.status]) +
    renderizarPar("Instituição emissora", `${nomeInstituicao || "—"} (e-MEC ${diploma.codigoEmecEmissora})`) +
    renderizarPar("Carteira da instituição", diploma.instituicao, true) +
    renderizarPar("e-MEC da registradora", diploma.codigoEmecRegistradora) +
    renderizarPar("Data do registro", formatarData(diploma.dataRegistro)) +
    renderizarPar("Hash do XML", diploma.hashXml, true);

  if (Number(diploma.status) !== 2) return base;
  return (
    base +
    renderizarPar("Motivo da anulação", diploma.motivoAnulacao) +
    renderizarPar("Data da anulação", formatarData(diploma.dataAnulacao))
  );
}

export function renderizarBloqueio(texto) {
  return `<div class="res warn"><h2>Acesso restrito</h2><p>${texto}</p></div>`;
}
