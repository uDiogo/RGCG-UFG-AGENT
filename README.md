# 🎓 Assistente RGCG - UFG

Agente inteligente que responde dúvidas sobre o **Regulamento Geral dos Cursos de Graduação (RGCG)** da Universidade Federal de Goiás (UFG), utilizando técnicas de **RAG (Retrieval-Augmented Generation)**.

---

## 🖥️ Demonstração

<p align="center">
  <img src="docs/chat_demo_01.png" alt="Chat - Atividades Complementares e ACEx" width="700"/>
</p>

<p align="center">
  <img src="docs/chat_demo_02.png" alt="Chat - Aproveitamento de ACEx" width="700"/>
</p>

---

## 📋 Sobre o Projeto

Este projeto implementa um assistente virtual acadêmico que utiliza IA generativa para consultar e responder perguntas sobre o RGCG da UFG. O sistema processa o documento oficial (Resolução CEPEC 2022/1791), gera embeddings vetoriais e permite consultas em linguagem natural via interface de chat.

### Funcionalidades

- 💬 Chat em linguagem natural sobre o RGCG
- 📄 Processamento automático do documento PDF do regulamento
- 🔍 Busca semântica via embeddings (Cohere + ChromaDB)
- 🤖 Orquestração de agente via Langflow
- 🐳 Deploy containerizado com Docker Compose

---

## 🏗️ Arquitetura

```
┌─────────────────┐      ┌──────────────────────────────────────┐
│                 │      │            Langflow (7860)            │
│   Frontend      │ ────►│                                      │
│   React + Vite  │ /api │  ┌──────────┐  ┌──────────────────┐  │
│   (5173)        │      │  │ Read PDF │─►│ Split Text       │  │
│                 │      │  └──────────┘  │ (Chunks 1000)    │  │
└─────────────────┘      │                └────────┬─────────┘  │
                         │                         │            │
                         │  ┌──────────────────┐   │            │
                         │  │ Cohere Embeddings│◄──┘            │
                         │  │ (v3.0)           │                │
                         │  └───────┬──────────┘                │
                         │          │                           │
                         │  ┌───────▼──────────┐                │
                         │  │ ChromaDB         │                │
                         │  │ (Vector Store)   │                │
                         │  └──────────────────┘                │
                         └──────────────────────────────────────┘
```

---

## 🛠️ Tecnologias

| Camada       | Tecnologia                     | Descrição                                    |
| ------------ | ------------------------------ | -------------------------------------------- |
| **Frontend** | React 18 + Vite 5              | Interface de chat responsiva                 |
| **Backend**  | Langflow                       | Orquestração do agente e pipeline RAG        |
| **Embedding**| Cohere (embed-multilingual-light-v3.0) | Geração de embeddings vetoriais           |
| **Vector DB**| ChromaDB                       | Armazenamento e busca de vetores             |
| **Infra**    | Docker Compose                 | Orquestração dos containers                  |

---

## 📁 Estrutura do Projeto

```
RGCG-UFG-AGENT/
├── BACKEND/
│   ├── RGCG-UFG-AGENT.json          # Flow do Langflow (agente)
│   └── Resolucao_CEPEC_2022_1791.pdf # Documento RGCG (fonte de dados)
├── FRONTEND/
│   ├── src/
│   │   ├── App.jsx                   # Componente principal do chat
│   │   ├── main.jsx                  # Entry point React
│   │   └── index.css                 # Estilos (design system dark)
│   ├── Dockerfile                    # Container do frontend
│   ├── index.html                    # HTML base
│   ├── package.json                  # Dependências Node.js
│   └── vite.config.js                # Config Vite + proxy para Langflow
├── LANGFLOW/
│   └── Dockerfile                    # Container do Langflow + dependências
├── docker-compose.yml                # Orquestração dos serviços
├── .gitignore
└── README.md
```

---

## 🚀 Como Executar

### Pré-requisitos

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) instalado e rodando
- [Git](https://git-scm.com/)
- Chave de API da [Cohere](https://dashboard.cohere.com/api-keys)

### 1. Clone o repositório

```bash
git clone https://github.com/uDiogo/RGCG-UFG-AGENT.git
cd RGCG-UFG-AGENT
```

### 2. Suba os containers

```bash
docker compose up --build
```

Aguarde até ver a mensagem:
```
✓ Launching Langflow
🟢 Open Langflow → http://localhost:7860
```

### 3. Configure o agente (primeira execução)

1. Acesse o Langflow em **http://localhost:7860**
2. Abra o flow **RGCG-UFG-AGENT**
3. Insira a mesma chave nos dois componentes **Cohere Embeddings** e no componente **Cohere Language Models**.
4. Salve o flow no Langflow.
5. Execute o flow uma vez pelo botão ▶️ para processar a resolução e preencher a coleção vetorial.

### 4. Acesse o chat

Abra **http://localhost:5173** no navegador e comece a fazer perguntas sobre o RGCG!

---

## 💡 Exemplos de Perguntas

- "Como calcular o IP acumulado?"
- "Quais são as regras de segunda chamada?"
- "Prazos para trancamento de matrícula"
- "Como funciona a progressão curricular?"
- "O que acontece se eu reprovar por falta?"

---

## ⚙️ Portas dos Serviços

| Serviço  | URL                         | Descrição              |
| -------- | --------------------------- | ---------------------- |
| Frontend | http://localhost:5173        | Interface de chat      |
| Langflow | http://localhost:7860        | Painel do agente       |

Por padrão, o frontend usa a porta `5173`. Se ela estiver ocupada, defina `FRONTEND_PORT` no arquivo `.env` local, por exemplo `FRONTEND_PORT=5174`.

---

## 📌 Observações

- O Langflow e o ChromaDB persistem em volumes Docker. O volume `langflow-data-1-11-5` isola esta versão do banco criado pela imagem `latest`. Depois da primeira ingestão, não é necessário reprocessar o documento ao reiniciar os containers.
- O frontend utiliza um **proxy reverso** (Vite) para redirecionar chamadas `/api` ao Langflow, evitando problemas de CORS.
- O flow do Langflow é carregado automaticamente a partir da pasta `BACKEND/` via variável `LANGFLOW_LOAD_FLOWS_PATH`.
- O Langflow fica na versão 1.11.5 registrada no flow, e o banco Chroma fica em volume Docker.

### Parar os serviços

Use `Ctrl+C` ou execute `docker compose down`. Os dados são preservados. O comando `docker compose down -v` apaga os volumes, incluindo a configuração salva no Langflow e a coleção do Chroma.

---

## 🤝 Contribuindo

1. Faça um fork do projeto
2. Crie uma branch para sua feature (`git checkout -b feature/minha-feature`)
3. Commit suas mudanças (`git commit -m 'feat: minha nova feature'`)
4. Push para a branch (`git push origin feature/minha-feature`)
5. Abra um Pull Request

---

## 📄 Licença

Este projeto é desenvolvido para fins acadêmicos na Universidade Federal de Goiás (UFG).

---

## 👤 Autor

Desenvolvido como projeto de estudo sobre **agentes de IA** e **RAG (Retrieval-Augmented Generation)**.
