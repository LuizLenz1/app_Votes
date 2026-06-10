# CapitolVote - Sistema de Eleicao em Tempo Real

Projeto universitario de Sistemas Distribuidos usando Node.js, Express, HTML, CSS e JavaScript puro.

O tema atual e uma eleicao presidencial ficticia dos EUA.

## Comandos usados

```bash
npm init -y
npm install express socket.io @grpc/grpc-js @grpc/proto-loader
```

No PowerShell do Windows, se o `npm` for bloqueado por politica de execucao, use:

```bash
npm.cmd init -y
npm.cmd install express socket.io @grpc/grpc-js @grpc/proto-loader
```

## Como executar

```bash
npm start
```

Depois acesse:

```text
http://localhost:3000
```

## Estrutura

```text
CapitolVote/
  server.js
  package.json
  public/
    index.html
    css/
      styles.css
    js/
      app.js
    assets/
      candidates/
        imagens locais antigas dos candidatos
  src/
    routes/
      votes.routes.js
    services/
      voting.service.js
    sockets/
      socketServer.js
    grpc/
      votingGrpcServer.js
      protos/
        voting.proto
  docs/
```

## Comunicacao cliente-servidor

Ao clicar em uma opcao da enquete, o navegador envia um `POST /api/votes` com o ID da opcao votada.

O servidor registra o voto no console:

```text
Voto recebido: Eleanor Brooks (eleanor-brooks)
```

## Imagens dos candidatos

As fotos dos candidatos usam links externos do Unsplash. A licenca do Unsplash permite uso gratuito das fotos, inclusive sem atribuicao obrigatoria, embora a atribuicao seja apreciada.
