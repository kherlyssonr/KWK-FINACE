# PRD — App PWA de Controle Financeiro (Open Finance)

## 1. Visão Geral do Produto

* **Nome do Projeto:** KWK FINACE
* **Stack Definida:** React (Vite) + Node.js (Vercel Serverless Functions) + Supabase (PostgreSQL & Auth) + Pluggy (Open Finance)
* **Hospedagem e CI/CD:** GitHub + Vercel
* **Resumo:** Aplicativo Web Progressivo (PWA) de controle financeiro pessoal que permite aos usuários conectarem suas contas bancárias e cartões de crédito via Open Finance (Pluggy) e acompanharem saldo consolidado, receitas, despesas e extrato categorizado em uma interface responsiva e instalável no celular.

---

## 2. Objetivos e Público-Alvo

* **Problema:** O acompanhamento manual de gastos em planilhas gera atrito e abandono, enquanto apps tradicionais muitas vezes são complexos ou pouco transparentes sobre o isolamento dos dados do usuário.
* **Objetivo do MVP:** Entregar um fluxo funcional de ponta a ponta onde cada usuário cria sua conta, conecta pelo menos uma instituição financeira com segurança e visualiza seus dados financeiros isolados em tempo real.
* **Público-Alvo:** Pessoas que buscam centralizar contas correntes e cartões em uma experiência mobile simples, rápida e instalável sem depender de lojas de aplicativos.

---

## 3. Escopo do MVP

### 3.1 Dentro do Escopo (v1.0)

* Cadastro, login e logout de usuários com e-mail e senha (Supabase Auth).
* Conexão com instituições financeiras usando o widget oficial da Pluggy (`connect_token` gerado no back-end Node.js).
* Armazenamento de conexões (`pluggy_items`), contas/cartões (`accounts`) e lançamentos (`transactions`) no Supabase.
* Atualização automática de dados via Webhooks da Pluggy.
* Dashboard financeiro com saldo total, resumo mensal de entradas e saídas e distribuição por categoria.
* Tela de extrato com filtros por conta, período e categoria, além de edição manual da categoria de uma transação.
* Suporte a instalação como PWA (`manifest.webmanifest`, ícones e Service Worker para casca estática).

### 3.2 Fora do Escopo (Futuras Versões)

* Planejamento de investimentos e metas financeiras complexas.
* Compartilhamento de carteiras ou divisão de contas entre usuários.
* Exportação de relatórios em PDF/CSV e notificações push.

---

## 4. Requisitos Funcionais (RF)

| ID | Requisito | Descrição | Critérios de Aceite |
| :--- | :--- | :--- | :--- |
| **RF01** | Autenticação de Usuário | Permitir cadastro, login e encerramento de sessão via Supabase Auth. | Usuário autenticado acessa o dashboard; usuário não autenticado é redirecionado para `/login`. |
| **RF02** | Geração de Token Pluggy | Endpoint Node.js autentica na API da Pluggy e retorna um `connect_token` para o front-end. | `PLUGGY_CLIENT_ID` e `PLUGGY_CLIENT_SECRET` nunca são expostos no navegador. |
| **RF03** | Vínculo de Instituição | Usuário abre o widget Pluggy Connect no React e autoriza o acesso ao banco. | Ao concluir o fluxo, o `item_id` é salvo no Supabase vinculado ao `user_id` logado. |
| **RF04** | Sincronização e Webhooks | Importar contas e transações iniciais e processar eventos enviados pela Pluggy. | Transações são inseridas/atualizadas sem duplicidade (`upsert` por `pluggy_transaction_id`). |
| **RF05** | Dashboard Consolidado | Exibir saldo total das contas, total de entradas e total de saídas do mês selecionado. | Os valores exibidos correspondem exatamente aos registros do usuário autenticado. |
| **RF06** | Extrato e Categorização | Listar transações em ordem cronológica com filtros e permitir editar a categoria. | A troca de categoria persiste no Supabase e reflete imediatamente nos totais/gráficos. |
| **RF07** | Experiência PWA | Configurar manifest e Service Worker para instalação em Android/iOS e desktop. | Navegador reconhece o app como instalável e abre em modo `standalone`. |

---

## 5. Requisitos Não Funcionais (RNF)

* **Isolamento de Dados (RLS):** Todas as tabelas do Supabase devem operar com **Row Level Security (RLS)** habilitado, garantindo via `auth.uid() = user_id` que um usuário nunca acesse ou modifique dados de outro.
* **Segurança de Credenciais:** Chaves sensíveis (`PLUGGY_CLIENT_ID`, `PLUGGY_CLIENT_SECRET`, `SUPABASE_SERVICE_ROLE_KEY`, `PLUGGY_WEBHOOK_SECRET`) devem existir apenas nas variáveis de ambiente do servidor na Vercel (sem prefixo `VITE_`).
* **Idempotência de Webhooks:** A rota `/api/pluggy/webhook` deve suportar reenvios do mesmo evento pela Pluggy sem gerar registros duplicados ou erros de estado.
* **Privacidade no Cache Offline:** O Service Worker deve cachear apenas arquivos estáticos da interface (HTML, CSS, JS, ícones) e **não** deve armazenar respostas JSON contendo dados bancários no cache local.
* **Responsividade Mobile-First:** Todas as telas devem funcionar bem em telas a partir de `360px` de largura.

---

## 6. Arquitetura e Fluxo de Dados

1. **Autenticação:** O front-end React realiza login diretamente com `@supabase/supabase-js` e obtém o token JWT da sessão.
2. **Conexão Bancária:**
   * O React chama `POST /api/pluggy/connect-token` enviando o JWT do usuário.
   * A função Node.js valida o usuário, solicita o `connect_token` na API da Pluggy e o devolve ao React.
   * O usuário completa a conexão no widget da Pluggy e recebe o `itemId`.
3. **Sincronização:**
   * O front-end aciona `POST /api/pluggy/sync` (ou a Pluggy dispara `POST /api/pluggy/webhook`).
   * O back-end Node.js busca contas e transações na Pluggy e realiza `upsert` no Supabase usando `SUPABASE_SERVICE_ROLE_KEY`.
4. **Leitura e Edição:**
   * O front-end React consulta `accounts` e `transactions` diretamente no Supabase com a chave pública (`VITE_SUPABASE_ANON_KEY`), protegido pelas políticas RLS.

---

## 7. Modelo de Dados (Supabase / PostgreSQL)

### Tabelas Principais

* **`profiles`**: `id (uuid, PK -> auth.users)`, `full_name (text)`, `created_at (timestamptz)`
* **`pluggy_items`**: `id (uuid, PK)`, `user_id (uuid, FK)`, `pluggy_item_id (text, unique)`, `institution_name (text)`, `status (text)`, `last_sync_at (timestamptz)`, `created_at (timestamptz)`
* **`accounts`**: `id (uuid, PK)`, `user_id (uuid, FK)`, `item_id (uuid, FK -> pluggy_items)`, `pluggy_account_id (text, unique)`, `name (text)`, `type (text)`, `balance (numeric)`, `currency_code (text)`, `updated_at (timestamptz)`
* **`transactions`**: `id (uuid, PK)`, `user_id (uuid, FK)`, `account_id (uuid, FK -> accounts)`, `pluggy_transaction_id (text, unique)`, `description (text)`, `amount (numeric)`, `type (text)`, `category (text)`, `transaction_date (date)`, `created_at (timestamptz)`

---

## 8. Estrutura de Diretórios

```text
financas-pwa/
├── api/                        # Rotas serverless em Node.js (Vercel)
│   └── pluggy/
│       ├── connect-token.js
│       ├── sync.js
│       └── webhook.js
├── public/
│   ├── icons/
│   └── manifest.webmanifest
├── src/
│   ├── components/
│   ├── lib/
│   │   └── supabaseClient.js
│   ├── pages/
│   ├── App.jsx
│   └── main.jsx
├── supabase/
│   └── migrations/
│       └── 001_init.sql
├── .env.example
├── PRD.md
├── package.json
└── vite.config.js
```

---

## 9. Divisão Inicial de Frentes (Equipe de 3 Pessoas)

| Frente | Responsabilidades Principais | Entregáveis do MVP |
| :--- | :--- | :--- |
| **1. Infra, Banco & Auth** | Configuração GitHub + Vercel, criação do projeto Supabase, migration SQL com RLS, fluxo de login/cadastro e proteção de rotas. | Banco estruturado, RLS validado com 2 usuários e telas de Auth funcionando. |
| **2. Back-end Node.js & Pluggy** | Criação das rotas `/api/pluggy/connect-token`, `/sync` e `/webhook`, integração com API da Pluggy e persistência segura no Supabase. | Conexão real/sandbox com banco sincronizando contas e transações sem duplicidade. |
| **3. Front-end React & PWA** | Layout mobile-first, Dashboard com saldos/gráficos, Extrato com filtros e edição de categoria, botão Pluggy Connect e configuração PWA. | App navegável, responsivo e instalável no celular como PWA. |

---

## 10. Definição de Pronto (DoD) do MVP

* \[ \] Deploy contínuo ativo na Vercel a partir da branch `main`.
* \[ \] Dois usuários distintos conseguem cadastrar contas e não visualizam dados um do outro (RLS testado).
* \[ \] Conexão bancária via Pluggy concluída com sucesso em ambiente de sandbox/produção.
* \[ \] Contas e transações exibidas corretamente no Dashboard e no Extrato.
* \[ \] Aplicativo passa na verificação básica de instalação PWA no navegador mobile.