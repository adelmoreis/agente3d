/**
 * Agente3D — Concierge Inteligente de Perfil e Roteamento Instantâneo
 * Identifica o perfil e o gargalo do visitante em 2 cliques ou 1 frase livre,
 * entrega a solução exata, persiste o perfil no retorno e prepara o handoff qualificado no WhatsApp.
 */
(function () {
    const STORAGE_KEY = 'agente3d_visitor_profile_v1';
    const OFFICIAL_WA = '5574998161911';

    const PROFILES = [
        {
            id: 'empresa',
            code: '01',
            label: 'Tenho empresa ou negócio',
            short: 'Para Empresas',
            desc: 'Organizar atendimento, gerar clientes ou automatizar processos.',
            goals: [
                { id: 'prospeccao', label: 'Quero atrair mais clientes B2B todos os dias' },
                { id: 'chatwoot', label: 'Meu WhatsApp está bagunçado e perco vendas' },
                { id: 'n8n_ops', label: 'Quero eliminar tarefas manuais e integrar sistemas' }
            ]
        },
        {
            id: 'sistema',
            code: '02',
            label: 'Preciso de um sistema sob medida',
            short: 'Sistemas & Portais',
            desc: 'Portal ou plataforma pronta para o meu segmento.',
            goals: [
                { id: 'clinica', label: 'Clínica / Saúde (agenda, prontuário e WhatsApp)' },
                { id: 'advocacia', label: 'Escritório de Advocacia (clientes + DataJud/CNJ)' },
                { id: 'rhinova', label: 'RH & Gestão de Pessoas (ponto e recrutamento)' },
                { id: 'ecommerce', label: 'Loja / Vitrine Virtual com pedido no WhatsApp' }
            ]
        },
        {
            id: 'aprender',
            code: '03',
            label: 'Quero aprender IA e automação',
            short: 'Academia Agente3D',
            desc: 'Treinamento prático em simuladores reais com mentores.',
            goals: [
                { id: 'curso_n8n', label: 'Dominar n8n e Agentes de IA na prática' },
                { id: 'curso_claude', label: 'Criar Agentes com o Claude sem programar' },
                { id: 'curso_vps', label: 'Subir e gerenciar meu próprio servidor VPS' },
                { id: 'curso_google', label: 'Dominar Apps do Google + IA (30 dias grátis)' }
            ]
        }
    ];

    const SOLUTIONS = {
        prospeccao: {
            profileId: 'empresa',
            heroKey: 'prospeccao-ativa',
            sectionId: '#consultoria',
            eyebrow: 'Recomendação B2B · Prospecção Ativa',
            title: 'Prospecção Ativa · Agente3D (Mapa + WhatsApp + Funil Kanban)',
            diagnosis: 'Você não precisa perder horas copiando telefones manualmente nem deixar leads esfriarem em vários celulares. Centralizamos a busca, a abordagem cadenciada e o funil comercial.',
            image: 'prospeccao-ativa-assets/atendimento.jpg',
            imageAlt: 'Tela real do Prospecção Ativa Agente3D',
            highlights: [
                'Busca automática de até 160 empresas por ramo e cidade no mapa',
                'Envio cadenciado com limite diário, lembrete 48h e controle LGPD',
                'Inbox única com apoio de IA revisável e Funil Kanban até o fechamento'
            ],
            roadmap: [
                { step: 'Fase 01', title: 'Diagnóstico do seu ramo', text: 'Mapeamos cidades-alvo, público ideal e scripts de abordagem.' },
                { step: 'Fase 02', title: 'Implantação completa', text: 'Configuramos busca, WhatsApp, Chatwoot, IA revisável e Kanban.' },
                { step: 'Fase 03', title: 'Acompanhamento contínuo', text: 'Ajustes de cadência, relatórios de resposta e evolução das campanhas.' }
            ],
            primaryCta: { label: 'Conhecer solução completa', href: 'prospeccao-ativa.html', external: false },
            secondaryCta: { label: 'Assistir vídeo real (39s)', action: 'openVideo', videoId: 'prospeccao-ativa-empresas-agente3d' },
            freeResource: { label: 'Ver demonstração em vídeo (39s)', href: 'prospeccao-ativa.html#video-garimpo' },
            waSummary: 'Empresa buscando Prospecção Ativa B2B (Mapa + WhatsApp + Kanban + LGPD)'
        },
        chatwoot: {
            profileId: 'empresa',
            heroKey: 'prospeccao-ativa',
            sectionId: '#consultoria',
            eyebrow: 'Recomendação Operacional · Omnichannel',
            title: 'Implantação Chatwoot Omnichannel + Agente de IA 24h',
            diagnosis: 'Quando o atendimento fica espalhado em celulares, conversas somem e o cliente compra do concorrente que responde primeiro. Unificamos toda a equipe no mesmo número oficial.',
            image: 'assets/blog/thumb-garimpo-leads.jpg',
            imageAlt: 'Central de atendimento Chatwoot Omnichannel Agente3D',
            highlights: [
                'WhatsApp, Instagram Direct, Messenger e E-mail na mesma tela',
                'Filas por setor, histórico completo e métricas de tempo de resposta',
                'Agente de IA para triagem inicial e agendamento com transbordo humano'
            ],
            roadmap: [
                { step: 'Fase 01', title: 'Arquitetura de filas', text: 'Definimos departamentos, tags, horários e fluxo de atendimento.' },
                { step: 'Fase 02', title: 'Servidor dedicado + IA', text: 'Subimos seu Chatwoot em VPS própria com triagem automatizada.' },
                { step: 'Fase 03', title: 'Treinamento e suporte', text: 'Capacitamos sua equipe e evoluímos novas automações conforme cresce.' }
            ],
            primaryCta: { label: 'Abrir Livro Vivo gratuito', href: 'ebook-chatwoot-automacoes.html?unlocked=true', external: false },
            secondaryCta: { label: 'Ver seção de consultoria', href: '#consultoria', external: false },
            freeResource: { label: 'Livro Vivo: Domine o Chatwoot & IA', href: 'ebook-chatwoot-automacoes.html?unlocked=true' },
            waSummary: 'Empresa querendo organizar WhatsApp com Chatwoot Omnichannel + Agente de IA'
        },
        n8n_ops: {
            profileId: 'empresa',
            heroKey: 'curso-n8n',
            sectionId: '#consultoria',
            eyebrow: 'Recomendação Técnica · Engenharia n8n',
            title: 'Esteira de Automações Corporativas em n8n & APIs',
            diagnosis: 'Copiar dados entre planilhas, cobrar clientes manualmente e conferir agendas todo dia trava o crescimento. Criamos workflows monitorados que rodam 24/7 com tratamento de falhas.',
            image: 'curso-n8n-assets/capa-oficial.png',
            imageAlt: 'Engenharia de automações n8n Agente3D',
            highlights: [
                'Integração entre WhatsApp, ERP, CRM, Google Agenda, bancos e Pix/Cartão',
                'Re-tentativas automáticas, logs de auditoria e alertas em tempo real',
                'Infraestrutura sob seu controle em VPS dedicada sem mensalidades abusivas'
            ],
            roadmap: [
                { step: 'Fase 01', title: 'Mapeamento de gargalos', text: 'Identificamos quais processos manuais dão retorno mais rápido.' },
                { step: 'Fase 02', title: 'Construção dos fluxos', text: 'Desenvolvemos, testamos e blindamos cada workflow em produção.' },
                { step: 'Fase 03', title: 'Evolução contínua', text: 'Monitoramento e expansão de novas automações sob demanda.' }
            ],
            primaryCta: { label: 'Solicitar diagnóstico técnico', href: '#contato', external: false },
            secondaryCta: { label: 'Ver serviços de automação', href: '#consultoria', external: false },
            freeResource: { label: 'Enviar seu fluxo/arquivo para análise', href: '#contato' },
            waSummary: 'Empresa querendo automatizar processos e integrar sistemas com n8n e APIs'
        },
        clinica: {
            profileId: 'sistema',
            heroKey: 'clinica',
            sectionId: '#projetos',
            eyebrow: 'Solução por Setor · Saúde',
            title: 'MediClinic · Portal de Saúde, Agendamentos & WhatsApp IA',
            diagnosis: 'Clínicas perdem faturamento com faltas e demora na confirmação de horários. Entregamos um sistema limpo com agendamento inteligente e confirmação automática pelo WhatsApp.',
            image: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=800&q=80',
            imageAlt: 'Sistema MediClinic Agente3D',
            highlights: [
                'Agenda inteligente com confirmação e lembretes automáticos',
                'Gestão de pacientes, prontuário organizado e envio de exames',
                'Atendimento 24h por IA integrado à recepção humana'
            ],
            roadmap: [
                { step: 'Fase 01', title: 'Adaptação à clínica', text: 'Personalizamos especialidades, médicos e regras de agenda.' },
                { step: 'Fase 02', title: 'Integração WhatsApp', text: 'Conectamos confirmação automática e triagem de pacientes.' },
                { step: 'Fase 03', title: 'Operação assistida', text: 'Suporte contínuo e melhorias conforme a demanda da clínica.' }
            ],
            primaryCta: { label: 'Explorar case MediClinic', href: 'clinica.html', external: false },
            secondaryCta: { label: 'Ver todos os cases', href: '#projetos', external: false },
            freeResource: { label: 'Testar vitrine interativa MediClinic', href: 'clinica.html' },
            waSummary: 'Sistema sob medida para Clínica / Saúde (MediClinic + Agendamentos IA)'
        },
        advocacia: {
            profileId: 'sistema',
            heroKey: 'advogados',
            sectionId: '#projetos',
            eyebrow: 'Solução por Setor · Jurídico',
            title: 'Portal Advocacia · Área do Cliente, DataJud & Triagem IA',
            diagnosis: 'Responder todo dia "como está meu processo?" consome horas da equipe jurídica. Entregamos uma área do cliente com consulta DataJud/CNJ e triagem inicial automatizada.',
            image: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=800&q=80',
            imageAlt: 'Portal Advocacia Agente3D',
            highlights: [
                'Área do cliente multi-processos com andamento simplificado',
                'Sincronização DataJud/CNJ e alertas de movimentação',
                'Triagem documental automática antes da reunião com o advogado'
            ],
            roadmap: [
                { step: 'Fase 01', title: 'Identidade do escritório', text: 'Aplicamos marca, áreas de atuação e fluxo de triagem.' },
                { step: 'Fase 02', title: 'Automação e DataJud', text: 'Conectamos consultas e notificações automáticas aos clientes.' },
                { step: 'Fase 03', title: 'Suporte e evolução', text: 'Manutenção contínua e novos módulos jurídicos sob medida.' }
            ],
            primaryCta: { label: 'Explorar case Advocacia', href: 'advogados.html', external: false },
            secondaryCta: { label: 'Ver todos os cases', href: '#projetos', external: false },
            freeResource: { label: 'Ver demonstração do Portal Jurídico', href: 'advogados.html' },
            waSummary: 'Portal Jurídico sob medida com DataJud/CNJ e triagem por IA'
        },
        rhinova: {
            profileId: 'sistema',
            heroKey: 'rhinova',
            sectionId: '#projetos',
            eyebrow: 'Solução por Setor · RH & Pessoas',
            title: 'RHINOVA · Gestão Inteligente de Pessoas e Recrutamento',
            diagnosis: 'Planilhas soltas para recrutamento, ponto e comunicação interna geram retrabalho no RH. A plataforma RHINOVA centraliza o ciclo do colaborador em um painel moderno.',
            image: 'rhinova-assets/rh_consulting_team_1774645746761.png',
            imageAlt: 'Plataforma RHINOVA Agente3D',
            highlights: [
                'Pipeline de recrutamento e seleção estruturado',
                'Gestão de ponto eletrônico, equipe e comunicados internos',
                'Automação de triagem de currículos e entrevistas no WhatsApp'
            ],
            roadmap: [
                { step: 'Fase 01', title: 'Levantamento do RH', text: 'Alinhamos módulos de vagas, ponto e indicadores.' },
                { step: 'Fase 02', title: 'Implantação personalizada', text: 'Entregamos o portal pronto com identidade da empresa.' },
                { step: 'Fase 03', title: 'Evolução contínua', text: 'Novas integrações e suporte direto com nossa equipe.' }
            ],
            primaryCta: { label: 'Explorar case RHINOVA', href: 'rhinova.html', external: false },
            secondaryCta: { label: 'Ver todos os cases', href: '#projetos', external: false },
            freeResource: { label: 'Ver demonstração completa RHINOVA', href: 'rhinova.html' },
            waSummary: 'Plataforma de RH sob medida (RHINOVA — Recrutamento e Gestão de Pessoas)'
        },
        ecommerce: {
            profileId: 'sistema',
            heroKey: 'luke',
            sectionId: '#projetos',
            eyebrow: 'Solução por Setor · Varejo & E-commerce',
            title: 'Vitrine Virtual Inteligente + Pedido Direto no WhatsApp',
            diagnosis: 'Lojas perdem vendas quando o cliente precisa perguntar preço e tamanho foto por foto. Uma vitrine rápida com sacola inteligente fecha o pedido direto no seu WhatsApp.',
            image: 'https://images.unsplash.com/photo-1622290291468-a28f7a7dc6a8?auto=format&fit=crop&w=800&q=80',
            imageAlt: 'Vitrine Virtual Luke Stilo Kids Agente3D',
            highlights: [
                'Catálogo visual rápido no celular com filtros e variações',
                'Sacola inteligente que envia o pedido pronto no WhatsApp',
                'Painel simples para atualizar produtos, promoções e estoque'
            ],
            roadmap: [
                { step: 'Fase 01', title: 'Estrutura do catálogo', text: 'Organizamos categorias, banners e identidade da loja.' },
                { step: 'Fase 02', title: 'Vitrine + WhatsApp', text: 'Publicamos a loja otimizada para celular e conversão.' },
                { step: 'Fase 03', title: 'Escala com automação', text: 'Recuperação de carrinho e atendimento automatizado.' }
            ],
            primaryCta: { label: 'Explorar case Luke Kids', href: 'luke.html', external: false },
            secondaryCta: { label: 'Ver todos os cases', href: '#projetos', external: false },
            freeResource: { label: 'Testar vitrine virtual no navegador', href: 'luke.html' },
            waSummary: 'Vitrine Virtual / E-commerce sob medida integrado ao WhatsApp'
        },
        curso_n8n: {
            profileId: 'aprender',
            heroKey: 'curso-n8n',
            sectionId: '#cursos',
            eyebrow: 'Trilha Recomendada · Academia n8n',
            title: 'N8N Academia Agente3D (Simulador Real + 5 Mentores)',
            diagnosis: 'Assistir tutoriais soltos não faz o primeiro fluxo rodar. Aqui você pratica direto em um simulador fiel ao n8n real, com 5 mentores por voz e o tutor Capitão Webhook circulando onde você errou.',
            image: 'curso-n8n-assets/capa-oficial.png',
            imageAlt: 'Curso n8n Academia Agente3D',
            highlights: [
                '4 Mundos práticos + 2 trilhas (Aprender a ferramenta ou Automatizar negócio)',
                'Simulador real no navegador + Apostila Web clicável + Certificado',
                'Condição de lançamento: R$ 88,20 no Pix ou 6x de R$ 16,33'
            ],
            roadmap: [
                { step: 'Mundo 1–2', title: 'Base e decisões', text: 'Nodes, webhooks, filtros, IF/Switch e seus primeiros fluxos.' },
                { step: 'Mundo 3', title: 'Blindagem profissional', text: 'Tratamento de erros, loops, alertas e integrações de produção.' },
                { step: 'Mundo 4', title: 'Agentes de IA', text: 'Agentes com memória, saída estruturada, projeto final e certificado.' }
            ],
            primaryCta: { label: 'Ver página oficial do Curso n8n', href: 'https://curson8n.agente3d.net/pagina-de-vendas.html', external: true },
            secondaryCta: { label: 'Abrir Case & Detalhes', href: 'curso-n8n.html', external: false },
            freeResource: { label: 'Testar aula grátis de 3 min', href: 'https://curson8n.agente3d.net/pagina-de-vendas.html#demo' },
            waSummary: 'Interesse no Curso n8n Academia Agente3D (Simulador Real + 4 Mundos)'
        },
        curso_claude: {
            profileId: 'aprender',
            heroKey: 'curso-claude',
            sectionId: '#cursos',
            eyebrow: 'Trilha Recomendada · Claude & Agentes',
            title: 'Agentes com o Claude · Academia Agente3D (21 Aulas)',
            diagnosis: 'Quer criar agentes de IA úteis sem precisar virar programador? Treine em um simulador em tela cheia dominando Skills, Plugins, conectores e tarefas agendadas.',
            image: 'curso-claude-assets/simulador.webp',
            imageAlt: 'Curso Agentes com o Claude Academia Agente3D',
            highlights: [
                '3 Mundos e 21 aulas curtas com cenas animadas e mentor com voz',
                'Skills, Plugins, conectores, tarefas agendadas e Claude Duet',
                'Jogos práticos de segurança e certificado ao concluir'
            ],
            roadmap: [
                { step: 'Mundo 1', title: 'Fundamentos do Claude', text: 'Prompts estruturados, contexto e primeiros fluxos de trabalho.' },
                { step: 'Mundo 2', title: 'Skills e Plugins', text: 'Especialização do agente, conectores externos e rotinas.' },
                { step: 'Mundo 3', title: 'Agentes em produção', text: 'Automação segura, tarefas agendadas e certificação.' }
            ],
            primaryCta: { label: 'Acessar Agentes com o Claude', href: 'https://cursoclaude.agente3d.net', external: true },
            secondaryCta: { label: 'Ver detalhes do curso', href: 'curso-claude.html', external: false },
            freeResource: { label: 'Conhecer grade das 21 aulas', href: 'https://cursoclaude.agente3d.net/#dentro' },
            waSummary: 'Interesse no curso Agentes com o Claude (Academia Agente3D)'
        },
        curso_vps: {
            profileId: 'aprender',
            heroKey: 'curso-vps',
            sectionId: '#cursos',
            eyebrow: 'Trilha Recomendada · Infraestrutura',
            title: 'Curso VPS · Do Zero ao Servidor Próprio no Ar',
            diagnosis: 'Depender de plataformas caras trava suas margens. Aprenda passo a passo no simulador real a subir Hostinger, Coolify, GitHub, n8n, Chatwoot e pagamentos na sua própria VPS.',
            image: 'curso-vps-assets/simulador.jpg',
            imageAlt: 'Curso VPS Academia Agente3D',
            highlights: [
                '7 Mundos, 40 etapas e 17 treinos em simulador fiel às telas reais',
                'Hostinger, Docker, Coolify, domínio SSL, n8n e Mercado Pago',
                'Apostila interativa viva + certificado verificável'
            ],
            roadmap: [
                { step: 'Mundos 1–2', title: 'VPS e domínio SSL', text: 'Contratação, segurança básica e painel Coolify rodando.' },
                { step: 'Mundos 3–5', title: 'Apps em produção', text: 'Deploy contínuo com GitHub, n8n e Chatwoot no seu domínio.' },
                { step: 'Mundos 6–7', title: 'Escala e vendas', text: 'Pagamentos, monitoramento e certificação verificável.' }
            ],
            primaryCta: { label: 'Ver página oficial do Curso VPS', href: 'https://cursovps.agente3d.net/pagina-de-vendas.html', external: true },
            secondaryCta: { label: 'Ver case completo', href: 'curso-vps.html', external: false },
            freeResource: { label: 'Abrir Apostila Interativa VPS', href: 'https://cursovps.agente3d.net/apostila.html' },
            waSummary: 'Interesse no Curso VPS Academia Agente3D (7 Mundos + Simulador)'
        },
        curso_google: {
            profileId: 'aprender',
            heroKey: 'curso-google',
            sectionId: '#cursos',
            eyebrow: 'Campanha Especial · 30 Dias Grátis',
            title: 'Academia dos Apps do Google + Gemini & ChatGPT',
            diagnosis: 'Quer dominar as ferramentas digitais do dia a dia e a IA sem medo de clicar errado? Pratique em 7 simuladores guiados por voz — com módulo Começar do Zero e aula contra golpes.',
            image: 'curso-google-assets/capa-google.jpg',
            imageAlt: 'Academia dos Apps do Google 30 dias grátis',
            highlights: [
                '7 simuladores: Gmail, Drive, Agenda, Docs, Planilhas, Gemini e ChatGPT',
                'Professor ou professora guiando cada clique direto na tela',
                'Campanha ativa com 30 dias de acesso gratuito'
            ],
            roadmap: [
                { step: 'Semana 1', title: 'Base segura', text: 'Começar do zero, organização de contas e proteção contra golpes.' },
                { step: 'Semana 2', title: 'Produtividade Google', text: 'Gmail, Drive, Agenda, Docs e Planilhas na prática.' },
                { step: 'Semana 3–4', title: 'IA no dia a dia', text: 'Usando Gemini e ChatGPT para trabalhar e estudar mais rápido.' }
            ],
            primaryCta: { label: 'Acessar portal (30 dias grátis)', href: 'https://cursogoogle.agente3d.net/', external: true },
            secondaryCta: { label: 'Ver detalhes do curso', href: 'curso-google.html', external: false },
            freeResource: { label: 'Entrar na campanha 30 dias grátis', href: 'https://chat.whatsapp.com/BXueCNvKbQm1rUcSnqMHSl' },
            waSummary: 'Interesse na Academia dos Apps do Google + IA (Campanha 30 dias grátis)'
        }
    };

    // Detector de intenção por linguagem natural (PT-BR)
    const INTENT_RULES = [
        { key: 'prospeccao', patterns: ['prospect', 'garimp', 'captar cliente', 'vender mais', 'mais cliente', 'b2b', 'kanban', 'mapa', 'lead'] },
        { key: 'clinica', patterns: ['clinic', 'clínic', 'medic', 'médic', 'saude', 'saúde', 'paciente', 'prontuar', 'consulta', 'dentist', 'odont'] },
        { key: 'advocacia', patterns: ['advog', 'juridic', 'jurídic', 'processo', 'datajud', 'tribunal', 'escritorio', 'escritório', 'oab'] },
        { key: 'rhinova', patterns: ['rh', 'recurso humano', 'recrut', 'ponto', 'colaborador', 'curricul', 'currícul', 'vaga'] },
        { key: 'ecommerce', patterns: ['loja', 'ecommerce', 'e-commerce', 'catalog', 'catálog', 'moda', 'produto', 'varejo', 'sacola', 'roupa'] },
        { key: 'curso_claude', patterns: ['claude', 'skill', 'plugin', 'anthropic'] },
        { key: 'curso_vps', patterns: ['vps', 'servidor', 'coolify', 'docker', 'hostinger', 'hospedag'] },
        { key: 'curso_google', patterns: ['google', 'gmail', 'planilha', 'drive', 'agenda', 'gemini', 'chatgpt', 'golpe', 'iniciante', 'gratis', 'grátis'] },
        { key: 'curso_n8n', patterns: ['aprender n8n', 'curso n8n', 'curso de n8n', 'estudar', 'simulador', 'treinamento', 'aula', 'curso'] },
        { key: 'chatwoot', patterns: ['chatwoot', 'atendimento', 'omnichannel', 'whatsapp', 'instagram', 'equipe', 'inbox', 'fila', 'suporte'] },
        { key: 'n8n_ops', patterns: ['n8n', 'automatiz', 'automaç', 'fluxo', 'workflow', 'api', 'integr', 'erp', 'cobranca', 'cobrança', 'manual', 'agente', 'ia'] }
    ];

    function normalizeText(str) {
        return String(str || '')
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '');
    }

    function detectIntentFromText(rawText) {
        const clean = normalizeText(rawText).trim();
        if (!clean) return null;
        for (const rule of INTENT_RULES) {
            for (const p of rule.patterns) {
                if (clean.includes(normalizeText(p))) {
                    return rule.key;
                }
            }
        }
        return 'chatwoot';
    }

    function saveProfile(state) {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify({
                ...state,
                updatedAt: new Date().toISOString()
            }));
        } catch (_) {}
    }

    function loadProfile() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            return raw ? JSON.parse(raw) : null;
        } catch (_) {
            return null;
        }
    }

    function clearProfile() {
        try {
            localStorage.removeItem(STORAGE_KEY);
        } catch (_) {}
    }

    function buildWhatsAppUrl(solution, customNote) {
        const lines = [
            'Olá! Usei o Concierge Inteligente do portal Agente3D e cheguei a este plano:',
            `• Perfil/Solução: ${solution.waSummary}`
        ];
        if (customNote) {
            lines.push(`• O que eu escrevi: "${customNote}"`);
        }
        lines.push('Quero conversar sobre o próximo passo para o meu cenário.');
        return `https://wa.me/${OFFICIAL_WA}?text=${encodeURIComponent(lines.join('\n'))}`;
    }

    function syncHeroShowcase(heroKey) {
        if (!heroKey) return;
        const tabBtn = document.querySelector(`#heroShowcaseTabs button img[src*="${heroKey}"]`)?.closest('button');
        if (tabBtn) {
            tabBtn.click();
            return;
        }
        // Fallback: encontra pelo índice aproximado usando o título do botão
        const keyMap = {
            'prospeccao-ativa': 0,
            'curso-google': 1,
            'curso-claude': 2,
            'curso-n8n': 3,
            'curso-vps': 4,
            'rhinova': 5,
            'clinica': 6,
            'luke': 7,
            'advogados': 8
        };
        const idx = keyMap[heroKey];
        if (typeof idx === 'number') {
            const btn = document.querySelector(`#heroShowcaseTabs [data-hero-tab="${idx}"]`);
            if (btn) btn.click();
        }
    }

    function initSmartConcierge() {
        const root = document.getElementById('smartConciergeSection');
        if (!root) return;

        const profileButtonsEl = document.getElementById('conciergeProfiles');
        const goalsWrapEl = document.getElementById('conciergeGoalsWrap');
        const goalsListEl = document.getElementById('conciergeGoals');
        const resultEl = document.getElementById('conciergeResult');
        const intentForm = document.getElementById('conciergeIntentForm');
        const intentInput = document.getElementById('conciergeIntentInput');
        const returnBanner = document.getElementById('conciergeReturnBanner');
        const returnText = document.getElementById('conciergeReturnText');
        const returnOpenBtn = document.getElementById('conciergeReturnOpen');
        const returnResetBtn = document.getElementById('conciergeReturnReset');

        let activeProfileId = null;
        let activeSolutionKey = null;
        let lastCustomNote = '';

        function renderProfiles() {
            profileButtonsEl.innerHTML = PROFILES.map((p) => {
                const selected = p.id === activeProfileId;
                return `
                    <button type="button" data-profile-id="${p.id}" aria-pressed="${selected}" class="btn-tactile text-left p-4 rounded-xl border portal-transition-ui cursor-pointer ${
                        selected
                            ? 'bg-zinc-950 border-zinc-950 text-white'
                            : 'bg-white border-zinc-200 text-zinc-900 hover:border-zinc-400'
                    }">
                        <div class="flex items-center justify-between mb-1.5">
                            <span class="mono-label text-[10px] ${selected ? 'text-orange-400' : 'text-zinc-400'}">${p.code} · ${p.short}</span>
                            <span class="w-2 h-2 rounded-full ${selected ? 'bg-emerald-400' : 'bg-zinc-200'}" aria-hidden="true"></span>
                        </div>
                        <p class="font-bold text-sm leading-snug">${p.label}</p>
                        <p class="text-xs mt-1 leading-relaxed ${selected ? 'text-zinc-300' : 'text-zinc-500'}">${p.desc}</p>
                    </button>
                `;
            }).join('');

            profileButtonsEl.querySelectorAll('[data-profile-id]').forEach((btn) => {
                btn.addEventListener('click', () => {
                    activeProfileId = btn.getAttribute('data-profile-id');
                    lastCustomNote = '';
                    renderProfiles();
                    renderGoals();
                });
            });
        }

        function renderGoals() {
            const profile = PROFILES.find((p) => p.id === activeProfileId);
            if (!profile) {
                goalsWrapEl.classList.add('hidden');
                return;
            }
            goalsWrapEl.classList.remove('hidden');
            goalsListEl.innerHTML = profile.goals.map((g) => {
                const selected = g.id === activeSolutionKey;
                return `
                    <button type="button" data-goal-id="${g.id}" aria-pressed="${selected}" class="btn-tactile px-4 py-2.5 rounded-xl border text-left text-xs sm:text-sm font-semibold portal-transition-ui cursor-pointer ${
                        selected
                            ? 'bg-brandGreenDark border-brandGreenDark text-white'
                            : 'bg-[#faf9f6] border-zinc-200 text-zinc-800 hover:border-zinc-400 hover:bg-white'
                    }">
                        ${g.label}
                    </button>
                `;
            }).join('');

            goalsListEl.querySelectorAll('[data-goal-id]').forEach((btn) => {
                btn.addEventListener('click', () => {
                    const key = btn.getAttribute('data-goal-id');
                    selectSolution(key, '');
                });
            });
        }

        function renderResult(solutionKey, customNote) {
            const s = SOLUTIONS[solutionKey];
            if (!s) return;

            const waUrl = buildWhatsAppUrl(s, customNote);
            const primaryTarget = s.primaryCta.external ? 'target="_blank" rel="noopener noreferrer"' : '';
            const secondaryHtml = s.secondaryCta.action === 'openVideo'
                ? `<button type="button" onclick="if(typeof openBlogArticleModal==='function') openBlogArticleModal('${s.secondaryCta.videoId}')" class="btn-tactile px-4 py-2.5 bg-white hover:bg-zinc-100 text-zinc-800 border border-zinc-300 font-semibold text-xs sm:text-sm rounded-xl transition-colors cursor-pointer">${s.secondaryCta.label}</button>`
                : `<a href="${s.secondaryCta.href}" ${s.secondaryCta.external ? 'target="_blank" rel="noopener noreferrer"' : ''} class="btn-tactile px-4 py-2.5 bg-white hover:bg-zinc-100 text-zinc-800 border border-zinc-300 font-semibold text-xs sm:text-sm rounded-xl transition-colors">${s.secondaryCta.label}</a>`;

            const customNoteBanner = customNote
                ? `<div class="mb-4 px-3.5 py-2 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-950 font-medium">Perfil detectado a partir do que você escreveu: <strong>“${customNote.replace(/</g, '&lt;').replace(/>/g, '&gt;')}”</strong></div>`
                : '';

            resultEl.innerHTML = `
                <div class="rounded-2xl bg-white border border-zinc-200 beautiful-md overflow-hidden hero-stage-animate">
                    <div class="px-5 sm:px-6 py-3.5 bg-[#0b0d11] text-white flex flex-wrap items-center justify-between gap-3">
                        <div class="flex items-center gap-2">
                            <span class="w-2 h-2 rounded-full bg-emerald-400" aria-hidden="true"></span>
                            <span class="mono-label text-[10px] text-emerald-300">${s.eyebrow}</span>
                        </div>
                        <button type="button" id="conciergeChangeBtn" class="text-xs font-semibold text-zinc-300 hover:text-white underline underline-offset-4 cursor-pointer">
                            Trocar perfil
                        </button>
                    </div>

                    <div class="p-5 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
                        <div class="lg:col-span-7 space-y-4">
                            ${customNoteBanner}
                            <h3 class="text-xl sm:text-2xl font-extrabold text-zinc-950 tracking-[-0.02em] leading-snug">
                                ${s.title}
                            </h3>
                            <p class="text-sm sm:text-base text-zinc-600 leading-relaxed">
                                ${s.diagnosis}
                            </p>

                            <ul class="space-y-2 text-xs sm:text-sm text-zinc-700 pt-1">
                                ${s.highlights.map(item => `
                                    <li class="flex items-start gap-2">
                                        <span class="text-brandGreenDark font-bold mt-0.5" aria-hidden="true">✓</span>
                                        <span>${item}</span>
                                    </li>
                                `).join('')}
                            </ul>

                            <!-- Plano de Parceria Contínua em 3 Fases -->
                            <div class="pt-3">
                                <span class="mono-label text-[10px] text-zinc-400 block mb-2.5">Como entregamos e acompanhamos você</span>
                                <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                                    ${s.roadmap.map(r => `
                                        <div class="p-3 rounded-xl bg-[#faf9f6] border border-zinc-200">
                                            <span class="mono-label text-[10px] text-brandOrange">${r.step}</span>
                                            <p class="text-xs font-bold text-zinc-950 mt-1">${r.title}</p>
                                            <p class="text-[11px] text-zinc-600 leading-relaxed mt-0.5">${r.text}</p>
                                        </div>
                                    `).join('')}
                                </div>
                            </div>

                            <!-- Ações Diretas -->
                            <div class="pt-3 flex flex-wrap items-center gap-2.5">
                                <a href="${waUrl}" target="_blank" rel="noopener noreferrer" data-direct-wa="true" class="btn-tactile px-5 py-3 bg-zinc-950 hover:bg-zinc-800 text-white font-semibold text-xs sm:text-sm rounded-xl transition-colors inline-flex items-center gap-2">
                                    <span>Receber este plano no WhatsApp</span>
                                    <span aria-hidden="true">&rarr;</span>
                                </a>
                                <a href="${s.primaryCta.href}" ${primaryTarget} class="btn-tactile px-4 py-3 bg-brandOrange hover:bg-brandOrangeDark text-white font-semibold text-xs sm:text-sm rounded-xl transition-colors">
                                    ${s.primaryCta.label}
                                </a>
                                ${secondaryHtml}
                            </div>
                        </div>

                        <div class="lg:col-span-5 space-y-3">
                            <a href="${s.primaryCta.href}" ${primaryTarget} class="block rounded-xl overflow-hidden border border-zinc-200 bg-zinc-100 aspect-[16/10] group">
                                <img src="${s.image}" alt="${s.imageAlt}" loading="lazy" decoding="async" class="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.02]">
                            </a>
                            <div class="p-4 rounded-xl bg-[#faf9f6] border border-zinc-200 flex items-center justify-between gap-3">
                                <div>
                                    <span class="mono-label text-[10px] text-brandGreenDark">Atalho imediato para o seu perfil</span>
                                    <p class="text-xs font-bold text-zinc-900 mt-0.5">${s.freeResource.label}</p>
                                </div>
                                <a href="${s.freeResource.href}" ${s.freeResource.href.startsWith('http') ? 'target="_blank" rel="noopener noreferrer"' : ''} class="shrink-0 text-xs font-bold text-zinc-950 hover:text-brandOrange underline underline-offset-4">
                                    Abrir &rarr;
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            `;

            resultEl.classList.remove('hidden');

            const changeBtn = document.getElementById('conciergeChangeBtn');
            if (changeBtn) {
                changeBtn.addEventListener('click', () => {
                    resultEl.classList.add('hidden');
                    activeSolutionKey = null;
                    lastCustomNote = '';
                    clearProfile();
                    if (window.Agente3DPortal && typeof window.Agente3DPortal.applyTaste === 'function') {
                        window.Agente3DPortal.applyTaste('all', { focusMode: false, scrollToCurated: false });
                    }
                    if (returnBanner) returnBanner.classList.add('hidden');
                    renderProfiles();
                    renderGoals();
                    if (intentInput) intentInput.focus();
                });
            }
        }

        function selectSolution(solutionKey, customNote, skipScroll) {
            const s = SOLUTIONS[solutionKey];
            if (!s) return;
            activeProfileId = s.profileId;
            activeSolutionKey = solutionKey;
            lastCustomNote = customNote || '';

            saveProfile({
                profileId: activeProfileId,
                solutionKey: activeSolutionKey,
                customNote: lastCustomNote,
                title: s.title
            });

            renderProfiles();
            renderGoals();
            renderResult(solutionKey, lastCustomNote);
            if (window.Agente3DPortal && typeof window.Agente3DPortal.applyTaste === 'function') {
                const mappedTaste = window.Agente3DPortal.mapSolutionToTaste(solutionKey);
                window.Agente3DPortal.applyTaste(mappedTaste, { focusMode: true, scrollToCurated: false });
            }
            syncHeroShowcase(s.heroKey);

            if (!skipScroll) {
                resultEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }
        }

        // Busca por frase livre
        if (intentForm && intentInput) {
            intentForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const text = intentInput.value.trim();
                if (!text) {
                    intentInput.focus();
                    return;
                }
                const matchedKey = detectIntentFromText(text);
                selectSolution(matchedKey, text, false);
            });
        }

        // Botões de sugestão rápida no campo livre
        root.querySelectorAll('[data-quick-prompt]').forEach((btn) => {
            btn.addEventListener('click', () => {
                const promptText = btn.getAttribute('data-quick-prompt') || '';
                if (intentInput) intentInput.value = promptText;
                const matchedKey = detectIntentFromText(promptText);
                selectSolution(matchedKey, promptText, false);
            });
        });

        // Restaura perfil salvo caso o cliente esteja retornando ao portal
        const saved = loadProfile();
        if (saved && saved.solutionKey && SOLUTIONS[saved.solutionKey]) {
            activeProfileId = saved.profileId || SOLUTIONS[saved.solutionKey].profileId;
            activeSolutionKey = saved.solutionKey;
            lastCustomNote = saved.customNote || '';
            renderProfiles();
            renderGoals();
            renderResult(activeSolutionKey, lastCustomNote);
            syncHeroShowcase(SOLUTIONS[activeSolutionKey].heroKey);

            if (returnBanner && returnText) {
                returnText.textContent = `Portal adaptado para você: ${SOLUTIONS[activeSolutionKey].title}`;
                returnBanner.classList.remove('hidden');
            }
            if (returnOpenBtn) {
                returnOpenBtn.addEventListener('click', () => {
                    root.scrollIntoView({ behavior: 'smooth', block: 'start' });
                });
            }
            if (returnResetBtn) {
                returnResetBtn.addEventListener('click', () => {
                    clearProfile();
                    if (window.Agente3DPortal && typeof window.Agente3DPortal.applyTaste === 'function') {
                        window.Agente3DPortal.applyTaste('all', { focusMode: false, scrollToCurated: false });
                    }
                    activeProfileId = null;
                    activeSolutionKey = null;
                    lastCustomNote = '';
                    resultEl.classList.add('hidden');
                    returnBanner.classList.add('hidden');
                    renderProfiles();
                    renderGoals();
                });
            }
        } else {
            renderProfiles();
        }
    }

    document.addEventListener('DOMContentLoaded', initSmartConcierge);
})();
