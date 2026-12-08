import { ethers } from "https://cdn.jsdelivr.net/npm/ethers@6/+esm";
import { ENDERECO } from "./config.js";

const ABI = [
    "error NaoAutorizado(address usuario)",
    "function orgaoRegulador() view returns (address)",
    "function instituicoes(address) view returns (string nome, uint256 codigoEmec, bool autorizada)",
    "function codigosRegistrados(uint256) view returns (string)",
    "function totalAtivos() view returns (uint256)",
    "function totalAnulados() view returns (uint256)",
    "function totalDiplomas() view returns (uint256)",
    "function autorizarInstituicao(address _carteira, string _nome, uint256 _codigoEmec)",
    "function descredenciarInstituicao(address _carteira)",
    "function emitirCertificado(string _codigoValidacao, bytes32 _hashXml, uint256 _codigoEmecRegistradora)",
    "function revogarCertificado(string _codigoValidacao, string _motivo)",
    "function consultarCertificado(string) view returns (tuple(string codigoValidacao, bytes32 hashXml, uint256 codigoEmecEmissora, uint256 codigoEmecRegistradora, address instituicao, uint256 dataRegistro, uint8 status, string motivoAnulacao, uint256 dataAnulacao))",
    "function validarCertificado(string, bytes32) view returns (bool valido, string mensagem)",
    "function gerarHashSha256(string) pure returns (bytes32)",
    "event InstituicaoAutorizada(address indexed carteira, string nome, uint256 codigoEmec)"
];
const ST = ["Inexistente", "Ativo", "Anulado"];
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const dt = (t) => (t ? new Date(Number(t) * 1000).toLocaleString("pt-BR") : "—");
const curto = (a) => a.slice(0, 6) + "…" + a.slice(-4);
const kv = (k, v, m) => `<div class="kv"><b>${k}</b><span class="${m ? "mono" : ""}">${esc(v)}</span></div>`;

let c, conta, papel = "Visitante";
const ROTAS = {
    painel: ["Painel", painel], validar: ["Validar diploma", validar], consultar: ["Consultar diploma", consultar],
    registrar: ["Registrar diploma", registrar], anular: ["Anular diploma", anular], instituicoes: ["Gestão de instituições", instituicoes]
};

function aviso(msg, erro) {
    const t = $("#toast"); t.textContent = msg; t.className = erro ? "err" : ""; t.style.display = "block";
    clearTimeout(aviso.t); aviso.t = setTimeout(() => (t.style.display = "none"), 7000);
}
function erroTexto(e) {
    if (e.code === "ACTION_REJECTED") return "Você recusou a transação na MetaMask.";
    if (e.revert?.name === "NaoAutorizado" || /NaoAutorizado/.test(e.message)) return "Sem permissão: esta conta não pode executar esta ação.";
    return e.reason || e.revert?.args?.[0] || e.shortMessage || e.message;
}
async function enviar(fn, ...args) {
    try {
        const tx = await c[fn](...args);
        aviso("Transação enviada. Aguardando confirmação…");
        const r = await tx.wait();
        aviso(`Confirmada no bloco #${r.blockNumber} (tx ${curto(tx.hash)})`);
        return true;
    } catch (e) { aviso("Erro: " + erroTexto(e), true); return false; }
}
async function sha256Arquivo(f) {
    const b = await crypto.subtle.digest("SHA-256", await f.arrayBuffer());
    return "0x" + [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
}
// Campo de hash: digitar, escolher um XML ou gerar a partir de texto (função gerarHashSha256 do contrato)
const campoHash = (id) => `<label>Hash SHA-256 do XML</label><input id="${id}" class="mono" placeholder="0x…">
  <p><input type="file" id="${id}f" accept=".xml" style="width:auto"> <button class="sec" id="${id}t">Gerar a partir de texto</button></p>`;
function ligaHash(id) {
    $("#" + id + "f").onchange = async (e) => { if (e.target.files[0]) $("#" + id).value = await sha256Arquivo(e.target.files[0]); };
    $("#" + id + "t").onclick = async () => {
        const t = prompt("Cole o conteúdo do XML (ou qualquer texto):"); if (t === null) return;
        try { $("#" + id).value = await c.gerarHashSha256(t); } catch (e) { aviso(erroTexto(e), true); }
    };
}
function detalhe(d, nome) {
    return kv("Código de validação", d.codigoValidacao, 1) + kv("Status", ST[d.status]) +
        kv("Instituição emissora", `${nome || "—"} (e-MEC ${d.codigoEmecEmissora})`) + kv("Carteira da instituição", d.instituicao, 1) +
        kv("e-MEC da registradora", d.codigoEmecRegistradora) + kv("Data do registro", dt(d.dataRegistro)) + kv("Hash do XML", d.hashXml, 1) +
        (Number(d.status) === 2 ? kv("Motivo da anulação", d.motivoAnulacao) + kv("Data da anulação", dt(d.dataAnulacao)) : "");
}
const bloqueio = (txt) => `<div class="res warn"><h2>Acesso restrito</h2><p>${txt}</p></div>`;

async function painel(v) {
    const [a, n, t] = await Promise.all([c.totalAtivos(), c.totalAnulados(), c.totalDiplomas()]);
    let linhas = "";
    for (let i = Number(t) - 1; i >= Math.max(0, Number(t) - 8); i--) {
        const d = await c.consultarCertificado(await c.codigosRegistrados(i));
        const inst = await c.instituicoes(d.instituicao);
        linhas += `<tr><td class="mono">${esc(d.codigoValidacao)}</td><td>${esc(inst.nome)}</td><td>${dt(d.dataRegistro)}</td><td><span class="pill ${ST[d.status]}">${ST[d.status]}</span></td></tr>`;
    }
    v.innerHTML = `<h1>Painel de Registro de Diplomas</h1><p>Visão geral dos diplomas gravados no contrato.</p>
  <div class="grid"><div class="card">Diplomas ativos<div class="n">${a}</div></div><div class="card">Diplomas anulados<div class="n">${n}</div></div><div class="card">Total registrado<div class="n">${t}</div></div></div>
  <div class="card"><h2>Registros recentes</h2><table><tr><th>Código</th><th>Instituição</th><th>Data</th><th>Status</th></tr>${linhas || '<tr><td colspan="4">Nenhum diploma registrado ainda. Use "Registrar diploma".</td></tr>'}</table></div>`;
}
function validar(v) {
    v.innerHTML = `<div class="card"><h1>Validar diploma</h1><p>Confira a autenticidade e o status de um diploma registrado.</p>
  <label>Código de validação</label><input id="cod" class="mono">${campoHash("h")}<button id="ok">Validar</button></div><div id="out"></div>`;
    ligaHash("h");
    $("#ok").onclick = async () => {
        try {
            const cod = $("#cod").value.trim(), h = $("#h").value.trim();
            const [ok, msg] = await c.validarCertificado(cod, h);
            let extra = "", cls = ok ? "ok" : "warn", tit = ok ? "Diploma válido e autêntico" : "Diploma não validado";
            if (ok || /anulado/.test(msg)) {
                const d = await c.consultarCertificado(cod); const i = await c.instituicoes(d.instituicao);
                extra = detalhe(d, i.nome); if (!ok) cls = "no";
            } else if (/inexistente/.test(msg)) cls = "no";
            $("#out").innerHTML = `<div class="res ${cls}"><h2>${esc(tit)}</h2><p>${esc(msg)}</p>${extra}</div>`;
        } catch (e) { aviso("Erro: " + erroTexto(e), true); }
    };
}
function consultar(v) {
    v.innerHTML = `<div class="card"><h1>Consultar diploma</h1><label>Código de validação</label><input id="cod" class="mono"><button id="ok">Consultar</button></div><div id="out"></div>`;
    $("#ok").onclick = async () => {
        try {
            const d = await c.consultarCertificado($("#cod").value.trim()); const i = await c.instituicoes(d.instituicao);
            $("#out").innerHTML = `<div class="card">${detalhe(d, i.nome)}</div>`;
        } catch (e) { $("#out").innerHTML = ""; aviso("Erro: " + erroTexto(e), true); }
    };
}
function registrar(v) {
    if (papel !== "Instituição autorizada") return (v.innerHTML = bloqueio("Apenas instituições autorizadas pelo órgão regulador podem registrar diplomas. Troque de conta na MetaMask."));
    v.innerHTML = `<div class="card"><h1>Registrar diploma</h1><label>Código de validação</label><input id="cod" class="mono">${campoHash("h")}
  <label>Código e-MEC da registradora</label><input id="emec" type="number" min="1"><button id="ok">Registrar diploma</button></div>`;
    ligaHash("h");
    $("#ok").onclick = async () => { if (await enviar("emitirCertificado", $("#cod").value.trim(), $("#h").value.trim(), BigInt($("#emec").value || 0))) location.hash = "painel"; };
}
function anular(v) {
    if (papel !== "Instituição autorizada") return (v.innerHTML = bloqueio("Somente a instituição que registrou o diploma pode anulá-lo."));
    v.innerHTML = `<div class="card"><h1>Anular diploma</h1><label>Código de validação</label><input id="cod" class="mono"><label>Motivo da anulação</label><input id="mot"><button class="red" id="ok">Anular diploma</button></div>`;
    $("#ok").onclick = async () => { if (confirm("Anular este diploma? A ação fica registrada na blockchain.")) await enviar("revogarCertificado", $("#cod").value.trim(), $("#mot").value.trim()); };
}
async function instituicoes(v) {
    const logs = await c.queryFilter(c.filters.InstituicaoAutorizada(), 0);
    let linhas = "";
    for (const a of [...new Set(logs.map((l) => l.args.carteira))]) {
        const i = await c.instituicoes(a);
        linhas += `<tr><td>${esc(i.nome)}</td><td>${i.codigoEmec}</td><td class="mono">${a}</td><td><span class="pill ${i.autorizada ? "Ativo" : "Anulado"}">${i.autorizada ? "Autorizada" : "Descredenciada"}</span></td></tr>`;
    }
    const form = papel === "Órgão regulador" ? `<div class="card"><h2>Autorizar ou descredenciar</h2><label>Carteira da instituição</label><input id="cart" class="mono" placeholder="0x…">
    <label>Nome</label><input id="nome"><label>Código e-MEC</label><input id="emec" type="number" min="1">
    <button id="aut">Autorizar</button> <button class="red" id="des">Descredenciar</button></div>` : bloqueio("Somente o órgão regulador (quem implantou o contrato) autoriza ou descredencia instituições.");
    v.innerHTML = `<h1>Gestão de instituições</h1>${form}<div class="card"><h2>Instituições</h2><table><tr><th>Nome</th><th>e-MEC</th><th>Carteira</th><th>Situação</th></tr>${linhas || '<tr><td colspan="4">Nenhuma instituição autorizada ainda.</td></tr>'}</table></div>`;
    if (papel === "Órgão regulador") {
        $("#aut").onclick = async () => { if (await enviar("autorizarInstituicao", $("#cart").value.trim(), $("#nome").value.trim(), BigInt($("#emec").value || 0))) instituicoes(v); };
        $("#des").onclick = async () => { if (await enviar("descredenciarInstituicao", $("#cart").value.trim())) instituicoes(v); };
    }
}

async function rota() {
    const r = location.hash.slice(1) in ROTAS ? location.hash.slice(1) : "painel";
    $("#nav").innerHTML = Object.entries(ROTAS).map(([k, [n]]) => `<a href="#${k}" class="${k === r ? "on" : ""}">${n}</a>`).join("");
    const v = $("#view");
    if (!c) return (v.innerHTML = `<div class="card"><h1>Conecte sua carteira</h1><p>Clique em "Conectar MetaMask" e selecione a rede Hardhat Local (31337).</p></div>`);
    v.innerHTML = "Carregando…";
    try { await ROTAS[r][1](v); } catch (e) { v.innerHTML = ""; aviso("Erro: " + erroTexto(e), true); }
}
async function conectar() {
    try {
        if (!window.ethereum) throw new Error("MetaMask não encontrada.");
        const p = new ethers.BrowserProvider(window.ethereum);
        await p.send("eth_requestAccounts", []);
        const rede = await p.getNetwork();
        if (rede.chainId !== 31337n) throw new Error("Selecione a rede Hardhat Local (Chain ID 31337) na MetaMask.");
        if ((await p.getCode(ENDERECO)) === "0x") throw new Error("Contrato não encontrado neste endereço. Confira o config.js e se o nó Hardhat foi reiniciado.");
        const s = await p.getSigner(); conta = await s.getAddress(); c = new ethers.Contract(ENDERECO, ABI, s);
        papel = (await c.orgaoRegulador()).toLowerCase() === conta.toLowerCase() ? "Órgão regulador" : (await c.instituicoes(conta)).autorizada ? "Instituição autorizada" : "Visitante";
        $("#rede").textContent = "● Hardhat Local • 31337"; $("#conta").textContent = curto(conta); $("#papel").textContent = papel;
        $("#conectar").style.display = "none"; rota();
    } catch (e) { aviso(erroTexto(e), true); }
}
$("#conectar").onclick = conectar;
window.addEventListener("hashchange", rota);
window.ethereum?.on("accountsChanged", () => location.reload());
window.ethereum?.on("chainChanged", () => location.reload());
rota();