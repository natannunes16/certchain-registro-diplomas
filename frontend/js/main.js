import { contratoConectado, iniciarContrato, obterEnderecoContrato, obterPapel } from "./services/contract.js";
import { conectarCarteira, registrarEventosCarteira } from "./services/wallet.js";
import { definirSessao } from "./state/session.js";
import { mostrarAviso } from "./ui/toast.js";
import { traduzirErro } from "./utils/errors.js";
import { encurtarEndereco } from "./utils/format.js";
import { renderizarAnular } from "./views/anular.js";
import { renderizarConsultar } from "./views/consultar.js";
import { renderizarInstituicoes } from "./views/instituicoes.js";
import { renderizarPainel } from "./views/painel.js";
import { renderizarRegistrar } from "./views/registrar.js";
import { renderizarValidar } from "./views/validar.js";

const ROTAS = {
  painel: ["Painel", renderizarPainel],
  validar: ["Validar diploma", renderizarValidar],
  consultar: ["Consultar diploma", renderizarConsultar],
  registrar: ["Registrar diploma", renderizarRegistrar],
  anular: ["Anular diploma", renderizarAnular],
  instituicoes: ["Gestão de instituições", renderizarInstituicoes],
};

function renderizarNavegacao(rotaAtiva) {
  document.querySelector("#nav").innerHTML = Object.entries(ROTAS)
    .map(([chave, [nome]]) => `<a href="#${chave}" class="${chave === rotaAtiva ? "on" : ""}">${nome}</a>`)
    .join("");
}

async function navegar() {
  const hash = location.hash.slice(1);
  const rota = hash in ROTAS ? hash : "painel";
  renderizarNavegacao(rota);

  const view = document.querySelector("#view");
  if (!contratoConectado()) {
    view.innerHTML = `<div class="card"><h1>Conecte sua carteira</h1><p>Clique em "Conectar MetaMask" e selecione a rede Hardhat Local (31337).</p></div>`;
    return;
  }

  view.innerHTML = "Carregando…";
  try {
    await ROTAS[rota][1](view);
  } catch (erro) {
    view.innerHTML = "";
    mostrarAviso(`Erro: ${traduzirErro(erro)}`, true);
  }
}

async function conectar() {
  try {
    const { signer, conta } = await conectarCarteira(obterEnderecoContrato());
    iniciarContrato(signer);
    const papel = await obterPapel(conta);
    definirSessao(conta, papel);

    document.querySelector("#rede").textContent = "● Hardhat Local • 31337";
    document.querySelector("#conta").textContent = encurtarEndereco(conta);
    document.querySelector("#papel").textContent = papel;
    document.querySelector("#conectar").style.display = "none";
    navegar();
  } catch (erro) {
    mostrarAviso(traduzirErro(erro), true);
  }
}

document.querySelector("#conectar").onclick = conectar;
window.addEventListener("hashchange", navegar);
registrarEventosCarteira(() => location.reload());
navegar();
