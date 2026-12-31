# DESIGN.md — Padrão Oficial do Portal `agente3d.net`

Este arquivo registra as decisões de design, acessibilidade, performance, segurança e entrega do portal **Agente3D / 3Dígitos** (`c:\Users\tresd\OneDrive\3Digitos\3digitos`). Todas as futuras páginas e alterações devem respeitar estas regras.

---

## 1. Identidade e Contatos Oficiais
- **Marca principal:** `Agente3D` (assinatura corporativa: `Agente3D · 3Dígitos Tecnologia e Automações IA`).
- **WhatsApp oficial único:** `5574998161911` — exibição `(74) 99816-1911`. Nunca usar números antigos (`5574991223727`, `5511955500100`) ou placeholders `(11) 99999-9999`.
- **Sincronização central:** `site-sync.js` é a fonte de verdade para contatos, Chatwoot (`https://chatwoot.agente3d.net`) e webhook n8n (`https://n8nai.agente3d.net/webhook/widget-lead-3digitos`).
- **Links de WhatsApp direto (sem abrir o modal de triagem):** marcar explicitamente com `data-direct-wa="true"`.

---

## 2. Direção Visual, Cores e Hierarquia de Ação (Editorial-Tech + Product-Proof)
- **Superfícies:** Canvas editorial claro (`#faf9f6`), cards brancos (`#ffffff`) com bordas hairline (`#e4e4e7`), e **um único capítulo dark editorial intencional** (`#0b0d11` / `#12151b`) para a Academia Agente3D e o showcase B2B.
- **Sombras (`beautiful-shadows` em `assets/portal-base.css`):** usar `.beautiful-sm`, `.beautiful-md` e `.beautiful-lg` (elevação neutra em camadas, sem glow colorido).
- **Proibido (Anti-AI-Slop):** orbs radiais com `blur-3xl`, gradientes de fundo chamativos, texto arco-íris, emojis repetidos em botões/títulos e duplicação de cards entre seções.
- **Ação primária:** botões principais em preto (`#09090b`) no fundo claro e `#ea580c` (`brandOrange`) no fundo escuro; `#047857` (`brandGreenDark`) para sinais de status ativo e links secundários de destaque.
- **Regra de CTA:** 1 CTA primário preenchido por seção. Ações secundárias ficam em contorno/fantasma ou link discreto.

---

## 3. Tipografia
- **Fontes oficiais:** `Manrope` (`400;500;600;700;800`) para títulos/corpo + `JetBrains Mono` (`400;500;600`) para marcadores de capítulo (`.mono-label`, ex.: `01 / SOLUÇÕES PARA EMPRESAS`) e contadores (`01 / 09`).
- **Higiene tipográfica (`assets/portal-base.css`):**
  - `text-wrap: balance` em headings (`h1`–`h4`).
  - `text-wrap: pretty` em parágrafos e listas.
  - `.tabular-nums` (`font-variant-numeric: tabular-nums`) em contadores, métricas e preços.
  - Inputs sempre com mínimo `16px` (`text-base` / `@media (pointer: coarse)`) para evitar zoom automático no iOS Safari.

---

## 4. Motion, Acessibilidade e Mobile-Native
Todas as páginas devem importar `<link rel="stylesheet" href="assets/portal-base.css">`, que garante:
- **Curva padrão:** `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)`.
- **Sem `transition-all`:** nomear explicitamente as propriedades (`transition-colors`, `transition-transform` ou `.portal-transition-ui`).
- **Feedback tátil:** `:not(:disabled):active { transform: scale(0.97); }` em botões (`.btn-tactile`).
- **Sem animações em loop infinito:** evitar `animate-ping`, `animate-pulse` e `animate-bounce` contínuos (WCAG 2.2.2).
- **`prefers-reduced-motion: reduce`:** sempre ativo globalmente via `portal-base.css`.
- **Acessibilidade obrigatória em novas páginas:**
  - `<a href="#main-content" class="skip-to-content">Pular para o conteúdo principal</a>`
  - Exatamente 1 `<main id="main-content">` e 1 `<h1>` visível por página.
  - Todo `<label>` vinculado com `for="..."` ao `id` do campo.
  - Nunca usar `focus:outline-none` sem `:focus-visible` substituto.
  - Nunca usar `<div onclick>` ou `javascript:void(0)` — usar `<button type="button">` ou `<a href>`.
  - Toda `<img>` precisa de `alt` (`alt=""` se puramente decorativa).
- **Mobile-native:** `<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">`, `touch-action: manipulation`, proteção contra hover preso em telas touch (`@media (hover: none)`), `overscroll-behavior: contain` em modais.

---

## 5. SEO, Entrega e Segurança
- **Páginas públicas:** devem incluir `<title>` descritivo, `<meta name="description">`, `og:type`, `og:url`, `og:title`, `og:description`, `og:image` e `twitter:card`.
- **Páginas obrigatórias de entrega:** `404.html`, `privacidade.html` (LGPD) e `termos.html`.
- **Formulário de contato (`#contactAnalysisForm`):** usa `SiteSync.submitContactLead()` com entrega em 4 camadas (local `portal_leads` → `/api/leads` ou `api.php?action=save_lead` → webhook n8n/Chatwoot → botão direto WhatsApp `5574998161911` com protocolo).
- **Autenticação (`login.html`):** nunca gravar senha em texto puro no HTML. Em produção (VPS), defina a variável de ambiente `ADMIN_PASSWORD_HASH` (SHA-256 de `agente3d-auth-v1:<email_minusculo>:<nova_senha>`) para rotacionar a senha sem mexer no código.
