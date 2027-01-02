/**
 * Agente3D — Combo Revolucionário de Interação Viva
 * 1) Personalização IA em Tempo Real ("Site Vivo para o Seu Cenário")
 * 2) Playground Jogável em 3 Modos Reais (Mini-Garimpo B2B · Monte o Fluxo n8n · Caos vs. Agente3D)
 * 3) Missão Surpresa 3D (3 conquistas leves que desbloqueiam presentes reais do ecossistema)
 *
 * Alinhado a DESIGN.md e REGRAS.md (Vanilla JS, zero dependências, WCAG 2.2, prefers-reduced-motion).
 */
(function () {
    const PERSONA_KEY = 'agente3d_live_persona_v1';
    const MISSION_KEY = 'agente3d_mission_v1';
    const TEASER_DISMISSED_KEY = 'agente3d_lab_teaser_dismissed_v1';
    const OFFICIAL_WA = '5574998161911';

    const prefersReducedMotion = () =>
        window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function escapeHtml(str) {
        return String(str || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function waDirectUrl(text) {
        return `https://wa.me/${OFFICIAL_WA}?text=${encodeURIComponent(text)}`;
    }

    // =========================================================================
    // 1. MOTOR SEMÂNTICO + PERSONALIZAÇÃO IA EM TEMPO REAL
    // =========================================================================
    // Ícones SVG inline limpos (currentColor, sem emojis repetidos na UI — conforme DESIGN.md e better-ui)
    const UI_ICONS = {
        search: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>',
        map: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>',
        workflow: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="6" height="6" rx="1.5"/><rect x="15" y="9" width="6" height="6" rx="1.5"/><rect x="3" y="15" width="6" height="6" rx="1.5"/><path d="M9 6h3a2 2 0 0 1 2 2v4m-5 6h3a2 2 0 0 0 2-2v-4"/></svg>',
        moon: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>',
        gift: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5"/></svg>',
        check: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>',
        copy: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
        arrow: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>',
        spark: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v3m0 12v3M3 12h3m12 0h3m-2.6-6.4-2.1 2.1M7.7 16.3l-2.1 2.1m0-12.8 2.1 2.1m8.6 8.6 2.1 2.1"/></svg>',
        bolt: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>',
        calendar: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>',
        message: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/></svg>',
        clock: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>',
        layers: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 2 10 5-10 5L2 7l10-5Z"/><path d="m2 17 10 5 10-5M2 12l10 5 10-5"/></svg>',
        refresh: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/></svg>',
        play: '<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 5.5v13l11-6.5L7 5.5Z"/></svg>',
        stop: '<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>',
        volumeOn: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>',
        volumeOff: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="22" y1="9" x2="16" y2="15"/><line x1="16" y1="9" x2="22" y2="15"/></svg>'
    };

    // Presets reais por nicho + gerador dinâmico para QUALQUER ramo digitado pelo visitante
    const SEGMENT_PRESETS = [
        {
            id: 'beleza',
            keywords: ['perfume', 'perfumaria', 'cosmet', 'fragranc', 'beleza', 'maquiag', 'salao', 'salão', 'barbear', 'cabelo', 'moda', 'roupa', 'boutique', 'joia', 'semijoia', 'otic', 'ótic'],
            label: 'Perfumaria, Beleza & Varejo',
            ramoDefault: 'Perfumaria',
            heroTag: 'EXPERIÊNCIA IA · VAREJO & ATENDIMENTO',
            heroTitleHtml: 'Mais clientes e recompra no WhatsApp para <span class="text-brandOrange">{{ramo}} em {{cidade}}.</span>',
            heroDesc: 'Capte lojistas e clientes da região, envie catálogos com abordagem natural, responda dúvidas 24h e traga quem já comprou de volta automaticamente.',
            sampleLeads: [
                { name: 'Essência Nobre (Exemplo)', category: 'Perfumaria e cosméticos', rating: '4.9', reviews: 164, tag: 'WhatsApp ativo', addr: 'Av. Central, 142 · Centro', phone: '(74) 99900-0401', hours: 'Aberto · Fecha às 19:00', x: 25, y: 42 },
                { name: 'Casa das Fragrâncias', category: 'Loja de perfumes', rating: '4.8', reviews: 118, tag: 'WhatsApp ativo', addr: 'Rua das Flores, 58 · Galeria', phone: '(74) 99900-0402', hours: 'Aberto · Fecha às 18:30', x: 64, y: 27 },
                { name: 'Atelier Olfativo Demo', category: 'Perfumaria fina & presentes', rating: '4.9', reviews: 92, tag: 'WhatsApp ativo', addr: 'Praça da Matriz, 23', phone: '(74) 99900-0403', hours: 'Aberto · Fecha às 19:00', x: 46, y: 52 },
                { name: 'Aroma & Cia Boutique', category: 'Cosméticos e revenda', rating: '4.7', reviews: 81, tag: 'WhatsApp ativo', addr: 'Av. Getúlio Vargas, 390', phone: '(74) 99900-0404', hours: 'Aberto · Fecha às 20:00', x: 78, y: 58 },
                { name: 'Notas & Estilo Exemplo', category: 'Perfumes importados', rating: '4.8', reviews: 136, tag: 'WhatsApp ativo', addr: 'Rua Rio Branco, 94', phone: '(74) 99900-0405', hours: 'Aberto · Fecha às 18:30', x: 20, y: 59 },
                { name: 'Espaço Charme Modelo', category: 'Beleza & presentes', rating: '4.7', reviews: 69, tag: 'WhatsApp ativo', addr: 'Av. Orlando Oliveira, 212', phone: '(74) 99900-0406', hours: 'Aberto · Fecha às 19:00', x: 62, y: 74 }
            ],
            waPreview: (lead, cidade) =>
                `Olá, equipe da ${lead}! Tudo bem? Encontrei vocês em ${cidade} e queria confirmar uma coisa rápida: hoje vocês divulgam lançamentos e catálogos no WhatsApp manualmente ou já usam atendimento automático?`,
            recommendedLink: 'prospeccao-ativa.html',
            recommendedLabel: 'Ver Prospecção & WhatsApp IA',
            recommendedMode: 'garimpo',
            hoursSaved: '14h / semana'
        },
        {
            id: 'alimentacao',
            keywords: ['restaur', 'pizza', 'lanch', 'hamburg', 'acai', 'açaí', 'padari', 'cafet', 'doce', 'bolo', 'comida', 'marmit', 'sushi', 'bar', 'delivery'],
            label: 'Alimentação & Delivery',
            ramoDefault: 'Restaurante & Delivery',
            heroTag: 'EXPERIÊNCIA IA · ALIMENTAÇÃO & PEDIDOS',
            heroTitleHtml: 'Atendimento rápido no pico e mais pedidos para <span class="text-brandOrange">{{ramo}} em {{cidade}}.</span>',
            heroDesc: 'Responda cardápio, prazo e promoções em segundos no horário de pico sem perder pedidos por demora no WhatsApp.',
            sampleLeads: [
                { name: 'Sabor da Praça (Exemplo)', category: 'Restaurante e delivery', rating: '4.9', reviews: 284, tag: 'WhatsApp ativo', addr: 'Praça da Matriz, 110', phone: '(74) 99900-0501', hours: 'Aberto · Fecha às 23:00', x: 27, y: 31 },
                { name: 'Forno & Massa Modelo', category: 'Pizzaria artesanal', rating: '4.8', reviews: 210, tag: 'WhatsApp ativo', addr: 'Av. Central, 405', phone: '(74) 99900-0502', hours: 'Abre às 18:00', x: 65, y: 27 },
                { name: 'Villa Gourmet Demo', category: 'Culinária regional', rating: '4.8', reviews: 147, tag: 'WhatsApp ativo', addr: 'Av. Getúlio Vargas, 218', phone: '(74) 99900-0503', hours: 'Aberto · Fecha às 22:30', x: 46, y: 52 },
                { name: 'Ponto do Sabor', category: 'Delivery & marmitas', rating: '4.7', reviews: 129, tag: 'WhatsApp ativo', addr: 'Rua das Flores, 77', phone: '(74) 99900-0504', hours: 'Aberto · Fecha às 21:00', x: 78, y: 59 },
                { name: 'Bistrô Central Exemplo', category: 'Café e gastronomia', rating: '4.9', reviews: 193, tag: 'WhatsApp ativo', addr: 'Rua Rio Branco, 52', phone: '(74) 99900-0505', hours: 'Aberto · Fecha às 20:00', x: 20, y: 58 },
                { name: 'Brasa Viva Demo', category: 'Hamburgueria & bar', rating: '4.7', reviews: 165, tag: 'WhatsApp ativo', addr: 'Av. Orlando Oliveira, 88', phone: '(74) 99900-0506', hours: 'Abre às 18:00', x: 63, y: 74 }
            ],
            waPreview: (lead, cidade) =>
                `Olá, equipe da ${lead}! Tudo bem? Vi o perfil de vocês em ${cidade}. Queria saber: no horário de pico vocês conseguem responder todo mundo na hora no WhatsApp ou ainda acumula pedido?`,
            recommendedLink: 'prospeccao-ativa.html',
            recommendedLabel: 'Ver Atendimento & Automação',
            recommendedMode: 'chatwoot',
            hoursSaved: '15h / semana'
        },
        {
            id: 'clinica',
            keywords: ['clinica', 'clínica', 'odonto', 'dentista', 'medico', 'médico', 'saude', 'saúde', 'consultorio', 'consultório', 'estetica', 'estética', 'laboratorio', 'laboratório', 'psico', 'fisio'],
            label: 'Clínicas & Saúde',
            ramoDefault: 'Clínica Odontológica',
            heroTag: 'EXPERIÊNCIA IA · CLÍNICAS & SAÚDE',
            heroTitleHtml: 'Agenda cheia no WhatsApp para sua <span class="text-brandOrange">{{ramo}} em {{cidade}}.</span>',
            heroDesc: 'Triagem humanizada 24h no Chatwoot, confirmação automática de consultas, retorno para pacientes que sumiram e menos faltas na recepção.',
            sampleLeads: [
                { name: 'Clínica Sorriso Modelo', category: 'Clínica odontológica', rating: '4.9', reviews: 142, tag: 'WhatsApp ativo', addr: 'Av. Central, 210 · Centro', phone: '(74) 99900-0101', hours: 'Aberto · Fecha às 18:00', x: 24, y: 42 },
                { name: 'Instituto Saúde Plena', category: 'Clínica médica', rating: '4.8', reviews: 98, tag: 'WhatsApp ativo', addr: 'Rua das Flores, 84 · Jardim', phone: '(74) 99900-0102', hours: 'Aberto · Fecha às 19:00', x: 64, y: 31 },
                { name: 'Odonto Prime Exemplo', category: 'Dentista · Implantes', rating: '4.7', reviews: 76, tag: 'WhatsApp ativo', addr: 'Praça da Matriz, 45 · Centro', phone: '(74) 99900-0103', hours: 'Aberto · Fecha às 18:30', x: 46, y: 50 },
                { name: 'Centro Médico Vida', category: 'Clínica multidisciplinar', rating: '4.9', reviews: 215, tag: 'WhatsApp ativo', addr: 'Av. Getúlio Vargas, 512', phone: '(74) 99900-0104', hours: 'Aberto · Fecha às 20:00', x: 78, y: 58 },
                { name: 'Consultório Dra. Clara', category: 'Estética & saúde', rating: '4.6', reviews: 53, tag: 'WhatsApp ativo', addr: 'Rua Rio Branco, 128', phone: '(74) 99900-0105', hours: 'Aberto · Fecha às 18:00', x: 20, y: 54 },
                { name: 'Clínica Integrar Demo', category: 'Fisioterapia e saúde', rating: '4.8', reviews: 119, tag: 'WhatsApp ativo', addr: 'Av. ACM, 309 · Centro', phone: '(74) 99900-0106', hours: 'Aberto · Fecha às 18:30', x: 64, y: 74 }
            ],
            waPreview: (ramo, cidade) =>
                `Olá, equipe da ${ramo} em ${cidade}! Tudo bem? Vi o trabalho de vocês no mapa e queria confirmar uma informação rápida: hoje a recepção responde cada paciente manualmente no WhatsApp ou já usa confirmação automática de agenda?`,
            recommendedLink: 'clinica.html',
            recommendedLabel: 'Ver Solução para Clínicas',
            recommendedMode: 'chatwoot',
            hoursSaved: '14h / semana'
        },
        {
            id: 'advocacia',
            keywords: ['advocacia', 'advogado', 'juridico', 'jurídico', 'escritorio', 'escritório', 'contabil', 'contábil', 'contabilidade', 'tributario', 'processo', 'oab'],
            label: 'Escritórios & Serviços B2B',
            ramoDefault: 'Escritório de Advocacia',
            heroTag: 'EXPERIÊNCIA IA · ESCRITÓRIOS & SERVIÇOS',
            heroTitleHtml: 'Triagem qualificada e acompanhamento no <span class="text-brandOrange">{{ramo}} em {{cidade}}.</span>',
            heroDesc: 'Organize atendimentos no Chatwoot, automatize consultas processuais (DataJud/CNJ), capture novos clientes B2B e elimine retrabalho documental.',
            sampleLeads: [
                { name: 'Silva & Associados (Exemplo)', category: 'Escritório de advocacia', rating: '4.9', reviews: 87, tag: 'WhatsApp ativo', addr: 'Av. Rui Barbosa, 190 · Centro', phone: '(74) 99900-0201', hours: 'Aberto · Fecha às 18:00', x: 26, y: 42 },
                { name: 'Contábil Norte Modelo', category: 'Escritório de contabilidade', rating: '4.8', reviews: 64, tag: 'WhatsApp ativo', addr: 'Rua Senador Pedro, 42', phone: '(74) 99900-0202', hours: 'Aberto · Fecha às 17:30', x: 68, y: 31 },
                { name: 'Almeida Advocacia Demo', category: 'Advocacia empresarial', rating: '4.7', reviews: 51, tag: 'WhatsApp ativo', addr: 'Centro Empresarial, Sala 402', phone: '(74) 99900-0203', hours: 'Aberto · Fecha às 18:00', x: 44, y: 52 },
                { name: 'Núcleo Tributário Exemplo', category: 'Consultoria tributária', rating: '5.0', reviews: 39, tag: 'WhatsApp ativo', addr: 'Av. Lomanto Jr, 811', phone: '(74) 99900-0204', hours: 'Aberto · Fecha às 18:30', x: 76, y: 62 },
                { name: 'Consultoria Ágil B2B', category: 'Assessoria jurídica', rating: '4.8', reviews: 73, tag: 'WhatsApp ativo', addr: 'Rua Castro Alves, 115', phone: '(74) 99900-0205', hours: 'Aberto · Fecha às 18:00', x: 20, y: 56 },
                { name: 'Escritório Horizonte', category: 'Advocacia cível e trabalhista', rating: '4.6', reviews: 44, tag: 'WhatsApp ativo', addr: 'Praça Rio Branco, 18', phone: '(74) 99900-0206', hours: 'Aberto · Fecha às 17:30', x: 64, y: 74 }
            ],
            waPreview: (ramo, cidade) =>
                `Bom dia! Tudo bem com a equipe da ${ramo} em ${cidade}? Aqui é da Agente3D. Queria saber se vocês já automatizam a triagem de novos clientes e o envio de atualizações no WhatsApp ou ainda fazem tudo manualmente.`,
            recommendedLink: 'advogados.html',
            recommendedLabel: 'Ver Portal Advocacia + IA',
            recommendedMode: 'garimpo',
            hoursSaved: '11h / semana'
        },
        {
            id: 'industria',
            keywords: ['marmoraria', 'industria', 'indústria', 'fabrica', 'fábrica', 'ponto', 'relogio', 'relógio', 'rh', 'distribuidora', 'fornecedor', 'loja', 'comercio', 'comércio', 'restaurante', 'oficina', 'cliente', 'prospect', 'garimpo', 'venda', 'b2b'],
            label: 'Prospecção Ativa B2B',
            ramoDefault: 'Marmoraria',
            heroTag: 'EXPERIÊNCIA IA · PROSPECÇÃO ATIVA B2B',
            heroTitleHtml: 'Garimpe e negocie com empresas de <span class="text-brandOrange">{{ramo}} em {{cidade}}.</span>',
            heroDesc: 'Busque até 160 empresas por pesquisa no mapa (até 8 cidades), aborde com cadência segura no WhatsApp, atenda com IA revisável e feche no Funil Kanban.',
            sampleLeads: [
                { name: 'Pedra Nobre (Exemplo)', category: 'Marmoraria e acabamentos', rating: '4.8', reviews: 112, tag: 'WhatsApp ativo', addr: 'Rod. BR-324, Km 12 · Industrial', phone: '(74) 99900-0301', hours: 'Aberto · Fecha às 18:00', x: 25, y: 42 },
                { name: 'Granitos Modelo', category: 'Fornecedor de mármores', rating: '4.7', reviews: 84, tag: 'WhatsApp ativo', addr: 'Distrito Industrial, 50', phone: '(74) 99900-0302', hours: 'Aberto · Fecha às 17:30', x: 66, y: 31 },
                { name: 'Mármores Amostra', category: 'Marmoraria sob medida', rating: '4.9', reviews: 67, tag: 'WhatsApp ativo', addr: 'Av. Orlando Oliveira, 310', phone: '(74) 99900-0303', hours: 'Aberto · Fecha às 18:00', x: 46, y: 50 },
                { name: 'Acabamentos Central Demo', category: 'Comércio B2B de pedras', rating: '4.6', reviews: 49, tag: 'WhatsApp ativo', addr: 'Rua da Indústria, 92', phone: '(74) 99900-0304', hours: 'Aberto · Fecha às 18:00', x: 78, y: 60 },
                { name: 'Atelier da Pedra Exemplo', category: 'Bancadas e revestimentos', rating: '4.8', reviews: 95, tag: 'WhatsApp ativo', addr: 'Av. João Fraga, 418', phone: '(74) 99900-0305', hours: 'Aberto · Fecha às 17:30', x: 20, y: 56 },
                { name: 'Rocha Forte Comércio', category: 'Distribuidora regional', rating: '4.7', reviews: 58, tag: 'WhatsApp ativo', addr: 'Rua Projetada, 14 · Polo B2B', phone: '(74) 99900-0306', hours: 'Aberto · Fecha às 18:00', x: 64, y: 74 }
            ],
            waPreview: (ramo, cidade) =>
                `Olá, pessoal da ${ramo} em ${cidade}! Tudo bem? Encontrei vocês pelo mapa da região. Queria tirar uma dúvida rápida: hoje quem cuida dos orçamentos e retorno no WhatsApp aí com vocês?`,
            recommendedLink: 'prospeccao-ativa.html',
            recommendedLabel: 'Ver Prospecção Ativa B2B',
            recommendedMode: 'garimpo',
            hoursSaved: '16h / semana'
        },
        {
            id: 'aprender',
            keywords: ['aprender', 'curso', 'estudar', 'n8n', 'claude', 'vps', 'google', 'iniciante', 'zero', 'simulador', 'renda', 'trabalhar', 'carreira', 'academia'],
            label: 'Academia Agente3D (Cursos)',
            ramoDefault: 'Automação & IA',
            heroTag: 'EXPERIÊNCIA IA · ACADEMIA AGENTE3D',
            heroTitleHtml: 'Aprenda <span class="text-brandOrange">{{ramo}} praticando na tela</span>, sem medo de errar.',
            heroDesc: 'Treine em simuladores reais de n8n, Claude, servidor VPS e Apps do Google (30 dias grátis) com mentores guiando cada clique até o certificado.',
            sampleLeads: [
                { name: 'Simulador n8n · Mundo 1', category: 'Academia Agente3D', rating: '5.0', reviews: 320, tag: 'Aula grátis 3 min', addr: 'curson8n.agente3d.net', phone: '(74) 99816-1911', hours: 'Acesso 24h · Online', x: 26, y: 40 },
                { name: 'Agentes com Claude · 21 Aulas', category: 'Curso interativo IA', rating: '4.9', reviews: 185, tag: 'Simulador real', addr: 'cursoclaude.agente3d.net', phone: '(74) 99816-1911', hours: 'Acesso 24h · Online', x: 65, y: 32 },
                { name: 'Academia Apps Google + IA', category: '7 simuladores guiados', rating: '5.0', reviews: 410, tag: '30 dias grátis', addr: 'cursogoogle.agente3d.net', phone: '(74) 99816-1911', hours: 'Acesso 24h · Online', x: 46, y: 53 },
                { name: 'Curso VPS · 7 Mundos', category: 'Servidor próprio', rating: '4.9', reviews: 240, tag: 'Hostinger + Coolify', addr: 'cursovps.agente3d.net', phone: '(74) 99816-1911', hours: 'Acesso 24h · Online', x: 76, y: 58 },
                { name: 'Livro Vivo Chatwoot & IA', category: 'Guia interativo gratuito', rating: '4.9', reviews: 190, tag: 'Acesso imediato', addr: 'ebook-chatwoot-automacoes.html', phone: '(74) 99816-1911', hours: 'Acesso 24h · Online', x: 19, y: 63 },
                { name: 'Mentor com Voz em Português', category: 'Treinamento prático', rating: '5.0', reviews: 275, tag: 'Guia passo a passo', addr: 'Ambiente protegido', phone: '(74) 99816-1911', hours: 'Acesso 24h · Online', x: 64, y: 74 }
            ],
            waPreview: (ramo, cidade) =>
                `Olá Adelmo! Testei o laboratório interativo do portal Agente3D com foco em ${ramo} e quero saber qual trilha da Academia (n8n, Claude, VPS ou Google 30 dias grátis) é ideal para eu começar hoje.`,
            recommendedLink: 'curso-n8n.html',
            recommendedLabel: 'Explorar Academia Agente3D',
            recommendedMode: 'fluxo',
            hoursSaved: '3x mais rápido'
        }
    ];

    function cleanRamoLabel(raw) {
        let s = String(raw || '').trim();
        s = s.split(/[·,]|\s+em\s+|\s+na\s+cidade\s+/i)[0].trim();
        s = s.replace(/^(quero\s+(vender|prospectar|automatizar|divulgar|abrir|crescer|captar)\s+|vender\s+|vende\s+|venda\s+de\s+|tenho\s+(uma?|meu|minha)\s+|sou\s+(de\s+)?(uma?\s+)?|ramo\s+de\s+|trabalho\s+com\s+|loja\s+de\s+|negocio\s+de\s+|negócio\s+de\s+)/i, '').trim();
        if (!s) return '';
        return s.charAt(0).toUpperCase() + s.slice(1);
    }

    function buildDynamicLeads(ramoLabel, cidadeLabel) {
        const base = cleanRamoLabel(ramoLabel) || 'Seu Ramo';
        const shortBase = base.split(/\s+/).slice(0, 2).join(' ');
        const city = cidadeLabel && cidadeLabel !== 'sua cidade' ? cidadeLabel : 'sua região';
        return [
            { name: `${shortBase} Prime (Exemplo)`, category: `${base} · Destaque`, rating: '4.9', reviews: 148, tag: 'WhatsApp ativo', addr: `Av. Central, 210 · ${city}`, phone: '(74) 99900-0701', hours: 'Aberto · Fecha às 18:30', x: 25, y: 42 },
            { name: `Casa do ${shortBase}`, category: `${base} · Região`, rating: '4.8', reviews: 112, tag: 'WhatsApp ativo', addr: 'Rua das Flores, 84 · Centro', phone: '(74) 99900-0702', hours: 'Aberto · Fecha às 18:00', x: 65, y: 31 },
            { name: `${shortBase} Express Demo`, category: `${base} · Atendimento`, rating: '4.9', reviews: 94, tag: 'WhatsApp ativo', addr: 'Praça da Matriz, 45', phone: '(74) 99900-0703', hours: 'Aberto · Fecha às 19:00', x: 47, y: 52 },
            { name: `Espaço ${shortBase}`, category: `${base} · Especializado`, rating: '4.7', reviews: 76, tag: 'WhatsApp ativo', addr: 'Av. Getúlio Vargas, 512', phone: '(74) 99900-0704', hours: 'Aberto · Fecha às 18:30', x: 77, y: 60 },
            { name: `Grupo ${shortBase} Modelo`, category: `${base} · Comércio local`, rating: '4.8', reviews: 121, tag: 'WhatsApp ativo', addr: 'Rua Rio Branco, 128', phone: '(74) 99900-0705', hours: 'Aberto · Fecha às 18:00', x: 20, y: 58 },
            { name: `Portal ${shortBase} Exemplo`, category: `${base} · Serviços`, rating: '4.6', reviews: 63, tag: 'WhatsApp ativo', addr: 'Av. Orlando Oliveira, 309', phone: '(74) 99900-0706', hours: 'Aberto · Fecha às 18:00', x: 63, y: 74 }
        ];
    }

    function parseVisitorPrompt(rawText) {
        const text = String(rawText || '').trim();
        const lower = text.toLowerCase();

        // Detecta segmento real sem cair sempre em Marmoraria
        let matched = null;
        for (const seg of SEGMENT_PRESETS) {
            if (seg.keywords.some(k => lower.includes(k))) {
                matched = seg;
                break;
            }
        }

        // Extrai cidade
        let cidade = 'sua cidade';
        const cityPatterns = [
            /(?:\bem\b|\bde\b|\bna cidade de\b|\bregião de\b|·|-)\s+([A-ZÀ-Ú][a-zà-ú]+(?:\s+(?:de|da|do|dos|das)?\s*[A-ZÀ-Ú][a-zà-ú]+){0,3})/,
            /\bem\s+([a-zà-ú]{3,}(?:\s+(?:de|da|do)\s+[a-zà-ú]{3,})?)/i
        ];
        for (const rx of cityPatterns) {
            const m = text.match(rx);
            if (m && m[1]) {
                const candidate = m[1].trim().replace(/[.,!?]+$/, '');
                if (!/^(whatsapp|ia|n8n|zero|pratica|prática|casa|automatico|automático|tempo|real)$/i.test(candidate)) {
                    cidade = candidate.replace(/\b\w/g, c => c.toUpperCase());
                    break;
                }
            }
        }

        const cleanedRamo = cleanRamoLabel(text);
        const isGenericFallback = !matched;
        const baseSeg = matched || SEGMENT_PRESETS.find(s => s.id === 'industria');
        const ramo = cleanedRamo || baseSeg.ramoDefault;

        // Se o visitante digitou um nicho livre (ex: "energia solar", "pet shop"), gera contatos coerentes!
        const finalSegment = isGenericFallback
            ? {
                ...baseSeg,
                id: 'custom',
                label: `${ramo} · Sob medida`,
                heroTag: `EXPERIÊNCIA IA · ${ramo.toUpperCase().slice(0, 26)}`,
                heroTitleHtml: 'Encontre clientes e responda 24h no WhatsApp para <span class="text-brandOrange">{{ramo}} em {{cidade}}.</span>',
                heroDesc: `Mapeamos oportunidades de ${ramo} na sua região, iniciamos o contato com mensagem natural e organizamos tudo no funil para você só fechar.`,
                sampleLeads: buildDynamicLeads(ramo, cidade),
                waPreview: (lead, cid) =>
                    `Olá, equipe da ${lead}! Tudo bem? Encontrei vocês buscando por ${ramo} em ${cid}. Queria saber rapidinho: hoje vocês já usam alguma automação para responder clientes no WhatsApp?`
            }
            : (matched.id === 'industria' && !/marmor|granit|pedra/i.test(lower)
                ? {
                    ...baseSeg,
                    sampleLeads: buildDynamicLeads(ramo, cidade),
                    waPreview: (lead, cid) =>
                        `Olá, equipe da ${lead}! Tudo bem? Encontrei vocês buscando por ${ramo} em ${cid}. Hoje quem cuida dos orçamentos e retorno no WhatsApp aí com vocês?`
                }
                : matched);

        return {
            raw: text,
            segment: finalSegment,
            ramo,
            cidade,
            timestamp: Date.now()
        };
    }

    // Guarda estado original da Hero para permitir "Restaurar original"
    const originalHero = {
        captured: false,
        tag: '',
        titleHtml: '',
        desc: ''
    };

    function captureOriginalHero() {
        if (originalHero.captured) return;
        const tag = document.getElementById('heroTag');
        const title = document.getElementById('heroTitle');
        const desc = document.getElementById('heroDesc');
        if (tag && title && desc) {
            originalHero.tag = tag.textContent;
            originalHero.titleHtml = title.innerHTML;
            originalHero.desc = desc.textContent;
            originalHero.captured = true;
        }
    }

    function applyHeroPersonalization(persona) {
        captureOriginalHero();
        const seg = persona.segment;
        const tagEl = document.getElementById('heroTag');
        const titleEl = document.getElementById('heroTitle');
        const descEl = document.getElementById('heroDesc');

        const titleHtml = seg.heroTitleHtml
            .replace('{{ramo}}', escapeHtml(persona.ramo))
            .replace('{{cidade}}', escapeHtml(persona.cidade));

        if (tagEl) tagEl.textContent = seg.heroTag;
        if (titleEl) titleEl.innerHTML = titleHtml;
        if (descEl) descEl.textContent = seg.heroDesc;

        // Mostra selo discreto de restauração na barra superior e dentro do popup
        const bannerHtml = `Site adaptado ao vivo para <strong>${escapeHtml(persona.ramo)}</strong> (${escapeHtml(persona.cidade)}) · Economia estimada: <strong>${escapeHtml(seg.hoursSaved)}</strong>`;
        const activeBanner = document.getElementById('livePersonaBanner');
        const activeBannerText = document.getElementById('livePersonaBannerText');
        if (activeBanner && activeBannerText) {
            activeBannerText.innerHTML = bannerHtml;
            activeBanner.classList.remove('hidden');
        }
        const modalBanner = document.getElementById('labModalPersonaBanner');
        const modalBannerText = document.getElementById('labModalPersonaBannerText');
        if (modalBanner && modalBannerText) {
            modalBannerText.innerHTML = `Adaptado para <strong class="text-white">${escapeHtml(persona.ramo)}</strong> · ${escapeHtml(persona.cidade)}`;
            modalBanner.classList.remove('hidden');
        }
    }

    function restoreOriginalHero() {
        if (originalHero.captured) {
            const tagEl = document.getElementById('heroTag');
            const titleEl = document.getElementById('heroTitle');
            const descEl = document.getElementById('heroDesc');
            if (tagEl) tagEl.textContent = originalHero.tag;
            if (titleEl) titleEl.innerHTML = originalHero.titleHtml;
            if (descEl) descEl.textContent = originalHero.desc;
        }

        const activeBanner = document.getElementById('livePersonaBanner');
        if (activeBanner) activeBanner.classList.add('hidden');
        const modalBanner = document.getElementById('labModalPersonaBanner');
        if (modalBanner) modalBanner.classList.add('hidden');
        try { localStorage.removeItem(PERSONA_KEY); } catch (_) {}
    }

    // =========================================================================
    // 2. MISSÃO SURPRESA 3D (3 CONQUISTAS + MICRO-CONFETE + RECOMPENSAS REAIS)
    // =========================================================================
    const MISSIONS = [
        {
            id: 'personalize',
            title: 'Personalizou o site com IA',
            desc: 'Adaptou a experiência para o seu ramo ou escolheu seu gosto.'
        },
        {
            id: 'playground',
            title: 'Testou o Laboratório Interativo',
            desc: 'Rodou o Mini-Garimpo, montou o Fluxo n8n ou ativou o Chatwoot IA.'
        },
        {
            id: 'explore',
            title: 'Explorou um conteúdo real',
            desc: 'Deu play em um vídeo, abriu uma matéria ou visitou um projeto.'
        }
    ];

    function loadMissionState() {
        try {
            const raw = localStorage.getItem(MISSION_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                return {
                    completed: Array.isArray(parsed.completed) ? parsed.completed : [],
                    celebrated: Boolean(parsed.celebrated)
                };
            }
        } catch (_) {}
        return { completed: [], celebrated: false };
    }

    function saveMissionState(state) {
        try { localStorage.setItem(MISSION_KEY, JSON.stringify(state)); } catch (_) {}
    }

    function launchSubtleConfetti() {
        if (prefersReducedMotion()) return;
        const canvas = document.createElement('canvas');
        canvas.setAttribute('aria-hidden', 'true');
        canvas.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:140;';
        document.body.appendChild(canvas);
        const ctx = canvas.getContext('2d');
        if (!ctx) { canvas.remove(); return; }

        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = window.innerWidth * dpr;
        canvas.height = window.innerHeight * dpr;
        ctx.scale(dpr, dpr);

        const colors = ['#ea580c', '#059669', '#f59e0b', '#10b981', '#18181b'];
        const pieces = Array.from({ length: 48 }, () => ({
            x: window.innerWidth * (0.25 + Math.random() * 0.5),
            y: window.innerHeight * 0.28 + (Math.random() - 0.5) * 40,
            vx: (Math.random() - 0.5) * 7.5,
            vy: -Math.random() * 6.5 - 2.5,
            size: 4 + Math.random() * 4.5,
            rot: Math.random() * Math.PI * 2,
            vr: (Math.random() - 0.5) * 0.22,
            color: colors[Math.floor(Math.random() * colors.length)]
        }));

        const start = performance.now();
        function tick(now) {
            const elapsed = now - start;
            ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
            const alpha = Math.max(0, 1 - elapsed / 1750);
            ctx.globalAlpha = alpha;
            for (const p of pieces) {
                p.x += p.vx;
                p.y += p.vy;
                p.vy += 0.22;
                p.rot += p.vr;
                ctx.save();
                ctx.translate(p.x, p.y);
                ctx.rotate(p.rot);
                ctx.fillStyle = p.color;
                ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.62);
                ctx.restore();
            }
            if (elapsed < 1750) {
                requestAnimationFrame(tick);
            } else {
                canvas.remove();
            }
        }
        requestAnimationFrame(tick);
    }

    function showMissionToast(message, isUnlock) {
        let toast = document.getElementById('agente3dMissionToast');
        if (!toast) {
            toast = document.createElement('div');
            toast.id = 'agente3dMissionToast';
            toast.setAttribute('role', 'status');
            toast.setAttribute('aria-live', 'polite');
            toast.className = 'fixed bottom-20 left-4 sm:left-6 z-[112] max-w-sm rounded-2xl bg-zinc-950 text-white border border-zinc-800 px-4 py-3 beautiful-lg flex items-center gap-3 transition-opacity duration-300';
            document.body.appendChild(toast);
        }
        toast.innerHTML = `
            <span class="w-8 h-8 rounded-xl ${isUnlock ? 'bg-brandOrange text-white' : 'bg-emerald-600/20 text-emerald-400 border border-emerald-500/30'} flex items-center justify-center text-sm font-bold shrink-0" aria-hidden="true">${isUnlock ? '🎁' : '✓'}</span>
            <div class="min-w-0 flex-1">
                <p class="text-xs font-bold text-white leading-snug">${escapeHtml(message)}</p>
                ${isUnlock ? '<button type="button" id="toastOpenSurpriseBtn" class="mt-1 text-[11px] font-bold text-orange-400 hover:text-orange-300 underline underline-offset-2 cursor-pointer">Abrir minhas surpresas →</button>' : ''}
            </div>
            <button type="button" aria-label="Fechar aviso" class="text-zinc-400 hover:text-white text-base px-1 cursor-pointer">&times;</button>
        `;
        toast.style.opacity = '1';
        toast.classList.remove('hidden');

        const closeBtn = toast.querySelector('button[aria-label="Fechar aviso"]');
        if (closeBtn) closeBtn.onclick = () => toast.classList.add('hidden');
        const openBtn = toast.querySelector('#toastOpenSurpriseBtn');
        if (openBtn) openBtn.onclick = () => { toast.classList.add('hidden'); openMissionModal(); };

        clearTimeout(toast._hideTimer);
        toast._hideTimer = setTimeout(() => {
            toast.classList.add('hidden');
        }, isUnlock ? 7500 : 4200);
    }

    function completeMission(missionId) {
        const state = loadMissionState();
        if (state.completed.includes(missionId)) return;
        state.completed.push(missionId);
        const allDone = state.completed.length >= MISSIONS.length;
        const justUnlocked = allDone && !state.celebrated;
        if (justUnlocked) state.celebrated = true;
        saveMissionState(state);
        renderMissionUI();

        const item = MISSIONS.find(m => m.id === missionId);
        if (justUnlocked) {
            launchSubtleConfetti();
            showMissionToast('Missão 3/3 concluída! Você desbloqueou o Baú de Surpresas Agente3D.', true);
        } else if (item) {
            showMissionToast(`Missão ${state.completed.length}/3: ${item.title}`, false);
        }
    }

    function renderMissionUI() {
        const state = loadMissionState();
        const done = state.completed.length;
        const total = MISSIONS.length;
        const unlocked = done >= total;

        // Botão na barra superior (#adaptiveTasteBar)
        const countEl = document.getElementById('missionPillCount');
        const pillBtn = document.getElementById('missionPillBtn');
        if (countEl) countEl.textContent = `${done}/${total}`;
        if (pillBtn) {
            pillBtn.className = unlocked
                ? 'btn-tactile px-3 py-1.5 rounded-lg bg-brandOrange hover:bg-brandOrangeDark text-white text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors'
                : 'btn-tactile px-3 py-1.5 rounded-lg bg-[#faf9f6] hover:bg-zinc-100 border border-zinc-200 text-xs font-semibold text-zinc-800 inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors';
        }

        // Indicador interno do Laboratório (sem emoji cru)
        const labStatus = document.getElementById('labMissionInlineStatus');
        if (labStatus) {
            labStatus.textContent = unlocked
                ? `Surpresas ${done}/${total}`
                : `Missão ${done}/${total}`;
        }

        // Atualiza corpo do modal se estiver construído
        const listEl = document.getElementById('missionModalList');
        const rewardsEl = document.getElementById('missionModalRewards');
        const progressEl = document.getElementById('missionModalProgressBar');
        const headlineEl = document.getElementById('missionModalHeadline');

        if (progressEl) progressEl.style.width = `${Math.round((done / total) * 100)}%`;
        if (headlineEl) {
            headlineEl.textContent = unlocked
                ? 'Parabéns! Você desbloqueou as 4 surpresas exclusivas da Agente3D.'
                : `Faltam ${total - done} passo(s) rápido(s) para destravar seus presentes reais.`;
        }

        if (listEl) {
            listEl.innerHTML = MISSIONS.map((m, idx) => {
                const ok = state.completed.includes(m.id);
                return `
                    <div class="flex items-start gap-3 p-3.5 rounded-xl border ${ok ? 'bg-emerald-50 border-emerald-200' : 'bg-[#faf9f6] border-zinc-200'}">
                        <span class="w-6 h-6 rounded-full flex items-center justify-center text-xs font-extrabold shrink-0 mt-0.5 ${ok ? 'bg-emerald-600 text-white' : 'bg-zinc-200 text-zinc-600'}">
                            ${ok ? '✓' : idx + 1}
                        </span>
                        <div class="min-w-0">
                            <p class="text-sm font-bold ${ok ? 'text-emerald-950' : 'text-zinc-900'}">${escapeHtml(m.title)}</p>
                            <p class="text-xs ${ok ? 'text-emerald-800' : 'text-zinc-600'} mt-0.5">${escapeHtml(m.desc)}</p>
                        </div>
                    </div>
                `;
            }).join('');
        }

        if (rewardsEl) {
            let personaCtx = '';
            try {
                const saved = JSON.parse(localStorage.getItem(PERSONA_KEY) || 'null');
                if (saved && saved.ramo) personaCtx = ` (cenário testado: ${saved.ramo} em ${saved.cidade})`;
            } catch (_) {}

            const demoWa = waDirectUrl(`Olá Adelmo! Completei a Missão Surpresa 3/3 no portal Agente3D${personaCtx} e quero agendar minha demonstração prioritária ao vivo!`);

            rewardsEl.innerHTML = `
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 ${unlocked ? '' : 'opacity-65'}">
                    <a href="curso-google.html" class="p-3.5 rounded-xl border border-zinc-200 bg-white hover:border-emerald-400 transition-colors block">
                        <span class="mono-label text-[10px] text-brandGreenDark block">Presente 01</span>
                        <strong class="text-sm font-bold text-zinc-950 block mt-1">30 Dias Grátis · Apps do Google + IA</strong>
                        <span class="text-xs text-zinc-600 block mt-0.5">7 simuladores reais na tela para dominar do zero →</span>
                    </a>
                    <a href="https://curson8n.agente3d.net/pagina-de-vendas.html#demo" target="_blank" rel="noopener noreferrer" class="p-3.5 rounded-xl border border-zinc-200 bg-white hover:border-brandOrange transition-colors block">
                        <span class="mono-label text-[10px] text-brandOrange block">Presente 02</span>
                        <strong class="text-sm font-bold text-zinc-950 block mt-1">Aula Grátis (3 min) · Simulador n8n</strong>
                        <span class="text-xs text-zinc-600 block mt-0.5">Teste o simulador n8n sem precisar instalar nada ↗</span>
                    </a>
                    <a href="ebook-chatwoot-automacoes.html?unlocked=true" class="p-3.5 rounded-xl border border-zinc-200 bg-white hover:border-emerald-400 transition-colors block">
                        <span class="mono-label text-[10px] text-brandGreenDark block">Presente 03</span>
                        <strong class="text-sm font-bold text-zinc-950 block mt-1">Livro Vivo Desbloqueado · Chatwoot & IA</strong>
                        <span class="text-xs text-zinc-600 block mt-0.5">20 páginas interativas com vídeos e guia prático →</span>
                    </a>
                    <a href="${demoWa}" data-chatwoot-trigger="true" class="p-3.5 rounded-xl border border-zinc-900 bg-zinc-950 text-white hover:bg-zinc-800 transition-colors block">
                        <span class="mono-label text-[10px] text-orange-400 block">Presente 04 · VIP</span>
                        <strong class="text-sm font-bold text-white block mt-1">Demonstração Prioritária no Seu Ramo</strong>
                        <span class="text-xs text-zinc-300 block mt-0.5">Enviar cenário testado direto no WhatsApp ↗</span>
                    </a>
                </div>
                ${unlocked ? '' : '<p class="text-[11px] text-zinc-500 mt-2.5 text-center">Complete as 3 mini-missões acima no Laboratório ou navegando pelo site para celebrar e liberar o selo VIP.</p>'}
            `;
        }
    }

    function ensureMissionModal() {
        if (document.getElementById('agente3dMissionModal')) return;
        const modal = document.createElement('div');
        modal.id = 'agente3dMissionModal';
        modal.className = 'hidden fixed inset-0 z-[125] bg-zinc-950/75 backdrop-blur-sm p-4 flex items-center justify-center';
        modal.setAttribute('role', 'dialog');
        modal.setAttribute('aria-modal', 'true');
        modal.setAttribute('aria-labelledby', 'missionModalTitle');
        modal.innerHTML = `
            <div class="bg-white rounded-2xl border border-zinc-200 max-w-2xl w-full max-h-[88dvh] overflow-y-auto modal-scroll-contain beautiful-lg">
                <div class="px-6 py-4 border-b border-zinc-200 flex items-center justify-between bg-[#faf9f6]">
                    <div>
                        <span class="mono-label text-[10px] text-brandOrange">Passaporte Interativo · Agente3D</span>
                        <h3 id="missionModalTitle" class="text-lg sm:text-xl font-extrabold text-zinc-950 mt-0.5">Missão Surpresa 3D</h3>
                    </div>
                    <button type="button" id="missionModalClose" aria-label="Fechar Missão Surpresa" class="w-9 h-9 rounded-xl bg-white hover:bg-zinc-100 border border-zinc-200 text-zinc-700 font-bold flex items-center justify-center cursor-pointer">&times;</button>
                </div>
                <div class="p-6 space-y-5">
                    <div>
                        <p id="missionModalHeadline" class="text-sm font-semibold text-zinc-700 mb-2"></p>
                        <div class="h-2 w-full rounded-full bg-zinc-100 overflow-hidden">
                            <div id="missionModalProgressBar" class="h-full bg-brandGreen transition-[width] duration-300" style="width:0%"></div>
                        </div>
                    </div>
                    <div id="missionModalList" class="space-y-2.5"></div>
                    <div class="pt-2 border-t border-zinc-200">
                        <span class="mono-label text-[10px] text-zinc-500 block mb-3">Baú de Surpresas Reais</span>
                        <div id="missionModalRewards"></div>
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(modal);

        document.getElementById('missionModalClose').addEventListener('click', closeMissionModal);
        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeMissionModal();
        });
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && !modal.classList.contains('hidden')) closeMissionModal();
        });
    }

    function openMissionModal() {
        ensureMissionModal();
        renderMissionUI();
        const modal = document.getElementById('agente3dMissionModal');
        if (modal) modal.classList.remove('hidden');
    }

    function closeMissionModal() {
        const modal = document.getElementById('agente3dMissionModal');
        if (modal) modal.classList.add('hidden');
    }

    // =========================================================================
    // 3. PLAYGROUND JOGÁVEL EM 3 MODOS (GARIMPO · FLUXO N8N · CAOS VS. AGENTE3D)
    // =========================================================================
    let activeTab = 'garimpo';
    let currentPersona = parseVisitorPrompt('Marmoraria em Jacobina');
    let selectedLeadIdx = 0;

    // Estado do Modo 2 (Playground "Monte sua Automação")
    const flowState = {
        brain: 'ia',    // null | 'ia' | 'manual'
        action: null,   // null | 'kanban' | 'none'
        step: 0,        // 0 = idle, 1 = received, 2 = replying, 3 = finished
        playing: false
    };
    let flowPlayTimers = [];

    function clearFlowTimers() {
        flowPlayTimers.forEach(t => clearTimeout(t));
        flowPlayTimers = [];
        flowState.playing = false;
    }

    function getFlowScenario(ramo) {
        const lower = String(ramo || '').toLowerCase();
        if (/clinica|clínica|odonto|dentista|medic|médic|saude|saúde|estetic|estétic|consult|fisio|psico/.test(lower)) {
            return {
                customer: 'Ana Paula',
                time: '21:42',
                question: 'Boa noite! Tem horário amanhã para avaliação? Quanto fica?',
                aiReply: 'Oi, Ana! 😊 Temos horário amanhã às 10h00 ou 15h30. A avaliação custa R$ 120 (abatida no tratamento). Qual fica melhor pra você?',
                customerReply: 'Perfeito! Pode reservar 10h00 por favor 🙏',
                cardLabel: 'Pré-agendado na agenda',
                cardDetail: 'Ana Paula · Amanhã às 10h00 · Avaliação'
            };
        }
        if (/advog|jurid|juríd|contab|escrit|tribut|oab/.test(lower)) {
            return {
                customer: 'Carlos Henrique',
                time: '21:38',
                question: 'Boa noite, preciso de ajuda com um contrato urgente. Conseguem ver amanhã?',
                aiReply: 'Olá, Carlos! Conseguimos sim. Me diz só se é contrato empresarial ou trabalhista que já separo um horário com o especialista amanhã às 9h30.',
                customerReply: 'É empresarial! Pode agendar às 9h30.',
                cardLabel: 'Reunião pré-marcada',
                cardDetail: 'Carlos Henrique · Amanhã às 09h30 · Contrato'
            };
        }
        if (/aprend|curso|n8n|claude|vps|google|ia|zero/.test(lower)) {
            return {
                customer: 'Mariana',
                time: '21:40',
                question: 'Oi! Nunca mexi com automação, consigo aprender do zero mesmo?',
                aiReply: 'Oi, Mariana! Consegue sim. Nossos simuladores guiam cada clique com voz em português. Quer testar a aula grátis de 3 minutos agora?',
                customerReply: 'Quero muito! Me manda o link?',
                cardLabel: 'Aluna guiada no primeiro clique',
                cardDetail: 'Mariana · Aula grátis enviada · Trilha Zero'
            };
        }
        if (/perfum|cosmet|fragranc|beleza|maquiag|salao|salão|barbear|moda|roupa|boutique/.test(lower)) {
            return {
                customer: 'Juliana Mendes',
                time: '21:40',
                question: `Boa noite! Quero ver as opções de ${ramo || 'perfumes'} e saber se entregam amanhã.`,
                aiReply: `Oi, Juliana! Temos sim — já separei os mais pedidos de ${ramo || 'perfumes'} com valores e entrega rápida amanhã. Prefere opções amadeiradas, doces ou cítricas?`,
                customerReply: 'Adorei! Pode mandar as opções cítricas e reservar entrega amanhã.',
                cardLabel: 'Pedido iniciado no quadro',
                cardDetail: `Juliana Mendes · Amanhã · ${ramo || 'Perfumes'}`
            };
        }
        if (/marmor|granit|pedra/.test(lower)) {
            return {
                customer: 'Roberto Silva',
                time: '21:40',
                question: `Boa noite! Quero um orçamento de ${ramo || 'mármore'}. Ainda atendem?`,
                aiReply: 'Oi, Roberto! Atendemos sim. Me passa as medidas aproximadas que já deixo seu orçamento priorizado e reservo um retorno amanhã às 09h.',
                customerReply: 'Show! Já vou mandar a foto aqui. Pode marcar 09h.',
                cardLabel: 'Orçamento salvo no quadro',
                cardDetail: `Roberto Silva · Amanhã às 09h00 · ${ramo || 'Marmoraria'}`
            };
        }
        return {
            customer: 'Roberto Silva',
            time: '21:40',
            question: `Boa noite! Quero um orçamento de ${ramo || 'serviço'}. Ainda atendem?`,
            aiReply: `Oi, Roberto! Atendemos sim. Me conta rapidinho o que você precisa que já deixo seu pedido priorizado e reservo um retorno amanhã às 09h.`,
            customerReply: 'Perfeito! Pode confirmar às 09h.',
            cardLabel: 'Atendimento salvo no quadro',
            cardDetail: `Roberto Silva · Amanhã às 09h00 · ${ramo || 'Orçamento'}`
        };
    }

    // Estado do Modo 1 (Mapa Editorial Dark / Satélite / Claro + Tom da Mensagem IA)
    let mapViewMode = 'dark'; // 'dark' | 'satellite' | 'roadmap'
    let mapZoom = 1; // 0.9 .. 1.28
    let mapScanning = false;
    let mapScanNonce = 0;
    let mapFilterMode = 'all'; // 'all' | 'top'
    let waTone = 'consultivo'; // 'consultivo' | 'direto' | 'amigavel'

    function buildToneMessage(seg, leadName, cidade, ramo, tone) {
        if (tone === 'direto') {
            return `Olá, ${leadName}! Tudo bem? Vi vocês em ${cidade}. Posso te mostrar em 1 minuto como empresas de ${ramo} estão respondendo e agendando no WhatsApp em segundos?`;
        }
        if (tone === 'amigavel') {
            return `Oi, pessoal da ${leadName}! Tudo certo aí em ${cidade}? Passei pelo mapa buscando por ${ramo} e adorei o perfil de vocês. Hoje vocês já automatizam o primeiro atendimento no WhatsApp?`;
        }
        return seg.waPreview(leadName, cidade);
    }

    // Estado do Modo 3 (Chatwoot Caos vs. Agente3D)
    let chaosResolved = false;
    let chaosSeconds = 42;
    let chaosTimer = null;

    // =========================================================================
    // 3B. MENTORA CLARA — GUIA HUMANIZADA DO LABORATÓRIO IA (VOZ NATURAL pt-BR)
    // =========================================================================
    const MENTOR_AUTO_KEY = 'agente3d_mentor_auto_v1';
    const MENTOR_VOICE_KEY = 'agente3d_mentor_voice_v1';
    const mentorState = {
        speaking: false,
        collapsed: false,
        autoSpeak: false,
        voicePersona: 'clara', // 'clara' (feminina natural) | 'antonio' (masculina natural)
        currentText: '',
        currentClip: 'boas-vindas',
        audioEl: null,
        hasPlayedWelcome: false
    };
    try {
        mentorState.autoSpeak = localStorage.getItem(MENTOR_AUTO_KEY) === '1';
        const savedVoice = localStorage.getItem(MENTOR_VOICE_KEY);
        if (savedVoice === 'antonio' || savedVoice === 'clara') mentorState.voicePersona = savedVoice;
    } catch (_) {}

    function getMentorDisplayName() {
        return mentorState.voicePersona === 'antonio' ? 'Antônio' : 'Clara';
    }

    function getMentorScript(clipId, extra) {
        const ramo = currentPersona.ramo || 'seu negócio';
        const cidade = currentPersona.cidade && currentPersona.cidade !== 'sua cidade'
            ? `em ${currentPersona.cidade}`
            : 'na sua região';
        const leadName = extra && extra.leadName ? String(extra.leadName).split('(')[0].trim() : '';

        const scripts = {
            'boas-vindas': `Seja muito bem-vindo ao Laboratório da Agente3D. Fique à vontade: aqui você pode testar tudo com tranquilidade, sem cadastro. Comece digitando o seu ramo lá em cima — eu acompanho você em cada etapa.`,
            'passo-1-mapa': `Neste primeiro passo, reunimos exemplos de ${ramo} ${cidade} diretamente no mapa. Clique em qualquer pino para ver os detalhes, e experimente alternar o tom da mensagem entre consultivo, direto ou amigável.`,
            'pino-selecionado': `Excelente escolha. Repare na mensagem preparada com cuidado para ${leadName || 'este contato'}. Se desejar, teste os outros tons logo abaixo antes de avançar para a resposta automática.`,
            'tom-consultivo': `Tom consultivo ativado. Ele abre a conversa com elegância, fazendo uma pergunta leve que desperta curiosidade sem parecer propaganda.`,
            'tom-direto': `Tom direto ativado. Ideal para quem prefere objetividade e quer deixar o benefício claro logo na primeira frase.`,
            'tom-amigavel': `Tom amigável ativado. Perfeito para criar proximidade e leveza logo no primeiro contato pelo WhatsApp.`,
            'passo-2-automacao': `Agora vamos simular um cliente enviando mensagem fora do horário comercial. Escolha quem responde e o que acontece depois — e compare, na prática, a diferença entre aguardar até amanhã e acolher em segundos.`,
            'passo-2-ideal': `Perfeito. Repare como o cliente foi acolhido com cordialidade em poucos segundos e já teve o retorno organizado na agenda, mesmo enquanto você descansa.`,
            'passo-2-manual': `Observe como a demora esfria o interesse. Quando a resposta chega apenas no dia seguinte, muitas oportunidades acabam indo para o concorrente.`,
            'passo-3-noite': `Imagine quatro clientes chamando ao mesmo tempo, às vinte e uma e quarenta e cinco. Clique em Ativar Agente3D para acompanhar como todas as conversas são organizadas em segundos.`,
            'passo-3-resolvido': `Pronto. Nenhuma oportunidade esfriou, cada conversa recebeu a etiqueta correta e os casos prioritários já estão prontos para você apenas assumir e fechar.`
        };
        return scripts[clipId] || scripts['boas-vindas'];
    }

    function pickNaturalPtBrVoice() {
        if (!window.speechSynthesis) return null;
        const voices = window.speechSynthesis.getVoices() || [];
        if (!voices.length) return null;
        const ptVoices = voices.filter(v => /^pt[-_]?br$/i.test(v.lang) || /^pt/i.test(v.lang));
        if (!ptVoices.length) return null;

        const wantFemale = mentorState.voicePersona === 'clara';
        const scoreVoice = (v) => {
            const name = (v.name || '').toLowerCase();
            let score = 0;
            if (/^pt[-_]?br/i.test(v.lang)) score += 30;
            if (/natural|neural|online/i.test(name)) score += 50;
            if (/microsoft/i.test(name)) score += 20;
            if (/google/i.test(name)) score += 18;
            if (wantFemale) {
                if (/thalita|francisca|brenda|leila|yara|luciana|fernanda|maria|vitoria|vitória/i.test(name)) score += 35;
                if (/antonio|antônio|daniel|fabio|fábio|humberto|julio|nicolau|valerio/i.test(name)) score -= 25;
            } else {
                if (/antonio|antônio|daniel|fabio|fábio|humberto|julio|nicolau|valerio/i.test(name)) score += 35;
                if (/thalita|francisca|brenda|leila|yara|luciana|fernanda|maria|vitoria|vitória/i.test(name)) score -= 25;
            }
            return score;
        };

        return ptVoices.slice().sort((a, b) => scoreVoice(b) - scoreVoice(a))[0];
    }

    function stopMentorSpeech() {
        if (mentorState.audioEl) {
            try {
                mentorState.audioEl.pause();
                mentorState.audioEl.currentTime = 0;
            } catch (_) {}
            mentorState.audioEl = null;
        }
        if (window.speechSynthesis) {
            try { window.speechSynthesis.cancel(); } catch (_) {}
        }
        mentorState.speaking = false;
        updateMentorUI();
    }

    function speakWithBrowserTts(text) {
        if (!window.speechSynthesis) {
            mentorState.speaking = false;
            updateMentorUI();
            return;
        }
        try {
            window.speechSynthesis.cancel();
            const spokenText = String(text || '')
                .replace(/Agente3D/g, 'Agente 3D')
                .replace(/n8n/gi, 'ene oito ene')
                .replace(/\s+—\s+/g, ', ')
                .replace(/\s*·\s*/g, ', ');
            const utter = new SpeechSynthesisUtterance(spokenText);
            utter.lang = 'pt-BR';
            const voice = pickNaturalPtBrVoice();
            if (voice) utter.voice = voice;
            utter.rate = mentorState.voicePersona === 'clara' ? 0.96 : 0.95;
            utter.pitch = mentorState.voicePersona === 'clara' ? 1.02 : 0.96;
            utter.volume = 0.96;
            utter.onstart = () => {
                mentorState.speaking = true;
                updateMentorUI();
            };
            utter.onend = () => {
                mentorState.speaking = false;
                updateMentorUI();
            };
            utter.onerror = () => {
                mentorState.speaking = false;
                updateMentorUI();
            };
            mentorState.speaking = true;
            updateMentorUI();
            window.speechSynthesis.speak(utter);
        } catch (_) {
            mentorState.speaking = false;
            updateMentorUI();
        }
    }

    function speakMentorClip(clipId, opts) {
        const options = opts || {};
        const text = getMentorScript(clipId, options);
        mentorState.currentClip = clipId;
        mentorState.currentText = text;
        updateMentorUI();

        if (!options.force && !mentorState.autoSpeak) return;
        stopMentorSpeech();

        // Suporte automático a áudios MP3 neurais de estúdio (caso colocados em assets/audio/mentor/<clip>.mp3)
        const allowStaticMp3 = !options.dynamic && !['passo-1-mapa', 'pino-selecionado'].includes(clipId);
        if (allowStaticMp3 && mentorState.voicePersona === 'clara') {
            const audio = new Audio(`assets/audio/mentor/${clipId}.mp3`);
            audio.volume = 0.96;
            mentorState.audioEl = audio;
            mentorState.speaking = true;
            updateMentorUI();
            audio.onended = () => {
                if (mentorState.audioEl === audio) {
                    mentorState.speaking = false;
                    mentorState.audioEl = null;
                    updateMentorUI();
                }
            };
            audio.onerror = () => {
                if (mentorState.audioEl === audio) {
                    mentorState.audioEl = null;
                    speakWithBrowserTts(text);
                }
            };
            audio.play().catch(() => {
                if (mentorState.audioEl === audio) {
                    mentorState.audioEl = null;
                    speakWithBrowserTts(text);
                }
            });
            return;
        }

        speakWithBrowserTts(text);
    }

    function updateMentorUI() {
        const bar = document.getElementById('pgMentorBar');
        if (!bar) return;

        const nameEl = document.getElementById('pgMentorName');
        const textEl = document.getElementById('pgMentorText');
        const playBtn = document.getElementById('pgMentorPlayBtn');
        const autoBtn = document.getElementById('pgMentorAutoBtn');
        const voiceBtn = document.getElementById('pgMentorVoiceBtn');
        const avatarEl = document.getElementById('pgMentorAvatar');
        const bodyEl = document.getElementById('pgMentorBody');
        const toggleBtn = document.getElementById('pgMentorToggleBtn');

        if (bodyEl && toggleBtn) {
            bodyEl.style.display = mentorState.collapsed ? 'none' : 'flex';
            toggleBtn.textContent = mentorState.collapsed ? 'Chamar ' + getMentorDisplayName() : 'Ocultar';
            toggleBtn.setAttribute('aria-expanded', mentorState.collapsed ? 'false' : 'true');
        }
        if (nameEl) nameEl.textContent = `${getMentorDisplayName()} · Guia IA`;
        if (textEl) textEl.textContent = mentorState.currentText || getMentorScript('boas-vindas');
        if (avatarEl) {
            avatarEl.classList.toggle('is-speaking', mentorState.speaking);
            const init = document.getElementById('pgMentorInitial');
            if (init) init.textContent = getMentorDisplayName().charAt(0);
        }
        if (playBtn) {
            playBtn.innerHTML = mentorState.speaking
                ? `${UI_ICONS.stop}<span>Parar</span>`
                : `${UI_ICONS.play}<span>Ouvir</span>`;
            playBtn.className = mentorState.speaking
                ? 'btn-tactile px-2.5 py-1.5 rounded-lg bg-brandOrange text-white text-[11px] font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap'
                : 'btn-tactile px-2.5 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/35 text-emerald-200 text-[11px] font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap';
        }
        if (autoBtn) {
            autoBtn.setAttribute('aria-pressed', mentorState.autoSpeak ? 'true' : 'false');
            autoBtn.title = mentorState.autoSpeak ? 'Narração automática ligada' : 'Ativar narração automática ao navegar';
            autoBtn.innerHTML = mentorState.autoSpeak ? UI_ICONS.volumeOn : UI_ICONS.volumeOff;
            autoBtn.className = mentorState.autoSpeak
                ? 'btn-tactile w-8 h-8 rounded-lg bg-white/12 border border-white/20 text-emerald-300 flex items-center justify-center cursor-pointer transition-colors'
                : 'btn-tactile w-8 h-8 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-zinc-400 flex items-center justify-center cursor-pointer transition-colors';
        }
        if (voiceBtn) {
            voiceBtn.textContent = mentorState.voicePersona === 'clara' ? 'Voz: Clara' : 'Voz: Antônio';
        }
    }

    function bindMentorEvents() {
        const playBtn = document.getElementById('pgMentorPlayBtn');
        if (playBtn) {
            playBtn.addEventListener('click', () => {
                if (mentorState.speaking) {
                    stopMentorSpeech();
                } else {
                    speakMentorClip(mentorState.currentClip || 'boas-vindas', { force: true });
                }
            });
        }
        const autoBtn = document.getElementById('pgMentorAutoBtn');
        if (autoBtn) {
            autoBtn.addEventListener('click', () => {
                mentorState.autoSpeak = !mentorState.autoSpeak;
                try { localStorage.setItem(MENTOR_AUTO_KEY, mentorState.autoSpeak ? '1' : '0'); } catch (_) {}
                if (mentorState.autoSpeak) {
                    speakMentorClip(mentorState.currentClip || 'boas-vindas', { force: true });
                } else {
                    stopMentorSpeech();
                }
                updateMentorUI();
            });
        }
        const voiceBtn = document.getElementById('pgMentorVoiceBtn');
        if (voiceBtn) {
            voiceBtn.addEventListener('click', () => {
                mentorState.voicePersona = mentorState.voicePersona === 'clara' ? 'antonio' : 'clara';
                try { localStorage.setItem(MENTOR_VOICE_KEY, mentorState.voicePersona); } catch (_) {}
                const wasSpeaking = mentorState.speaking;
                stopMentorSpeech();
                updateMentorUI();
                if (wasSpeaking || mentorState.autoSpeak) {
                    speakMentorClip(mentorState.currentClip || 'boas-vindas', { force: true, dynamic: true });
                }
            });
        }
        const toggleBtn = document.getElementById('pgMentorToggleBtn');
        if (toggleBtn) {
            toggleBtn.addEventListener('click', () => {
                mentorState.collapsed = !mentorState.collapsed;
                if (mentorState.collapsed) stopMentorSpeech();
                updateMentorUI();
            });
        }
    }

    function buildGoogleStarsHtml(ratingStr) {
        const val = parseFloat(ratingStr) || 4.8;
        const full = Math.floor(val);
        const half = val - full >= 0.4 ? 1 : 0;
        const empty = Math.max(0, 5 - full - half);
        const dimColor = mapViewMode === 'roadmap' ? '#d4d4d8' : 'rgba(255,255,255,0.18)';
        return (
            '<span style="color:#f59e0b;letter-spacing:-0.5px;" aria-hidden="true">' +
            '★'.repeat(full) +
            (half ? '★' : '') +
            '</span>' +
            (empty ? `<span style="color:${dimColor};" aria-hidden="true">${'★'.repeat(empty)}</span>` : '')
        );
    }

    function buildRealisticMapSvg(mode, cidadeLabel) {
        const isSat = mode === 'satellite';
        const isLight = mode === 'roadmap';
        const bg = isLight ? '#ebe9e4' : isSat ? '#16241f' : '#0f131a';
        const blockFill = isLight ? '#e1dfd8' : isSat ? '#1f322a' : '#161c26';
        const blockStroke = isLight ? '#d5d2ca' : isSat ? '#2b4338' : 'rgba(255,255,255,0.045)';
        const parkFill = isLight ? '#c6e7b8' : isSat ? '#173823' : '#122620';
        const waterFill = isLight ? '#a9d3e8' : isSat ? '#113047' : '#0d2236';
        const localRoad = isLight ? '#ffffff' : isSat ? 'rgba(255,255,255,0.16)' : '#1e2634';
        const localCasing = isLight ? '#d6d4cd' : isSat ? 'rgba(0,0,0,0.45)' : '#0a0d13';
        const mainRoad = isLight ? '#fef0b8' : isSat ? '#c99335' : '#2a3446';
        const mainCasing = isLight ? '#eccd74' : isSat ? '#6e4e18' : '#090c12';
        const highway = isLight ? '#fbbc04' : isSat ? '#d97706' : '#c2410c';
        const highwayCasing = isLight ? '#e09f00' : isSat ? '#78350f' : '#431407';
        const streetTxt = isLight ? '#5f6368' : isSat ? '#d1d5db' : '#71717a';
        const areaTxt = isLight ? '#70757a' : isSat ? '#9ca3af' : '#52525b';
        const poiFill = isLight ? '#188038' : '#34d399';
        const cityShort = escapeHtml(String(cidadeLabel || 'Centro').slice(0, 18).toUpperCase());

        return `
            <svg viewBox="0 0 700 400" preserveAspectRatio="xMidYMid slice" class="w-full h-full block select-none" aria-hidden="true">
                <rect width="700" height="400" fill="${bg}" />

                <!-- Áreas verdes / parques -->
                <path d="M20 20 L145 18 L158 95 L92 118 L22 98 Z" fill="${parkFill}" />
                <path d="M475 245 L625 230 L670 325 L540 355 L468 310 Z" fill="${parkFill}" />
                <ellipse cx="322" cy="202" rx="34" ry="22" fill="${parkFill}" />

                <!-- Rio / Lago urbano -->
                <path d="M-15 335 C95 300, 185 355, 295 322 C405 289, 515 245, 720 198 L720 226 C525 270, 415 316, 305 348 C195 380, 102 328, -15 362 Z" fill="${waterFill}" />

                <!-- Quarteirões urbanos -->
                <g fill="${blockFill}" stroke="${blockStroke}" stroke-width="0.8">
                    <rect x="172" y="34" width="66" height="44" rx="4" />
                    <rect x="252" y="34" width="76" height="44" rx="4" />
                    <rect x="346" y="30" width="84" height="52" rx="4" />
                    <rect x="448" y="34" width="90" height="48" rx="4" />
                    <rect x="556" y="30" width="110" height="56" rx="4" />
                    <rect x="168" y="102" width="72" height="56" rx="4" />
                    <rect x="255" y="102" width="70" height="56" rx="4" />
                    <rect x="358" y="106" width="80" height="54" rx="4" />
                    <rect x="454" y="104" width="86" height="58" rx="4" />
                    <rect x="558" y="106" width="96" height="52" rx="4" />
                    <rect x="58" y="140" width="88" height="54" rx="4" />
                    <rect x="58" y="212" width="88" height="62" rx="4" />
                    <rect x="168" y="182" width="74" height="58" rx="4" />
                    <rect x="170" y="256" width="82" height="50" rx="4" />
                    <rect x="372" y="182" width="74" height="56" rx="4" />
                    <rect x="275" y="252" width="78" height="44" rx="4" />
                    <rect x="372" y="252" width="74" height="42" rx="4" />
                </g>

                <!-- Ruas secundárias (casing + preenchimento branco estilo Google Maps) -->
                <g fill="none" stroke="${localCasing}" stroke-width="7.5" stroke-linecap="round">
                    <path d="M0 90 H700" />
                    <path d="M0 172 H700" />
                    <path d="M0 246 H490" />
                    <path d="M156 0 V385" />
                    <path d="M244 0 V340" />
                    <path d="M342 0 V360" />
                    <path d="M444 0 V390" />
                    <path d="M548 0 V380" />
                    <path d="M44 115 V325" />
                </g>
                <g fill="none" stroke="${localRoad}" stroke-width="5.5" stroke-linecap="round">
                    <path d="M0 90 H700" />
                    <path d="M0 172 H700" />
                    <path d="M0 246 H490" />
                    <path d="M156 0 V385" />
                    <path d="M244 0 V340" />
                    <path d="M342 0 V360" />
                    <path d="M444 0 V390" />
                    <path d="M548 0 V380" />
                    <path d="M44 115 V325" />
                </g>

                <!-- Avenidas principais (amarelo suave Google Maps) -->
                <g fill="none" stroke="${mainCasing}" stroke-width="11" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M-10 132 C160 128, 320 136, 485 124 C575 118, 640 122, 710 116" />
                    <path d="M300 -10 C306 110, 314 170, 322 202 C330 245, 344 315, 360 410" />
                </g>
                <g fill="none" stroke="${mainRoad}" stroke-width="8.2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M-10 132 C160 128, 320 136, 485 124 C575 118, 640 122, 710 116" />
                    <path d="M300 -10 C306 110, 314 170, 322 202 C330 245, 344 315, 360 410" />
                </g>

                <!-- Rodovia principal (dourado Google Maps) -->
                <path d="M-15 62 C155 46, 330 68, 520 52 C600 45, 655 34, 715 24" fill="none" stroke="${highwayCasing}" stroke-width="12.5" stroke-linecap="round" />
                <path d="M-15 62 C155 46, 330 68, 520 52 C600 45, 655 34, 715 24" fill="none" stroke="${highway}" stroke-width="9.5" stroke-linecap="round" />

                <!-- Rotatória central -->
                <circle cx="322" cy="202" r="14" fill="${parkFill}" stroke="${mainCasing}" stroke-width="8" />
                <circle cx="322" cy="202" r="14" fill="none" stroke="${mainRoad}" stroke-width="5.5" />

                <!-- Escudo de Rodovia -->
                <g transform="translate(362, 42)">
                    <rect x="0" y="0" width="46" height="16" rx="3" fill="#188038" stroke="#ffffff" stroke-width="1.2" />
                    <text x="23" y="11.5" text-anchor="middle" fill="#ffffff" font-size="8.5" font-weight="700" font-family="system-ui, sans-serif">BR-324</text>
                </g>

                <!-- Rótulos de bairros e ruas -->
                <text x="288" y="129" fill="${streetTxt}" font-size="9" font-weight="600" font-family="system-ui, sans-serif">Av. Central</text>
                <text x="488" y="121" fill="${streetTxt}" font-size="9" font-weight="600" font-family="system-ui, sans-serif">Av. Getúlio Vargas</text>
                <text x="64" y="169" fill="${streetTxt}" font-size="8.5" font-weight="500" font-family="system-ui, sans-serif">Rua das Flores</text>
                <text x="356" y="243" fill="${streetTxt}" font-size="8.5" font-weight="500" font-family="system-ui, sans-serif">Av. Orlando Oliveira</text>
                <text x="292" y="226" fill="${poiFill}" font-size="8" font-weight="700" font-family="system-ui, sans-serif">Praça da Matriz</text>

                <text x="275" y="168" fill="${areaTxt}" font-size="10" font-weight="700" letter-spacing="1.6" opacity="0.45" font-family="system-ui, sans-serif">${cityShort}</text>
                <text x="492" y="192" fill="${areaTxt}" font-size="9" font-weight="700" letter-spacing="1.4" opacity="0.4" font-family="system-ui, sans-serif">POLO COMERCIAL</text>
                <text x="478" y="308" fill="${poiFill}" font-size="8.5" font-weight="600" opacity="0.7" font-family="system-ui, sans-serif">Parque Municipal</text>
            </svg>
        `;
    }

    function buildGarimpoPanel() {
        const seg = currentPersona.segment;
        const allLeads = seg.sampleLeads;
        const leads = mapFilterMode === 'top'
            ? allLeads.filter(l => parseFloat(l.rating) >= 4.8)
            : allLeads;
        if (selectedLeadIdx >= leads.length) selectedLeadIdx = 0;
        const activeLead = leads[selectedLeadIdx] || leads[0];
        const msgPreview = buildToneMessage(seg, activeLead.name, currentPersona.cidade, currentPersona.ramo, waTone);
        const isLight = mapViewMode === 'roadmap';
        const zoomScale = mapZoom.toFixed(2);
        const layerLabel = mapViewMode === 'dark' ? 'Escuro' : mapViewMode === 'satellite' ? 'Satélite' : 'Claro';

        return `
            <div class="space-y-3">
                <!-- Palco Principal: Lista Elegante + Mapa Radar Interativo (harmonizado com #0b0d11) -->
                <div class="rounded-[18px] overflow-hidden border border-white/10 bg-[#0f131a] shadow-[0_24px_60px_rgba(0,0,0,0.45)]">
                    <div class="grid grid-cols-1 md:grid-cols-12">
                        <!-- Coluna Esquerda: Contatos encontrados -->
                        <div class="md:col-span-5 lg:col-span-4 bg-[#12161f] border-b md:border-b-0 md:border-r border-white/10 flex flex-col max-h-[235px] md:max-h-[268px]">
                            <div class="px-3.5 py-3 border-b border-white/[0.08] flex items-center justify-between gap-2 shrink-0">
                                <div class="min-w-0">
                                    <p class="text-xs font-bold text-white truncate">
                                        ${escapeHtml(currentPersona.ramo)}
                                    </p>
                                    <p class="text-[11px] text-zinc-400 truncate mt-0.5 tabular-nums">
                                        <span class="text-emerald-400 font-semibold">${leads.length} empresas</span> · ${escapeHtml(currentPersona.cidade)}
                                    </p>
                                </div>
                                <div class="flex items-center gap-1 shrink-0 rounded-lg bg-[#0b0d11] p-0.5 border border-white/10">
                                    <button type="button" data-map-filter="all" class="px-2 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                                        mapFilterMode === 'all'
                                            ? 'bg-white/12 text-white'
                                            : 'text-zinc-400 hover:text-zinc-200'
                                    }">Todos</button>
                                    <button type="button" data-map-filter="top" class="px-2 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                                        mapFilterMode === 'top'
                                            ? 'bg-white/12 text-white'
                                            : 'text-zinc-400 hover:text-zinc-200'
                                    }">4.8+</button>
                                </div>
                            </div>

                            <div class="overflow-y-auto divide-y divide-white/[0.06] flex-1 modal-scroll-contain">
                                ${leads.map((l, idx) => {
                                    const isSel = idx === selectedLeadIdx;
                                    return `
                                        <button type="button" data-lead-idx="${idx}" aria-pressed="${isSel ? 'true' : 'false'}"
                                            class="w-full text-left px-3.5 py-3 transition-colors cursor-pointer block border-l-2 ${
                                                isSel
                                                    ? 'bg-brandOrange/[0.11] border-l-brandOrange'
                                                    : 'bg-transparent hover:bg-white/[0.04] border-l-transparent'
                                            }">
                                            <div class="flex items-start justify-between gap-2">
                                                <div class="min-w-0 flex-1">
                                                    <p class="text-[13px] font-bold leading-snug truncate ${isSel ? 'text-white' : 'text-zinc-200'}">${escapeHtml(l.name)}</p>
                                                    <div class="flex items-center gap-1.5 mt-0.5 text-[11px] text-zinc-400">
                                                        <span class="font-semibold text-zinc-200 tabular-nums">${l.rating}</span>
                                                        ${buildGoogleStarsHtml(l.rating)}
                                                        <span class="tabular-nums">(${l.reviews})</span>
                                                    </div>
                                                    <p class="text-[11px] text-zinc-500 truncate mt-1">${escapeHtml(l.category)}</p>
                                                </div>
                                                <span class="shrink-0 mt-0.5 inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-emerald-500/12 border border-emerald-500/25 text-emerald-300 font-semibold text-[10px] whitespace-nowrap">
                                                    WA
                                                </span>
                                            </div>
                                        </button>
                                    `;
                                }).join('')}
                            </div>
                        </div>

                        <!-- Coluna Direita: Mapa Editorial Interativo -->
                        <div class="md:col-span-7 lg:col-span-8 relative isolate h-[248px] md:h-[268px] overflow-hidden ${isLight ? 'bg-[#ebe9e4]' : 'bg-[#0f131a]'}" id="pgGarimpoMap">
                            <div class="absolute inset-0 transition-transform duration-300" style="transform:scale(${zoomScale});transform-origin:center center;">
                                ${buildRealisticMapSvg(mapViewMode, currentPersona.cidade)}

                                <!-- Varredura única de radar ao buscar/trocar ramo -->
                                ${mapScanning ? `
                                    <div class="pg-radar-sweep" aria-hidden="true"></div>
                                ` : ''}

                                <!-- Pinos interativos com entrada escalonada suave -->
                                ${leads.map((l, idx) => {
                                    const isSel = idx === selectedLeadIdx;
                                    const delayMs = mapScanning ? idx * 70 : 0;
                                    return `
                                        <button type="button" data-lead-idx="${idx}" aria-label="Selecionar ${escapeHtml(l.name)} no mapa"
                                            style="left:${l.x}%;top:${l.y}%;animation-delay:${delayMs}ms;"
                                            class="absolute -translate-x-1/2 -translate-y-full group cursor-pointer ${mapScanning ? 'pg-pin-pop' : ''} ${isSel ? 'z-30' : 'z-20'}">
                                            <span class="flex flex-col items-center">
                                                <span class="mb-1 px-2 py-0.5 rounded-md text-[10.5px] font-semibold whitespace-nowrap border shadow-lg transition-colors ${
                                                    isSel
                                                        ? 'bg-brandOrange text-white border-orange-300/50'
                                                        : 'bg-[#0b0d11]/92 text-zinc-100 border-white/15 group-hover:bg-zinc-900 group-hover:border-white/30'
                                                }">
                                                    ${escapeHtml(l.name.split('(')[0].trim())}
                                                </span>
                                                <svg width="${isSel ? '30' : '24'}" height="${isSel ? '38' : '30'}" viewBox="0 0 28 36" class="transition-transform ${isSel ? 'scale-105' : 'group-hover:scale-110'}" style="filter:drop-shadow(0 6px 12px rgba(0,0,0,0.55));" aria-hidden="true">
                                                    <path d="M14 1.5C7.1 1.5 1.5 7.1 1.5 14c0 9.4 12.5 20.5 12.5 20.5S26.5 23.4 26.5 14C26.5 7.1 20.9 1.5 14 1.5z"
                                                        fill="${isSel ? '#ea580c' : '#10b981'}"
                                                        stroke="${isLight ? '#ffffff' : '#0b0d11'}" stroke-width="2" />
                                                    <circle cx="14" cy="13.5" r="4.5" fill="#ffffff" />
                                                </svg>
                                            </span>
                                        </button>
                                    `;
                                }).join('')}
                            </div>

                            <!-- Status discreto único no topo do mapa -->
                            <div class="absolute top-3 left-3 right-3 z-30 flex items-center justify-between gap-2 pointer-events-none">
                                <div class="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#0b0d11]/88 backdrop-blur-md border border-white/12 text-[11px] font-medium text-zinc-100 shadow-lg">
                                    <span class="w-1.5 h-1.5 rounded-full ${mapScanning ? 'bg-brandOrange' : 'bg-emerald-400'}" aria-hidden="true"></span>
                                    <span>${mapScanning ? `Varrendo ${escapeHtml(currentPersona.cidade)}…` : `${leads.length} contatos encontrados · clique em um pino`}</span>
                                </div>
                            </div>

                            <!-- Cartão compacto do pino selecionado -->
                            <div class="absolute bottom-3 left-3 right-14 sm:right-auto sm:w-[290px] z-30 rounded-xl bg-[#0b0d11]/92 backdrop-blur-md border border-white/12 p-3.5 text-zinc-100 shadow-[0_18px_40px_rgba(0,0,0,0.55)]">
                                <div class="flex items-start justify-between gap-2">
                                    <div class="min-w-0">
                                        <p class="text-[13px] font-bold text-white truncate">${escapeHtml(activeLead.name)}</p>
                                        <p class="text-[11px] text-zinc-400 truncate mt-0.5">${escapeHtml(activeLead.addr)}</p>
                                    </div>
                                    <span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/25 text-[10px] font-semibold shrink-0 tabular-nums">
                                        ★ ${activeLead.rating}
                                    </span>
                                </div>
                                <div class="flex items-center justify-between gap-2 mt-2.5 pt-2 border-t border-white/10 text-[11px]">
                                    <span class="font-mono text-zinc-300 tabular-nums">${escapeHtml(activeLead.phone)}</span>
                                    <span class="text-emerald-400 font-semibold">${escapeHtml(activeLead.hours.split('·')[0].trim())}</span>
                                </div>
                            </div>

                            <!-- Controles compactos (Camada + Zoom) -->
                            <div class="absolute bottom-3 right-3 z-30 flex flex-col gap-1.5 items-end">
                                <button type="button" id="pgMapLayerBtn" aria-label="Trocar estilo do mapa (${layerLabel})"
                                    class="inline-flex items-center gap-1 px-2.5 h-8 rounded-lg bg-[#0b0d11]/88 hover:bg-zinc-900 backdrop-blur-md border border-white/15 text-[11px] font-semibold text-zinc-200 cursor-pointer shadow-lg transition-colors whitespace-nowrap">
                                    ${UI_ICONS.layers}
                                    <span class="hidden sm:inline">${layerLabel}</span>
                                </button>
                                <div class="flex flex-col rounded-lg bg-[#0b0d11]/88 backdrop-blur-md border border-white/15 overflow-hidden shadow-lg">
                                    <button type="button" id="pgMapZoomIn" aria-label="Aumentar zoom" class="w-8 h-8 flex items-center justify-center text-sm font-bold text-zinc-200 hover:bg-white/10 border-b border-white/10 cursor-pointer">+</button>
                                    <button type="button" id="pgMapZoomOut" aria-label="Diminuir zoom" class="w-8 h-8 flex items-center justify-center text-sm font-bold text-zinc-200 hover:bg-white/10 cursor-pointer">−</button>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Rodapé discreto único com nota de transparência -->
                    <div class="px-4 py-2 bg-[#0b0d11] border-t border-white/[0.07] flex flex-wrap items-center justify-between gap-2 text-[11px] text-zinc-500">
                        <span>Simulação com dados fictícios para demonstração · no sistema real, até <strong class="text-zinc-300 tabular-nums">160 empresas</strong> por busca.</span>
                        <span class="font-mono text-emerald-400/90 tabular-nums">Economia estimada: ${escapeHtml(seg.hoursSaved)}</span>
                    </div>
                </div>

                <!-- Painel Inferior: Mensagem IA Personalizável por Tom + Próximo Passo -->
                <div class="rounded-[18px] bg-[#12161f] border border-white/10 p-3.5 sm:p-4 grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-center">
                    <div class="lg:col-span-8 space-y-2.5">
                        <div class="flex flex-wrap items-center justify-between gap-2">
                            <span class="text-xs font-semibold text-zinc-300">
                                Mensagem sugerida para <strong class="text-white">${escapeHtml(activeLead.name.split('(')[0].trim())}</strong>
                            </span>
                            <div class="flex items-center gap-1 rounded-lg bg-[#0b0d11] p-0.5 border border-white/10" role="group" aria-label="Tom da mensagem">
                                ${[
                                    { id: 'consultivo', label: 'Consultivo' },
                                    { id: 'direto', label: 'Direto' },
                                    { id: 'amigavel', label: 'Amigável' }
                                ].map(t => `
                                    <button type="button" data-wa-tone="${t.id}" aria-pressed="${waTone === t.id ? 'true' : 'false'}"
                                        class="px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                                            waTone === t.id
                                                ? 'bg-brandOrange text-white'
                                                : 'text-zinc-400 hover:text-zinc-200'
                                        }">${t.label}</button>
                                `).join('')}
                            </div>
                        </div>
                        <div class="rounded-xl bg-[#0b0d11] border border-white/[0.08] px-3.5 py-3">
                            <p id="pgWaMsgText" class="text-xs sm:text-[13.5px] text-zinc-100 leading-relaxed">${escapeHtml(msgPreview)}</p>
                        </div>
                    </div>

                    <div class="lg:col-span-4 flex flex-col gap-2">
                        <button type="button" id="pgGoStep2Btn" class="btn-tactile w-full px-4 py-2.5 rounded-xl bg-brandOrange hover:bg-brandOrangeDark text-white font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer">
                            <span>Testar resposta automática</span>
                            ${UI_ICONS.arrow}
                        </button>
                        <div class="grid grid-cols-2 gap-2">
                            <button type="button" id="pgCopyWaBtn" class="btn-tactile px-3 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.11] border border-white/10 text-zinc-200 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer">
                                ${UI_ICONS.copy}
                                <span>Copiar</span>
                            </button>
                            <a href="${waDirectUrl(`Olá Adelmo! Testei o simulador Agente3D para ${currentPersona.ramo} em ${currentPersona.cidade} e quero ver empresas reais da minha região.`)}"
                               data-chatwoot-trigger="true"
                               class="btn-tactile px-3 py-2 rounded-xl bg-emerald-500/12 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors">
                                <span>Ver real</span>
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    function buildFlowPanel() {
        const scenario = getFlowScenario(currentPersona.ramo);
        const bothPicked = Boolean(flowState.brain && flowState.action);
        const isPerfect = flowState.brain === 'ia' && flowState.action === 'kanban';
        const isHalf = flowState.brain === 'ia' && flowState.action === 'none';
        const isSlow = flowState.brain === 'manual';
        const showOutcome = bothPicked && flowState.step >= 3;
        const showTyping = bothPicked && flowState.playing && flowState.step === 1;
        const showReply = bothPicked && flowState.step >= 2;

        // Cores dos conectores SVG entre os 3 cartões
        const wire1Color = flowState.brain === 'ia' ? '#10b981' : flowState.brain === 'manual' ? '#f59e0b' : '#3f3f46';
        const wire2Color = flowState.action === 'kanban' ? '#10b981' : flowState.action === 'none' ? '#f59e0b' : '#3f3f46';

        return `
            <div class="space-y-4">
                <!-- Linha de convite leve -->
                <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                    <div>
                        <p class="text-sm sm:text-base font-extrabold text-white leading-snug">
                            Imagine um cliente mandando mensagem às <span class="text-brandOrange">${scenario.time}</span>. Você decide o que acontece:
                        </p>
                        <p class="text-xs text-zinc-400 mt-0.5">Toque nas opções abaixo e veja a história acontecer na hora — sem código e sem complicação.</p>
                    </div>
                    <div class="flex items-center gap-2 shrink-0">
                        <button type="button" id="pgFlowIdealBtn" class="btn-tactile px-3.5 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/40 text-emerald-200 font-bold text-xs cursor-pointer transition-colors whitespace-nowrap inline-flex items-center gap-1.5">
                            ${UI_ICONS.spark}
                            <span>Ver jeito ideal</span>
                        </button>
                        ${bothPicked ? `
                            <button type="button" id="pgFlowReplayBtn" class="btn-tactile px-3 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-zinc-200 font-semibold text-xs cursor-pointer transition-colors whitespace-nowrap inline-flex items-center gap-1.5">
                                ${UI_ICONS.refresh}
                                <span>Ver de novo</span>
                            </button>
                        ` : ''}
                    </div>
                </div>

                <!-- Tabuleiro Interativo: 3 Cartões Visuais ligados por trilhos curvos -->
                <div class="pg-flow-board relative grid grid-cols-1 md:grid-cols-[1fr_auto_1fr_auto_1fr] gap-2.5 md:gap-0 items-stretch">
                    <!-- PASSO 1: Mensagem real chegando -->
                    <div class="rounded-2xl bg-gradient-to-b from-[#171b23] to-[#12151b] border border-emerald-500/40 p-3.5 flex flex-col justify-between">
                        <div>
                            <div class="flex items-center justify-between gap-2 mb-2.5">
                                <span class="inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-300">
                                    <span class="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-300 flex items-center justify-center text-[10px] font-extrabold">1</span>
                                    Chegou no WhatsApp
                                </span>
                                <span class="text-[10px] font-semibold text-zinc-400 tabular-nums">${scenario.time}</span>
                            </div>
                            <div class="rounded-2xl rounded-tl-sm bg-white text-zinc-900 p-3 shadow-sm">
                                <p class="text-[10.5px] font-bold text-emerald-700 mb-0.5">${escapeHtml(scenario.customer)}</p>
                                <p class="text-xs leading-relaxed">“${escapeHtml(scenario.question)}”</p>
                            </div>
                        </div>
                        <p class="text-[10.5px] text-zinc-500 mt-2.5">Fora do horário comercial</p>
                    </div>

                    <!-- Trilho curvo 1 → 2 -->
                    <div class="hidden md:flex items-center justify-center w-9 shrink-0" aria-hidden="true">
                        <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
                            <path d="M0 18 C14 18, 22 18, 34 18" stroke="${wire1Color}" stroke-width="2.5" stroke-dasharray="${flowState.brain ? '0' : '4 4'}" stroke-linecap="round"/>
                            <path d="M28 12 L34 18 L28 24" stroke="${wire1Color}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
                            ${flowState.playing && flowState.brain ? `<circle cx="16" cy="18" r="3.5" fill="#fbbf24" class="pg-flow-bead"/>` : ''}
                        </svg>
                    </div>

                    <!-- PASSO 2: Quem responde? -->
                    <div class="rounded-2xl bg-[#12151b] border ${flowState.brain === 'ia' ? 'border-emerald-400/60' : flowState.brain === 'manual' ? 'border-amber-400/60' : 'border-dashed border-zinc-600'} p-3.5 flex flex-col">
                        <span class="inline-flex items-center gap-1.5 text-[11px] font-bold text-zinc-200 mb-2.5">
                            <span class="w-5 h-5 rounded-full bg-brandOrange/20 text-orange-300 flex items-center justify-center text-[10px] font-extrabold">2</span>
                            Quem responde?
                        </span>
                        <div class="space-y-2 flex-1 flex flex-col justify-center">
                            <button type="button" data-flow-brain="ia" aria-pressed="${flowState.brain === 'ia' ? 'true' : 'false'}"
                                class="btn-tactile w-full text-left p-2.5 rounded-xl border transition-colors cursor-pointer flex items-start gap-2.5 ${
                                    flowState.brain === 'ia'
                                        ? 'bg-emerald-500/15 border-emerald-400 text-white'
                                        : 'bg-[#0b0d11] border-zinc-800 text-zinc-300 hover:border-zinc-500'
                                }">
                                <span class="w-7 h-7 rounded-lg bg-emerald-500/15 text-emerald-300 flex items-center justify-center shrink-0 mt-0.5">${UI_ICONS.spark}</span>
                                <span class="min-w-0">
                                    <strong class="block text-xs font-extrabold">Assistente IA 24h</strong>
                                    <span class="block text-[10.5px] text-zinc-400 mt-0.5">Responde em segundos, natural</span>
                                </span>
                            </button>
                            <button type="button" data-flow-brain="manual" aria-pressed="${flowState.brain === 'manual' ? 'true' : 'false'}"
                                class="btn-tactile w-full text-left p-2.5 rounded-xl border transition-colors cursor-pointer flex items-start gap-2.5 ${
                                    flowState.brain === 'manual'
                                        ? 'bg-amber-500/15 border-amber-400 text-white'
                                        : 'bg-[#0b0d11] border-zinc-800 text-zinc-300 hover:border-zinc-500'
                                }">
                                <span class="w-7 h-7 rounded-lg bg-amber-500/12 text-amber-300 flex items-center justify-center shrink-0 mt-0.5">${UI_ICONS.clock}</span>
                                <span class="min-w-0">
                                    <strong class="block text-xs font-extrabold">Só amanhã cedo</strong>
                                    <span class="block text-[10.5px] text-zinc-400 mt-0.5">Alguém responde às 8h</span>
                                </span>
                            </button>
                        </div>
                    </div>

                    <!-- Trilho curvo 2 → 3 -->
                    <div class="hidden md:flex items-center justify-center w-9 shrink-0" aria-hidden="true">
                        <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
                            <path d="M0 18 C14 18, 22 18, 34 18" stroke="${wire2Color}" stroke-width="2.5" stroke-dasharray="${flowState.action ? '0' : '4 4'}" stroke-linecap="round"/>
                            <path d="M28 12 L34 18 L28 24" stroke="${wire2Color}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
                            ${flowState.playing && flowState.action ? `<circle cx="16" cy="18" r="3.5" fill="#34d399" class="pg-flow-bead"/>` : ''}
                        </svg>
                    </div>

                    <!-- PASSO 3: O que acontece depois? -->
                    <div class="rounded-2xl bg-[#12151b] border ${flowState.action === 'kanban' ? 'border-emerald-400/60' : flowState.action === 'none' ? 'border-amber-400/60' : 'border-dashed border-zinc-600'} p-3.5 flex flex-col">
                        <span class="inline-flex items-center gap-1.5 text-[11px] font-bold text-zinc-200 mb-2.5">
                            <span class="w-5 h-5 rounded-full bg-sky-500/20 text-sky-300 flex items-center justify-center text-[10px] font-extrabold">3</span>
                            Depois da conversa...
                        </span>
                        <div class="space-y-2 flex-1 flex flex-col justify-center">
                            <button type="button" data-flow-action="kanban" aria-pressed="${flowState.action === 'kanban' ? 'true' : 'false'}"
                                class="btn-tactile w-full text-left p-2.5 rounded-xl border transition-colors cursor-pointer flex items-start gap-2.5 ${
                                    flowState.action === 'kanban'
                                        ? 'bg-emerald-500/15 border-emerald-400 text-white'
                                        : 'bg-[#0b0d11] border-zinc-800 text-zinc-300 hover:border-zinc-500'
                                }">
                                <span class="w-7 h-7 rounded-lg bg-emerald-500/15 text-emerald-300 flex items-center justify-center shrink-0 mt-0.5">${UI_ICONS.calendar}</span>
                                <span class="min-w-0">
                                    <strong class="block text-xs font-extrabold">Marcar na agenda</strong>
                                    <span class="block text-[10.5px] text-zinc-400 mt-0.5">Reserva horário e te avisa</span>
                                </span>
                            </button>
                            <button type="button" data-flow-action="none" aria-pressed="${flowState.action === 'none' ? 'true' : 'false'}"
                                class="btn-tactile w-full text-left p-2.5 rounded-xl border transition-colors cursor-pointer flex items-start gap-2.5 ${
                                    flowState.action === 'none'
                                        ? 'bg-amber-500/15 border-amber-400 text-white'
                                        : 'bg-[#0b0d11] border-zinc-800 text-zinc-300 hover:border-zinc-500'
                                }">
                                <span class="w-7 h-7 rounded-lg bg-amber-500/12 text-amber-300 flex items-center justify-center shrink-0 mt-0.5">${UI_ICONS.message}</span>
                                <span class="min-w-0">
                                    <strong class="block text-xs font-extrabold">Deixar só no chat</strong>
                                    <span class="block text-[10.5px] text-zinc-400 mt-0.5">Sem registro nem lembrete</span>
                                </span>
                            </button>
                        </div>
                    </div>
                </div>

                <!-- Palco Vivo da História (Substitui o console técnico!) -->
                ${!bothPicked ? `
                    <div class="rounded-2xl bg-[#12151b]/75 border border-dashed border-zinc-700 px-5 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
                        <div class="flex items-center gap-3">
                            <span class="w-10 h-10 rounded-2xl bg-brandOrange/15 border border-brandOrange/30 flex items-center justify-center text-lg shrink-0" aria-hidden="true">👆</span>
                            <div>
                                <p class="text-sm font-bold text-white">
                                    ${!flowState.brain ? 'Escolha quem responde no Passo 2' : 'Agora escolha o Passo 3 para ver a mágica acontecer!'}
                                </p>
                                <p class="text-xs text-zinc-400 mt-0.5">Pode testar quantas combinações quiser — é só brincar.</p>
                            </div>
                        </div>
                        <button type="button" id="pgFlowIdealBtn2" class="btn-tactile px-4 py-2 rounded-xl bg-white text-zinc-950 font-bold text-xs cursor-pointer whitespace-nowrap">
                            Completar automaticamente →
                        </button>
                    </div>
                ` : `
                    <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch pg-story-enter">
                        <!-- Mini-Conversa Estilo WhatsApp -->
                        <div class="lg:col-span-7 rounded-2xl overflow-hidden border ${isPerfect ? 'border-emerald-500/40' : 'border-zinc-700/80'} bg-[#efeae2] text-zinc-900 shadow-lg flex flex-col">
                            <!-- Topo estilo WhatsApp -->
                            <div class="px-3.5 py-2 bg-[#075e54] text-white flex items-center justify-between gap-2">
                                <div class="flex items-center gap-2 min-w-0">
                                    <span class="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center text-xs font-extrabold shrink-0">${escapeHtml(scenario.customer.charAt(0))}</span>
                                    <div class="min-w-0 leading-tight">
                                        <p class="text-xs font-bold truncate">${escapeHtml(scenario.customer)}</p>
                                        <p class="text-[10px] text-emerald-200">${showTyping ? 'digitando resposta...' : isSlow ? 'visto por último às 21:44' : 'online agora'}</p>
                                    </div>
                                </div>
                                <span class="text-[10px] px-2 py-0.5 rounded-full bg-white/15 font-semibold shrink-0">${isSlow ? 'No dia seguinte' : 'Em segundos'}</span>
                            </div>

                            <!-- Bolhas da conversa -->
                            <div class="p-3.5 space-y-2 text-xs flex-1">
                                <div class="max-w-[85%] rounded-2xl rounded-tl-sm bg-white px-3 py-2 shadow-sm">
                                    <p>${escapeHtml(scenario.question)}</p>
                                    <span class="block text-right text-[9.5px] text-zinc-400 mt-0.5">${scenario.time}</span>
                                </div>

                                ${showTyping ? `
                                    <div class="ml-auto w-fit rounded-2xl rounded-tr-sm bg-[#d9fdd3] px-3.5 py-2 shadow-sm flex items-center gap-1" aria-label="Respondendo">
                                        <span class="pg-dot"></span><span class="pg-dot pg-dot-2"></span><span class="pg-dot pg-dot-3"></span>
                                    </div>
                                ` : ''}

                                ${showReply ? (
                                    isSlow ? `
                                        <div class="mx-auto w-fit my-1 px-2.5 py-0.5 rounded-full bg-black/10 text-[10px] font-semibold text-zinc-600">
                                            ⏱️ 10 horas e 35 minutos depois... (08:15)
                                        </div>
                                        <div class="ml-auto max-w-[86%] rounded-2xl rounded-tr-sm bg-[#d9fdd3] px-3 py-2 shadow-sm">
                                            <p>Bom dia! Só vi agora sua mensagem. Ainda precisa do orçamento?</p>
                                            <span class="block text-right text-[9.5px] text-zinc-500 mt-0.5">08:15 ✓✓</span>
                                        </div>
                                        ${showOutcome ? `
                                            <div class="max-w-[85%] rounded-2xl rounded-tl-sm bg-white px-3 py-2 shadow-sm">
                                                <p>Obrigado, mas já fechei com outro lugar que me respondeu ontem à noite 😅</p>
                                                <span class="block text-right text-[9.5px] text-zinc-400 mt-0.5">08:18</span>
                                            </div>
                                        ` : ''}
                                    ` : `
                                        <div class="ml-auto max-w-[88%] rounded-2xl rounded-tr-sm bg-[#d9fdd3] px-3 py-2 shadow-sm">
                                            <p>${escapeHtml(scenario.aiReply)}</p>
                                            <span class="block text-right text-[9.5px] text-emerald-700 mt-0.5 font-semibold">✨ ${scenario.time} ✓✓</span>
                                        </div>
                                        ${showOutcome ? `
                                            <div class="max-w-[85%] rounded-2xl rounded-tl-sm bg-white px-3 py-2 shadow-sm">
                                                <p>${escapeHtml(scenario.customerReply)}</p>
                                                <span class="block text-right text-[9.5px] text-zinc-400 mt-0.5">${scenario.time}</span>
                                            </div>
                                        ` : ''}
                                    `
                                ) : ''}
                            </div>
                        </div>

                        <!-- Cartão de Resultado Humano -->
                        <div class="lg:col-span-5 rounded-2xl p-4 flex flex-col justify-between gap-3 border ${
                            isPerfect
                                ? 'bg-gradient-to-br from-emerald-950/75 to-[#12151b] border-emerald-500/45'
                                : isHalf
                                    ? 'bg-gradient-to-br from-amber-950/55 to-[#12151b] border-amber-500/40'
                                    : 'bg-gradient-to-br from-rose-950/50 to-[#12151b] border-rose-500/35'
                        }">
                            <div class="space-y-2.5">
                                <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10.5px] font-bold ${
                                    isPerfect
                                        ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/30'
                                        : isHalf
                                            ? 'bg-amber-500/20 text-amber-200 border border-amber-400/30'
                                            : 'bg-rose-500/20 text-rose-200 border border-rose-400/30'
                                }">
                                    ${isPerfect ? '🎉 Atendimento nota 10' : isHalf ? '😬 Quase lá!' : '💸 Oportunidade perdida'}
                                </span>

                                <h4 class="text-base sm:text-lg font-extrabold text-white leading-snug">
                                    ${isPerfect
                                        ? 'Cliente atendido em 8 segundos — enquanto você descansa.'
                                        : isHalf
                                            ? 'A IA respondeu na hora, mas faltou salvar o horário.'
                                            : 'Quando demora demais, o cliente procura o concorrente.'
                                    }
                                </h4>

                                ${isPerfect ? `
                                    <div class="rounded-xl bg-[#0b0d11]/85 border border-emerald-500/30 p-3 flex items-center gap-2.5">
                                        <span class="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-300 flex items-center justify-center text-base shrink-0" aria-hidden="true">📅</span>
                                        <div class="min-w-0">
                                            <p class="text-[11px] font-bold text-emerald-300">${escapeHtml(scenario.cardLabel)}</p>
                                            <p class="text-xs text-white truncate">${escapeHtml(scenario.cardDetail)}</p>
                                        </div>
                                    </div>
                                ` : `
                                    <p class="text-xs text-zinc-300 leading-relaxed">
                                        ${isHalf
                                            ? 'A conversa ficou solta no meio de várias mensagens. Experimente trocar o Passo 3 para <strong>Marcar na agenda</strong>!'
                                            : 'É isso que acontece fora do horário comercial. Clique em <strong>Assistente IA 24h</strong> no Passo 2 para comparar.'
                                        }
                                    </p>
                                `}
                            </div>

                            <div class="space-y-2 pt-2 border-t border-white/10">
                                ${isPerfect ? `
                                    <a href="${waDirectUrl(`Olá Adelmo! Testei o playground de automação para ${currentPersona.ramo} e quero colocar esse atendimento 24h no meu WhatsApp.`)}"
                                       data-chatwoot-trigger="true"
                                       class="btn-tactile w-full px-4 py-2.5 rounded-xl bg-brandOrange hover:bg-brandOrangeDark text-white font-bold text-xs sm:text-sm text-center block transition-colors">
                                        Quero isso no meu WhatsApp →
                                    </a>
                                    <button type="button" id="pgGoStep3Btn"
                                       class="btn-tactile w-full px-4 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-zinc-100 font-semibold text-xs inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer">
                                        <span>Ver 4 clientes às 21h45 (Passo 03)</span>
                                        ${UI_ICONS.arrow}
                                    </button>
                                ` : `
                                    <button type="button" id="pgFlowFixBtn" class="btn-tactile w-full px-4 py-2.5 rounded-xl bg-white hover:bg-zinc-100 text-zinc-950 font-bold text-xs sm:text-sm cursor-pointer transition-colors">
                                        ✨ Testar com Assistente IA + Agenda
                                    </button>
                                `}
                            </div>
                        </div>
                    </div>
                `}
            </div>
        `;
    }

    function buildChaosPanel() {
        const msgs = [
            { from: 'Marcos (Lead Novo)', time: '21:41', text: `Boa noite! Vocês atendem ${currentPersona.ramo} em ${currentPersona.cidade}?`, tag: 'lead_qualificado', reply: 'Atendemos sim, Marcos! Já abri seu protocolo e posso te mostrar uma simulação amanhã às 10h.' },
            { from: 'Fernanda (Orçamento)', time: '21:42', text: 'Já tenho o equipamento aqui, preciso só organizar o sistema e o WhatsApp.', tag: 'caso_cadastrado', reply: 'Perfeito, Fernanda! Conseguimos integrar direto no que você já possui — passando agora para nosso especialista.' },
            { from: 'Dr. Roberto', time: '21:43', text: 'Tem horário livre amanhã à tarde para demonstração?', tag: 'agenda_confirmada', reply: 'Tenho às 15h00 disponível! Já deixei pré-reservado na agenda e enviei o link da sala de vídeo.' },
            { from: 'Carla (Retorno)', time: '21:44', text: 'Fiquei de fechar semana passada, pode mandar a proposta?', tag: 'fechamento_vip', reply: 'Oi Carla! Reenviei sua proposta atualizada e marquei como prioridade no Kanban.' }
        ];

        return `
            <div class="space-y-4">
                <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                        <span class="mono-label text-[10px] ${chaosResolved ? 'text-emerald-400' : 'text-amber-400'}">
                            ${chaosResolved ? 'Modo Agente3D Ativo · 4/4 atendidos em 8s' : 'Simulação Real · Sexta-feira, 21h45'}
                        </span>
                        <h3 class="text-lg sm:text-xl font-extrabold text-white mt-0.5">
                            ${chaosResolved ? 'Todas as conversas triadas, etiquetadas e prontas para fechar' : '4 clientes mandaram mensagem ao mesmo tempo fora do horário'}
                        </h3>
                    </div>
                    <div class="flex items-center gap-2.5 shrink-0">
                        ${chaosResolved
                            ? `<button type="button" id="pgChaosResetBtn" class="btn-tactile px-4 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-bold text-xs cursor-pointer">Simular novamente</button>`
                            : `<span id="pgChaosClock" class="font-mono text-xs px-3 py-2 rounded-xl bg-rose-500/15 text-rose-300 border border-rose-500/30 tabular-nums">Sem resposta há ${chaosSeconds}s</span>
                               <button type="button" id="pgChaosSolveBtn" class="btn-tactile px-5 py-2.5 rounded-xl bg-brandOrange hover:bg-brandOrangeDark text-white font-bold text-xs sm:text-sm cursor-pointer whitespace-nowrap inline-flex items-center gap-1.5">${UI_ICONS.bolt}<span>Ativar Agente3D</span></button>`
                        }
                    </div>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                    ${msgs.map(m => `
                        <div class="rounded-2xl p-4 border ${chaosResolved ? 'bg-[#12151b] border-emerald-500/40' : 'bg-[#12151b] border-zinc-800'} space-y-2.5">
                            <div class="flex items-center justify-between gap-2">
                                <strong class="text-xs font-bold text-white">${escapeHtml(m.from)}</strong>
                                ${chaosResolved
                                    ? `<span class="px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-mono text-[10px]">#${m.tag}</span>`
                                    : `<span class="px-2 py-0.5 rounded-md bg-rose-500/15 text-rose-300 font-mono text-[10px]">${m.time} · Aguardando</span>`
                                }
                            </div>
                            <p class="text-xs text-zinc-300 bg-[#0b0d11] rounded-xl p-2.5 border border-zinc-800/80">“${escapeHtml(m.text)}”</p>
                            ${chaosResolved
                                ? `<p class="text-xs text-emerald-200 bg-emerald-950/50 rounded-xl p-2.5 border border-emerald-500/25"><strong>Agente3D IA:</strong> ${escapeHtml(m.reply)}</p>`
                                : ''
                            }
                        </div>
                    `).join('')}
                </div>

                ${chaosResolved ? `
                    <div class="rounded-2xl bg-emerald-950/40 border border-emerald-500/30 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <p class="text-xs sm:text-sm text-emerald-100">
                            <strong>Resultado:</strong> zero vendas esfriadas às 21h45, etiquetas organizadas no Chatwoot e transbordo automático para humano nos casos prioritários.
                        </p>
                        <a href="${waDirectUrl(`Olá Adelmo! Testei a simulação do Chatwoot + IA no Laboratório do portal para ${currentPersona.ramo} e quero organizar o WhatsApp da minha empresa.`)}"
                           data-chatwoot-trigger="true"
                           class="btn-tactile px-4 py-2.5 rounded-xl bg-brandOrange hover:bg-brandOrangeDark text-white font-bold text-xs whitespace-nowrap text-center">
                            Quero isso no meu WhatsApp →
                        </a>
                    </div>
                ` : ''}
            </div>
        `;
    }

    function stopChaosTimer() {
        if (chaosTimer) {
            clearInterval(chaosTimer);
            chaosTimer = null;
        }
    }

    function startChaosTimerIfNeeded() {
        stopChaosTimer();
        if (activeTab === 'chatwoot' && !chaosResolved) {
            chaosTimer = setInterval(() => {
                chaosSeconds += 1;
                const el = document.getElementById('pgChaosClock');
                if (el) el.textContent = `Sem resposta há ${chaosSeconds}s`;
            }, 1000);
        }
    }

    function renderPlaygroundStage() {
        const stage = document.getElementById('livePlaygroundStage');
        if (!stage) return;

        // Atualiza stepper numerado de 3 passos (sem emojis crus)
        document.querySelectorAll('[data-pg-tab]').forEach(btn => {
            const isAct = btn.getAttribute('data-pg-tab') === activeTab;
            btn.setAttribute('aria-selected', isAct ? 'true' : 'false');
            btn.className = isAct
                ? 'btn-tactile px-3.5 py-2 rounded-xl bg-white text-zinc-950 font-bold text-xs sm:text-[13px] cursor-pointer transition-colors whitespace-nowrap inline-flex items-center gap-2'
                : 'btn-tactile px-3.5 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-zinc-300 border border-white/10 font-medium text-xs sm:text-[13px] cursor-pointer transition-colors whitespace-nowrap inline-flex items-center gap-2';
        });

        if (activeTab === 'garimpo') {
            stopChaosTimer();
            clearFlowTimers();
            stage.innerHTML = buildGarimpoPanel();
            bindGarimpoEvents();
        } else if (activeTab === 'fluxo') {
            stopChaosTimer();
            stage.innerHTML = buildFlowPanel();
            bindFlowEvents();
        } else {
            clearFlowTimers();
            stage.innerHTML = buildChaosPanel();
            bindChaosEvents();
            startChaosTimerIfNeeded();
        }
    }

    function bindGarimpoEvents() {
        const layerBtn = document.getElementById('pgMapLayerBtn');
        if (layerBtn) {
            layerBtn.addEventListener('click', () => {
                const order = ['dark', 'satellite', 'roadmap'];
                mapViewMode = order[(order.indexOf(mapViewMode) + 1) % order.length];
                renderPlaygroundStage();
            });
        }

        const zoomInBtn = document.getElementById('pgMapZoomIn');
        if (zoomInBtn) {
            zoomInBtn.addEventListener('click', () => {
                mapZoom = Math.min(1.28, Number((mapZoom + 0.14).toFixed(2)));
                renderPlaygroundStage();
            });
        }

        const zoomOutBtn = document.getElementById('pgMapZoomOut');
        if (zoomOutBtn) {
            zoomOutBtn.addEventListener('click', () => {
                mapZoom = Math.max(0.9, Number((mapZoom - 0.14).toFixed(2)));
                renderPlaygroundStage();
            });
        }

        document.querySelectorAll('[data-map-filter]').forEach(btn => {
            btn.addEventListener('click', () => {
                mapFilterMode = btn.getAttribute('data-map-filter') || 'all';
                selectedLeadIdx = 0;
                renderPlaygroundStage();
            });
        });

        document.querySelectorAll('[data-wa-tone]').forEach(btn => {
            btn.addEventListener('click', () => {
                waTone = btn.getAttribute('data-wa-tone') || 'consultivo';
                renderPlaygroundStage();
                speakMentorClip(`tom-${waTone}`);
                completeMission('playground');
            });
        });

        document.querySelectorAll('[data-lead-idx]').forEach(btn => {
            btn.addEventListener('click', () => {
                selectedLeadIdx = parseInt(btn.getAttribute('data-lead-idx'), 10) || 0;
                const seg = currentPersona.segment;
                const list = mapFilterMode === 'top'
                    ? seg.sampleLeads.filter(l => parseFloat(l.rating) >= 4.8)
                    : seg.sampleLeads;
                const picked = list[selectedLeadIdx] || list[0];
                renderPlaygroundStage();
                if (picked) speakMentorClip('pino-selecionado', { leadName: picked.name, dynamic: true });
                completeMission('playground');
            });
        });

        const goStep2 = document.getElementById('pgGoStep2Btn');
        if (goStep2) {
            goStep2.addEventListener('click', () => {
                activeTab = 'fluxo';
                renderPlaygroundStage();
                speakMentorClip('passo-2-automacao');
                completeMission('playground');
            });
        }

        const copyBtn = document.getElementById('pgCopyWaBtn');
        if (copyBtn) {
            copyBtn.addEventListener('click', async () => {
                const txt = document.getElementById('pgWaMsgText')?.textContent || '';
                const label = copyBtn.querySelector('span');
                try {
                    await navigator.clipboard.writeText(txt);
                    if (label) label.textContent = 'Copiada';
                    setTimeout(() => { if (label) label.textContent = 'Copiar'; }, 1800);
                } catch (_) {
                    if (label) label.textContent = 'Selecione';
                }
                completeMission('playground');
            });
        }
    }

    function playFlowStory() {
        clearFlowTimers();
        if (!flowState.brain || !flowState.action) {
            renderPlaygroundStage();
            return;
        }
        if (prefersReducedMotion()) {
            flowState.step = 3;
            flowState.playing = false;
            renderPlaygroundStage();
            if (flowState.brain === 'ia' && flowState.action === 'kanban') completeMission('playground');
            return;
        }
        flowState.playing = true;
        flowState.step = 1;
        renderPlaygroundStage();

        const t1 = setTimeout(() => {
            if (activeTab !== 'fluxo' || !labOverlayOpen) return;
            flowState.step = 2;
            renderPlaygroundStage();
        }, 650);

        const t2 = setTimeout(() => {
            if (activeTab !== 'fluxo' || !labOverlayOpen) return;
            flowState.step = 3;
            flowState.playing = false;
            renderPlaygroundStage();
            if (flowState.brain === 'ia' && flowState.action === 'kanban') {
                spawnLabSparkBurst(window.innerWidth * 0.5, window.innerHeight * 0.28, 28);
                speakMentorClip('passo-2-ideal');
                completeMission('playground');
            } else if (flowState.brain === 'manual') {
                speakMentorClip('passo-2-manual');
            }
        }, 1250);

        flowPlayTimers.push(t1, t2);
    }

    function bindFlowEvents() {
        document.querySelectorAll('[data-flow-brain]').forEach(btn => {
            btn.addEventListener('click', () => {
                flowState.brain = btn.getAttribute('data-flow-brain');
                if (flowState.action) {
                    playFlowStory();
                } else {
                    clearFlowTimers();
                    flowState.step = 0;
                    renderPlaygroundStage();
                }
            });
        });

        document.querySelectorAll('[data-flow-action]').forEach(btn => {
            btn.addEventListener('click', () => {
                flowState.action = btn.getAttribute('data-flow-action');
                if (flowState.brain) {
                    playFlowStory();
                } else {
                    clearFlowTimers();
                    flowState.step = 0;
                    renderPlaygroundStage();
                }
            });
        });

        const triggerIdeal = () => {
            flowState.brain = 'ia';
            flowState.action = 'kanban';
            playFlowStory();
        };

        const idealBtn = document.getElementById('pgFlowIdealBtn');
        if (idealBtn) idealBtn.addEventListener('click', triggerIdeal);
        const idealBtn2 = document.getElementById('pgFlowIdealBtn2');
        if (idealBtn2) idealBtn2.addEventListener('click', triggerIdeal);
        const fixBtn = document.getElementById('pgFlowFixBtn');
        if (fixBtn) fixBtn.addEventListener('click', triggerIdeal);

        const replayBtn = document.getElementById('pgFlowReplayBtn');
        if (replayBtn) {
            replayBtn.addEventListener('click', () => {
                playFlowStory();
            });
        }

        const goStep3 = document.getElementById('pgGoStep3Btn');
        if (goStep3) {
            goStep3.addEventListener('click', () => {
                activeTab = 'chatwoot';
                renderPlaygroundStage();
                speakMentorClip('passo-3-noite');
                completeMission('playground');
            });
        }
    }

    function bindChaosEvents() {
        const solveBtn = document.getElementById('pgChaosSolveBtn');
        if (solveBtn) {
            solveBtn.addEventListener('click', () => {
                chaosResolved = true;
                stopChaosTimer();
                renderPlaygroundStage();
                speakMentorClip('passo-3-resolvido');
                completeMission('playground');
            });
        }

        const resetBtn = document.getElementById('pgChaosResetBtn');
        if (resetBtn) {
            resetBtn.addEventListener('click', () => {
                chaosResolved = false;
                chaosSeconds = 42;
                renderPlaygroundStage();
            });
        }
    }

    // =========================================================================
    // 4. POPUP FLUTUANTE COM CANVAS INTERATIVO + BOTÃO SOLTO (ESTILO ANO NOVO)
    // =========================================================================
    let labOverlayOpen = false;
    let labPrevOverflow = '';
    let labRafId = null;
    let labResizeHandler = null;
    let labLastFocusedEl = null;

    function injectLabPopupStyles() {
        if (document.getElementById('agente3d-lab-style')) return;
        const style = document.createElement('style');
        style.id = 'agente3d-lab-style';
        style.textContent = `
            #agente3dLabOverlay {
                position: fixed;
                inset: 0;
                z-index: 118;
                display: flex;
                align-items: center;
                justify-content: center;
                padding: 0.75rem;
                background: radial-gradient(circle at 50% 18%, rgba(24, 28, 38, 0.84), rgba(9, 11, 15, 0.94));
                backdrop-filter: blur(8px);
                -webkit-backdrop-filter: blur(8px);
                opacity: 0;
                pointer-events: none;
                transition: opacity 340ms cubic-bezier(0.23, 1, 0.32, 1);
            }
            @media (min-width: 640px) {
                #agente3dLabOverlay { padding: 1.25rem; }
            }
            #agente3dLabOverlay.lab-visible {
                opacity: 1;
                pointer-events: auto;
            }
            #agente3dLabOverlay.lab-hidden {
                display: none;
            }
            #agente3dLabCanvas {
                position: absolute;
                inset: 0;
                width: 100%;
                height: 100%;
                display: block;
                pointer-events: none;
            }
            .lab-modal-card {
                position: relative;
                z-index: 2;
                width: 100%;
                max-width: 1080px;
                max-height: 91dvh;
                overflow-y: auto;
                overscroll-behavior: contain;
                border-radius: 24px;
                background: rgba(11, 13, 17, 0.92);
                border: 1px solid rgba(255, 255, 255, 0.14);
                box-shadow: 0 28px 80px rgba(0, 0, 0, 0.62), inset 0 1px 0 rgba(255, 255, 255, 0.11);
                backdrop-filter: blur(18px);
                -webkit-backdrop-filter: blur(18px);
                color: #fafafa;
                transform: translateY(16px) scale(0.98);
                transition: transform 380ms cubic-bezier(0.23, 1, 0.32, 1);
            }
            #agente3dLabOverlay.lab-visible .lab-modal-card {
                transform: translateY(0) scale(1);
            }
            #agente3dLabLauncherWrap {
                position: fixed;
                bottom: 1.5rem;
                left: 1rem;
                z-index: 50;
                display: flex;
                flex-direction: column;
                align-items: flex-start;
                gap: 0.5rem;
            }
            @media (min-width: 640px) {
                #agente3dLabLauncherWrap { left: 1.5rem; }
            }
            #agente3dLabLauncher {
                display: inline-flex;
                align-items: center;
                gap: 0.625rem;
                padding: 0.625rem 0.95rem 0.625rem 0.65rem;
                border-radius: 9999px;
                background: rgba(11, 13, 17, 0.92);
                color: #ffffff;
                border: 1px solid rgba(255, 255, 255, 0.16);
                box-shadow: 0 14px 36px rgba(9, 11, 15, 0.34), inset 0 1px 0 rgba(255, 255, 255, 0.12);
                backdrop-filter: blur(12px);
                -webkit-backdrop-filter: blur(12px);
                cursor: pointer;
                transition: transform 220ms cubic-bezier(0.23, 1, 0.32, 1), border-color 220ms ease, background-color 220ms ease;
            }
            #agente3dLabLauncher:hover {
                transform: translateY(-2px);
                border-color: rgba(234, 88, 12, 0.65);
                background: rgba(18, 21, 27, 0.96);
            }
            #agente3dLabTeaser {
                max-width: 260px;
                border-radius: 16px;
                background: rgba(15, 18, 25, 0.94);
                border: 1px solid rgba(255, 255, 255, 0.14);
                box-shadow: 0 16px 40px rgba(0, 0, 0, 0.35);
                backdrop-filter: blur(12px);
                -webkit-backdrop-filter: blur(12px);
                padding: 0.65rem 0.8rem;
                color: #f4f4f5;
                font-size: 0.75rem;
                line-height: 1.4;
                opacity: 0;
                transform: translateY(8px);
                transition: opacity 280ms cubic-bezier(0.23, 1, 0.32, 1), transform 280ms cubic-bezier(0.23, 1, 0.32, 1);
            }
            #agente3dLabTeaser.teaser-show {
                opacity: 1;
                transform: translateY(0);
            }
            @keyframes pgFadeUp {
                from { opacity: 0; transform: translateY(6px); }
                to { opacity: 1; transform: translateY(0); }
            }
            @keyframes pgDotBounce {
                0%, 80%, 100% { transform: translateY(0); opacity: 0.45; }
                40% { transform: translateY(-3px); opacity: 1; }
            }
            .pg-story-enter {
                animation: pgFadeUp 260ms cubic-bezier(0.23, 1, 0.32, 1);
            }
            .pg-dot {
                width: 6px;
                height: 6px;
                border-radius: 9999px;
                background: #15803d;
                display: inline-block;
                animation: pgDotBounce 900ms infinite ease-in-out;
            }
            .pg-dot-2 { animation-delay: 140ms; }
            .pg-dot-3 { animation-delay: 280ms; }
            @keyframes pgBeadMove {
                0% { transform: translateX(-14px); opacity: 0; }
                20% { opacity: 1; }
                80% { opacity: 1; }
                100% { transform: translateX(14px); opacity: 0; }
            }
            .pg-flow-bead {
                animation: pgBeadMove 700ms ease-in-out infinite;
            }
            @keyframes pgRadarSweep {
                0% { transform: translate(-50%, -50%) scale(0.12); opacity: 0.85; }
                100% { transform: translate(-50%, -50%) scale(1.65); opacity: 0; }
            }
            .pg-radar-sweep {
                position: absolute;
                left: 50%;
                top: 50%;
                width: 420px;
                height: 420px;
                border-radius: 9999px;
                border: 2px solid #ea580c;
                background: radial-gradient(circle, rgba(234, 88, 12, 0.14) 0%, rgba(234, 88, 12, 0) 68%);
                pointer-events: none;
                z-index: 15;
                animation: pgRadarSweep 620ms cubic-bezier(0.23, 1, 0.32, 1) forwards;
            }
            @keyframes pgPinPop {
                from { opacity: 0; transform: translate(-50%, -115%) scale(0.7); }
                to { opacity: 1; transform: translate(-50%, -100%) scale(1); }
            }
            .pg-pin-pop {
                animation: pgPinPop 320ms cubic-bezier(0.23, 1, 0.32, 1) both;
            }
            @keyframes pgWaveBar {
                0%, 100% { transform: scaleY(0.35); }
                50% { transform: scaleY(1); }
            }
            .pg-mentor-avatar {
                position: relative;
                width: 34px;
                height: 34px;
                border-radius: 9999px;
                background: linear-gradient(135deg, #10b981 0%, #047857 100%);
                color: #ffffff;
                display: inline-flex;
                align-items: center;
                justify-content: center;
                font-size: 13px;
                font-weight: 800;
                flex-shrink: 0;
                box-shadow: inset 0 1px 0 rgba(255,255,255,0.35);
            }
            .pg-mentor-avatar.is-speaking {
                box-shadow: 0 0 0 2px rgba(234, 88, 12, 0.65), inset 0 1px 0 rgba(255,255,255,0.35);
            }
            .pg-mentor-bars {
                display: none;
                align-items: center;
                gap: 2px;
                height: 12px;
            }
            .pg-mentor-avatar.is-speaking .pg-mentor-initial { display: none; }
            .pg-mentor-avatar.is-speaking .pg-mentor-bars { display: inline-flex; }
            .pg-mentor-bars i {
                display: block;
                width: 2.5px;
                height: 12px;
                border-radius: 9999px;
                background: #ffffff;
                transform-origin: center;
                animation: pgWaveBar 650ms ease-in-out infinite;
            }
            .pg-mentor-bars i:nth-child(2) { animation-delay: 150ms; }
            .pg-mentor-bars i:nth-child(3) { animation-delay: 300ms; }
            @media (prefers-reduced-motion: reduce) {
                #agente3dLabOverlay,
                .lab-modal-card,
                #agente3dLabLauncher,
                #agente3dLabTeaser,
                .pg-story-enter,
                .pg-dot,
                .pg-flow-bead,
                .pg-radar-sweep,
                .pg-pin-pop,
                .pg-mentor-bars i {
                    transition: none !important;
                    animation: none !important;
                }
            }
        `;
        document.head.appendChild(style);
    }

    // Motor leve de partículas ambientais no backdrop do popup (inspirado na abertura de Ano Novo)
    const labSparks = [];

    function spawnLabSparkBurst(x, y, count) {
        if (prefersReducedMotion()) return;
        const colors = ['#ea580c', '#10b981', '#fbbf24', '#38bdf8', '#ffffff'];
        const total = count || 26;
        const baseColor = colors[Math.floor(Math.random() * colors.length)];
        for (let i = 0; i < total; i++) {
            const angle = (Math.PI * 2 * i) / total + (Math.random() - 0.5) * 0.25;
            const speed = 1.8 + Math.random() * 4.2;
            labSparks.push({
                x,
                y,
                px: x,
                py: y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                alpha: 0.95,
                decay: 0.018 + Math.random() * 0.015,
                color: i % 3 === 0 ? '#ffffff' : baseColor,
                width: 1.2 + Math.random() * 1.1
            });
        }
    }

    function stopLabCanvas() {
        if (labRafId) {
            cancelAnimationFrame(labRafId);
            labRafId = null;
        }
        if (labResizeHandler) {
            window.removeEventListener('resize', labResizeHandler);
            labResizeHandler = null;
        }
        labSparks.length = 0;
    }

    function startLabCanvas() {
        stopLabCanvas();
        if (prefersReducedMotion()) return;
        const canvas = document.getElementById('agente3dLabCanvas');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        let width = window.innerWidth;
        let height = window.innerHeight;

        const nodeColors = ['#ea580c', '#10b981', '#fbbf24', '#38bdf8'];
        const nodeCount = width < 640 ? 24 : 42;
        const nodes = Array.from({ length: nodeCount }, (_, idx) => ({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - 0.5) * 0.45,
            vy: (Math.random() - 0.5) * 0.45,
            r: 1.3 + Math.random() * 1.6,
            color: nodeColors[idx % nodeColors.length]
        }));

        function resize() {
            width = window.innerWidth;
            height = window.innerHeight;
            canvas.width = Math.floor(width * dpr);
            canvas.height = Math.floor(height * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }

        resize();
        labResizeHandler = resize;
        window.addEventListener('resize', labResizeHandler);

        // Salva discreta de boas-vindas nas bordas ao abrir o popup
        spawnLabSparkBurst(width * 0.14, height * 0.22, 22);
        setTimeout(() => labOverlayOpen && spawnLabSparkBurst(width * 0.86, height * 0.24, 22), 180);

        function tick() {
            if (!labOverlayOpen) return;
            ctx.clearRect(0, 0, width, height);

            // Nós flutuantes e conexões sutis estilo rede neural / automação
            for (let i = 0; i < nodes.length; i++) {
                const n = nodes[i];
                n.x += n.vx;
                n.y += n.vy;
                if (n.x < 0 || n.x > width) n.vx *= -1;
                if (n.y < 0 || n.y > height) n.vy *= -1;

                for (let j = i + 1; j < nodes.length; j++) {
                    const m = nodes[j];
                    const dx = n.x - m.x;
                    const dy = n.y - m.y;
                    const dist = Math.hypot(dx, dy);
                    if (dist < 135) {
                        ctx.beginPath();
                        ctx.moveTo(n.x, n.y);
                        ctx.lineTo(m.x, m.y);
                        ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
                        ctx.lineWidth = 0.8;
                        ctx.globalAlpha = (1 - dist / 135) * 0.85;
                        ctx.stroke();
                    }
                }

                ctx.beginPath();
                ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
                ctx.fillStyle = n.color;
                ctx.globalAlpha = 0.55;
                ctx.fill();
            }

            // Faíscas temporárias de entrada / interação
            ctx.lineCap = 'round';
            for (let i = labSparks.length - 1; i >= 0; i--) {
                const s = labSparks[i];
                s.px = s.x;
                s.py = s.y;
                s.vx *= 0.96;
                s.vy *= 0.96;
                s.vy += 0.035;
                s.x += s.vx;
                s.y += s.vy;
                s.alpha -= s.decay;
                if (s.alpha <= 0) {
                    labSparks.splice(i, 1);
                    continue;
                }
                ctx.beginPath();
                ctx.moveTo(s.px, s.py);
                ctx.lineTo(s.x, s.y);
                ctx.strokeStyle = s.color;
                ctx.lineWidth = s.width;
                ctx.globalAlpha = s.alpha;
                ctx.stroke();
            }
            ctx.globalAlpha = 1;

            labRafId = requestAnimationFrame(tick);
        }

        labRafId = requestAnimationFrame(tick);
    }

    function ensureLabPopup() {
        if (document.getElementById('agente3dLabOverlay')) return;
        injectLabPopupStyles();

        const overlay = document.createElement('div');
        overlay.id = 'agente3dLabOverlay';
        overlay.className = 'lab-hidden';
        overlay.setAttribute('role', 'dialog');
        overlay.setAttribute('aria-modal', 'true');
        overlay.setAttribute('aria-labelledby', 'livePlaygroundHeading');

        overlay.innerHTML = `
            <canvas id="agente3dLabCanvas" aria-hidden="true"></canvas>
            <div class="lab-modal-card modal-scroll-contain">
                <!-- Barra Superior do Popup Flutuante (leve e acolhedora) -->
                <div class="sticky top-0 z-40 px-4 sm:px-6 py-3 border-b border-white/10 bg-[#0b0d11]/95 backdrop-blur-md flex items-center justify-between gap-3">
                    <div class="min-w-0">
                        <div class="inline-flex items-center gap-2">
                            <span class="w-1.5 h-1.5 rounded-full bg-brandOrange shrink-0" aria-hidden="true"></span>
                            <span class="mono-label text-[10px] text-emerald-400 truncate">Playground Agente3D · Sem cadastro</span>
                        </div>
                        <h2 id="livePlaygroundHeading" class="text-base sm:text-xl font-extrabold tracking-[-0.02em] text-white leading-tight">
                            Experimente no <span class="text-brandOrange">seu negócio</span> em 15 segundos.
                        </h2>
                    </div>
                    <div class="flex items-center gap-2 shrink-0">
                        <button type="button" id="labMissionOpenBtn" class="btn-tactile hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 font-mono text-[11px] text-orange-300 hover:text-orange-200 cursor-pointer transition-colors">
                            ${UI_ICONS.gift}
                            <span id="labMissionInlineStatus">Missão 0/3</span>
                        </button>
                        <button type="button" id="labModalCloseBtn" aria-label="Fechar Playground" class="btn-tactile w-9 h-9 rounded-xl border border-white/15 bg-white/[0.05] hover:bg-white/[0.12] text-zinc-200 flex items-center justify-center cursor-pointer transition-colors">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12"/></svg>
                        </button>
                    </div>
                </div>

                <!-- Corpo Enxuto e Guiado em 3 Passos -->
                <div class="p-3.5 sm:p-4 space-y-3">
                    <!-- Barra ÚNICA de busca + chips rápidos (elimina a busca duplicada) -->
                    <div class="rounded-[18px] bg-[#12161f] border border-white/10 p-3 space-y-2.5">
                        <form id="liveAiPersonalizeForm" class="grid grid-cols-1 sm:grid-cols-12 gap-2">
                            <div class="sm:col-span-6">
                                <label for="liveAiPersonalizeInput" class="sr-only">Qual é o seu negócio</label>
                                <input
                                    type="text"
                                    id="liveAiPersonalizeInput"
                                    autocomplete="off"
                                    placeholder="Seu negócio (ex: vender perfumes, clínica, oficina…)"
                                    class="w-full px-3.5 py-2.5 rounded-xl bg-[#0b0d11] border border-white/12 text-base sm:text-[13px] text-white placeholder:text-zinc-500 focus:border-brandOrange"
                                >
                            </div>
                            <div class="sm:col-span-3">
                                <label for="liveAiCidadeInput" class="sr-only">Cidade (opcional)</label>
                                <input
                                    type="text"
                                    id="liveAiCidadeInput"
                                    autocomplete="off"
                                    placeholder="Cidade (opcional)"
                                    class="w-full px-3.5 py-2.5 rounded-xl bg-[#0b0d11] border border-white/12 text-base sm:text-[13px] text-white placeholder:text-zinc-500 focus:border-brandOrange"
                                >
                            </div>
                            <div class="sm:col-span-3">
                                <button type="submit" class="btn-tactile w-full h-full min-h-[42px] px-4 py-2 rounded-xl bg-brandOrange hover:bg-brandOrangeDark text-white font-bold text-xs sm:text-[13px] inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer">
                                    ${UI_ICONS.search}
                                    <span>Simular agora</span>
                                </button>
                            </div>
                        </form>

                        <div class="flex flex-wrap items-center justify-between gap-2">
                            <div class="flex flex-wrap items-center gap-1.5">
                                <span class="text-[11px] text-zinc-500 mr-0.5">Exemplos:</span>
                                <button type="button" data-live-preset="Perfumaria em Salvador" class="px-2.5 py-1 rounded-full bg-[#0b0d11] hover:bg-white/[0.08] border border-white/10 text-[11px] font-medium text-zinc-300 transition-colors cursor-pointer">Perfumaria</button>
                                <button type="button" data-live-preset="Clínica odontológica em Salvador" class="px-2.5 py-1 rounded-full bg-[#0b0d11] hover:bg-white/[0.08] border border-white/10 text-[11px] font-medium text-zinc-300 transition-colors cursor-pointer">Clínica</button>
                                <button type="button" data-live-preset="Marmoraria em Jacobina" class="px-2.5 py-1 rounded-full bg-[#0b0d11] hover:bg-white/[0.08] border border-white/10 text-[11px] font-medium text-zinc-300 transition-colors cursor-pointer">Marmoraria</button>
                                <button type="button" data-live-preset="Escritório de advocacia em Feira de Santana" class="px-2.5 py-1 rounded-full bg-[#0b0d11] hover:bg-white/[0.08] border border-white/10 text-[11px] font-medium text-zinc-300 transition-colors cursor-pointer">Advocacia</button>
                                <button type="button" data-live-preset="Aprender n8n e IA do zero" class="px-2.5 py-1 rounded-full bg-[#0b0d11] hover:bg-white/[0.08] border border-white/10 text-[11px] font-medium text-zinc-300 transition-colors cursor-pointer">Aprender IA</button>
                            </div>
                            <div id="labModalPersonaBanner" class="hidden inline-flex items-center gap-2 text-[11px] text-emerald-300 max-w-full">
                                <span class="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" aria-hidden="true"></span>
                                <p id="labModalPersonaBannerText" class="truncate text-zinc-300"></p>
                                <button type="button" id="labModalPersonaResetBtn" class="text-[11px] font-semibold text-zinc-400 hover:text-white underline underline-offset-2 cursor-pointer whitespace-nowrap">
                                    restaurar
                                </button>
                            </div>
                        </div>
                    </div>

                    <!-- Stepper Numerado Guiado (3 passos claros) -->
                    <div class="space-y-3">
                        <div class="flex items-center justify-between gap-2 pb-2.5 border-b border-white/[0.08] overflow-x-auto">
                            <div class="flex items-center gap-2" role="tablist" aria-label="Passos da experiência Agente3D">
                                <button type="button" role="tab" aria-selected="true" data-pg-tab="garimpo" class="btn-tactile px-3.5 py-2 rounded-xl bg-white text-zinc-950 font-bold text-xs sm:text-[13px] cursor-pointer transition-colors whitespace-nowrap inline-flex items-center gap-2">
                                    <span class="font-mono text-[11px] opacity-65 tabular-nums">01</span>
                                    <span>Mapa de Clientes</span>
                                </button>
                                <button type="button" role="tab" aria-selected="false" data-pg-tab="fluxo" class="btn-tactile px-3.5 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-zinc-300 border border-white/10 font-medium text-xs sm:text-[13px] cursor-pointer transition-colors whitespace-nowrap inline-flex items-center gap-2">
                                    <span class="font-mono text-[11px] opacity-65 tabular-nums">02</span>
                                    <span>Monte sua Automação</span>
                                </button>
                                <button type="button" role="tab" aria-selected="false" data-pg-tab="chatwoot" class="btn-tactile px-3.5 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-zinc-300 border border-white/10 font-medium text-xs sm:text-[13px] cursor-pointer transition-colors whitespace-nowrap inline-flex items-center gap-2">
                                    <span class="font-mono text-[11px] opacity-65 tabular-nums">03</span>
                                    <span>Noite no WhatsApp</span>
                                </button>
                            </div>
                            <button type="button" id="labMissionOpenMobileBtn" class="sm:hidden inline-flex items-center gap-1 font-mono text-[11px] text-orange-300 whitespace-nowrap cursor-pointer">
                                ${UI_ICONS.gift}
                                <span>Missão</span>
                            </button>
                        </div>

                        <!-- Mentora Clara — Guia Humanizada com Voz Natural pt-BR -->
                        <div id="pgMentorBar" class="rounded-[14px] bg-white/[0.03] border border-white/10 px-3 py-2 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2.5">
                            <div id="pgMentorBody" class="flex items-center gap-2.5 min-w-0 flex-1">
                                <span id="pgMentorAvatar" class="pg-mentor-avatar" aria-hidden="true">
                                    <span id="pgMentorInitial" class="pg-mentor-initial">C</span>
                                    <span class="pg-mentor-bars"><i></i><i></i><i></i></span>
                                </span>
                                <div class="min-w-0 flex-1">
                                    <div class="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                                        <span id="pgMentorName" class="text-[11px] font-bold text-emerald-300 tracking-wide">Clara · Guia IA</span>
                                        <button type="button" id="pgMentorVoiceBtn" class="text-[10.5px] font-medium text-zinc-400 hover:text-zinc-200 underline underline-offset-2 cursor-pointer">Voz: Clara</button>
                                    </div>
                                    <p id="pgMentorText" class="text-[12px] text-zinc-200 leading-snug mt-0.5"></p>
                                </div>
                            </div>
                            <div class="flex items-center gap-1.5 shrink-0 ml-auto">
                                <button type="button" id="pgMentorPlayBtn" class="btn-tactile px-2.5 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/35 text-emerald-200 text-[11px] font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap">
                                    ${UI_ICONS.play}<span>Ouvir</span>
                                </button>
                                <button type="button" id="pgMentorAutoBtn" aria-pressed="false" aria-label="Alternar narração automática" title="Ativar narração automática ao navegar" class="btn-tactile w-8 h-8 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-zinc-400 flex items-center justify-center cursor-pointer transition-colors">
                                    ${UI_ICONS.volumeOff}
                                </button>
                                <button type="button" id="pgMentorToggleBtn" aria-expanded="true" class="text-[11px] text-zinc-500 hover:text-zinc-300 px-1.5 py-1 cursor-pointer whitespace-nowrap">Ocultar</button>
                            </div>
                        </div>

                        <!-- Palco Dinâmico do Playground -->
                        <div id="livePlaygroundStage" aria-live="polite"></div>
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(overlay);

        // Eventos do popup
        const closeBtn = document.getElementById('labModalCloseBtn');
        if (closeBtn) closeBtn.addEventListener('click', closePlaygroundModal);

        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) {
                closePlaygroundModal();
            }
        });

        const aiForm = document.getElementById('liveAiPersonalizeForm');
        const aiInput = document.getElementById('liveAiPersonalizeInput');
        const aiCidade = document.getElementById('liveAiCidadeInput');
        if (aiForm && aiInput) {
            aiForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const ramoTxt = aiInput.value.trim();
                const cidTxt = aiCidade ? aiCidade.value.trim() : '';
                const combined = cidTxt && !/\bem\b/i.test(ramoTxt) ? `${ramoTxt} em ${cidTxt}` : ramoTxt;
                handleLiveAiPrompt(combined);
            });
        }

        overlay.querySelectorAll('[data-live-preset]').forEach(btn => {
            btn.addEventListener('click', () => {
                const text = btn.getAttribute('data-live-preset') || '';
                const parsed = parseVisitorPrompt(text);
                if (aiInput) aiInput.value = parsed.ramo;
                if (aiCidade) aiCidade.value = parsed.cidade !== 'sua cidade' ? parsed.cidade : '';
                handleLiveAiPrompt(text);
            });
        });

        const modalResetBtn = document.getElementById('labModalPersonaResetBtn');
        if (modalResetBtn) {
            modalResetBtn.addEventListener('click', () => {
                restoreOriginalHero();
                if (aiInput) aiInput.value = '';
                if (aiCidade) aiCidade.value = '';
            });
        }

        overlay.querySelectorAll('[data-pg-tab]').forEach(btn => {
            btn.addEventListener('click', () => {
                activeTab = btn.getAttribute('data-pg-tab');
                renderPlaygroundStage();
                const clipMap = { garimpo: 'passo-1-mapa', fluxo: 'passo-2-automacao', chatwoot: 'passo-3-noite' };
                speakMentorClip(clipMap[activeTab] || 'passo-1-mapa', { dynamic: activeTab === 'garimpo' });
            });
        });

        bindMentorEvents();

        const labMissionBtn = document.getElementById('labMissionOpenBtn');
        if (labMissionBtn) labMissionBtn.addEventListener('click', openMissionModal);
        const labMissionMobileBtn = document.getElementById('labMissionOpenMobileBtn');
        if (labMissionMobileBtn) labMissionMobileBtn.addEventListener('click', openMissionModal);
    }

    function openPlaygroundModal(tabName) {
        ensureLabPopup();
        dismissLabTeaser(true);

        // Fecha o painel flutuante de triagem caso esteja aberto para não sobrepor o Laboratório
        const triagePanel = document.getElementById('janela-modal-3digitos');
        if (triagePanel) triagePanel.style.display = 'none';

        if (tabName && ['garimpo', 'fluxo', 'chatwoot'].includes(tabName)) {
            activeTab = tabName;
        }

        const overlay = document.getElementById('agente3dLabOverlay');
        if (!overlay) return;

        // Se já havia persona salva, garante que o banner interno também reflita
        try {
            const saved = JSON.parse(localStorage.getItem(PERSONA_KEY) || 'null');
            if (saved && saved.raw) {
                const aiInput = document.getElementById('liveAiPersonalizeInput');
                if (aiInput && !aiInput.value) aiInput.value = saved.raw;
                applyHeroPersonalization(currentPersona);
            }
        } catch (_) {}

        renderPlaygroundStage();
        renderMissionUI();
        if (!mentorState.hasPlayedWelcome) {
            mentorState.hasPlayedWelcome = true;
            speakMentorClip('boas-vindas');
        } else {
            updateMentorUI();
        }

        if (!labOverlayOpen) {
            labLastFocusedEl = document.activeElement;
            labPrevOverflow = document.body.style.overflow;
            document.body.style.overflow = 'hidden';
            labOverlayOpen = true;

            overlay.classList.remove('lab-hidden');
            requestAnimationFrame(() => {
                overlay.classList.add('lab-visible');
            });
            startLabCanvas();

            const closeBtn = document.getElementById('labModalCloseBtn');
            if (closeBtn) closeBtn.focus();
        }
    }

    function closePlaygroundModal() {
        if (!labOverlayOpen) return;
        labOverlayOpen = false;
        stopChaosTimer();
        clearFlowTimers();
        stopMentorSpeech();
        stopLabCanvas();
        document.body.style.overflow = labPrevOverflow;

        const overlay = document.getElementById('agente3dLabOverlay');
        if (overlay) {
            overlay.classList.remove('lab-visible');
            setTimeout(() => {
                if (!labOverlayOpen) overlay.classList.add('lab-hidden');
            }, 340);
        }

        if (labLastFocusedEl && typeof labLastFocusedEl.focus === 'function') {
            try { labLastFocusedEl.focus(); } catch (_) {}
        }
    }

    function dismissLabTeaser(persist) {
        const teaser = document.getElementById('agente3dLabTeaser');
        if (teaser) {
            teaser.classList.remove('teaser-show');
            setTimeout(() => teaser.remove(), 280);
        }
        if (persist) {
            try { sessionStorage.setItem(TEASER_DISMISSED_KEY, '1'); } catch (_) {}
        }
    }

    function createFloatingLauncher() {
        if (document.getElementById('agente3dLabLauncherWrap')) return;
        injectLabPopupStyles();

        const wrap = document.createElement('div');
        wrap.id = 'agente3dLabLauncherWrap';
        wrap.innerHTML = `
            <button type="button" id="agente3dLabLauncher" aria-label="Abrir Laboratório Interativo de IA da Agente3D" title="Testar nossa IA ao vivo sem cadastro">
                <span style="width:32px;height:32px;border-radius:9999px;background:linear-gradient(135deg,#ea580c,#f59e0b);color:#fff;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;" aria-hidden="true">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
                </span>
                <span style="display:flex;flex-direction:column;align-items:flex-start;line-height:1.15;text-align:left;">
                    <span class="mono-label" style="font-size:9px;color:#34d399;letter-spacing:0.12em;">TESTE AO VIVO</span>
                    <span style="font-size:12.5px;font-weight:800;color:#ffffff;">Laboratório IA</span>
                </span>
            </button>
        `;
        document.body.appendChild(wrap);

        const launcherBtn = document.getElementById('agente3dLabLauncher');
        if (launcherBtn) {
            launcherBtn.addEventListener('click', () => openPlaygroundModal());
        }

        // Convite flutuante sutil acima do botão (apenas 1x por sessão e somente após a abertura de Ano Novo fechar)
        let alreadyDismissed = false;
        try { alreadyDismissed = sessionStorage.getItem(TEASER_DISMISSED_KEY) === '1'; } catch (_) {}
        if (!alreadyDismissed) {
            const showTeaserWhenReady = () => {
                if (labOverlayOpen || document.getElementById('agente3dLabTeaser')) return;
                if (document.getElementById('agente3dNewYearOverlay')) {
                    setTimeout(showTeaserWhenReady, 1500);
                    return;
                }
                const teaser = document.createElement('div');
                teaser.id = 'agente3dLabTeaser';
                teaser.innerHTML = `
                    <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:8px;">
                        <button type="button" id="agente3dLabTeaserOpen" style="text-align:left;background:none;border:none;color:inherit;padding:0;cursor:pointer;">
                            <span class="mono-label" style="font-size:9px;color:#fbbf24;display:block;margin-bottom:2px;">NOVIDADE INTERATIVA</span>
                            <strong style="color:#ffffff;font-weight:700;">Teste nossa IA no seu ramo</strong> em 15 segundos &rarr;
                        </button>
                        <button type="button" id="agente3dLabTeaserClose" aria-label="Dispensar convite do Laboratório" style="background:none;border:none;color:#a1a1aa;font-size:15px;line-height:1;padding:0 2px;cursor:pointer;">&times;</button>
                    </div>
                `;
                wrap.insertBefore(teaser, launcherBtn);
                requestAnimationFrame(() => teaser.classList.add('teaser-show'));

                const openT = document.getElementById('agente3dLabTeaserOpen');
                if (openT) openT.addEventListener('click', () => openPlaygroundModal());
                const closeT = document.getElementById('agente3dLabTeaserClose');
                if (closeT) closeT.addEventListener('click', () => dismissLabTeaser(true));
            };
            setTimeout(showTeaserWhenReady, 2600);
        }
    }

    // =========================================================================
    // 5. INICIALIZAÇÃO & LISTENERS GLOBAIS
    // =========================================================================
    function handleLiveAiPrompt(promptText) {
        const clean = String(promptText || '').trim();
        if (!clean) return;

        currentPersona = parseVisitorPrompt(clean);
        selectedLeadIdx = 0;
        mapFilterMode = 'all';
        if (!labOverlayOpen) {
            activeTab = currentPersona.segment.recommendedMode || 'garimpo';
        }

        try {
            localStorage.setItem(PERSONA_KEY, JSON.stringify({
                raw: currentPersona.raw,
                ramo: currentPersona.ramo,
                cidade: currentPersona.cidade,
                segmentId: currentPersona.segment.id
            }));
        } catch (_) {}

        applyHeroPersonalization(currentPersona);

        if (activeTab === 'garimpo' && !prefersReducedMotion()) {
            const myNonce = ++mapScanNonce;
            mapScanning = true;
            renderPlaygroundStage();
            setTimeout(() => {
                if (myNonce !== mapScanNonce) return;
                mapScanning = false;
                if (activeTab === 'garimpo' && labOverlayOpen) {
                    renderPlaygroundStage();
                    speakMentorClip('passo-1-mapa', { dynamic: true });
                }
            }, 680);
        } else {
            mapScanning = false;
            renderPlaygroundStage();
            speakMentorClip('passo-1-mapa', { dynamic: true });
        }
        completeMission('personalize');
    }

    function init() {
        // Evita rodar em páginas administrativas/restritas
        if (!document.getElementById('heroTitle')) return;

        // Pré-carrega lista de vozes naturais pt-BR do navegador
        if (window.speechSynthesis && typeof window.speechSynthesis.getVoices === 'function') {
            try {
                window.speechSynthesis.getVoices();
                window.speechSynthesis.addEventListener('voiceschanged', () => {
                    pickNaturalPtBrVoice();
                });
            } catch (_) {}
        }

        createFloatingLauncher();

        // Restaura persona salva (se o visitante voltou)
        try {
            const saved = JSON.parse(localStorage.getItem(PERSONA_KEY) || 'null');
            if (saved && saved.raw) {
                currentPersona = parseVisitorPrompt(saved.raw);
                if (saved.ramo) currentPersona.ramo = saved.ramo;
                if (saved.cidade) currentPersona.cidade = saved.cidade;
                applyHeroPersonalization(currentPersona);
            }
        } catch (_) {}

        // Botão de restaurar texto original da Hero (banner da barra superior)
        const resetBtn = document.getElementById('livePersonaResetBtn');
        if (resetBtn) {
            resetBtn.addEventListener('click', () => {
                restoreOriginalHero();
                const aiInput = document.getElementById('liveAiPersonalizeInput');
                if (aiInput) aiInput.value = '';
            });
        }

        // Botão da Missão Surpresa na barra superior
        const missionPill = document.getElementById('missionPillBtn');
        if (missionPill) missionPill.addEventListener('click', openMissionModal);

        // Tecla Escape fecha o popup do Laboratório (se o modal de Missão não estiver por cima)
        document.addEventListener('keydown', (e) => {
            if (e.key !== 'Escape' || !labOverlayOpen) return;
            const missionModal = document.getElementById('agente3dMissionModal');
            if (missionModal && !missionModal.classList.contains('hidden')) return;
            closePlaygroundModal();
        });

        // Qualquer elemento com [data-open-playground] abre o popup flutuante
        document.addEventListener('click', (e) => {
            const opener = e.target.closest('[data-open-playground]');
            if (opener) {
                e.preventDefault();
                const targetTab = opener.getAttribute('data-open-playground');
                openPlaygroundModal(targetTab);
                return;
            }
            // Escolheu um chip em "Seu Gosto" ou no Concierge
            if (e.target.closest('#adaptiveTasteChips button, #conciergeProfiles button')) {
                completeMission('personalize');
            }
            // Abriu matéria do blog, vídeo ou case de projeto
            if (e.target.closest('#blogFeaturedContainer, #blogGridContainer article, a[data-project]')) {
                completeMission('explore');
            }
        });

        // Detecção automática das missões ao dar play em vídeos do portal
        document.addEventListener('play', (e) => {
            if (e.target && e.target.tagName === 'VIDEO') {
                completeMission('explore');
            }
        }, true);

        renderMissionUI();

        // Suporte a abertura direta via URL (?lab=1, ?lab=garimpo, ?lab=fluxo, ?lab=chatwoot)
        const params = new URLSearchParams(window.location.search);
        const labParam = params.get('lab');
        if (labParam) {
            const openWhenClear = () => {
                if (document.getElementById('agente3dNewYearOverlay')) {
                    setTimeout(openWhenClear, 600);
                    return;
                }
                openPlaygroundModal(labParam === '1' ? 'garimpo' : labParam);
            };
            setTimeout(openWhenClear, 300);
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    window.Agente3DPlayground = {
        open: openPlaygroundModal,
        close: closePlaygroundModal,
        personalize: handleLiveAiPrompt,
        openMission: openMissionModal,
        completeMission
    };
})();
