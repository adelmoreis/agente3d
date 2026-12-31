/**
 * 3Dígitos - Servidor Node.js Opcional para VPS Hostinger
 * Caso prefira rodar com Node.js (via PM2) em vez de PHP/Nginx puro.
 *
 * Como rodar na VPS:
 *   npm install express cors
 *   node server.js
 */

const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ADMIN_AUTH_SALT = 'agente3d-auth-v1';
const ADMIN_AUTH_HASH = process.env.ADMIN_PASSWORD_HASH || 'c557a57f7d58659fd4da06e4bc7168ec1714661c516b505e9202f9a2ff39ffc0';

function verifyAdminCredentials(email, password) {
    const cleanEmail = String(email || '').trim().toLowerCase();
    const rawPass = String(password || '');
    if (!cleanEmail || !rawPass) return false;
    const digest = crypto.createHash('sha256').update(`${ADMIN_AUTH_SALT}:${cleanEmail}:${rawPass}`).digest('hex');
    try {
        return crypto.timingSafeEqual(Buffer.from(digest, 'hex'), Buffer.from(ADMIN_AUTH_HASH, 'hex'));
    } catch {
        return false;
    }
}

function saveLeadRecord(lead) {
    const leads = readJson('leads.json', []);
    const record = {
        id: 'lead_' + Date.now(),
        protocolo: lead.protocolo || `3D-${Date.now().toString().slice(-6)}`,
        name: String(lead.name || '').trim().slice(0, 160),
        email: String(lead.email || '').trim().slice(0, 160),
        phone: String(lead.phone || '').trim().slice(0, 40),
        service: String(lead.service || 'Consultoria').trim().slice(0, 120),
        message: String(lead.message || '').trim().slice(0, 3000),
        attachmentName: String(lead.attachmentName || '').trim().slice(0, 200),
        attachmentSize: String(lead.attachmentSize || '').trim().slice(0, 40),
        source: String(lead.source || 'portal_contato').trim().slice(0, 80),
        createdAt: new Date().toISOString()
    };
    leads.unshift(record);
    writeJson('leads.json', leads.slice(0, 1000));
    return record;
}

const app = express();
const PORT = process.env.PORT || 13080;
const DATA_DIR = path.join(__dirname, 'data');

if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
}

app.use(cors());
app.use(express.json({ limit: '15mb' }));


function readJson(filename, defaultValue = null) {
    const fullPath = path.join(DATA_DIR, filename);
    if (!fs.existsSync(fullPath)) return defaultValue;
    try {
        return JSON.parse(fs.readFileSync(fullPath, 'utf8'));
    } catch {
        return defaultValue;
    }
}

function writeJson(filename, data) {
    const fullPath = path.join(DATA_DIR, filename);
    fs.writeFileSync(fullPath, JSON.stringify(data, null, 2), 'utf8');
}

// 1. Configurações do Site
app.get('/api/settings', (req, res) => {
    res.json({ success: true, data: readJson('site_settings.json', null) });
});

app.post('/api/settings', (req, res) => {
    writeJson('site_settings.json', req.body);
    res.json({ success: true, message: 'Configurações salvas com sucesso!' });
});

// 2. Blog & Notícias
app.get('/api/blog', (req, res) => {
    res.json({ success: true, data: readJson('blog_posts.json', []) });
});

app.post('/api/blog', (req, res) => {
    writeJson('blog_posts.json', req.body);
    res.json({ success: true, message: 'Blog atualizado com sucesso!' });
});

// 3. Projetos da Vitrine
app.get('/api/projects', (req, res) => {
    res.json({ success: true, data: readJson('projects.json', []) });
});

app.post('/api/projects', (req, res) => {
    writeJson('projects.json', req.body);
    res.json({ success: true, message: 'Projetos atualizados com sucesso!' });
});

// 4. Leads do Formulário de Contato
app.get('/api/leads', (req, res) => {
    res.json({ success: true, data: readJson('leads.json', []) });
});

app.post('/api/leads', (req, res) => {
    const body = req.body || {};
    if (!body.name || !body.phone) {
        return res.status(400).json({ success: false, message: 'Informe nome e WhatsApp para enviar sua solicitação.' });
    }
    const saved = saveLeadRecord(body);
    res.json({ success: true, data: saved, message: 'Solicitação registrada com sucesso.' });
});

// 5. Autenticação do Painel Administrativo (sem senha em texto puro no cliente)
app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body || {};
    if (verifyAdminCredentials(email, password)) {
        return res.json({
            success: true,
            user: {
                name: 'Adelmo Reis',
                email: String(email).trim().toLowerCase(),
                role: 'Super Administrador',
                department: 'Diretoria Executiva',
                access: 'admin'
            }
        });
    }
    return res.status(401).json({ success: false, message: 'E-mail ou senha incorretos.' });
});

// Rota de compatibilidade com api.php
app.all('/api.php', (req, res) => {
    const action = req.query.action;
    if (action === 'chatwoot_bot') {
        res.json({ ok: true });
        handleChatwootBotWebhook(req.body);
        return;
    }
    if (action === 'get_settings') return res.json({ success: true, data: readJson('site_settings.json', null) });
    if (action === 'save_settings') {
        writeJson('site_settings.json', req.body);
        return res.json({ success: true, message: 'Configurações salvas com sucesso!' });
    }
    if (action === 'get_blog') return res.json({ success: true, data: readJson('blog_posts.json', []) });
    if (action === 'save_blog') {
        writeJson('blog_posts.json', req.body);
        return res.json({ success: true, message: 'Blog atualizado com sucesso!' });
    }
    if (action === 'get_projects') return res.json({ success: true, data: readJson('projects.json', []) });
    if (action === 'save_projects') {
        writeJson('projects.json', req.body);
        return res.json({ success: true, message: 'Projetos atualizados com sucesso!' });
    }
    if (action === 'get_leads') return res.json({ success: true, data: readJson('leads.json', []) });
    if (action === 'save_lead') {
        const body = req.body || {};
        if (!body.name || !body.phone) {
            return res.status(400).json({ success: false, message: 'Informe nome e WhatsApp.' });
        }
        return res.json({ success: true, data: saveLeadRecord(body) });
    }
    if (action === 'auth_login') {
        const { email, password } = req.body || {};
        if (verifyAdminCredentials(email, password)) {
            return res.json({
                success: true,
                user: {
                    name: 'Adelmo Reis',
                    email: String(email).trim().toLowerCase(),
                    role: 'Super Administrador',
                    department: 'Diretoria Executiva',
                    access: 'admin'
                }
            });
        }
        return res.status(401).json({ success: false, message: 'E-mail ou senha incorretos.' });
    }
    res.json({ status: 'online', api: '3Dígitos Node.js API' });
});

// ==========================================
// CHATWOOT BOT INTERATIVO - CURSO N8N (ACADEMIA AGENTE3D)
// ==========================================
const CHATWOOT_TOKEN = 'cnsoWqY9xnWS9NZbKF2avLWX';
const CHATWOOT_URL = 'https://chatwoot.agente3d.net';
const CHATWOOT_INBOX_ID = 29;
const https = require('https');

function sendChatwootMessage(convId, reply) {
    const payload = {
        content: reply.content || '',
        message_type: 'outgoing'
    };
    if (reply.items && reply.items.length) {
        payload.content_type = 'input_select';
        payload.content_attributes = { items: reply.items };
    }
    const dataStr = JSON.stringify(payload);
    const u = new URL(`${CHATWOOT_URL}/api/v1/accounts/1/conversations/${convId}/messages`);
    const options = {
        hostname: u.hostname,
        port: 443,
        path: u.pathname,
        method: 'POST',
        headers: {
            'api_access_token': CHATWOOT_TOKEN,
            'Content-Type': 'application/json',
            'Content-Length': Buffer.byteLength(dataStr)
        }
    };
    const req = https.request(options, (res) => {});
    req.on('error', (e) => console.error('[CHATWOOT-BOT-ERR]', e));
    req.write(dataStr);
    req.end();
}

function getBotReply(text, senderName) {
    const t = (text || '').toLowerCase().trim();

    // 1. Aula Grátis / Degustação
    if (/aula_gratis|grátis|gratis|degusta|experimentar|teste|demonstração|demonstracao/.test(t)) {
        return {
            content: "🚀 **Degustação Liberada do Mundo 1!**\n\nVocê pode experimentar a primeira aula e ver a tela real do N8N agora mesmo no navegador, sem precisar instalar nada:\n\n👉 [Clique aqui para abrir a Degustação Gratuita](https://curson8n.agente3d.net/pagina-de-vendas.html#demo)\n\nVocê vai conhecer o ambiente do N8N e montar seu primeiro fluxo guiado passo a passo!",
            items: [
                { title: "📖 Conteúdo dos 4 Mundos", value: "conteudo" },
                { title: "💰 Quanto Custa e Como Inscrever?", value: "preco" },
                { title: "💬 Falar no WhatsApp", value: "whatsapp" },
                { title: "↩ Voltar ao Menu Principal", value: "menu" }
            ]
        };
    }

    // 2. Conteúdo dos 4 Mundos
    if (/conteudo|conteúdo|mundo|grade|módulos|modulos|aprender|ementa/.test(t)) {
        return {
            content: "📖 **Conheça a Jornada dos 4 Mundos do Curso N8N:**\n\n🔹 **Mundo 1 - O Despertar:**\nFundamentos práticos, nós essenciais, manipulação de dados com Edit Fields e Code em JavaScript/Python.\n\n🔹 **Mundo 2 - Conexões Reais:**\nWebhooks de entrada, integração com APIs externas, WhatsApp, bancos de dados (PostgreSQL/MySQL) e Google Sheets.\n\n🔹 **Mundo 3 - Blindagem Profissional:**\nTratamento robusto de erros, loops, re-tentativas automáticas, logs de auditoria e alertas em tempo real.\n\n🔹 **Mundo 4 - Maestria com IA:**\nCriação de Agentes Autônomos de IA, conexão com OpenAI/ChatGPT, Claude e Gemini, memórias de conversação e ferramentas (tools).\n\n✨ Você também ganha acesso à **Apostila Interativa Completa** com todos os códigos para copiar e colar!",
            items: [
                { title: "🚀 Experimentar Aula Grátis", value: "aula_gratis" },
                { title: "💰 Quanto Custa e Como Inscrever?", value: "preco" },
                { title: "💬 Falar no WhatsApp", value: "whatsapp" },
                { title: "↩ Voltar ao Menu Principal", value: "menu" }
            ]
        };
    }

    // 3. Quanto Custa / Valores / Inscrição
    if (/preco|preço|valor|custo|comprar|inscrever|inscrição|inscricao|matricula|matrícula|investimento|quanto/.test(t)) {
        return {
            content: "💰 **Investimento Especial no Curso N8N:**\n\nDe ~R$ 147,00~ por apenas:\n🔥 **R$ 88,20 à vista no Pix** ou no Cartão de Crédito!\n\n✅ Acesso imediato à plataforma interativa com simulador\n✅ Todos os 4 Mundos completos do zero ao avançado\n✅ Apostila interativa e modelos de fluxos prontos para importar\n✅ Certificado digital de conclusão\n✅ Suporte direto no WhatsApp para tirar dúvidas\n\nComo você prefere fazer a sua inscrição?",
            items: [
                { title: "⚡ Pagar no Pix (R$ 88,20)", value: "pagar_pix" },
                { title: "💳 Pagar no Cartão de Crédito", value: "pagar_cartao" },
                { title: "💬 Falar no WhatsApp", value: "whatsapp" },
                { title: "↩ Voltar ao Menu Principal", value: "menu" }
            ]
        };
    }

    // 4. Pagamento via Pix
    if (/pagar_pix|pix/.test(t)) {
        return {
            content: "⚡ **Pagamento com Desconto via Pix (R$ 88,20):**\n\nVocê pode pagar diretamente pelo link de checkout seguro com liberação imediata:\n\n👉 [Clique aqui para Pagar no Pix (R$ 88,20)](https://curson8n.agente3d.net/pagina-de-vendas.html#oferta)\n\nAssim que o Pix for aprovado, seu usuário e senha são liberados na hora!",
            items: [
                { title: "💬 Já paguei / Falar com Gestor", value: "whatsapp_paguei" },
                { title: "↩ Voltar ao Menu Principal", value: "menu" }
            ]
        };
    }

    // 5. Pagamento via Cartão
    if (/pagar_cartao|cartao|cartão|parcel/.test(t)) {
        return {
            content: "💳 **Pagamento no Cartão de Crédito:**\n\nAcesse a página de checkout para parcelar com total segurança:\n\n👉 [Clique aqui para Pagar no Cartão](https://curson8n.agente3d.net/pagina-de-vendas.html#oferta)\n\nLiberação imediata do seu acesso assim que a operadora aprovar!",
            items: [
                { title: "💬 Falar no WhatsApp", value: "whatsapp" },
                { title: "↩ Voltar ao Menu Principal", value: "menu" }
            ]
        };
    }

    // 6. Já sou Aluno / Login
    if (/login|aluno|entrar|plataforma|acessar/.test(t)) {
        return {
            content: "🔑 **Área de Acesso do Aluno:**\n\nSe você já tem sua matrícula ativa, acesse a plataforma aqui:\n\n👉 [Clique aqui para Entrar no Curso](https://curson8n.agente3d.net/)\n\nDigite seu usuário e senha cadastrados pelo gestor.\n\nPrecisa de ajuda com o seu login?",
            items: [
                { title: "🆘 Esqueci minha senha ou Usuário", value: "esqueci_senha" },
                { title: "💬 Falar com o Gestor", value: "whatsapp" },
                { title: "↩ Voltar ao Menu Principal", value: "menu" }
            ]
        };
    }

    // 7. Esqueci Senha / Suporte Aluno
    if (/esqueci_senha|esqueci|senha|recuperar/.test(t)) {
        return {
            content: "🆘 **Recuperação de Login ou Senha:**\n\nO seu usuário e senha são gerenciados diretamente pelo gestor da Academia N8N.\n\nFale diretamente conosco no WhatsApp para receber ou redefinir seus dados de acesso:\n\n👉 [Chamar Gestor no WhatsApp](https://wa.me/5574998161911?text=Ol%C3%A1!%20Sou%20aluno%20do%20Curso%20N8N%20e%20preciso%20de%20ajuda%20com%20meu%20login%20ou%20senha)",
            items: [
                { title: "↩ Voltar ao Menu Principal", value: "menu" }
            ]
        };
    }

    // 8. WhatsApp / Humano
    if (/whatsapp|humano|atendente|suporte|falar|paguei|ajuda/.test(t)) {
        return {
            content: "💬 **Atendimento Direto no WhatsApp:**\n\nNosso especialista está pronto para te atender, tirar qualquer dúvida e te ajudar com a sua inscrição ou acesso:\n\n👉 [Clique aqui para Conversar no WhatsApp](https://wa.me/5574998161911?text=Ol%C3%A1!%20Vim%20pelo%20Chat%20do%20Curso%20N8N%20e%20gostaria%20de%20ajuda)\n\n📱 WhatsApp: **(74) 99816-1911**",
            items: [
                { title: "↩ Voltar ao Menu Principal", value: "menu" }
            ]
        };
    }

    // 9. Default / Menu Principal
    const saudacao = senderName ? `Olá, ${senderName}!` : "Olá!";
    return {
        content: `${saudacao} Seja muito bem-vindo à **Academia N8N**! 🤖✨\n\nSou o assistente interativo do curso. Como posso te ajudar hoje? Toque em uma das opções abaixo:`,
        items: [
            { title: "🚀 Experimentar Aula Grátis", value: "aula_gratis" },
            { title: "📖 Conteúdo dos 4 Mundos", value: "conteudo" },
            { title: "💰 Quanto Custa e Como Inscrever?", value: "preco" },
            { title: "🔑 Já sou Aluno (Entrar)", value: "login" },
            { title: "💬 Falar no WhatsApp", value: "whatsapp" }
        ]
    };
}

function handleChatwootBotWebhook(payload) {
    try {
        if (!payload || typeof payload !== 'object') return;
        if (payload.event !== 'message_created') return;
        if (payload.message_type !== 'incoming') return;
        if (payload.private) return;

        const inbox = payload.inbox || {};
        if (Number(inbox.id) !== CHATWOOT_INBOX_ID) return;

        const conv = payload.conversation || {};
        const convId = conv.id;
        if (!convId) return;

        const labels = conv.labels || [];
        if (labels.includes('atendente_on') || labels.includes('humano')) return;

        const content = (payload.content || '').trim();
        const senderName = (payload.sender && payload.sender.name) || '';

        const reply = getBotReply(content, senderName);
        if (reply) {
            setTimeout(() => {
                sendChatwootMessage(convId, reply);
            }, 350);
        }
    } catch (e) {
        console.error('[CHATWOOT-BOT-PROCESS-ERR]', e);
    }
}

app.post('/api/chatwoot-n8n-bot', (req, res) => {
    res.json({ ok: true });
    handleChatwootBotWebhook(req.body);
});

const { exec } = require('child_process');

// 4. Sincronização Instantânea com o GitHub
app.all('/api/sync-github', (req, res) => {
    const cmd = `
        git fetch origin main && git reset --hard origin/main
        mkdir -p tmp && touch tmp/restart.txt
        echo "=== DOCKER CONTAINERS ==="
        docker ps --format 'table {{.Names}}\t{{.Status}}'
        (docker cp cursos/n8n/gestor.html curso-n8n:/app/gestor.html || true)
        (docker cp cursos/n8n/index.html curso-n8n:/app/index.html || true)
        (docker cp cursos/n8n/servidor_dados.py curso-n8n:/app/servidor_dados.py || true)
        (docker cp cursos/chatwoot/gestor.html curso-chatwoot:/app/gestor.html || true)
        (docker cp cursos/chatwoot/index.html curso-chatwoot:/app/index.html || true)
        (docker cp cursos/chatwoot/servidor_dados.py curso-chatwoot:/app/servidor_dados.py || true)
        (docker restart curso-n8n curso-chatwoot || true)
    `;
    exec(cmd, { cwd: __dirname, shell: '/bin/bash' }, (err, stdout, stderr) => {
        if (err) {
            return res.status(500).json({ success: false, error: err.message, stderr, stdout });
        }
        res.json({ success: true, message: 'Site sincronizado e containers atualizados!', output: stdout.trim() });
        setTimeout(() => { process.exit(0); }, 500);
    });
});

app.use(express.static(__dirname));

app.use((req, res) => {
    const notFoundPath = path.join(__dirname, '404.html');
    if (fs.existsSync(notFoundPath)) {
        return res.status(404).sendFile(notFoundPath);
    }
    res.status(404).send('Página não encontrada');
});

app.listen(PORT, () => {
    console.log(`[Agente3D / 3Dígitos] Servidor ativo em http://localhost:${PORT}`);
});
