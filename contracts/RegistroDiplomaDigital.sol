// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

contract RegistroDiplomaDigital {
    enum Status { Inexistente, Ativo, Anulado }

    struct Diploma {
        string codigoValidacao;
        bytes32 hashXml;
        uint256 codigoEmecEmissora;
        uint256 codigoEmecRegistradora;
        address instituicao;
        uint256 dataRegistro;
        Status status;
        string motivoAnulacao;
        uint256 dataAnulacao;
    }

    struct Instituicao {
        string nome;
        uint256 codigoEmec;
        bool autorizada;
    }

    address public orgaoRegulador;

    mapping(address => Instituicao) public instituicoes;

    mapping(string => Diploma) private diplomas;

    string[] public codigosRegistrados;

    uint256 public totalAtivos;
    uint256 public totalAnulados;

    event InstituicaoAutorizada(address indexed carteira, string nome, uint256 codigoEmec);
    event InstituicaoDescredenciada(address indexed carteira);
    event DiplomaRegistrado(string codigoValidacao, address indexed instituicao, bytes32 hashXml, uint256 dataRegistro);
    event DiplomaAnulado(string codigoValidacao, address indexed instituicao, string motivo, uint256 dataAnulacao);

    error NaoAutorizado(address usuario);

    modifier somenteOrgaoRegulador() {
        if (msg.sender != orgaoRegulador) {
            revert NaoAutorizado(msg.sender);
        }
        _;
    }

    modifier somenteInstituicaoAutorizada() {
        if (!instituicoes[msg.sender].autorizada) {
            revert NaoAutorizado(msg.sender);
        }
        _;
    }

    constructor() {
        orgaoRegulador = msg.sender;
    }

    function autorizarInstituicao(address _carteira, string memory _nome, uint256 _codigoEmec)
        public
        somenteOrgaoRegulador
    {
        require(_carteira != address(0), "Endereco invalido");
        require(bytes(_nome).length > 0, "Nome da instituicao obrigatorio");
        require(_codigoEmec > 0, "Codigo e-MEC obrigatorio");

        require(!instituicoes[_carteira].autorizada, "Instituicao ja autorizada");

        instituicoes[_carteira] = Instituicao(_nome, _codigoEmec, true);

        emit InstituicaoAutorizada(_carteira, _nome, _codigoEmec);
    }

    function descredenciarInstituicao(address _carteira) public somenteOrgaoRegulador {
        require(instituicoes[_carteira].autorizada, "Instituicao nao esta autorizada");

        instituicoes[_carteira].autorizada = false;

        emit InstituicaoDescredenciada(_carteira);
    }

    function emitirCertificado(
        string memory _codigoValidacao,
        bytes32 _hashXml,
        uint256 _codigoEmecRegistradora
    ) public somenteInstituicaoAutorizada {
        require(bytes(_codigoValidacao).length > 0, "Codigo de validacao obrigatorio");
        require(_hashXml != bytes32(0), "Hash do XML obrigatorio");
        require(_codigoEmecRegistradora > 0, "Codigo e-MEC da registradora obrigatorio");

        require(
            diplomas[_codigoValidacao].status == Status.Inexistente,
            "Ja existe um diploma com este codigo de validacao"
        );

        diplomas[_codigoValidacao] = Diploma({
            codigoValidacao: _codigoValidacao,
            hashXml: _hashXml,
            codigoEmecEmissora: instituicoes[msg.sender].codigoEmec,
            codigoEmecRegistradora: _codigoEmecRegistradora,
            instituicao: msg.sender,
            dataRegistro: block.timestamp,
            status: Status.Ativo,
            motivoAnulacao: "",
            dataAnulacao: 0
        });

        codigosRegistrados.push(_codigoValidacao);
        totalAtivos++;

        emit DiplomaRegistrado(_codigoValidacao, msg.sender, _hashXml, block.timestamp);
    }

    function revogarCertificado(string memory _codigoValidacao, string memory _motivo) public {
        Diploma storage d = diplomas[_codigoValidacao];

        require(bytes(_motivo).length > 0, "Motivo da anulacao obrigatorio");
        require(d.status != Status.Inexistente, "Diploma nao encontrado");

        if (d.instituicao != msg.sender) {
            revert NaoAutorizado(msg.sender);
        }

        require(d.status == Status.Ativo, "Diploma ja esta anulado");

        d.status = Status.Anulado;
        d.motivoAnulacao = _motivo;
        d.dataAnulacao = block.timestamp;
        totalAtivos--;
        totalAnulados++;

        emit DiplomaAnulado(_codigoValidacao, msg.sender, _motivo, block.timestamp);
    }

    function consultarCertificado(string memory _codigoValidacao) public view returns (Diploma memory) {
        require(diplomas[_codigoValidacao].status != Status.Inexistente, "Diploma nao encontrado");
        return diplomas[_codigoValidacao];
    }

    function validarCertificado(string memory _codigoValidacao, bytes32 _hashXmlApresentado)
        public
        view
        returns (bool valido, string memory mensagem)
    {
        Diploma storage d = diplomas[_codigoValidacao];

        if (d.status == Status.Inexistente) {
            return (false, "Diploma inexistente");
        }
        if (d.status == Status.Anulado) {
            return (false, "Diploma anulado pela instituicao");
        }
        if (d.hashXml != _hashXmlApresentado) {
            return (false, "XML apresentado nao confere com o registrado: possivel adulteracao");
        }
        return (true, "Diploma ativo e autentico");
    }

    function totalDiplomas() public view returns (uint256) {
        return codigosRegistrados.length;
    }

    function gerarHashSha256(string memory _conteudoXml) public pure returns (bytes32) {
        return sha256(bytes(_conteudoXml));
    }
}
