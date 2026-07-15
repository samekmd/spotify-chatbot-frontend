# Spotify Chatbot — Frontend

Interface web do **assistente de suporte do Spotify**. Uma aplicação de chat
em React que conversa com o agente RAG (LangGraph + busca semântica) exposto
pela API FastAPI. O usuário faz perguntas em linguagem natural sobre a Central
de Ajuda do Spotify (senha, Premium, pagamentos, etc.) e recebe a resposta
sintetizada já com as fontes citadas.

> A documentação da API consumida por este frontend está em [`api.md`](api.md).

## Stack

- **React 19** + **TypeScript**
- **Vite** — dev server com HMR e build de produção
- **React Router** — roteamento (`/chat`)
- **Axios** — cliente HTTP para a API
- **ESLint** — lint

## Funcionalidades

- **Chat de suporte** — envie perguntas e receba respostas do agente em pt-BR.
- **Fontes citadas** — cada resposta lista as URLs da Central de Ajuda usadas
  como referência (links abrem em nova aba).
- **Mensagem de boas-vindas** ao iniciar a conversa.
- **Indicador de digitação** enquanto o agente processa a requisição.
- **Nova conversa** — botão na sidebar reinicia o histórico.
- **Tratamento de erro** — aviso amigável quando a API está indisponível.
- **Auto-scroll** para a última mensagem.

## Estrutura

```
src/
├── main.tsx              # Entrada da app: React Router (/chat)
├── main.ts               # Instância central do axios (baseURL da API)
├── index.css             # Estilos globais
├── pages/
│   ├── chatbot.tsx       # Página principal do chat (estado, envio, render)
│   └── chatbot.css
├── components/
│   ├── Sidebar.tsx       # Marca, "Nova conversa" e rodapé
│   └── Sidebar.css
└── assets/               # Imagens e ícones
```

## Como rodar

Pré-requisito: a **API FastAPI** deve estar rodando (por padrão em
`http://127.0.0.1:8000`). Veja [`api.md`](api.md) para instruções.

```bash
npm install
npm run dev
```

O dev server sobe em `http://localhost:5173`. Todas as rotas redirecionam
para `/chat`.

### Scripts

| Script            | Descrição                                    |
|-------------------|----------------------------------------------|
| `npm run dev`     | Dev server com HMR                           |
| `npm run build`   | Type-check (`tsc -b`) + build de produção    |
| `npm run preview` | Serve o build de produção localmente         |
| `npm run lint`    | Executa o ESLint                             |

## Integração com a API

O cliente axios é configurado em [`src/main.ts`](src/main.ts) com a `baseURL`
apontando para a API:

```ts
const api = axios.create({
  baseURL: 'http://127.0.0.1:8000/',
  headers: { 'Content-Type': 'application/json' },
})
```

A página de chat envia cada pergunta via `POST /conversation`:

```jsonc
// request
{ "message": "Como faço para trocar minha senha?" }

// response
{
  "response": "Para trocar sua senha, acesse ...",
  "sources": ["https://support.spotify.com/br-pt/article/reset-password/"]
}
```

Para apontar para outra URL da API, ajuste a `baseURL` em `src/main.ts`.

## Docker

Há um [`Dockerfile`](Dockerfile) que roda o dev server do Vite dentro de um
container (`node:22-alpine`), expondo a porta `5173`:

```bash
docker build -t spotify-chatbot-frontend .
docker run -p 5173:5173 spotify-chatbot-frontend
```

> O container executa `npm run dev -- --host`. Certifique-se de que a API
> esteja acessível a partir do container.
