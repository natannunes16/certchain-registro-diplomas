const MAPA_ESCAPE = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };

export function escaparHtml(texto) {
  return String(texto).replace(/[&<>"]/g, (caractere) => MAPA_ESCAPE[caractere]);
}

export function formatarData(timestamp) {
  return timestamp ? new Date(Number(timestamp) * 1000).toLocaleString("pt-BR") : "—";
}

export function encurtarEndereco(endereco) {
  return `${endereco.slice(0, 6)}…${endereco.slice(-4)}`;
}
