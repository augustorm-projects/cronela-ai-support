# Deploy no Cloudflare Workers (Plano Gratuito)

Este documento descreve a arquitetura adaptada do **Cronela** para execução 100% no **plano gratuito do Cloudflare Workers**, suas limitações, o modelo de segurança e o passo a passo para criação de conta, emissão do API Token com privilégio mínimo e publicação.

---

## 1. Arquitetura escolhida e justificativa

- **Backend:** Cloudflare Worker em **TypeScript (ESM)** (`src/index.ts`), utilizando exclusivamente APIs nativas do runtime `workerd` (`fetch`, `crypto.subtle`, `TextEncoder`, `AbortController`) — sem dependências externas em runtime.
- **Frontend:** **Workers Static Assets** (`public/index.html`, `public/chat/index.html`, `public/styles.css`, `public/app.js`, `public/chat.js` + `public/_headers`), replicando a aparência, os indicadores, os fluxos, a página independente **Chat de prueba (`/chat`)**, o suporte bilíngue (ES/PT) e o controle humano da versão original em Streamlit.
- **Fonte única de dados:** O script `scripts/build-bundle-data.mjs` lê diretamente os arquivos originais de `kb/*.md` (15 documentos) e `data/tickets_sin_etiquetar.jsonl` (40 tickets, excluindo o campo `correo`) e gera `src/generated/dataBundle.ts` em tempo de build, sem alterar nem duplicar manualmente os arquivos originais em Python.
- **Por que não Streamlit / Containers / Python Workers?**
  - **Streamlit** exige processo persistente com servidor Tornado e WebSockets; executá-lo na Cloudflare exigiria **Cloudflare Containers** (serviço pago).
  - **Python Workers** (Pyodide) ainda possui maior sobrecarga de cold start e não suporta Streamlit.
  - **TypeScript Worker + Static Assets** roda integralmente no **Workers Free Plan**, produzindo um bundle total de apenas **~22 KiB compactado (gzip)** (limite gratuito: 3 MiB), com cold start de milissegundos e consumo de CPU na casa de ~1–2 ms por requisição.

### Fluxo de requisição

1. Arquivos estáticos (`public/`) são servidos diretamente pela borda da Cloudflare (**gratuitos e ilimitados** no plano Free). Eles contêm **apenas a casca visual e a tela de login** — nenhum ticket, nenhum documento interno, nenhum prompt e nenhuma credencial.
2. Qualquer rota `/api/*` executa primeiro o Worker (`"run_worker_first": ["/api/*"]` em `wrangler.jsonc`).
3. O Worker valida a sessão assinada via cookie `HttpOnly; SameSite=Strict; Secure` antes de liberar `/api/bootstrap`, `/api/analyze` ou `/api/chat`.
4. Ao analisar um ticket (`POST /api/analyze`), o backend localiza o ticket pelo `ticketId` no conjunto interno (impedindo uso como proxy aberto de LLM), aplica sanitização de dados sensíveis (`src/sanitizer.ts`), monta o contexto completo dos 15 documentos, chama a API Omnirouter usando `env.OMNIROUTER_API_KEY`, faz parsing/normalização ES/PT (`src/outputParser.ts`), valida rigorosamente o esquema e citações (`src/schemas.ts`) e executa até 3 tentativas em caso de erro de qualidade (`src/engine.ts`).
5. No **Chat de prueba (`/chat` -> `POST /api/chat`)**, o backend aplica `CHAT_SYSTEM_PROMPT` com os 15 documentos internos e ticket de referência opcional (buscado no servidor por `ticketId`, sem `correo`), sanitiza todas as mensagens do usuário, restringe papéis apenas a `user`/`assistant`, impõe limites de abuso (máximo 24 mensagens por conversa, 2.000 caracteres por mensagem, 16.000 caracteres acumulados, `max_tokens: 1500` por resposta e 15 requisições/min por IP) e retorna a resposta + métricas técnicas. Ao encerrar a sessão (`Cerrar sesión` / `Sair`) ou expirar o cookie (`401`), todo o histórico do chat e os resultados da sessão são limpos do `sessionStorage`.

---

## 2. Segurança e controle de acesso

- **Fail-closed (fechado por padrão):** Se o secret `APP_ACCESS_KEY` não estiver configurado, o Worker bloqueia o login e todos os endpoints protegidos com HTTP `503`. A aplicação nunca fica aberta acidentalmente.
- **Autenticação:** Chave de acesso verificada em tempo constante (comparação de hashes SHA-256 sem curto-circuito). Sessões assinadas com HMAC-SHA256 via Web Crypto API em cookie `cronela_session` (`HttpOnly`, `SameSite=Strict`, `Secure` em HTTPS, validade padrão de 8 horas).
- **Zero exposição pré-login:** Tickets, base de conhecimento e modelo configurado só são retornados por `/api/bootstrap` após autenticação.
- **Proteção de credenciais:** `OMNIROUTER_API_KEY` e `APP_ACCESS_KEY` existem exclusivamente como Cloudflare Secrets no backend. Qualquer erro retornado ao cliente ou registrado em log tem a chave redigida (`[CREDENCIAL OCULTADA]`).
- **Proteções adicionais:** Validação de `Origin` contra CSRF em rotas `POST`, cabeçalhos de segurança (`CSP`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, `X-Robots-Tag: noindex, nofollow`, `Cache-Control: no-store, private`), limpeza automática do histórico do chat e da sessão no logout e limitação de taxa por IP para login (10 tentativas / 5 min), análise (20 requisições / min) e chat (15 requisições / min).
- **Camada extra opcional (gratuita):** Para proteção corporativa por e-mail/OTP antes mesmo de chegar ao Worker, é possível ativar o **Cloudflare Zero Trust Access** (plano gratuito até 50 usuários) apontando para a URL do Worker.

---

## 3. Limitações do plano gratuito (Workers Free)

| Recurso | Limite no plano gratuito | Impacto nesta aplicação |
|---|---|---|
| Requisições ao Worker | 100.000 / dia | Mais que suficiente para demonstração e avaliação (assets estáticos são ilimitados). |
| Tempo de CPU por requisição | 10 ms | Atendido com folga: a espera de rede pela Omnirouter (I/O) **não** consome CPU time; parsing/sanitização/HMAC consomem < 2 ms. |
| Memória RAM | 128 MB | Uso real muito abaixo do limite (dados embutidos somam ~45 KB). |
| Tamanho do Worker | 3 MiB (compactado) | Bundle atual: ~22 KiB gzip (< 1% do limite). |
| Subrequests externos | 50 por requisição | Cada análise usa de 1 a 3 chamadas HTTP à Omnirouter. |
| Timeout de rede / gateway | ~60–90 s na prática | Cada tentativa usa timeout de 55 s; respostas muito lentas da Omnirouter podem gerar erro 502/504 recuperável pelo agente. |
| Persistência de estado | Sem banco de dados / KV | Resultados analisados ficam no `sessionStorage` do navegador do agente (equivalente ao `st.session_state` do Streamlit). |
| Rate limiting | Em memória por isolate | Proteção de melhor esforço sem custo; não é sincronizada globalmente entre data centers. |

---

## 4. Passo a passo: conta Cloudflare e API Token de privilégio mínimo

> **Importante:** Nunca utilize a **Global API Key** da Cloudflare. Crie sempre um **API Token personalizado** com apenas as permissões mínimas necessárias.

### Etapa 1 — Criar conta gratuita na Cloudflare (caso ainda não possua)

1. Acesse [https://dash.cloudflare.com/sign-up](https://dash.cloudflare.com/sign-up) e crie sua conta gratuita.
2. Confirme o e-mail de verificação.
3. No menu lateral, abra **Compute (Workers)** (ou **Workers & Pages**) -> **Overview**.
4. Caso seja a primeira vez usando Workers na conta, escolha o plano **Free ($0/mês)** e defina o subdomínio gratuito `*.workers.dev` quando solicitado pelo painel.
5. Anote o seu **Account ID** (visível na barra lateral direita em **Workers & Pages -> Overview**).

### Etapa 2 — Criar API Token com privilégio mínimo

1. No painel da Cloudflare, clique no ícone do perfil (canto superior direito) -> **My Profile** -> **API Tokens** (ou **Manage Account -> Account API Tokens**).
2. Clique em **Create Token**.
3. Role até o final da página, em **Create Custom Token**, e clique em **Get started**.
4. Preencha os campos exatamente assim:
   - **Token name:** `cronela-workers-deploy`
   - **Permissions:**
     1. `Account` -> `Workers Scripts` -> `Edit` *(obrigatório para publicar o Worker, enviar Static Assets e configurar secrets com `wrangler secret put`)*
     2. `Account` -> `Account Settings` -> `Read` *(permite ao Wrangler validar a conta no plano gratuito)*
     3. *(Opcional, apenas se você não configurar `CLOUDFLARE_ACCOUNT_ID`)* `User` -> `User Details` -> `Read`
   - **Account Resources:**
     - `Include` -> selecione **apenas a sua conta específica** (evite "All accounts" se tiver múltiplas contas).
   - **Zone Resources:** *(não é necessário adicionar nenhuma permissão de Zone para deploy em `*.workers.dev`)*.
   - **TTL (opcional, recomendado):** defina uma data de expiração (ex.: 30 ou 90 dias) para reduzir superfície de risco.
5. Clique em **Continue to summary** -> **Create Token**.
6. **Copie o token imediatamente** (ele só é exibido uma única vez) e guarde-o em um cofre de senhas local. **Nunca cole esse token no chat, em arquivos do repositório ou no GitHub.**

### Etapa 3 — Configurar o token como variável de ambiente no Windows (PowerShell 5.1)

**Opção A — Apenas na sessão atual do PowerShell (mais seguro para deploys pontuais):**

```powershell
$env:CLOUDFLARE_API_TOKEN = Read-Host -Prompt "Cole o CLOUDFLARE_API_TOKEN"
$env:CLOUDFLARE_ACCOUNT_ID = Read-Host -Prompt "Cole o CLOUDFLARE_ACCOUNT_ID"
```

*(Dessa forma o token não fica salvo no histórico de comandos nem em arquivos.)*

**Opção B — Persistente apenas para o seu usuário local no Windows:**

```powershell
[Environment]::SetEnvironmentVariable("CLOUDFLARE_API_TOKEN", (Read-Host "Token"), "User")
[Environment]::SetEnvironmentVariable("CLOUDFLARE_ACCOUNT_ID", (Read-Host "Account ID"), "User")
```

Depois, abra um novo terminal PowerShell e confirme que a autenticação funciona sem exibir o token:

```powershell
npx.cmd wrangler whoami
```

---

## 5. Desenvolvimento e testes locais

### Executar testes automatizados (sem consumir a API Omnirouter)

```powershell
npm.cmd test
```

### Validar o empacotamento do Worker (dry-run, sem publicar)

```powershell
npm.cmd run deploy:dry-run
```

### Rodar localmente no runtime Cloudflare (`workerd`)

1. Copie `.dev.vars.example` para `.dev.vars` (já protegido pelo `.gitignore`):

```powershell
Copy-Item .dev.vars.example .dev.vars
```

2. Edite `.dev.vars` e defina uma senha forte em `APP_ACCESS_KEY` (e `OMNIROUTER_API_KEY` quando disponível).
3. Inicie o servidor local:

```powershell
npm.cmd run dev
```

4. Acesse `http://localhost:8787` no navegador.

---

## 6. Procedimento seguro de deploy em produção

> **Atenção:** Configure os **secrets obrigatórios** antes de compartilhar a URL. Mesmo que o primeiro deploy ocorra antes de cadastrar `APP_ACCESS_KEY`, a aplicação permanece bloqueada em modo **fail-closed (`503`)** até que o secret seja definido.

### 1. Realizar o primeiro deploy do Worker (cria o recurso na conta)

```powershell
npm.cmd run deploy
```

### 2. Configurar a chave de acesso da aplicação (obrigatório)

Gere uma chave forte (ex.: 24+ caracteres aleatórios) e salve como secret na Cloudflare:

```powershell
npx.cmd wrangler secret put APP_ACCESS_KEY
```

*(Opcional: para usar um segredo separado para assinatura dos cookies de sessão, execute também `npx.cmd wrangler secret put APP_SESSION_SECRET`.)*

### 3. Configurar a chave da API Omnirouter (quando fornecida pelo responsável técnico)

```powershell
npx.cmd wrangler secret put OMNIROUTER_API_KEY
```

### 4. Validar em produção

1. Abra a URL `https://cronela-support.<seu-subdominio>.workers.dev`.
2. Confirme que a tela **Acceso restringido** é exibida e que `/api/bootstrap` retorna `401` sem autenticação.
3. Faça login com `APP_ACCESS_KEY`.
4. Verifique os 40 tickets, os 15 documentos internos e teste a análise de um ticket real (em espanhol e em português) após configurar `OMNIROUTER_API_KEY`.
5. Confirme que a resposta é editável, cita documentos válidos e **nunca é enviada automaticamente**.
