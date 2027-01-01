# REGRAS.md — Guia de Arquitetura e Replicação do Portal

Este documento consolida a arquitetura real, a stack, os padrões visuais/técnicos, as integrações e o checklist de clonagem deste projeto (**Portal Agente3D / 3Dígitos**). Ele foi escrito para que qualquer IA ou desenvolvedor consiga replicar exatamente o mesmo padrão em um novo cliente, produto B2B ou curso sem reinventar a estrutura.

> **Complemento obrigatório:** para decisões detalhadas de direção de arte e acessibilidade desta marca, consulte também [`DESIGN.md`](DESIGN.md) e [`assets/portal-base.css`](assets/portal-base.css).

---

## 1. Stack e Versões Principais

### Frontend (Portal Público, Cases e Painéis)
- **Arquitetura:** Multi-Page Application (MPA) em **HTML5 estático** — **sem bundler** (sem Webpack/Vite) e **sem framework SPA** (sem React/Vue). Edição direta e deploy imediato.
- **CSS:**
  - **Tailwind CSS via CDN** (`https://cdn.tailwindcss.com`) com `tailwind.config` inline por página.
  - **Camada base compartilhada:** `assets/portal-base.css` (CSS Custom Properties, sombras neutras, acessibilidade WCAG 2.2, higiene tipográfica e regras mobile-native).
- **JavaScript:** **Vanilla JS (ES6+)** modularizado por responsabilidade via scripts IIFE (`site-sync.js`, `drive-storage.js`, `ebook-data.js` e módulos em `assets/js/`).
- **Fontes (Google Fonts):** `Manrope` (`400;500;600;700;800`) para UI/conteúdo e `JetBrains Mono` (`400;500;600`) para rótulos técnicos e contadores.
- **Persistência no cliente:**
  - `localStorage`: configurações sincronizadas (`portal_site_settings`), cache do blog versionado (`portal_blog_posts` + `portal_blog_version`), leads locais (`portal_leads`), perfil/gosto adaptativo e favoritos (`agente3d_*`).
  - `sessionStorage`: protocolo ativo de atendimento (`protocolo_3digitos_ativo`).
  - `IndexedDB`: banco `PortalDriveDB` (`drive-storage.js`) para arquivos grandes no módulo Drive.

### Backend do Portal (Camada Dupla Intercambiável)
O frontend tenta automaticamente `api.php?action=...` (PHP) e `/api/...` (Node.js), garantindo compatibilidade tanto em hospedagem compartilhada quanto em VPS:
- **Node.js** (`v24.14.0` no ambiente atual; `"type": "commonjs"`):
  - `express` `^5.3.0`
  - `cors` `^2.8.6`
  - `crypto` / `fs` / `https` nativos (`server.js`, porta padrão `13080`).
- **PHP** (`api.php` e `chatwoot-bot.php`): API REST leve em JSON com o mesmo contrato de endpoints do `server.js`.
- **Banco de dados do portal:** arquivos JSON planos sob `data/` (`site_settings.json`, `blog_posts.json`, `projects.json`, `leads.json`).

### Subprojetos de Cursos (`cursos/`)
- **Runtime:** **Python 3.11** (`python:3.11-slim`), zero dependências externas (`ThreadingHTTPServer`, `hashlib.pbkdf2_hmac` SHA-256 com 100.000 iterações).
- **Persistência isolada:** `dados/banco.json` + backups automáticos em `dados/backups/` montados em volumes Docker nomeados (atualizar HTML/JS nunca sobrescreve alunos ou progresso).

### Infraestrutura, Deploy e Variáveis de Ambiente
- **Container do Portal:** `Dockerfile` baseado em `nginx:alpine` + `nginx.conf` (porta `80`, fallback `404.html`, cache de 30 dias para assets estáticos).
- **Orquestração de Cursos:** `cursos/docker-compose.yml` (portas `8080` e `8081` mapeadas para `8080` interna).
- **Scripts de operação local/produção (Windows):**
  - `testar-local.bat`: sobe `node server.js` na porta `13080` e abre `http://localhost:13080`.
  - `atualizar-site.bat`: executa `git add .` → `git commit` → `git push origin main` → dispara sincronização remota do servidor.
- **Variáveis de Ambiente identificadas (definir no servidor/container, nunca commitar valores reais):**
  - `PORT`: porta HTTP do servidor (`13080` no portal Node; `8080` nos containers Python dos cursos).
  - `ADMIN_PASSWORD_HASH`: hash SHA-256 no formato `agente3d-auth-v1:<email_minusculo>:<senha>` usado por `server.js` e `api.php` na rota de login administrativo.
  - `PYTHONDONTWRITEBYTECODE=1` e `PYTHONUNBUFFERED=1`: padrão dos containers Python em `cursos/`.
  - **Segredos de integrações externas (Chatwoot API, webhooks, provedores de IA, busca no mapa, bancos SQLite/Postgres):** devem ficar **exclusivamente** em variáveis de ambiente do servidor ou arquivos `.env` ignorados pelo `.gitignore`.

---

## 2. Mapa Resumido de Pastas e Arquivos

| Caminho | Função |
|---|---|
| `index.html` | Página principal do portal (Hero interativa, chamada editorial, consultoria B2B, academia/cursos, vitrine de cases, e-books, blog dinâmico e formulário de contato). |
| `site-sync.js` | **Núcleo compartilhado do portal.** Centraliza configurações (`DEFAULT_SITE_SETTINGS`), sync com `/api/settings` e `api.php`, links `data-project`, widget Chatwoot + modal de triagem de 4 opções, protocolo e envio de leads. |
| `assets/portal-base.css` | Design tokens (`:root`), sombras `.beautiful-*`, `.mono-label`, `.perf-section`, acessibilidade WCAG 2.2 e proteções mobile-native. Deve ser importado em todas as páginas. |
| `assets/js/adaptive-portal.js` | Motor adaptativo ("Seu Gosto"): filtra/reordena seções reais da Home, ativa Modo Foco, salva favoritos e prepara envio para WhatsApp. |
| `assets/js/smart-concierge.js` | Concierge interativo de qualificação em 2 cliques ou texto livre, roteando o visitante para a solução/curso exato. |
| `assets/js/new-year-opening.js` | Exemplo de campanha sazonal autoexpirável (controlada por datas `STARTS_AT` / `EXPIRES_AT` e preview via query param). |
| `assets/blog/` | Thumbnails e banners SVG/JPG usados nas matérias do blog e chamadas editoriais. |
| `prospeccao-ativa.html` + `prospeccao-ativa-assets/` | Modelo de **página comercial de solução B2B**: Hero com preview em abas, player MP4 vertical nativo, galeria com lightbox, governança LGPD, requisitos transparentes e CTA de demonstração. |
| `curso-*.html` + `curso-*-assets/` | Páginas de apresentação/vendas de cada curso (`curso-n8n`, `curso-vps`, `curso-claude`, `curso-google`) com capturas reais dos simuladores e links para o ambiente no ar. |
| `rhinova.html`, `clinica.html`, `luke.html`, `advogados.html` + `*-assets/` / `*-demo/` | Vitrine de cases de clientes e demonstrações navegáveis isoladas por segmento. |
| `ebook.html`, `ebook-chatwoot-automacoes.html`, `ebook-data.js`, `sala-estudos.html` | Biblioteca de materiais gratuitos, leitor interativo ("Livro Vivo") e área de estudos. |
| `admin.html`, `login.html`, `drive.html`, `drive-storage.js` | Área restrita (gestão de configurações, blog, projetos, leads e Drive local via IndexedDB). Páginas restritas não carregam o widget flutuante de chat. |
| `404.html`, `privacidade.html`, `termos.html` | Páginas obrigatórias de entrega (erro 404 customizado, LGPD e Termos de Uso). |
| `server.js`, `api.php`, `chatwoot-bot.php` | Backends equivalentes (Node/Express e PHP) para persistência em `data/`, autenticação admin e webhook do bot Chatwoot. |
| `data/` | Armazenamento JSON gerado em runtime (`site_settings.json`, `blog_posts.json`, `projects.json`, `leads.json`). |
| `cursos/` | Subprojetos independentes de cursos em Python + Docker (`n8n/`, `chatwoot/`, `docker-compose.yml`, `guia_links.html`). |
| `Dockerfile`, `nginx.conf`, `package.json`, `.gitignore` | Infraestrutura de build, servidor estático, dependências Node e blindagem de arquivos privados. |
| `DESIGN.md` / `REGRAS.md` | Documentação normativa de design e arquitetura para manutenção e replicação. |

---

## 3. Padrão Visual, Layout e Componentes Reaproveitáveis

### Direção Visual (Editorial-Tech + Product-Proof)
- **Superfícies:**
  - Canvas claro editorial: `#faf9f6` (`--surface-canvas`)
  - Cards e containers elevados: `#ffffff` (`--surface-card`) com borda hairline `#e4e4e7` (`--border-hairline`)
  - Capítulo escuro intencional (para Academia / Showcase B2B): `#0b0d11` (`--surface-ink`) e `#12151b`
- **Paleta de Marca:**
  - `brandGreen`: `#059669` | `brandGreenDark`: `#047857` (status ativo, confirmação, links secundários)
  - `brandOrange`: `#ea580c` | `brandOrangeDark`: `#c2410c` (destaque e CTA primário em fundo escuro)
  - Texto principal no claro: `#18181b` (`text-zinc-900`) | CTA primário no claro: `#09090b`
- **Elevação:** usar exclusivamente `.beautiful-sm`, `.beautiful-md` e `.beautiful-lg` (sombras neutras em camadas, sem glow colorido).
- **Regras Anti-AI-Slop (obrigatórias em novos projetos):**
  - Evitar orbs radiais `blur-3xl`, gradientes berrantes de fundo, texto arco-íris e excesso de emojis em títulos/botões.
  - Manter **1 CTA primário preenchido por seção**; ações secundárias devem ser contorno/fantasma ou link discreto.
  - Não duplicar cards idênticos entre seções diferentes.

### Tipografia, Motion e Acessibilidade (WCAG 2.2)
- **Fontes:** `Manrope` (títulos e corpo) + `JetBrains Mono` (`.mono-label` em `0.72rem`, uppercase, tracking `0.08em`, ex.: `01 / SOLUÇÕES` e contadores `01 / 09`).
- **Higiene tipográfica (`assets/portal-base.css`):** `text-wrap: balance` em `h1–h4`, `text-wrap: pretty` em `p/li`, `.tabular-nums` em métricas/preços/contadores, e mínimo `16px` em `input/select/textarea` para telas touch (evita zoom no iOS Safari).
- **Curva e transições:** `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)`. Nunca usar `transition-all` — usar propriedades explícitas ou `.portal-transition-ui`.
- **Acessibilidade obrigatória em toda página:**
  - Link `<a href="#main-content" class="skip-to-content">Pular para o conteúdo principal</a>` logo após `<body>`.
  - Exatamente **1** `<main id="main-content">` e **1** `<h1>` visível por página.
  - Sem animações em loop infinito (`animate-ping`, `animate-pulse`, `animate-bounce`), e suporte global a `prefers-reduced-motion: reduce`.
  - Sem `<div onclick>` ou `javascript:void(0)` — usar `<button type="button">` ou `<a href>`.
  - Todo `<label>` vinculado via `for`/`id`, toda `<img>` com `alt`, e `:focus-visible` preservado.
  - `viewport-fit=cover`, `touch-action: manipulation`, proteção contra hover preso (`@media (hover: none)`) e `overscroll-behavior: contain` em modais.

### Componentes Reaproveitáveis do Padrão
1. **Navbar fixa com lockup de marca + menu mobile acessível:** logo à esquerda com separador vertical + subtítulo editorial; links âncora à direita; dropdown mobile com fechamento por clique externo.
2. **Hero Showcase Interativo (`#heroShowcaseWidget`):** palco 16:9 com barra de progresso, setas `<` `>`, pausa automática no `hover`, contador `01 / N` e dock seletor em grade compacta simétrica (ex.: `3×3` horizontal pills para 9 itens, mantendo a dobra acima de `900px`).
3. **Páginas de Case / Solução / Curso (`prospeccao-ativa.html`, `rhinova.html`, `curso-*.html`):**
   - Hero com proposta clara + preview interativo em abas (`Atendimento` / `Kanban` / `Relatórios`) + lightbox clicável;
   - Seção de vídeo nativo MP4 (`<video src="...#t=0.5" controls playsinline preload="metadata">`) em moldura vertical 9:16 ou 16:9;
   - Blocos estruturados: *Problema → Como Funciona (4 passos) → Para Quem Serve → Telas Reais → Governança/LGPD → Requisitos Transparentes → Próximo Passo e Contato*.
4. **Blog dinâmico com cache versionado (`INITIAL_BLOG_POSTS` + `BLOG_VERSION`):** suporta `mediaType: 'image'`, `'video'` (embed YouTube) e `'mp4'` (player HTML5 no modal). Sempre incrementar `BLOG_VERSION` ao alterar posts iniciais para invalidar o cache no navegador dos visitantes.
5. **Atendimento Omnichannel Unificado (`site-sync.js`):** injeta o mascote flutuante (`#chatwootLauncher`), oculta o balão padrão do SDK Chatwoot (`.woot--bubble-holder`), abre o modal de triagem em 4 opções, gera protocolo `3D-AAAAMMDD-XXXX` e sincroniza abertura/fechamento via eventos `chatwoot:opened`, `chatwoot:closed` e tecla `Escape`.
6. **Personalização sob demanda (`adaptive-portal.js` e `smart-concierge.js`):** opcionais; podem ser conectados via IDs de seção para adaptar a ordem da Home e qualificar leads antes do WhatsApp.

---

## 4. Integrações, APIs e Webhooks Existentes

> **Regra de segurança:** nenhum token, senha, chave de API ou hash de produção deve ser documentado ou versionado em texto claro. Todos os identificadores abaixo são estruturais.

| Integração | Onde atua | Contrato / Endpoint | Observações de Segurança |
|---|---|---|---|
| **API interna do Portal** | `site-sync.js`, `admin.html`, `login.html`, `server.js`, `api.php` | `GET/POST /api/settings`, `/api/blog`, `/api/projects`, `/api/leads`, `POST /api/auth/login` (e equivalentes `api.php?action=...`) | Autenticação admin via SHA-256 + `ADMIN_PASSWORD_HASH` em variável de ambiente (`timingSafeEqual` / `hash_equals`). |
| **Chatwoot Web Widget (SDK)** | `site-sync.js` | `<chatwootBaseUrl>/packs/js/sdk.js` (`websiteToken` configurável em `portal_site_settings`) | `hideMessageBubble: true` + CSS defensivo para exibir apenas o botão da marca. Não manipular `.woot--hide` manualmente para não quebrar o botão fechar (`×`). |
| **Bot Interativo Chatwoot** | `server.js`, `api.php?action=chatwoot_bot`, `chatwoot-bot.php` | Webhook `POST` de `message_created` (recebe eventos `incoming` de uma inbox específica e responde via API `/api/v1/accounts/<id>/conversations/<convId>/messages`) | Ignora mensagens privadas e conversas com etiquetas `atendente_on` ou `humano` (anti-loop). **Em novos projetos, ler o `api_access_token` exclusivamente de variável de ambiente.** |
| **Webhook n8n (Leads & Triagem)** | `site-sync.js` (`getWebhookUrl()` / `contactWebhookUrl`) | `POST https://<n8n-host>/webhook/widget-lead-3digitos` | Payload JSON: `nome`, `telefone`, `whatsapp`, `opcao`, `assunto`, `duvida`, `mensagem`, `resumo`, `etiqueta`, `origem`, `source_id`, `protocolo`. |
| **Entrega de Leads em 4 Camadas** | `site-sync.js` (`submitContactLead`) + `#contactAnalysisForm` | 1) `localStorage` (`portal_leads`) → 2) `/api/leads` ou `api.php?action=save_lead` → 3) Webhook n8n → 4) Link direto WhatsApp com protocolo | Garante zero perda de lead mesmo se o backend estático ou webhook estiver indisponível. |
| **Interceptação Global de WhatsApp** | `site-sync.js` (`setupChatwoot`) | Intercepta cliques em `a[href*="wa.me/55"]` e `[data-chatwoot]` para abrir a triagem | Para forçar link direto ao WhatsApp sem abrir o modal, adicionar `data-direct-wa="true"` no elemento `<a>`. |
| **Google Agenda (Apps Script)** | `google_apps_script_agenda.js` (fora do Git) | Web App `doPost(e)` criando/movendo eventos no fuso `-03:00` | Arquivo listado no `.gitignore`; configurar URL gerada no n8n como variável privada. |
| **Sincronização GitHub → Produção** | `atualizar-site.bat` | `GET https://<dominio>/api/sync-github` após `git push origin main` | Atualiza containers/arquivos no servidor remoto automaticamente. |
| **Serviços de Terceiros (Módulo Prospecção/Cursos)** | Projetos auxiliares em `cursos/` (fora do Git) | Provedor LLM (ex.: Gemini/OpenAI), busca no mapa (Serper), Evolution API, videoconferência (Whereby), checkout (Mercado Pago) | Nunca expor chaves no frontend nem commitar pastas com `.env` ou bancos `.db`. |

### Blindagem Obrigatória no `.gitignore`
Todo clone deve manter no `.gitignore`:
- `.env`, `**/.env`, `.env.local`, `*.key`, `*.zip`
- `*.db`, `*.db-shm`, `*.db-wal`, `*.sqlite`, `*.sqlite3`
- `FLUXO_*.json`, `n8n-*.json`, `google_apps_script_*.js`
- `cursos/**/dados/`, `cursos/**/__pycache__/`, pastas internas de operação/backups e `node_modules/`.

---

## 5. Checklist Rápido ao Clonar para um Novo Cliente ou Curso

### 1. Identidade, Domínio e SEO
- [ ] Substituir `logo.png`, `logo-transparent.png`, `favicon.png` e `whatsapp-icon.png` pela identidade do novo projeto.
- [ ] Atualizar `<title>`, `<meta name="description">`, `og:*`, `twitter:card` e `<link rel="canonical">` em `index.html` e em todas as páginas internas.
- [ ] Revisar `privacidade.html`, `termos.html` e `404.html` com razão social, e-mail de privacidade (LGPD) e domínio corretos.
- [ ] Remover scripts sazonais específicos (ex.: `assets/js/new-year-opening.js`) se não forem aplicáveis.

### 2. Contatos, Sincronização e Integrações (`site-sync.js`)
- [ ] Atualizar `DEFAULT_SITE_SETTINGS` em `site-sync.js`: `whatsapp`, `whatsappMessage`, `phone`, `email`, `address`, `businessHours`, redes sociais, textos da Hero e URLs de projetos (`*Url`).
- [ ] Atualizar `chatwootBaseUrl`, `chatwootToken` (website token público do widget) e a URL do webhook n8n em `getWebhookUrl()` (ou desativar o Chatwoot deixando `chatwootBaseUrl`/`chatwootToken` vazios para fallback direto ao WhatsApp).
- [ ] Atualizar a constante `OFFICIAL_WA` em `assets/js/adaptive-portal.js` e `assets/js/smart-concierge.js` (ou remover ambos se o projeto não usar personalização/concierge).
- [ ] Atualizar links `data-project="..."` em `site-sync.js` (`applyToPage`) e no mapa `resolveProjectUrl` da Hero em `index.html`.

### 3. Estilo e Design System (`assets/portal-base.css` + Tailwind)
- [ ] Ajustar as variáveis `--brand-green`, `--brand-green-dark`, `--brand-orange`, `--brand-orange-dark`, `--surface-canvas` e `--focus-ring-*` em `assets/portal-base.css`.
- [ ] Espelhar exatamente as mesmas cores no objeto `tailwind.config` das páginas HTML.
- [ ] Conferir que toda nova página importa `assets/portal-base.css`, possui `skip-to-content`, 1 `<main id="main-content">` e 1 `<h1>`.

### 4. Conteúdo, Vitrine e Blog
- [ ] Substituir os itens de `HERO_PROJECTS` em `index.html` e ajustar o grid de `#heroShowcaseTabs` para manter a dobra limpa e simétrica.
- [ ] Substituir ou remover páginas de cases/cursos não usadas (`rhinova.html`, `clinica.html`, `luke.html`, `advogados.html`, `curso-*.html`, `prospeccao-ativa.html`) e suas respectivas pastas `*-assets/` e `*-demo/`.
- [ ] Atualizar `INITIAL_BLOG_POSTS` em `index.html` e **alterar `BLOG_VERSION`** (ex.: `'2027-01-01-v1-cliente'`) para evitar carregar cache antigo do `localStorage`.
- [ ] Atualizar `ebook-data.js` (ou remover a seção `#ebooks` se o cliente não tiver biblioteca de e-books).

### 5. Segurança, Backend e Deploy
- [ ] Gerar novo `ADMIN_PASSWORD_HASH` (SHA-256 de `<salt>:<email>:<nova_senha>`) e configurar via variável de ambiente no servidor — **nunca manter o hash padrão deste repositório**.
- [ ] Remover/atualizar qualquer token de bot em `server.js`, `api.php` e `chatwoot-bot.php`, movendo credenciais de API para variáveis de ambiente.
- [ ] Limpar `data/` e validar `.gitignore` com `git status` antes do primeiro commit (confirmar que nenhum `.env`, `.db`, `.key` ou backup está rastreado).
- [ ] Atualizar o repositório remoto e o endpoint de sync em `atualizar-site.bat` (e o IP local em `testar-local.bat`, se necessário).
- [ ] Validar sintaxe (`node -c site-sync.js`, `node -c server.js`) e testar em `http://localhost:13080` (desktop + mobile) antes de publicar.
