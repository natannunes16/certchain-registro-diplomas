import { ethers } from "https://cdn.jsdelivr.net/npm/ethers@6/+esm";
import { ENDERECO } from "../../config.js";
import { ABI, PAPEIS } from "../config/abi.js";
import { encurtarEndereco } from "../utils/format.js";
import { traduzirErro } from "../utils/errors.js";

let contrato = null;

export function obterEnderecoContrato() {
  return ENDERECO;
}

export function iniciarContrato(signer) {
  contrato = new ethers.Contract(ENDERECO, ABI, signer);
}

export function contratoConectado() {
  return Boolean(contrato);
}

export async function obterPapel(conta) {
  const regulador = await contrato.orgaoRegulador();
  if (regulador.toLowerCase() === conta.toLowerCase()) {
    return PAPEIS.REGULADOR;
  }
  const instituicao = await contrato.instituicoes(conta);
  return instituicao.autorizada ? PAPEIS.INSTITUICAO : PAPEIS.VISITANTE;
}

export async function enviarTransacao(metodo, args, aoNotificar) {
  try {
    const tx = await contrato[metodo](...args);
    aoNotificar?.("Transação enviada. Aguardando confirmação…", false);
    const recibo = await tx.wait();
    aoNotificar?.(`Confirmada no bloco #${recibo.blockNumber} (tx ${encurtarEndereco(tx.hash)})`, false);
    return true;
  } catch (erro) {
    aoNotificar?.(`Erro: ${traduzirErro(erro)}`, true);
    return false;
  }
}

export function autorizarInstituicao(carteira, nome, codigoEmec, aoNotificar) {
  return enviarTransacao("autorizarInstituicao", [carteira, nome, codigoEmec], aoNotificar);
}

export function descredenciarInstituicao(carteira, aoNotificar) {
  return enviarTransacao("descredenciarInstituicao", [carteira], aoNotificar);
}

export function registrarDiploma(codigoValidacao, hashXml, codigoEmecRegistradora, aoNotificar) {
  return enviarTransacao("emitirCertificado", [codigoValidacao, hashXml, codigoEmecRegistradora], aoNotificar);
}

export function anularDiploma(codigoValidacao, motivo, aoNotificar) {
  return enviarTransacao("revogarCertificado", [codigoValidacao, motivo], aoNotificar);
}

export async function consultarDiploma(codigoValidacao) {
  const diploma = await contrato.consultarCertificado(codigoValidacao);
  const instituicao = await contrato.instituicoes(diploma.instituicao);
  return { diploma, instituicao };
}

export async function validarDiploma(codigoValidacao, hashXml) {
  const [valido, mensagem] = await contrato.validarCertificado(codigoValidacao, hashXml);
  return { valido, mensagem };
}

export function gerarHashTexto(texto) {
  return contrato.gerarHashSha256(texto);
}

export async function listarInstituicoes() {
  const logs = await contrato.queryFilter(contrato.filters.InstituicaoAutorizada(), 0);
  const carteiras = [...new Set(logs.map((log) => log.args.carteira))];
  const lista = [];
  for (const carteira of carteiras) {
    const dados = await contrato.instituicoes(carteira);
    lista.push({ carteira, ...dados, nome: dados.nome, codigoEmec: dados.codigoEmec, autorizada: dados.autorizada });
  }
  return lista;
}

export async function listarRecentes(limite = 8) {
  const [totalAtivos, totalAnulados, totalDiplomas] = await Promise.all([
    contrato.totalAtivos(),
    contrato.totalAnulados(),
    contrato.totalDiplomas(),
  ]);
  const recentes = [];
  const total = Number(totalDiplomas);
  for (let i = total - 1; i >= Math.max(0, total - limite); i--) {
    const codigo = await contrato.codigosRegistrados(i);
    const { diploma, instituicao } = await consultarDiploma(codigo);
    recentes.push({ diploma, nomeInstituicao: instituicao.nome });
  }
  return { totalAtivos, totalAnulados, totalDiplomas, recentes };
}
