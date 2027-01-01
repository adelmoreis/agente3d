/**
 * Agente3D — Motor de Portal Inteligente Adaptativo ("Seu Gosto")
 * - Permite ao visitante escolher seu gosto/interesse (1 ou mais temas)
 * - Adapta a Hero, reordena as seções reais da página e ativa o Modo Foco (oculta o que não interessa)
 * - Exibe Acesso Direto curado com botão "Salvar nos Favoritos" e gaveta pessoal com envio para o WhatsApp oficial
 * - Aprende silenciosamente com cliques do visitante para sugerir personalização no retorno
 */
(function () {
    const TASTE_STORAGE_KEY = 'agente3d_taste_state_v1';
    const FAVORITES_STORAGE_KEY = 'agente3d_favorites_v1';
    const BEHAVIOR_STORAGE_KEY = 'agente3d_behavior_scores_v1';
    const OFFICIAL_WA = '5574998161911';

    const TASTES = {
        all: {
            id: 'all',
            label: 'Tudo',
            short: 'Portal completo',
            sections: ['videoDestaque', 'consultoria', 'cursos', 'projetos', 'ebooks', 'blog'],
            heroKey: null
        },
        prospeccao: {
            id: 'prospeccao',
            label: 'Prospecção B2B',
            short: 'Prospecção & Vendas B2B',
            eyebrow: 'PORTAL ADAPTADO · PROSPECÇÃO B2B',
            heroTitleHtml: 'Encontre empresas no mapa e <span class="text-brandOrange">feche vendas no WhatsApp.</span>',
            heroDesc: 'Você escolheu foco em Prospecção B2B: filtramos o portal para mostrar nossa solução de busca por cidade, campanhas cadenciadas, IA revisável e funil Kanban.',
            heroCtaLabel: 'Quero prospectar clientes B2B',
            heroCtaWa: 'Olá! Adaptei o portal Agente3D para Prospecção B2B e quero conhecer a implantação para minha empresa.',
            heroKey: 'prospeccao-ativa',
            sections: ['videoDestaque', 'consultoria', 'blog']
        },
        whatsapp_ia: {
            id: 'whatsapp_ia',
            label: 'WhatsApp & IA',
            short: 'WhatsApp, Chatwoot & n8n',
            eyebrow: 'PORTAL ADAPTADO · WHATSAPP & AUTOMAÇÃO IA',
            heroTitleHtml: 'Centralize seu WhatsApp com <span class="text-brandOrange">Chatwoot e Agentes de IA.</span>',
            heroDesc: 'Filtramos o portal para automações corporativas: atendimento omnichannel em um número oficial, triagem 24h por IA e fluxos monitorados em n8n.',
            heroCtaLabel: 'Organizar meu WhatsApp com IA',
            heroCtaWa: 'Olá! Adaptei o portal Agente3D para WhatsApp & IA (Chatwoot/n8n) e quero conversar sobre implantação.',
            heroKey: 'prospeccao-ativa',
            sections: ['consultoria', 'videoDestaque', 'ebooks']
        },
        sistemas: {
            id: 'sistemas',
            label: 'Sistemas por Setor',
            short: 'Sistemas Sob Medida',
            eyebrow: 'PORTAL ADAPTADO · SISTEMAS SOB MEDIDA',
            heroTitleHtml: 'Plataformas prontas para <span class="text-brandOrange">saúde, jurídico, RH e varejo.</span>',
            heroDesc: 'Subimos nossa vitrine de sistemas reais em produção para você explorar direto o case do seu segmento sem rodar a página inteira.',
            heroCtaLabel: 'Quero um sistema para meu setor',
            heroCtaWa: 'Olá! Adaptei o portal Agente3D para Sistemas por Setor e quero conversar sobre um projeto sob medida.',
            heroKey: 'clinica',
            sections: ['projetos', 'consultoria']
        },
        cursos: {
            id: 'cursos',
            label: 'Cursos & Simuladores',
            short: 'Academia Agente3D',
            eyebrow: 'PORTAL ADAPTADO · ACADEMIA AGENTE3D',
            heroTitleHtml: 'Aprenda n8n, Claude, VPS e IA <span class="text-brandOrange">praticando em simuladores reais.</span>',
            heroDesc: 'Trouxemos a Academia Agente3D direto para o topo: treinamentos guiados por voz, simuladores fiéis às ferramentas reais e certificação.',
            heroCtaLabel: 'Tirar dúvida sobre os cursos',
            heroCtaWa: 'Olá! Adaptei o portal Agente3D para Cursos & Simuladores e quero ajuda para escolher minha trilha.',
            heroKey: 'curso-n8n',
            sections: ['cursos', 'videoDestaque', 'ebooks', 'blog']
        },
        gratis: {
            id: 'gratis',
            label: 'Materiais Grátis',
            short: 'Acessos & Guias Gratuitos',
            eyebrow: 'PORTAL ADAPTADO · ACESSOS GRATUITOS',
            heroTitleHtml: 'Comece hoje com <span class="text-brandOrange">simuladores, livros vivos e demos grátis.</span>',
            heroDesc: 'Separamos tudo o que você pode testar e ler gratuitamente agora mesmo: 30 dias grátis em Apps do Google + IA, Livro Vivo de Chatwoot e e-books completos.',
            heroCtaLabel: 'Quero orientação gratuita',
            heroCtaWa: 'Olá! Estou explorando os Materiais Gratuitos no portal Agente3D e quero saber qual melhor caminho para mim.',
            heroKey: 'curso-google',
            sections: ['videoDestaque', 'ebooks', 'cursos', 'blog']
        }
    };

    const CATALOG_ITEMS = [
        {
            id: 'item-prospeccao',
            tastes: ['prospeccao', 'whatsapp_ia'],
            tag: 'Solução B2B',
            title: 'Prospecção Ativa · Mapa + WhatsApp + Kanban',
            desc: 'Busque até 160 empresas por cidade, dispare com controle LGPD e feche no funil.',
            href: 'prospeccao-ativa.html',
            cta: 'Abrir solução'
        },
        {
            id: 'item-video-garimpo-dia',
            tastes: ['prospeccao', 'gratis'],
            tag: 'Novo Vídeo B2B',
            title: 'Garimpo de Clientes: Um Dia de Trabalho na Prática',
            desc: 'Veja a rotina real do garimpo no mapa até o fechamento no WhatsApp e Kanban.',
            action: 'openVideo',
            videoId: 'garimpo-um-dia-de-trabalho',
            href: '#videoDestaque',
            cta: 'Assistir vídeo'
        },
        {
            id: 'item-video-vps-animado',
            tastes: ['cursos', 'gratis'],
            tag: 'Vídeo Animado',
            title: 'O que é VPS? Explicação Animada do Servidor Próprio',
            desc: 'Entenda de forma visual como funciona uma VPS para rodar n8n, Chatwoot e sistemas.',
            action: 'openVideo',
            videoId: 'o-que-e-vps-animado',
            href: '#videoDestaque',
            cta: 'Assistir animação'
        },
        {
            id: 'item-demo-video',
            tastes: ['prospeccao', 'gratis'],
            tag: 'Vídeo 39s',
            title: 'Demonstração Real: Garimpo Automático B2B',
            desc: 'Veja em 39 segundos o filtro por cidade e atendimento integrado rodando de verdade.',
            action: 'openVideo',
            videoId: 'prospeccao-ativa-empresas-agente3d',
            href: 'prospeccao-ativa.html#video-garimpo',
            cta: 'Assistir vídeo'
        },
        {
            id: 'item-chatwoot-livro',
            tastes: ['whatsapp_ia', 'gratis'],
            tag: 'Livro Vivo Grátis',
            title: 'Domine o Chatwoot Omnichannel & Agentes IA',
            desc: 'Guia interativo gratuito para centralizar WhatsApp, Instagram e filas com IA 24h.',
            href: 'ebook-chatwoot-automacoes.html?unlocked=true',
            cta: 'Ler agora'
        },
        {
            id: 'item-consultoria-n8n',
            tastes: ['whatsapp_ia', 'prospeccao'],
            tag: 'Implantação',
            title: 'Esteira de Automações n8n, APIs & Chatwoot',
            desc: 'Integramos CRM, financeiro, agenda e WhatsApp na sua própria infraestrutura VPS.',
            href: '#consultoria',
            cta: 'Ver consultoria'
        },
        {
            id: 'item-clinica',
            tastes: ['sistemas'],
            tag: 'Saúde',
            title: 'MediClinic · Clínicas, Agenda & WhatsApp IA',
            desc: 'Prontuário organizado, exames e confirmação automática de consultas.',
            href: 'clinica.html',
            cta: 'Ver case'
        },
        {
            id: 'item-advocacia',
            tastes: ['sistemas'],
            tag: 'Jurídico',
            title: 'Portal Advocacia · Área do Cliente & DataJud',
            desc: 'Andamento de processos sincronizado com CNJ e triagem inicial por IA.',
            href: 'advogados.html',
            cta: 'Ver case'
        },
        {
            id: 'item-rhinova',
            tastes: ['sistemas'],
            tag: 'RH & Pessoas',
            title: 'RHINOVA · Gestão de Pessoas & Recrutamento',
            desc: 'Ponto facial, gestão de vagas Kanban e portal do colaborador.',
            href: 'rhinova.html',
            cta: 'Ver case'
        },
        {
            id: 'item-luke',
            tastes: ['sistemas'],
            tag: 'Varejo',
            title: 'Vitrine Virtual + Pedido Direto no WhatsApp',
            desc: 'Catálogo rápido no celular com sacola inteligente que fecha o pedido no WhatsApp.',
            href: 'luke.html',
            cta: 'Ver case'
        },
        {
            id: 'item-curso-n8n',
            tastes: ['cursos'],
            tag: 'Simulador n8n',
            title: 'Curso n8n · 4 Mundos + 5 Mentores por Voz',
            desc: 'Pratique em um simulador fiel ao n8n real com tutor visual e certificado.',
            href: 'curso-n8n.html',
            cta: 'Conhecer curso'
        },
        {
            id: 'item-curso-claude',
            tastes: ['cursos'],
            tag: 'Novo · 21 Aulas',
            title: 'Agentes com o Claude · Skills & Plugins',
            desc: 'Crie agentes de IA úteis sem precisar programar em um simulador em tela cheia.',
            href: 'curso-claude.html',
            cta: 'Conhecer curso'
        },
        {
            id: 'item-curso-vps',
            tastes: ['cursos'],
            tag: 'Infraestrutura',
            title: 'Curso VPS · 7 Mundos com Coolify & Docker',
            desc: 'Suba seu próprio servidor com domínio SSL, n8n, Chatwoot e pagamentos.',
            href: 'curso-vps.html',
            cta: 'Conhecer curso'
        },
        {
            id: 'item-curso-google',
            tastes: ['cursos', 'gratis'],
            tag: '30 Dias Grátis',
            title: 'Academia Apps do Google + Gemini & ChatGPT',
            desc: '7 simuladores guiados por voz + módulo Começar do Zero e proteção contra golpes.',
            href: 'curso-google.html',
            cta: 'Acessar grátis'
        },
        {
            id: 'item-aula-gratis-n8n',
            tastes: ['gratis', 'cursos'],
            tag: 'Aula Grátis 3 min',
            title: 'Testar o Simulador de n8n Gratuitamente',
            desc: 'Experimente na prática como funciona a sala interativa antes de se inscrever.',
            href: 'https://curson8n.agente3d.net/pagina-de-vendas.html#demo',
            external: true,
            cta: 'Testar agora'
        }
    ];

    const ALL_MANAGED_SECTION_IDS = ['videoDestaque', 'consultoria', 'cursos', 'projetos', 'ebooks', 'blog'];

    function readJson(key, fallback) {
        try {
            const raw = localStorage.getItem(key);
            return raw ? JSON.parse(raw) : fallback;
        } catch (_) {
            return fallback;
        }
    }

    function writeJson(key, val) {
        try {
            localStorage.setItem(key, JSON.stringify(val));
        } catch (_) {}
    }

    function syncHeroShowcase(heroKey) {
        if (!heroKey) return;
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

    function initAdaptivePortal() {
        const tasteBar = document.getElementById('adaptiveTasteBar');
        const mainEl = document.getElementById('main-content');
        if (!tasteBar || !mainEl) return;

        const chipsWrap = document.getElementById('adaptiveTasteChips');
        const focusToggleBtn = document.getElementById('adaptiveFocusToggle');
        const favOpenBtn = document.getElementById('adaptiveFavOpenBtn');
        const favCountBadge = document.getElementById('adaptiveFavCount');
        const curatedSection = document.getElementById('adaptiveCuratedStrip');
        const curatedTitle = document.getElementById('adaptiveCuratedTitle');
        const curatedGrid = document.getElementById('adaptiveCuratedGrid');
        const curatedResetBtn = document.getElementById('adaptiveCuratedReset');
        const hiddenNotice = document.getElementById('adaptiveHiddenNotice');
        const hiddenNoticeText = document.getElementById('adaptiveHiddenNoticeText');
        const hiddenShowAllBtn = document.getElementById('adaptiveShowAllBtn');
        const suggestionBar = document.getElementById('adaptiveSuggestionBar');
        const suggestionText = document.getElementById('adaptiveSuggestionText');
        const suggestionApplyBtn = document.getElementById('adaptiveSuggestionApply');
        const suggestionDismissBtn = document.getElementById('adaptiveSuggestionDismiss');

        const heroTagEl = document.getElementById('heroTag');
        const heroTitleEl = document.getElementById('heroTitle');
        const heroDescEl = document.getElementById('heroDesc');
        const heroCtaEl = document.getElementById('heroCtaBtn');
        const heroCtaSpan = heroCtaEl ? heroCtaEl.querySelector('span') : null;

        // Salva estado original da Hero para restaurar perfeitamente ao clicar em "Tudo"
        const originalHero = {
            tag: heroTagEl ? heroTagEl.textContent : '',
            titleHtml: heroTitleEl ? heroTitleEl.innerHTML : '',
            desc: heroDescEl ? heroDescEl.textContent : '',
            ctaLabel: heroCtaSpan ? heroCtaSpan.textContent : 'Agendar diagnóstico',
            ctaHref: heroCtaEl ? heroCtaEl.getAttribute('href') : ''
        };

        // Captura a ordem original das seções gerenciadas
        const originalSections = ALL_MANAGED_SECTION_IDS
            .map((id) => document.getElementById(id))
            .filter(Boolean);
        const anchorEnd = document.getElementById('adaptiveHiddenNotice') || document.getElementById('contato');

        let state = readJson(TASTE_STORAGE_KEY, { tasteId: 'all', focusMode: true });
        if (!TASTES[state.tasteId]) state.tasteId = 'all';

        let favorites = readJson(FAVORITES_STORAGE_KEY, []);
        if (!Array.isArray(favorites)) favorites = [];

        function isFavorited(itemId) {
            return favorites.includes(itemId);
        }

        function toggleFavorite(itemId) {
            if (isFavorited(itemId)) {
                favorites = favorites.filter((id) => id !== itemId);
            } else {
                favorites.unshift(itemId);
            }
            writeJson(FAVORITES_STORAGE_KEY, favorites);
            updateFavCounter();
            renderCuratedStrip();
            renderFavoritesDrawer();
        }

        function updateFavCounter() {
            if (!favCountBadge) return;
            favCountBadge.textContent = String(favorites.length);
            if (favorites.length > 0) {
                favCountBadge.classList.remove('bg-zinc-200', 'text-zinc-700');
                favCountBadge.classList.add('bg-brandOrange', 'text-white');
            } else {
                favCountBadge.classList.remove('bg-brandOrange', 'text-white');
                favCountBadge.classList.add('bg-zinc-200', 'text-zinc-700');
            }
        }

        function renderTasteChips() {
            if (!chipsWrap) return;
            chipsWrap.innerHTML = Object.values(TASTES).map((t) => {
                const active = t.id === state.tasteId;
                return `
                    <button type="button" data-taste-id="${t.id}" aria-pressed="${active}" class="btn-tactile px-3 py-1.5 rounded-lg text-xs font-semibold border whitespace-nowrap portal-transition-ui cursor-pointer ${
                        active
                            ? 'bg-zinc-950 border-zinc-950 text-white'
                            : 'bg-white border-zinc-200 text-zinc-700 hover:border-zinc-400 hover:text-zinc-950'
                    }">
                        ${t.label}
                    </button>
                `;
            }).join('');

            chipsWrap.querySelectorAll('[data-taste-id]').forEach((btn) => {
                btn.addEventListener('click', () => {
                    const id = btn.getAttribute('data-taste-id');
                    applyTaste(id, { focusMode: id !== 'all', scrollToCurated: false });
                });
            });
        }

        function updateFocusToggle() {
            if (!focusToggleBtn) return;
            if (state.tasteId === 'all') {
                focusToggleBtn.classList.add('hidden');
                return;
            }
            focusToggleBtn.classList.remove('hidden');
            focusToggleBtn.setAttribute('aria-pressed', String(state.focusMode));
            focusToggleBtn.textContent = state.focusMode ? 'Modo Foco: Ativo' : 'Ver portal inteiro';
            focusToggleBtn.className = `btn-tactile px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border whitespace-nowrap cursor-pointer transition-colors ${
                state.focusMode
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-900 hover:bg-emerald-100'
                    : 'bg-white border-zinc-200 text-zinc-600 hover:border-zinc-400'
            }`;
        }

        function applyHeroAdaptation(taste) {
            if (taste.id === 'all') {
                if (heroTagEl && originalHero.tag) heroTagEl.textContent = originalHero.tag;
                if (heroTitleEl && originalHero.titleHtml) heroTitleEl.innerHTML = originalHero.titleHtml;
                if (heroDescEl && originalHero.desc) heroDescEl.textContent = originalHero.desc;
                if (heroCtaSpan && originalHero.ctaLabel) heroCtaSpan.textContent = originalHero.ctaLabel;
                if (heroCtaEl && originalHero.ctaHref) {
                    heroCtaEl.setAttribute('href', originalHero.ctaHref);
                    heroCtaEl.removeAttribute('data-direct-wa');
                }
                return;
            }
            if (heroTagEl && taste.eyebrow) heroTagEl.textContent = taste.eyebrow;
            if (heroTitleEl && taste.heroTitleHtml) heroTitleEl.innerHTML = taste.heroTitleHtml;
            if (heroDescEl && taste.heroDesc) heroDescEl.textContent = taste.heroDesc;
            if (heroCtaSpan && taste.heroCtaLabel) heroCtaSpan.textContent = taste.heroCtaLabel;
            if (heroCtaEl && taste.heroCtaWa) {
                const waHref = `https://wa.me/${OFFICIAL_WA}?text=${encodeURIComponent(taste.heroCtaWa)}`;
                heroCtaEl.setAttribute('href', '#atendimento');
                heroCtaEl.setAttribute('data-wa-original', waHref);
                heroCtaEl.setAttribute('data-wa-context', taste.heroCtaWa);
                heroCtaEl.setAttribute('data-chatwoot-trigger', 'true');
                heroCtaEl.removeAttribute('data-direct-wa');
            }
            if (taste.heroKey) syncHeroShowcase(taste.heroKey);
        }

        function clearSectionBadges() {
            document.querySelectorAll('.adaptive-section-pill').forEach((el) => el.remove());
        }

        function reorderAndFilterSections(taste) {
            if (!anchorEnd || !anchorEnd.parentNode) return;
            const parent = anchorEnd.parentNode;
            clearSectionBadges();

            if (taste.id === 'all') {
                originalSections.forEach((sec) => {
                    sec.classList.remove('hidden');
                    parent.insertBefore(sec, anchorEnd);
                });
                if (hiddenNotice) hiddenNotice.classList.add('hidden');
                return;
            }

            const preferredIds = taste.sections || [];
            const preferredEls = preferredIds.map((id) => document.getElementById(id)).filter(Boolean);
            const otherEls = originalSections.filter((sec) => !preferredIds.includes(sec.id));

            // Sobe as seções do gosto escolhido para logo abaixo do Concierge
            preferredEls.forEach((sec, idx) => {
                sec.classList.remove('hidden');
                parent.insertBefore(sec, anchorEnd);

                if (idx === 0) {
                    const inner = sec.querySelector('.max-w-7xl') || sec.firstElementChild;
                    if (inner) {
                        const pill = document.createElement('div');
                        pill.className = 'adaptive-section-pill inline-flex items-center gap-2 mb-4 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-[11px] font-mono font-semibold text-emerald-900 uppercase tracking-wider';
                        pill.innerHTML = `<span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>Priorizado para o seu gosto: ${taste.short}`;
                        inner.insertBefore(pill, inner.firstChild);
                    }
                }
            });

            // Demais seções: ficam ocultas no Modo Foco ou logo abaixo se Modo Foco estiver desligado
            otherEls.forEach((sec) => {
                parent.insertBefore(sec, anchorEnd);
                if (state.focusMode) {
                    sec.classList.add('hidden');
                } else {
                    sec.classList.remove('hidden');
                }
            });

            if (hiddenNotice && hiddenNoticeText) {
                if (state.focusMode && otherEls.length > 0) {
                    hiddenNoticeText.textContent = `Modo Foco ativo para “${taste.short}” — ocultamos ${otherEls.length} outras áreas para você ir direto ao ponto.`;
                    hiddenNotice.classList.remove('hidden');
                } else {
                    hiddenNotice.classList.add('hidden');
                }
            }
        }

        function renderCuratedStrip() {
            if (!curatedSection || !curatedGrid) return;
            if (state.tasteId === 'all') {
                curatedSection.classList.add('hidden');
                return;
            }

            const taste = TASTES[state.tasteId];
            const items = CATALOG_ITEMS.filter((item) => item.tastes.includes(state.tasteId));
            if (curatedTitle) {
                curatedTitle.textContent = `Acesso direto ao que você curte: ${taste.short}`;
            }

            curatedGrid.innerHTML = items.map((item) => {
                const saved = isFavorited(item.id);
                const actionHtml = item.action === 'openVideo'
                    ? `<button type="button" onclick="if(typeof openBlogArticleModal==='function') openBlogArticleModal('${item.videoId}')" class="text-xs font-bold text-zinc-950 hover:text-brandOrange underline underline-offset-4 cursor-pointer">${item.cta} &rarr;</button>`
                    : `<a href="${item.href}" ${item.external ? 'target="_blank" rel="noopener noreferrer"' : ''} class="text-xs font-bold text-zinc-950 hover:text-brandOrange underline underline-offset-4">${item.cta} &rarr;</a>`;

                return `
                    <article class="p-4 rounded-xl bg-white border border-zinc-200 beautiful-sm flex flex-col justify-between gap-3">
                        <div>
                            <div class="flex items-center justify-between gap-2 mb-2">
                                <span class="mono-label text-[10px] text-brandGreenDark">${item.tag}</span>
                                <button type="button" data-fav-toggle="${item.id}" aria-pressed="${saved}" aria-label="${saved ? 'Remover dos favoritos' : 'Salvar nos favoritos'}" class="px-2 py-0.5 rounded-md border text-[11px] font-semibold transition-colors cursor-pointer ${
                                    saved
                                        ? 'bg-amber-50 border-amber-300 text-amber-900'
                                        : 'bg-zinc-50 border-zinc-200 text-zinc-600 hover:border-zinc-400 hover:text-zinc-950'
                                }">
                                    ${saved ? '★ Salvo' : '☆ Salvar'}
                                </button>
                            </div>
                            <h3 class="text-sm font-bold text-zinc-950 leading-snug">${item.title}</h3>
                            <p class="text-xs text-zinc-600 mt-1 leading-relaxed">${item.desc}</p>
                        </div>
                        <div class="pt-2 border-t border-zinc-100 flex items-center justify-between">
                            ${actionHtml}
                        </div>
                    </article>
                `;
            }).join('');

            curatedGrid.querySelectorAll('[data-fav-toggle]').forEach((btn) => {
                btn.addEventListener('click', () => {
                    toggleFavorite(btn.getAttribute('data-fav-toggle'));
                });
            });

            curatedSection.classList.remove('hidden');
        }

        // ==========================================
        // GAVETA PESSOAL DE FAVORITOS ("MINHA PASTA")
        // ==========================================
        function ensureFavoritesDrawer() {
            let drawer = document.getElementById('agente3dFavoritesDrawer');
            if (drawer) return drawer;

            drawer = document.createElement('div');
            drawer.id = 'agente3dFavoritesDrawer';
            drawer.setAttribute('role', 'dialog');
            drawer.setAttribute('aria-modal', 'true');
            drawer.setAttribute('aria-labelledby', 'favDrawerTitle');
            drawer.className = 'fixed inset-0 z-[115] hidden bg-zinc-950/60 backdrop-blur-sm justify-end';
            drawer.innerHTML = `
                <div class="bg-white w-full max-w-md h-full flex flex-col border-l border-zinc-200 shadow-2xl">
                    <div class="px-5 py-4 border-b border-zinc-200 flex items-center justify-between bg-[#faf9f6]">
                        <div>
                            <span class="mono-label text-[10px] text-brandOrange">Minha Pasta Agente3D</span>
                            <h3 id="favDrawerTitle" class="text-base font-extrabold text-zinc-950">Meus Favoritos</h3>
                        </div>
                        <button type="button" id="favDrawerClose" aria-label="Fechar favoritos" class="w-8 h-8 rounded-lg border border-zinc-200 bg-white hover:bg-zinc-100 text-zinc-700 flex items-center justify-center cursor-pointer">
                            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
                        </button>
                    </div>
                    <div id="favDrawerList" class="flex-1 overflow-y-auto p-5 space-y-3 bg-white"></div>
                    <div id="favDrawerFooter" class="p-5 border-t border-zinc-200 bg-[#faf9f6] space-y-2.5"></div>
                </div>
            `;
            document.body.appendChild(drawer);

            drawer.addEventListener('click', (e) => {
                if (e.target === drawer) closeFavoritesDrawer();
            });
            drawer.querySelector('#favDrawerClose').addEventListener('click', closeFavoritesDrawer);
            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape' && !drawer.classList.contains('hidden')) {
                    closeFavoritesDrawer();
                }
            });
            return drawer;
        }

        function openFavoritesDrawer() {
            const drawer = ensureFavoritesDrawer();
            renderFavoritesDrawer();
            drawer.classList.remove('hidden');
            drawer.classList.add('flex');
        }

        function closeFavoritesDrawer() {
            const drawer = document.getElementById('agente3dFavoritesDrawer');
            if (!drawer) return;
            drawer.classList.add('hidden');
            drawer.classList.remove('flex');
        }

        function renderFavoritesDrawer() {
            const listEl = document.getElementById('favDrawerList');
            const footerEl = document.getElementById('favDrawerFooter');
            if (!listEl || !footerEl) return;

            const savedItems = favorites
                .map((id) => CATALOG_ITEMS.find((item) => item.id === id))
                .filter(Boolean);

            if (savedItems.length === 0) {
                listEl.innerHTML = `
                    <div class="p-6 rounded-xl bg-[#faf9f6] border border-zinc-200 text-center space-y-2">
                        <p class="text-sm font-bold text-zinc-900">Sua pasta ainda está vazia</p>
                        <p class="text-xs text-zinc-600 leading-relaxed">Escolha um tema na barra <strong>Seu Gosto</strong> acima e clique em <strong>☆ Salvar</strong> nos cursos, sistemas ou guias que você gostar. Eles ficam guardados aqui sempre que você voltar.</p>
                    </div>
                `;
                footerEl.innerHTML = `
                    <button type="button" id="favDrawerExploreBtn" class="btn-tactile w-full py-2.5 bg-zinc-950 hover:bg-zinc-800 text-white text-xs font-semibold rounded-xl cursor-pointer">
                        Escolher meu interesse agora
                    </button>
                `;
                footerEl.querySelector('#favDrawerExploreBtn').addEventListener('click', () => {
                    closeFavoritesDrawer();
                    tasteBar.scrollIntoView({ behavior: 'smooth', block: 'center' });
                });
                return;
            }

            listEl.innerHTML = savedItems.map((item) => `
                <div class="p-3.5 rounded-xl bg-[#faf9f6] border border-zinc-200 flex items-start justify-between gap-3">
                    <div class="min-w-0">
                        <span class="mono-label text-[10px] text-brandGreenDark">${item.tag}</span>
                        <p class="text-sm font-bold text-zinc-950 leading-snug mt-0.5">${item.title}</p>
                        <a href="${item.href}" ${item.external ? 'target="_blank" rel="noopener noreferrer"' : ''} class="inline-block mt-2 text-xs font-bold text-brandOrange hover:text-zinc-950 underline underline-offset-4">
                            ${item.cta} &rarr;
                        </a>
                    </div>
                    <button type="button" data-fav-remove="${item.id}" aria-label="Remover ${item.title}" class="text-xs text-zinc-400 hover:text-red-600 font-semibold shrink-0 cursor-pointer">
                        Remover
                    </button>
                </div>
            `).join('');

            listEl.querySelectorAll('[data-fav-remove]').forEach((btn) => {
                btn.addEventListener('click', () => toggleFavorite(btn.getAttribute('data-fav-remove')));
            });

            const waLines = [
                'Olá! Salvei estes itens na minha pasta de favoritos do portal Agente3D:',
                ...savedItems.map((i) => `• ${i.title}`),
                'Quero conversar sobre como começar com eles.'
            ];
            const waUrl = `https://wa.me/${OFFICIAL_WA}?text=${encodeURIComponent(waLines.join('\n'))}`;

            footerEl.innerHTML = `
                <a href="${waUrl}" data-chatwoot-trigger="true" class="btn-tactile w-full py-3 px-4 bg-zinc-950 hover:bg-zinc-800 text-white text-xs sm:text-sm font-semibold rounded-xl flex items-center justify-center gap-2">
                    <span>Enviar meus favoritos no WhatsApp</span>
                    <span aria-hidden="true">&rarr;</span>
                </a>
                <button type="button" id="favClearAllBtn" class="w-full py-1.5 text-xs font-medium text-zinc-500 hover:text-zinc-900 cursor-pointer">
                    Limpar favoritos
                </button>
            `;
            footerEl.querySelector('#favClearAllBtn').addEventListener('click', () => {
                favorites = [];
                writeJson(FAVORITES_STORAGE_KEY, favorites);
                updateFavCounter();
                renderCuratedStrip();
                renderFavoritesDrawer();
            });
        }

        function applyTaste(tasteId, opts) {
            const options = opts || {};
            const validId = TASTES[tasteId] ? tasteId : 'all';
            state.tasteId = validId;
            if (typeof options.focusMode === 'boolean') {
                state.focusMode = options.focusMode;
            } else if (validId !== 'all') {
                state.focusMode = true;
            }
            writeJson(TASTE_STORAGE_KEY, state);

            const taste = TASTES[validId];
            renderTasteChips();
            updateFocusToggle();
            applyHeroAdaptation(taste);
            reorderAndFilterSections(taste);
            renderCuratedStrip();

            if (suggestionBar) suggestionBar.classList.add('hidden');

            if (options.scrollToCurated && curatedSection && !curatedSection.classList.contains('hidden')) {
                curatedSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        }

        // ==========================================
        // APRENDIZADO SILENCIOSO POR CLIQUES
        // ==========================================
        function recordInterest(tasteId) {
            if (!tasteId || tasteId === 'all' || !TASTES[tasteId]) return;
            const scores = readJson(BEHAVIOR_STORAGE_KEY, {});
            scores[tasteId] = (scores[tasteId] || 0) + 1;
            writeJson(BEHAVIOR_STORAGE_KEY, scores);
        }

        mainEl.addEventListener('click', (e) => {
            const link = e.target.closest('a[href]');
            if (!link) return;
            const href = (link.getAttribute('href') || '').toLowerCase();
            if (href.includes('prospeccao-ativa')) recordInterest('prospeccao');
            else if (href.includes('curso-n8n') || href.includes('curso-claude') || href.includes('curso-vps') || href === '#cursos') recordInterest('cursos');
            else if (href.includes('curso-google') || href.includes('ebook-') || href === '#ebooks') recordInterest('gratis');
            else if (href.includes('clinica.html') || href.includes('advogados.html') || href.includes('rhinova.html') || href.includes('luke.html') || href === '#projetos') recordInterest('sistemas');
            else if (href === '#consultoria') recordInterest('whatsapp_ia');
        });

        function checkBehavioralSuggestion() {
            if (state.tasteId !== 'all' || !suggestionBar || !suggestionText) return;
            const scores = readJson(BEHAVIOR_STORAGE_KEY, {});
            let bestId = null;
            let bestScore = 0;
            Object.entries(scores).forEach(([id, score]) => {
                if (TASTES[id] && score > bestScore) {
                    bestId = id;
                    bestScore = score;
                }
            });
            if (bestId && bestScore >= 2) {
                suggestionText.innerHTML = `Notamos seu interesse em <strong>${TASTES[bestId].short}</strong>. Quer adaptar o portal inteiro para esse gosto?`;
                suggestionBar.classList.remove('hidden');
                if (suggestionApplyBtn) {
                    suggestionApplyBtn.onclick = () => applyTaste(bestId, { focusMode: true, scrollToCurated: false });
                }
                if (suggestionDismissBtn) {
                    suggestionDismissBtn.onclick = () => suggestionBar.classList.add('hidden');
                }
            }
        }

        // Controles de botões
        if (focusToggleBtn) {
            focusToggleBtn.addEventListener('click', () => {
                state.focusMode = !state.focusMode;
                writeJson(TASTE_STORAGE_KEY, state);
                updateFocusToggle();
                reorderAndFilterSections(TASTES[state.tasteId]);
            });
        }
        if (curatedResetBtn) {
            curatedResetBtn.addEventListener('click', () => applyTaste('all', { focusMode: false }));
        }
        if (hiddenShowAllBtn) {
            hiddenShowAllBtn.addEventListener('click', () => {
                state.focusMode = false;
                writeJson(TASTE_STORAGE_KEY, state);
                updateFocusToggle();
                reorderAndFilterSections(TASTES[state.tasteId]);
            });
        }
        if (favOpenBtn) {
            favOpenBtn.addEventListener('click', openFavoritesDrawer);
        }

        // Expõe API limpa para o Concierge Inteligente (smart-concierge.js) sincronizar automaticamente
        window.Agente3DPortal = {
            applyTaste,
            toggleFavorite,
            openFavoritesDrawer,
            mapSolutionToTaste(solutionKey) {
                const map = {
                    prospeccao: 'prospeccao',
                    chatwoot: 'whatsapp_ia',
                    n8n_ops: 'whatsapp_ia',
                    clinica: 'sistemas',
                    advocacia: 'sistemas',
                    rhinova: 'sistemas',
                    ecommerce: 'sistemas',
                    curso_n8n: 'cursos',
                    curso_claude: 'cursos',
                    curso_vps: 'cursos',
                    curso_google: 'gratis'
                };
                return map[solutionKey] || 'all';
            }
        };

        // Inicialização
        updateFavCounter();
        renderTasteChips();
        if (state.tasteId !== 'all') {
            applyTaste(state.tasteId, { focusMode: state.focusMode, scrollToCurated: false });
        } else {
            updateFocusToggle();
            checkBehavioralSuggestion();
        }
    }

    document.addEventListener('DOMContentLoaded', initAdaptivePortal);
})();
