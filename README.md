# KWK FINACE

Aplicativo Web Progressivo (**PWA**) de controle financeiro pessoal integrado ao **Open Finance** via **Pluggy**, desenvolvido com **React (Vite)**, **Node.js (Vercel Serverless Functions)** e **Supabase (PostgreSQL & Auth)**.

O objetivo do projeto é centralizar contas bancárias e cartões de crédito em uma interface mobile-first, simples e instalável, mantendo total isolamento de dados por usuário através de Row Level Security (RLS).

---

## Stack Tecnológica

* **Front-end & PWA:** React 18, React Router, Vite, Web App Manifest e Service Worker
* **Back-end Serverless:** Node.js (Vercel Serverless Functions)
* **Banco de Dados & Autenticação:** Supabase (PostgreSQL + Auth + RLS)
* **Open Finance:** API Pluggy (`connect_token`, sincronização e webhooks)
* **Hospedagem & Deploy:** GitHub + Vercel

---

## Escopo do MVP

* **Autenticação:** Cadastro, login e logout com e-mail e senha via Supabase Auth, com proteção de rotas privadas.
* **Conexão Bancária (Open Finance):** Geração segura de `connect_token` no back-end para abertura do widget Pluggy Connect no navegador.
* **Sincronização & Webhooks:** Importação e atualização de contas, cartões e lançamentos sem duplicidade (`upsert` por IDs da Pluggy) e recepção de eventos assíncronos.
* **Dashboard Consolidado:** Visão de saldo total, entradas e saídas mensais e instituições conectadas.
* **Extrato & Categorização:** Listagem cronológica de transações com filtros por conta, período e categoria, além de edição manual de categoria.
* **Experiência PWA:** Instalável em Android, iOS e desktop em modo `standalone`.

> A especificação completa de requisitos funcionais, não funcionais e divisão de frentes está documentada em [docs/prd-app-pwa-de-controle-financeiro.md](docs/prd-app-pwa-de-controle-financeiro.md).

---

## Arquitetura e Fluxo de Dados

1. **Autenticação:** O front-end React autentica o usuário diretamente via `@supabase/supabase-js` e obtém o JWT da sessão.
2. **Geração de Token Pluggy:** O front-end envia o JWT no header `Authorization: Bearer <token>` para `POST /api/pluggy/connect-token`. A função serverless valida o usuário no Supabase e solicita o `connect_token` à API da Pluggy sem expor `PLUGGY_CLIENT_ID` ou `PLUGGY_CLIENT_SECRET`.
3. **Sincronização:** As rotas `/api/pluggy/sync` e `/api/pluggy/webhook` processam contas e transações usando `SUPABASE_SERVICE_ROLE_KEY` no servidor.
4. **Leitura pelo Front-end:** O cliente React consulta `accounts` e `transactions` diretamente no Supabase com `VITE_SUPABASE_ANON_KEY`, protegido por políticas **RLS**.

---

## Estrutura de Diretórios

```text
KWK-FINACE/
├── api/                          # Rotas serverless em Node.js (Vercel)
│   ├── _lib/
│   │   ├── pluggy.js             # Autenticação na API da Pluggy
│   │   └── supabaseAdmin.js      # Cliente admin Supabase e validação de JWT
│   └── pluggy/
│       ├── connect-token.js      # POST /api/pluggy/connect-token
│       ├── sync.js               # POST /api/pluggy/sync (estrutura inicial)
│       └── webhook.js            # POST /api/pluggy/webhook (estrutura inicial)
├── docs/
│   └── prd-app-pwa-de-controle-financeiro.md
├── public/
│   ├── icons/
│   │   ├── icon-192.png
│   │   └── icon-512.png
│   ├── manifest.webmanifest
│   └── sw.js                     # Service Worker (cache apenas da casca estática)
├── src/
│   ├── components/
│   │   ├── Layout.jsx
│   │   └── ProtectedRoute.jsx
│   ├── lib/
│   │   └── supabaseClient.js
│   ├── pages/
│   │   ├── Dashboard.jsx
│   │   ├── Login.jsx
│   │   └── Transactions.jsx
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── supabase/
│   └── migrations/
│       └── 001_init.sql          # Schema inicial + triggers + RLS
├── .env.example
├── .gitignore
├── index.html
├── package.json
├── vercel.json
└── vite.config.js
```

---

## Configuração Local

### 1. Pré-requisitos

* Node.js (v20+ recomendado; testado com v24)
* Conta/projeto no [Supabase](https://supabase.com/)
* Credenciais de aplicação na [Pluggy](https://pluggy.ai/) (para o fluxo Open Finance)

### 2. Instalação das dependências

```bash
npm install
```

### 3. Variáveis de ambiente

Copie o arquivo de exemplo e preencha suas credenciais:

```bash
cp .env.example .env
```

| Variável | Escopo | Descrição |
| :--- | :--- | :--- |
| `VITE_SUPABASE_URL` | Front-end | URL do projeto Supabase |
| `VITE_SUPABASE_ANON_KEY` | Front-end | Chave pública (`anon`) do Supabase |
| `SUPABASE_URL` | Back-end | URL do projeto Supabase para as funções serverless |
| `SUPABASE_SERVICE_ROLE_KEY` | Back-end | Chave administrativa do Supabase (**nunca** expor no navegador) |
| `PLUGGY_BASE_URL` | Back-end | URL base da API Pluggy (padrão: `https://api.pluggy.ai`) |
| `PLUGGY_CLIENT_ID` | Back-end | Client ID da Pluggy |
| `PLUGGY_CLIENT_SECRET` | Back-end | Client Secret da Pluggy |
| `PLUGGY_WEBHOOK_SECRET` | Back-end | Segredo de validação dos webhooks da Pluggy |

### 4. Banco de Dados (Supabase)

Execute o script SQL de [supabase/migrations/001_init.sql](supabase/migrations/001_init.sql) no **SQL Editor** do seu projeto Supabase (ou via Supabase CLI). Ele cria:

* `public.profiles` (populada automaticamente via trigger `on_auth_user_created`)
* `public.pluggy_items`
* `public.accounts`
* `public.transactions`
* Políticas **Row Level Security (RLS)** garantindo acesso restrito ao `auth.uid()` de cada usuário.

### 5. Scripts disponíveis

```bash
# Inicia o servidor de desenvolvimento do front-end (Vite)
npm run dev

# Gera o build de produção em dist/
npm run build

# Visualiza localmente o build de produção
npm run preview
```

> **Nota sobre as rotas `/api/*`:** O `npm run dev` serve apenas o front-end Vite. Para executar localmente as funções serverless em `api/` em conjunto com o front-end, utilize a CLI da Vercel (`vercel dev`) com as variáveis configuradas.

---

## Endpoints da API

| Método | Rota | Autenticação | Status |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/pluggy/connect-token` | `Bearer <supabase_jwt>` | Implementado |
| `POST` | `/api/pluggy/sync` | `Bearer <supabase_jwt>` | Estrutura inicial (`501` pendente de lógica de upsert) |
| `POST` | `/api/pluggy/webhook` | Header `x-pluggy-webhook-secret` | Estrutura inicial (recepção e validação de segredo) |

---

## Segurança e Privacidade

* **Isolamento de Dados:** Todas as tabelas operam com RLS ativo (`auth.uid() = user_id` / `auth.uid() = id`).
* **Proteção de Segredos:** Chaves da Pluggy e a `SUPABASE_SERVICE_ROLE_KEY` permanecem exclusivamente nas variáveis de ambiente do servidor (sem prefixo `VITE_`).
* **Cache Offline Seguro:** O Service Worker ([public/sw.js](public/sw.js)) armazena apenas arquivos estáticos da interface e ignora rotas `/api/` e chamadas externas, evitando salvar dados financeiros em cache local.
