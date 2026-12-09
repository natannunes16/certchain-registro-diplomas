export function traduzirErro(erro) {
  if (erro.code === "ACTION_REJECTED") {
    return "Você recusou a transação na MetaMask.";
  }
  if (/coalesce|nonce/i.test(erro.message)) {
    return "A MetaMask recusou a transação. Se o nó Hardhat foi reiniciado, limpe os dados da aba de atividade da conta (Configurações > Avançado) e tente de novo.";
  }
  if (erro.revert?.name === "NaoAutorizado" || /NaoAutorizado/.test(erro.message)) {
    return "Sem permissão: esta conta não pode executar esta ação.";
  }
  return erro.reason || erro.revert?.args?.[0] || erro.shortMessage || erro.message;
}
