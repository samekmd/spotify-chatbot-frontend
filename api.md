# API — Chatbot de Suporte do Spotify

API FastAPI que expõe o agente RAG de suporte do Spotify. Recebe a mensagem
do usuário, executa o agente (grafo LangGraph com a tool de busca semântica)
e devolve a resposta sintetizada já com as fontes citadas.

Código: [src/api/](src/api/) — `main.py` (app + rotas), `schemas.py`
(modelos de request/response), `helpers.py` (extração de resposta e fontes).

## Como rodar

```bash
# pré-requisitos
export GROQ_API_KEY=...            # ou defina no .env
ollama pull nomic-embed-text       # embeddings da busca
# base vetorial ingerida em ./chroma_db (ver ingestion/run.py)

uv run uvicorn src.api.main:app --reload
```

Servidor padrão em `http://localhost:8000`. Documentação interativa
(Swagger) em `http://localhost:8000/docs`.

## Arquitetura da requisição

```
POST /conversation
      │
      ▼
ConversationRequest (valida message + provider)
      │
      ▼
_get_graph(provider)  ──► grafo LangGraph compilado (cache por provider)
      │
      ▼
State inicial { messages:[HumanMessage], user_request, iteration:0, ... }
      │
      ▼
graph.ainvoke(state)  ──► ciclo ReAct: agent_node ⇄ tool `search` (ChromaDB)
      │
      ▼
_final_answer(messages)   → texto do último AIMessage (sem tool_calls)
_extract_sources(context) → URLs de "Fonte:" recuperadas pela busca
      │
      ▼
ConversationResponse { response, sources }
```

O grafo compilado é **cacheado por provider** (`_GRAPHS`), pois compilar o
grafo e instanciar o LLM é caro — só ocorre na primeira requisição de cada
provider.

## Rotas

### `GET /health`

Health check simples para readiness/liveness.

**Resposta `200`:**

```json
{ "status": "ok" }
```

---

### `POST /conversation`

Rota principal: envia a pergunta do usuário ao agente e retorna a resposta.

#### Request body — `ConversationRequest`

| Campo | Tipo | Obrigatório | Default | Descrição |
|---|---|---|---|---|
| `message` | `string` | sim | — | Mensagem do usuário (mín. 1 caractere). |
| `provider` | `string` | não | `"groq"` | Provider do LLM: `groq`, `google` ou `hf`. |

```json
{
  "message": "Como faço para trocar minha senha?",
  "provider": "groq"
}
```

#### Resposta `200` — `ConversationResponse`

| Campo | Tipo | Descrição |
|---|---|---|
| `response` | `string` | Resposta do agente, em pt-BR. |
| `sources` | `string[]` | URLs das fontes citadas (extraídas do contexto). |

```json
{
  "response": "Para trocar sua senha, acesse ... conforme a central de ajuda.",
  "sources": [
    "https://support.spotify.com/br-pt/article/reset-password/"
  ]
}
```

#### Códigos de erro

| Status | Quando ocorre |
|---|---|
| `400` | `provider` desconhecido (fora de `groq`/`google`/`hf`). |
| `422` | Body inválido (ex.: `message` ausente ou vazia) — validação Pydantic. |
| `500` | Falha ao executar o grafo/LLM (ex.: API key inválida, Ollama fora). |
| `502` | O agente rodou mas não produziu uma resposta textual. |

Corpo de erro segue o padrão do FastAPI:

```json
{ "detail": "provider desconhecido: 'x'. Opções: ['groq', 'google', 'hf']" }
```

## Exemplos com `curl`

```bash
# health
curl http://localhost:8000/health

# conversa
curl -X POST http://localhost:8000/conversation \
  -H "Content-Type: application/json" \
  -d '{"message": "Como cancelo o Premium?"}'
```

## Detalhes de implementação

- **`_final_answer(messages)`** — percorre as mensagens de trás para frente
  e retorna o conteúdo do último `AIMessage` **sem** `tool_calls`, ou seja, a
  síntese final do agente (ignora as mensagens intermediárias de chamada de
  tool).
- **`_extract_sources(context)`** — coleta via regex as URLs em linhas
  `Fonte:` do contexto recuperado pela tool `search`, removendo duplicatas e
  preservando a ordem.
- **Execução assíncrona** — a rota usa `await graph.ainvoke(...)`; nós
  síncronos do grafo (LLM/tool) são executados pelo LangGraph em threads.