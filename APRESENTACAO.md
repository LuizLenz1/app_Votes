# Guia de Apresentação Final — iVote (Sistemas Distribuídos)

Este documento foi criado para guiar a apresentação do **5º Encontro (24/06/2026)**. Ele reúne toda a explicação teórica, prática e o **roteiro completo de falas com indicação de tela** para você usar na hora da apresentação.

---

## 📋 Roteiro de Apresentação & Guia de Falas

Use este roteiro para conduzir a apresentação. Para cada um dos 8 tópicos exigidos pelo professor, você tem indicado o que mostrar na tela (arquivos e abas) e o que dizer (roteiro de falas sugerido).

---

### 1. Arquitetura do Sistema

*   **O que mostrar na tela:** Abra este arquivo [APRESENTACAO.md](file:///c:/Users/isaac/OneDrive/Documentos/Projetos/app_Votes/APRESENTACAO.md) para exibir o diagrama Mermaid abaixo ou mostre a barra lateral do VS Code com a estrutura das pastas em `src/`.
*   **Falas Sugeridas:**
    > *"Olá, professor e colegas. O iVote é um sistema distribuído de votação em tempo real estruturado em camadas. Nossa arquitetura combina comunicação cliente-servidor tradicional via Express, comunicação orientada a eventos em tempo real com WebSockets, processamento assíncrono com filas em memória, e chamadas gRPC simulando microsserviços. Como podem ver no diagrama, a interface envia o voto por HTTP REST; o servidor Express enfileira o voto e responde imediatamente. O processamento do voto é feito em background por um Worker que invoca um serviço gRPC de auditoria e, por fim, atualiza todos os clientes conectados via Socket.IO. Tudo isso de forma segura e concorrente."*

```mermaid
graph TD
    Client[Cliente Web - HTML/JS/CSS]
    Server[Servidor Express - server.js]
    Queue[Fila de Votos - voteQueue.js]
    Worker[Worker Assíncrono - voteWorker.js]
    Mutex[Controle de Concorrência - Mutex.js]
    gRPC_Server[Servidor gRPC - votingGrpcServer.js]

    Client -->|1. POST /api/votes| Server
    Server -->|2. Enfileira Voto| Queue
    Server -->|3. Resposta Síncrona 202| Client
    
    Queue <-->|4. Dequeue| Worker
    Worker -->|5. Proteção Mutex| Mutex
    Mutex -->|6. Registra Voto| Worker
    Worker -->|7. Chamada gRPC Auditoria| gRPC_Server
    
    Worker -->|8. Broadcast Socket.io| Client
    gRPC_Server -->|9. Log de Auditoria| Client
```

---

### 2. Demonstração Prática

*   **O que mostrar na tela:** Duas abas do navegador abertas lado a lado no endereço `http://localhost:3000` e o terminal onde rodou `npm start`.
*   **Falas Sugeridas:**
    > *"Vamos iniciar a demonstração prática. Rodamos a aplicação no terminal e abrimos duas abas do navegador lado a lado para simular dois eleitores. Ao votar rapidamente em uma das abas, vocês podem observar que os cards de candidatos ficam cinzas com a mensagem 'Processando seu voto...' e o indicador 'Fila: X votos' aparece em amarelo no topo. Isso mostra nossa fila em ação. O Worker consome esses votos com um delay de 1.2 segundos por voto. À medida que o Worker processa cada voto, as porcentagens de ambas as abas são atualizadas sozinhas em tempo real, sem necessidade de atualizar a página. Também vemos o painel de Atividade Recente exibindo os logs dinâmicos gerados pelo sistema, incluindo as mensagens do servidor, do worker e do gRPC."*

---

### 3. Explicação da Comunicação Síncrona

*   **O que mostrar na tela:** O arquivo [src/routes/votes.routes.js](file:///c:/Users/isaac/OneDrive/Documentos/Projetos/app_Votes/src/routes/votes.routes.js) (linhas 14 a 33) e o método `castVote` no arquivo [public/js/app.js](file:///c:/Users/isaac/OneDrive/Documentos/Projetos/app_Votes/public/js/app.js#L154-L177).
*   **Falas Sugeridas:**
    > *"A comunicação síncrona é aquela em que o cliente envia uma requisição e aguarda a resposta direta do servidor. No nosso código, isso acontece de duas formas principais: na inicialização do sistema, quando o cliente faz um `GET` para buscar o estado atual da enquete, e na hora de votar. Quando o eleitor clica em votar, o front-end executa uma requisição `POST` síncrona para a rota `/api/votes`. O servidor valida se a opção existe e retorna imediatamente o status `202 Accepted` indicando que o voto foi recebido. Essa comunicação é muito rápida e síncrona porque o Express responde sem esperar o voto ser efetivamente gravado. Ele apenas aceita o voto, joga na fila e encerra a conexão síncrona para liberar a interface do usuário."*

---

### 4. Explicação da Comunicação Assíncrona

*   **O que mostrar na tela:** Os arquivos [src/queue/voteQueue.js](file:///c:/Users/isaac/OneDrive/Documentos/Projetos/app_Votes/src/queue/voteQueue.js) e [src/queue/voteWorker.js](file:///c:/Users/isaac/OneDrive/Documentos/Projetos/app_Votes/src/queue/voteWorker.js).
*   **Falas Sugeridas:**
    > *"Para evitar que o cliente fique travado esperando o processamento do voto (que pode envolver chamadas de rede ou gravação lenta em banco de dados), nós adotamos comunicação assíncrona baseada em fila. Ao receber o voto, o servidor o coloca na fila FIFO implementada em `voteQueue.js`. O processamento real ocorre em background pelo `voteWorker.js`. O worker consome a fila de forma assíncrona, simulando um atraso de processamento de 1,2 segundos. Quando o voto termina de ser computado, o worker dispara as mensagens que atualizam a tela do usuário de forma assíncrona e em segundo plano. Desse modo, o sistema consegue suportar picos de tráfego sem derrubar a aplicação."*

---

### 5. Uso de Sockets (WebSockets)

*   **O que mostrar na tela:** O arquivo [src/sockets/socketServer.js](file:///c:/Users/isaac/OneDrive/Documentos/Projetos/app_Votes/src/sockets/socketServer.js) e a função `processNext` do Worker no arquivo [src/queue/voteWorker.js](file:///c:/Users/isaac/OneDrive/Documentos/Projetos/app_Votes/src/queue/voteWorker.js#L16-L51), com foco nas chamadas `io.emit`.
*   **Falas Sugeridas:**
    > *"Para atualizar a tela dinamicamente sem forçar o usuário a dar refresh na página, utilizamos WebSockets via biblioteca Socket.IO. No arquivo `socketServer.js` criamos a escuta do servidor. Toda vez que o estado do sistema muda — por exemplo, quando o tamanho da fila muda ou quando um voto é computado pelo Worker — o servidor envia ativamente uma mensagem para todos os clientes conectados. Ele faz isso através de eventos do tipo `io.emit`, como `queue_status` e `vote_update`. O arquivo de front-end `app.js` escuta esses eventos e atualiza o DOM da página imediatamente. Isso permite que a experiência de votação e o log lateral sejam totalmente em tempo real."*

---

### 6. Uso de gRPC

*   **O que mostrar na tela:** O arquivo protobuf [src/grpc/protos/voting.proto](file:///c:/Users/isaac/OneDrive/Documentos/Projetos/app_Votes/src/grpc/protos/voting.proto) e o servidor em [src/grpc/votingGrpcServer.js](file:///c:/Users/isaac/OneDrive/Documentos/Projetos/app_Votes/src/grpc/votingGrpcServer.js).
*   **Falas Sugeridas:**
    > *"Uma das exigências do trabalho era realizar ao menos uma chamada gRPC entre serviços. Nós definimos no arquivo `voting.proto` o serviço `VotingService` com o método `RegisterVote` para realizar a auditoria dos votos. O arquivo `votingGrpcServer.js` inicia o servidor gRPC na porta 50051. Quando o Worker do nosso sistema de votação confirma o processamento de um voto, ele atua como um cliente gRPC e invoca de maneira remota o método `RegisterVote` do servidor de auditoria. Esse servidor registra a auditoria do voto no console e retorna uma confirmação que o sistema exibe no painel de atividades do cliente. Essa separação representa o modelo clássico de comunicação eficiente e de alto desempenho entre microsserviços."*

---

### 7. Explicação da Região Crítica

*   **O que mostrar na tela:** O arquivo [src/services/voting.service.js](file:///c:/Users/isaac/OneDrive/Documentos/Projetos/app_Votes/src/services/voting.service.js) (linhas 35 a 52).
*   **Falas Sugeridas:**
    > *"A Região Crítica do nosso software é o trecho da função `registerVote` em que lemos a contagem de votos de um candidato, simulamos um atraso de leitura/gravação de 50 milissegundos e depois incrementamos essa contagem com `selectedOption.votes += 1`. Sem proteção, se duas conexões tentassem votar simultaneamente no mesmo candidato, ambas leriam o mesmo número de votos anterior — por exemplo, 10 votos. Em seguida, ambas somariam 1 e gravariam 11. Na prática, teríamos dois votos computados, mas a contagem aumentaria apenas em 1, gerando perda de dados. Essa inconsistência é chamada de Condição de Corrida (Race Condition), e é por isso que a região crítica precisa estar sob exclusão mútua."*

---

### 8. Solução de Concorrência Adotada (Mutex)

*   **O que mostrar na tela:** O arquivo [src/concurrency/mutex.js](file:///c:/Users/isaac/OneDrive/Documentos/Projetos/app_Votes/src/concurrency/mutex.js) e sua aplicação no arquivo [src/services/voting.service.js](file:///c:/Users/isaac/OneDrive/Documentos/Projetos/app_Votes/src/services/voting.service.js#L35-L52) com `await mutex.acquire()` e `mutex.release()`.
*   **Falas Sugeridas:**
    > *"Para resolver essa condição de corrida, implementamos um Mutex, que é uma exclusão mútua baseada em Promises no JavaScript. A classe `Mutex` em `mutex.js` mantém uma fila de execuções. No serviço de votação, antes de acessar a região crítica, nós fazemos `await mutex.acquire()`. Se o mutex estiver livre, a execução entra imediatamente na região crítica e bloqueia o mutex. Se outra requisição tentar entrar antes de terminarmos, ela é suspensa e guardada na nossa fila interna. Quando terminamos a operação na região crítica, o bloco `finally` garante a chamada do `mutex.release()`, liberando o semáforo para o próximo voto da fila. Isso elimina completamente qualquer possibilidade de conflito concorrente ou perda de dados."*
