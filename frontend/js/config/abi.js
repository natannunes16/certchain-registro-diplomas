export const REDE_LOCAL_ID = 31337n;

export const STATUS_DIPLOMA = ["Inexistente", "Ativo", "Anulado"];

export const PAPEIS = {
  REGULADOR: "Órgão regulador",
  INSTITUICAO: "Instituição autorizada",
  VISITANTE: "Visitante",
};

export const ABI = [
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
  "event InstituicaoAutorizada(address indexed carteira, string nome, uint256 codigoEmec)",
];
