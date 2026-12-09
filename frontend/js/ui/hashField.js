import { gerarHashTexto } from "../services/contract.js";
import { traduzirErro } from "../utils/errors.js";
import { calcularSha256Arquivo } from "../utils/hash.js";
import { mostrarAviso } from "./toast.js";

export function renderizarCampoHash(id) {
  return `<label>Hash SHA-256 do XML</label><input id="${id}" class="mono" placeholder="0x…">
  <p><input type="file" id="${id}f" accept=".xml" style="width:auto"> <button class="sec" id="${id}t">Gerar a partir de texto</button></p>`;
}

export function conectarCampoHash(id) {
  const campo = document.querySelector(`#${id}`);
  document.querySelector(`#${id}f`).onchange = async (evento) => {
    const arquivo = evento.target.files[0];
    if (arquivo) {
      campo.value = await calcularSha256Arquivo(arquivo);
    }
  };
  document.querySelector(`#${id}t`).onclick = async () => {
    const texto = prompt("Cole o conteúdo do XML (ou qualquer texto):");
    if (texto === null) return;
    try {
      campo.value = await gerarHashTexto(texto);
    } catch (erro) {
      mostrarAviso(traduzirErro(erro), true);
    }
  };
}
