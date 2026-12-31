/**
 * Agente3D — Abertura de Ano Novo 2027 com Fogos em Canvas
 * Exibe mensagem de Feliz Ano Novo com fogos de artifício na abertura do portal.
 * Expira automaticamente em 02/01/2027 às 00:00:00 (horário de Brasília, UTC-3).
 */
(function () {
    const STARTS_AT = new Date('2026-12-30T00:00:00-03:00').getTime();
    const EXPIRES_AT = new Date('2027-01-02T00:00:00-03:00').getTime();
    const AUTO_CLOSE_MS = 10000;

    const params = new URLSearchParams(window.location.search);
    const forcePreview = params.get('fogos') === '1';
    const now = Date.now();

    // A partir do dia 02/01/2027 00:00 (BRT), encerra completamente sem criar nenhum elemento
    if (!forcePreview && (now < STARTS_AT || now >= EXPIRES_AT)) {
        return;
    }

    function initNewYearOpening() {
        if (document.getElementById('agente3dNewYearOverlay')) return;

        const prefersReducedMotion = window.matchMedia &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        // Injeta estilos isolados para entrada/saída suaves
        const style = document.createElement('style');
        style.id = 'agente3d-ny-style';
        style.textContent = `
            #agente3dNewYearOverlay {
                position: fixed;
                inset: 0;
                z-index: 120;
                display: flex;
                align-items: center;
                justify-content: center;
                padding: 1rem;
                background: radial-gradient(circle at 50% 25%, rgba(24, 28, 38, 0.86), rgba(9, 11, 15, 0.94));
                backdrop-filter: blur(6px);
                -webkit-backdrop-filter: blur(6px);
                opacity: 0;
                transition: opacity 360ms cubic-bezier(0.22, 1, 0.36, 1);
            }
            #agente3dNewYearOverlay.ny-visible {
                opacity: 1;
            }
            #agente3dNewYearOverlay.ny-closing {
                opacity: 0;
                pointer-events: none;
            }
            #agente3dNyCanvas {
                position: absolute;
                inset: 0;
                width: 100%;
                height: 100%;
                display: block;
            }
            .ny-card {
                position: relative;
                z-index: 2;
                width: 100%;
                max-width: 520px;
                border-radius: 24px;
                background: rgba(15, 18, 25, 0.82);
                border: 1px solid rgba(255, 255, 255, 0.14);
                box-shadow: 0 24px 70px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.12);
                backdrop-filter: blur(14px);
                -webkit-backdrop-filter: blur(14px);
                padding: 2rem 1.75rem 1.5rem;
                text-align: center;
                color: #fafafa;
                transform: translateY(14px) scale(0.98);
                transition: transform 420ms cubic-bezier(0.22, 1, 0.36, 1);
            }
            #agente3dNewYearOverlay.ny-visible .ny-card {
                transform: translateY(0) scale(1);
            }
            .ny-progress-track {
                height: 2px;
                width: 100%;
                background: rgba(255, 255, 255, 0.1);
                border-radius: 9999px;
                overflow: hidden;
                margin-top: 1.5rem;
            }
            .ny-progress-fill {
                height: 100%;
                width: 100%;
                background: linear-gradient(90deg, #f59e0b, #ea580c, #10b981);
                transform-origin: left center;
                animation: nyCountdown ${AUTO_CLOSE_MS}ms linear forwards;
            }
            @keyframes nyCountdown {
                from { transform: scaleX(1); }
                to { transform: scaleX(0); }
            }
            @media (prefers-reduced-motion: reduce) {
                .ny-progress-fill { animation: none; }
            }
        `;
        document.head.appendChild(style);

        const overlay = document.createElement('div');
        overlay.id = 'agente3dNewYearOverlay';
        overlay.setAttribute('role', 'dialog');
        overlay.setAttribute('aria-modal', 'true');
        overlay.setAttribute('aria-labelledby', 'ny2027Title');

        overlay.innerHTML = `
            <canvas id="agente3dNyCanvas" aria-hidden="true"></canvas>
            <div class="ny-card">
                <button type="button" id="nyCloseIcon" aria-label="Fechar mensagem de Ano Novo" style="position:absolute;top:14px;right:14px;width:34px;height:34px;border-radius:10px;border:1px solid rgba(255,255,255,0.14);background:rgba(255,255,255,0.06);color:#d4d4d8;display:flex;align-items:center;justify-content:center;cursor:pointer;">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12"/></svg>
                </button>

                <div style="display:inline-flex;align-items:center;gap:8px;padding:6px 12px;border-radius:999px;background:rgba(245,158,11,0.12);border:1px solid rgba(245,158,11,0.28);margin-bottom:16px;">
                    <span style="width:6px;height:6px;border-radius:999px;background:#fbbf24;"></span>
                    <span class="mono-label" style="font-size:10px;color:#fcd34d;letter-spacing:0.14em;">AGENTE3D · 2026 &rarr; 2027</span>
                </div>

                <h2 id="ny2027Title" style="font-size:clamp(1.65rem, 4vw, 2.25rem);font-weight:800;letter-spacing:-0.03em;line-height:1.1;color:#ffffff;margin:0 0 12px;">
                    Um ótimo Ano Novo! <span style="color:#fbbf24;">Feliz 2027.</span>
                </h2>

                <p style="font-size:0.95rem;line-height:1.65;color:#d4d4d8;margin:0 auto 22px;max-width:420px;">
                    Desejamos a você, sua família e sua empresa um ano leve, próspero e cheio de realizações — com mais tempo livre e projetos saindo do papel. Conte com a <strong style="color:#ffffff;">Agente3D</strong> nesta nova jornada.
                </p>

                <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:10px;">
                    <button type="button" id="nyEnterBtn" class="btn-tactile" style="padding:12px 24px;border-radius:12px;border:none;background:#ffffff;color:#09090b;font-weight:700;font-size:0.92rem;cursor:pointer;display:inline-flex;align-items:center;gap:8px;">
                        <span>Entrar no portal</span>
                        <span aria-hidden="true">&rarr;</span>
                    </button>
                </div>

                <div class="ny-progress-track" aria-hidden="true">
                    <div class="ny-progress-fill"></div>
                </div>
            </div>
        `;

        document.body.appendChild(overlay);
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        // Trigger entrada suave
        requestAnimationFrame(() => {
            overlay.classList.add('ny-visible');
        });

        // ==========================================
        // MOTOR DE FOGOS EM CANVAS (60fps, leve)
        // ==========================================
        const canvas = document.getElementById('agente3dNyCanvas');
        const ctx = canvas.getContext('2d');
        const COLORS = [
            '#fbbf24', // Ouro
            '#fef3c7', // Champagne
            '#f97316', // Laranja Agente3D
            '#34d399', // Esmeralda Agente3D
            '#38bdf8', // Azul luminoso
            '#ffffff'  // Brilho branco
        ];

        let width = 0;
        let height = 0;
        let dpr = Math.min(window.devicePixelRatio || 1, 2);
        let rafId = null;
        let launchTimer = null;
        let autoCloseTimer = null;
        let closed = false;

        const rockets = [];
        const particles = [];

        function resizeCanvas() {
            width = window.innerWidth;
            height = window.innerHeight;
            canvas.width = Math.floor(width * dpr);
            canvas.height = Math.floor(height * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }

        function spawnBurst(x, y, count) {
            const baseColor = COLORS[Math.floor(Math.random() * COLORS.length)];
            const secondaryColor = COLORS[Math.floor(Math.random() * COLORS.length)];
            const total = count || (width < 640 ? 48 : 76);

            // Anel externo luminoso (raios longos de fogo de artifício)
            for (let i = 0; i < total; i++) {
                const angle = (Math.PI * 2 * i) / total + (Math.random() - 0.5) * 0.18;
                const isInner = i % 3 === 0;
                const speed = isInner
                    ? (2.2 + Math.random() * 3.8)
                    : (4.6 + Math.random() * 5.8);
                particles.push({
                    x,
                    y,
                    px: x,
                    py: y,
                    vx: Math.cos(angle) * speed,
                    vy: Math.sin(angle) * speed,
                    alpha: 1,
                    decay: 0.011 + Math.random() * 0.011,
                    width: isInner ? 1.4 : (1.6 + Math.random() * 1.1),
                    color: isInner ? secondaryColor : baseColor,
                    gravity: 0.055 + Math.random() * 0.025,
                    drag: 0.962,
                    twinkle: Math.random() > 0.55
                });
            }
        }

        function launchRocket(targetX, targetY) {
            const x = typeof targetX === 'number' ? targetX : (width * 0.10 + Math.random() * width * 0.80);
            const ty = typeof targetY === 'number' ? targetY : (height * 0.12 + Math.random() * height * 0.42);
            rockets.push({
                x,
                y: height + 10,
                px: x,
                py: height + 10,
                ty,
                vx: (Math.random() - 0.5) * 1.6,
                vy: -(10.5 + Math.random() * 4.2),
                color: COLORS[Math.floor(Math.random() * COLORS.length)]
            });
        }

        let lastTime = performance.now();

        function frame(nowTs) {
            if (closed) return;
            const dt = Math.min(Math.max((nowTs - lastTime) / 16.667, 0.5), 3.0);
            lastTime = nowTs;

            // Desvanece suavemente deixando rastros luminosos no céu escuro
            ctx.globalCompositeOperation = 'destination-out';
            ctx.fillStyle = 'rgba(0, 0, 0, 0.16)';
            ctx.fillRect(0, 0, width, height);
            ctx.globalCompositeOperation = 'lighter';
            ctx.lineCap = 'round';

            // Atualiza foguetes subindo com rastro contínuo
            for (let i = rockets.length - 1; i >= 0; i--) {
                const r = rockets[i];
                r.px = r.x;
                r.py = r.y;
                r.x += r.vx * dt;
                r.y += r.vy * dt;
                r.vy += 0.14 * dt;

                ctx.beginPath();
                ctx.moveTo(r.px, r.py);
                ctx.lineTo(r.x, r.y);
                ctx.strokeStyle = r.color;
                ctx.lineWidth = 2.2;
                ctx.globalAlpha = 0.9;
                ctx.stroke();

                if (r.y <= r.ty || r.vy >= -0.8) {
                    spawnBurst(r.x, r.y);
                    rockets.splice(i, 1);
                }
            }

            // Atualiza raios e faíscas das explosões
            for (let i = particles.length - 1; i >= 0; i--) {
                const p = particles[i];
                p.px = p.x;
                p.py = p.y;
                const dragStep = Math.pow(p.drag, dt);
                p.vx *= dragStep;
                p.vy *= dragStep;
                p.vy += p.gravity * dt;
                p.x += p.vx * dt;
                p.y += p.vy * dt;
                p.alpha -= p.decay * dt;

                if (p.alpha <= 0) {
                    particles.splice(i, 1);
                    continue;
                }

                const flicker = p.twinkle ? (0.65 + Math.random() * 0.35) : 1;
                const a = Math.max(0, p.alpha * flicker);

                // Halo suave
                ctx.beginPath();
                ctx.moveTo(p.px, p.py);
                ctx.lineTo(p.x, p.y);
                ctx.strokeStyle = p.color;
                ctx.lineWidth = p.width * 2.4;
                ctx.globalAlpha = a * 0.28;
                ctx.stroke();

                // Raio principal nítido
                ctx.beginPath();
                ctx.moveTo(p.px, p.py);
                ctx.lineTo(p.x, p.y);
                ctx.strokeStyle = p.color;
                ctx.lineWidth = p.width;
                ctx.globalAlpha = a;
                ctx.stroke();

                // Ponta incandescente
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.width * 0.65, 0, Math.PI * 2);
                ctx.fillStyle = '#ffffff';
                ctx.globalAlpha = a * 0.85;
                ctx.fill();
            }
            ctx.globalAlpha = 1;

            rafId = requestAnimationFrame(frame);
        }

        function closeOverlay() {
            if (closed) return;
            closed = true;
            if (rafId) cancelAnimationFrame(rafId);
            if (launchTimer) clearInterval(launchTimer);
            if (autoCloseTimer) clearTimeout(autoCloseTimer);
            window.removeEventListener('resize', resizeCanvas);
            document.removeEventListener('keydown', onKeyDown);
            document.body.style.overflow = prevOverflow;

            overlay.classList.add('ny-closing');
            setTimeout(() => {
                overlay.remove();
                if (style.parentNode) style.remove();
            }, 380);
        }

        function onKeyDown(e) {
            if (e.key === 'Escape') closeOverlay();
        }

        const enterBtn = document.getElementById('nyEnterBtn');
        const closeIcon = document.getElementById('nyCloseIcon');
        if (enterBtn) enterBtn.addEventListener('click', closeOverlay);
        if (closeIcon) closeIcon.addEventListener('click', closeOverlay);
        document.addEventListener('keydown', onKeyDown);

        // Clique fora do cartão dispara um fogo extra onde o visitante clicou
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay || e.target === canvas) {
                if (!prefersReducedMotion) {
                    spawnBurst(e.clientX, e.clientY, 58);
                }
            }
        });

        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);

        if (!prefersReducedMotion) {
            // Salva inicial festiva emoldurando o cartão pelo céu
            spawnBurst(width * 0.16, height * 0.24, 72);
            setTimeout(() => !closed && spawnBurst(width * 0.84, height * 0.22, 76), 180);
            setTimeout(() => !closed && spawnBurst(width * 0.18, height * 0.72, 64), 420);
            setTimeout(() => !closed && spawnBurst(width * 0.82, height * 0.70, 68), 620);
            setTimeout(() => !closed && launchRocket(), 750);

            launchTimer = setInterval(() => {
                if (!closed) {
                    launchRocket();
                    if (Math.random() > 0.4) {
                        setTimeout(() => !closed && launchRocket(), 220);
                    }
                }
            }, 850);

            rafId = requestAnimationFrame(frame);
        }

        autoCloseTimer = setTimeout(closeOverlay, AUTO_CLOSE_MS);
    }

    document.addEventListener('DOMContentLoaded', initNewYearOpening);
})();
