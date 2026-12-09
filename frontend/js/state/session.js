import { PAPEIS } from "../config/abi.js";

const estado = {
  conta: null,
  papel: PAPEIS.VISITANTE,
};

export function obterConta() {
  return estado.conta;
}

export function obterPapel() {
  return estado.papel;
}

export function definirSessao(conta, papel) {
  estado.conta = conta;
  estado.papel = papel;
}
