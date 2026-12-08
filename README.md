# CertChain — Registro de Diplomas Digitais em Blockchain

Projeto acadêmico que registra e valida diplomas digitais em um contrato inteligente Solidity, executado em uma blockchain **local** (Hardhat) e acessado por uma interface web com **MetaMask**. Nenhuma rede pública é usada e nenhum valor real é gasto.

## O que o projeto faz

O contrato `RegistroDiplomaDigital` tem três papéis:

| Papel | Quem é | O que pode fazer |
|---|---|---|
| Órgão regulador | Conta que implanta o contrato | Autorizar e descredenciar instituições |
| Instituição autorizada | Carteira autorizada pelo regulador | Registrar diplomas e anular os que ela mesma registrou |
| Visitante | Qualquer carteira | Consultar e validar diplomas |

Cada diploma é identificado por um código de validação e guarda o hash SHA-256 do XML do diploma, os códigos e-MEC e o status (Ativo ou Anulado). O XML em si nunca vai para a blockchain, só o hash.

## Tecnologias

- Solidity 0.8.28
- Hardhat 3 e Hardhat Ignition (compilação, rede local e deploy)
- ethers.js v6 (via CDN)
- HTML, CSS e JavaScript puros no front-end
- MetaMask

## Pré-requisitos

- [Node.js](https://nodejs.org/) 22.13 ou superior (`node -v` para conferir)
- [VS Code](https://code.visualstudio.com/) com a extensão **Live Server**
- Navegador com a extensão [MetaMask](https://metamask.io/)
- Conexão com a internet (o ethers.js e as fontes são carregados por CDN)

## Estrutura

```
contracts/    contrato RegistroDiplomaDigital.sol
ignition/     módulo de deploy
frontend/     interface web (index.html, app.js, config.js)
```

## Como executar

### 1. Instalar as dependências

```bash
npm install
```

### 2. Compilar o contrato

```bash
npx hardhat build
```

### 3. Subir a blockchain local (terminal 1)

```bash
npx hardhat node
```

Deixe este terminal aberto. Ele lista 20 contas de teste com ETH fictício. Use a **Account #0** como órgão regulador e a **Account #1** como instituição.

> As chaves dessas contas são públicas e existem em qualquer instalação do Hardhat. Use-as somente neste ambiente local, nunca em redes reais.

### 4. Fazer o deploy (terminal 2)

```bash
npx hardhat ignition deploy ignition/modules/RegistroDiplomaDigital.ts --network localhost
```

Copie o endereço exibido para `RegistroDiplomaDigitalModule#RegistroDiplomaDigital`.

### 5. Configurar o endereço no front-end

Abra `frontend/config.js` e troque pelo endereço do passo anterior:

```js
export const ENDERECO = "0x...seu-endereco...";
```

### 6. Configurar a MetaMask

1. Adicione uma rede personalizada:
   - Nome: `Hardhat Local`
   - URL RPC: `http://127.0.0.1:8545`
   - ID da cadeia: `31337`
   - Símbolo: `ETH`
2. Importe duas contas pela **chave privada** exibida no terminal do `hardhat node`:
   - Account #0, sugestão de nome: `Hardhat #0 - Regulador`
   - Account #1, sugestão de nome: `Hardhat #1 - Instituição`

A MetaMask mostra um aviso sobre o nome da rede e o símbolo da moeda, porque o ID 31337 também é usado por outra rede. Pode ignorar, a rede é local.

### 7. Abrir a interface

No VS Code, clique com o botão direito em `frontend/index.html` e escolha **Open with Live Server**. Não abra o arquivo direto no navegador (`file://`), porque a conexão com a MetaMask não funciona assim.

Clique em **Conectar MetaMask** e aprove a conexão.

## Roteiro de uso

1. **Regulador (Account #0):** em *Gestão de instituições*, autorize a carteira da Account #1 com um nome e um código e-MEC.
2. **Instituição (Account #1):** troque de conta na MetaMask, reconecte e use *Registrar diploma* com um código de validação, o XML (ou um texto) e o e-MEC da registradora.
3. **Qualquer conta:** em *Validar diploma*, informe o código e o mesmo XML. O resultado deve ser **válido**. Com outro XML, o sistema avisa que o arquivo não confere.
4. **Instituição:** em *Anular diploma*, informe o código e o motivo. A validação passa a mostrar **anulado**.

## Problemas frequentes

| Problema | O que fazer |
|---|---|
| "Contrato não encontrado" | O nó foi reiniciado e o estado se perdeu. Refaça o deploy e atualize o `config.js`. |
| MetaMask com erro de nonce após reiniciar o nó | Em Configurações > Avançado, use "Limpar dados da aba de atividade" na conta. |
| "Selecione a rede Hardhat Local" | Troque para a rede de ID 31337 na MetaMask. |
| Página não conecta | Confirme que está aberta pelo Live Server e que o nó (`hardhat node`) continua rodando. |
| Acesso restrito | A conta atual não tem o papel exigido. Troque de conta na MetaMask. |

## Segurança

- O projeto roda apenas em rede local. Não há chaves privadas, `.env` ou segredos no repositório.
- Reiniciar o `hardhat node` apaga todo o estado da blockchain local.

## Licença

Projeto acadêmico, sem fins comerciais.
