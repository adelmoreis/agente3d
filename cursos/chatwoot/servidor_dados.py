#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Servidor do curso Chatwoot Academia Agente3d, com BANCO DE DADOS PROTEGIDO.

 - Serve o curso (index.html, apostila.html, ...) e guarda TODOS os dados em  dados/banco.json
   (alunos, progresso, pagamentos, metas, duvidas, configuracoes).
 - A pasta  dados/  NUNCA e tocada quando voce atualiza o curso: atualizar = trocar os .html/.js.
 - Copias automaticas em  dados/backups/  (ao ligar, a cada 15 min se algo mudou, e antes de restaurar).
 - Alunos so enxergam os proprios dados. Tudo do gestor exige login de gestor.
Precisa apenas de Python 3 (sem instalar nada).
"""
import os, sys, json, time, hmac, hashlib, base64, secrets, threading, re, shutil, mimetypes
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler
from urllib.parse import urlparse, parse_qs

ROOT = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(ROOT, 'dados')
BK = os.path.join(DATA, 'backups')
DB_FILE = os.path.join(DATA, 'banco.json')
KEY_FILE = os.path.join(DATA, 'segredo.key')
PORT = int(os.environ.get('PORT') or (sys.argv[1] if len(sys.argv) > 1 else 8080))
STATIC_OK = {'.html', '.js', '.css', '.png', '.jpg', '.jpeg', '.svg', '.ico', '.webp', '.gif', '.woff', '.woff2', '.mp3', '.mp4', '.txt'}
LOCK = threading.RLock()
DOCS = {}
DIRTY = {'v': False}
FAILS = {}

def b64(b): return base64.b64encode(b).decode()
def pw_hash(pw, salt_b64): return b64(hashlib.pbkdf2_hmac('sha256', pw.encode('utf-8'), base64.b64decode(salt_b64), 100000, 32))
def now(): return int(time.time() * 1000)

os.makedirs(BK, exist_ok=True)

def valid_docs(d):
    return isinstance(d, dict) and all(isinstance(k, str) and re.match(r'^[a-z]+/[^/]+$', k) and isinstance(v, dict) for k, v in d.items())

def read_file(p):
    with open(p, 'r', encoding='utf-8') as f:
        j = json.load(f)
    d = j.get('docs') if isinstance(j, dict) and 'docs' in j else j
    if not valid_docs(d): raise ValueError('formato invalido')
    return d

def backups_list():
    out = []
    for n in sorted(os.listdir(BK), reverse=True):
        if n.endswith('.json'):
            p = os.path.join(BK, n)
            out.append({'name': n, 'size': os.path.getsize(p), 'at': int(os.path.getmtime(p) * 1000)})
    return out

def write_db():
    tmp = DB_FILE + '.tmp'
    with open(tmp, 'w', encoding='utf-8') as f:
        json.dump({'v': 1, 'docs': DOCS}, f, ensure_ascii=False)
        f.flush(); os.fsync(f.fileno())
    os.replace(tmp, DB_FILE)
    DIRTY['v'] = True

def snapshot(tag='auto'):
    if not os.path.exists(DB_FILE): return None
    name = 'banco-%s-%s.json' % (time.strftime('%Y%m%d-%H%M%S'), tag)
    shutil.copy2(DB_FILE, os.path.join(BK, name))
    for old in backups_list()[300:]:
        try: os.remove(os.path.join(BK, old['name']))
        except OSError: pass
    return name

def load_db():
    global DOCS
    if os.path.exists(DB_FILE):
        try:
            DOCS = read_file(DB_FILE)
        except Exception:
            bad = os.path.join(DATA, 'banco.corrompido-%s.json' % time.strftime('%Y%m%d-%H%M%S'))
            os.replace(DB_FILE, bad)
            print('ATENCAO: banco.json estava danificado. Guardei em', bad)
            DOCS = {}
            for b in backups_list():
                try:
                    DOCS = read_file(os.path.join(BK, b['name'])); print('Restaurado da copia', b['name']); break
                except Exception: continue
    if 'config/admin' not in DOCS:
        env_email = (os.environ.get('ADMIN_EMAIL') or '').strip().lower()
        env_pass = os.environ.get('ADMIN_PASSWORD') or ''
        if env_email and env_pass:
            rand_salt = b64(secrets.token_bytes(16))
            DOCS['config/admin'] = {'email': env_email, 'salt': rand_salt, 'hash': pw_hash(env_pass, rand_salt), 'def': False, 'v': 1, 'at': now()}
    # Migra logins para minúsculas caso existam com maiúsculas
    migrated = False
    for k in list(DOCS.keys()):
        if k.startswith('logins/'):
            clean_k = 'logins/' + k[7:].strip().lower()
            if clean_k != k:
                DOCS[clean_k] = DOCS[k]
                DOCS.pop(k, None)
                migrated = True
    # Limpa automaticamente registros fantasmas de visitantes sem cadastro nem progresso
    before_len = len(DOCS)
    DOCS = {k: v for k, v in DOCS.items() if not (k.startswith('progress/') and not v.get('sid') and not v.get('name'))}
    if len(DOCS) != before_len:
        print('Limpeza: removidos %d registros fantasmas de visitantes sem cadastro.' % (before_len - len(DOCS)))
    write_db()
    snapshot('inicio')

def secret():
    if not os.path.exists(KEY_FILE):
        with open(KEY_FILE, 'w') as f: f.write(secrets.token_hex(32))
    return open(KEY_FILE).read().strip().encode()
SECRET = None

def sign(p):
    body = base64.urlsafe_b64encode(json.dumps(p, separators=(',', ':')).encode()).decode().rstrip('=')
    return body + '.' + hmac.new(SECRET, body.encode(), hashlib.sha256).hexdigest()

def verify(tok):
    try:
        body, sig = tok.rsplit('.', 1)
        if not hmac.compare_digest(sig, hmac.new(SECRET, body.encode(), hashlib.sha256).hexdigest()): return None
        p = json.loads(base64.urlsafe_b64decode(body + '=' * (-len(body) % 4)))
        if p.get('exp', 0) < time.time(): return None
        if p.get('r') == 'a':
            ad = DOCS.get('config/admin') or {}
            if p.get('pv') != (ad.get('hash') or '')[:10]: return None
        return p
    except Exception:
        return None

def merge_update(old, upd):
    new = dict(old)
    new.update(upd)
    if isinstance(upd.get('perms'), dict):
        p = dict(old.get('perms') or {}); p.update(upd['perms']); new['perms'] = p
    return new

def find_login_doc(u):
    if not u: return None, None
    u_str = str(u).strip()
    k = 'logins/' + u_str
    if k in DOCS: return k, DOCS[k]
    k_low = k.lower()
    for ek, ev in DOCS.items():
        if ek.lower() == k_low:
            return ek, ev
    return None, None

# --- CHATWOOT BOT HIBRIDO (IA + BOTOES INTERATIVOS - CURSO N8N) ---
CHATWOOT_BOT_INBOX_ID = 29
CHATWOOT_BOT_ACCOUNT_ID = 1
BOT_SEEN_KEYS = {}
BOT_CONV_NAMES = {}
BOT_ASKED_NAME = set()
BOT_SEEN_LOCK = threading.Lock()

def get_bot_cfg():
    cfg = DOCS.get('config/bot') or {}
    openai_key = os.environ.get('OPENAI_API_KEY') or cfg.get('openai_key') or ''
    if not openai_key:
        try:
            wf_path = os.path.join(ROOT, 'n8n-workflow-curso-n8n.json')
            if os.path.isfile(wf_path):
                with open(wf_path, 'r', encoding='utf-8') as f:
                    wf = json.load(f)
                for n in wf.get('nodes', []):
                    if n.get('name') == 'Config':
                        for a in n.get('parameters', {}).get('assignments', {}).get('assignments', []):
                            if a.get('name') == 'openaiKey' and a.get('value'):
                                openai_key = a['value']
                                break
        except Exception:
            pass
    return {
        'openai_key': openai_key,
        'chatwoot_token': os.environ.get('CHATWOOT_TOKEN') or cfg.get('chatwoot_token') or 'cnsoWqY9xnWS9NZbKF2avLWX',
        'chatwoot_url': (os.environ.get('CHATWOOT_URL') or cfg.get('chatwoot_url') or 'https://chatwoot.agente3d.net').rstrip('/'),
        'inbox_id': int(cfg.get('inbox_id') or CHATWOOT_BOT_INBOX_ID),
        'link_pix': cfg.get('link_pix') or 'https://mpago.la/33aCBAY',
        'link_cartao': cfg.get('link_cartao') or 'https://mpago.li/2aieYQJa',
        'link_whatsapp_vip': cfg.get('link_whatsapp_vip') or 'https://chat.whatsapp.com/CLUu662jFtvL9r2ahPaOJa',
        'hybrid_enabled': cfg.get('hybrid_enabled', True)
    }

def bot_seen_once(key):
    t = time.time()
    with BOT_SEEN_LOCK:
        expired = [k for k, ts in BOT_SEEN_KEYS.items() if t - ts > 600]
        for k in expired:
            BOT_SEEN_KEYS.pop(k, None)
        if key in BOT_SEEN_KEYS:
            return False
        BOT_SEEN_KEYS[key] = t
        return True

def bahia_greeting():
    h = int(((time.time() - 3 * 3600) % 86400) // 3600)
    if 5 <= h < 12: return 'Bom dia'
    if 12 <= h < 18: return 'Boa tarde'
    return 'Boa noite'

def clean_visitor_name(raw_name):
    if not raw_name: return ''
    s = str(raw_name).strip()
    if '-' in s or re.search(r'\d', s): return ''
    s = re.sub(r'visitante', '', s, flags=re.I)
    s = re.sub(r'[^a-zA-ZÀ-ÿ\s]', ' ', s)
    parts = [w for w in s.split() if len(w) >= 2]
    return parts[0] if parts else ''

NON_NAME_WORDS = {
    'oi', 'oii', 'oiii', 'ola', 'olá', 'opa', 'eai', 'eae', 'salve', 'fala', 'hey', 'hello', 'hi',
    'bom', 'boa', 'dia', 'tarde', 'noite', 'tudo', 'bem', 'sim', 'nao', 'não', 'ok', 'blz', 'beleza',
    'obrigado', 'obrigada', 'valeu', 'por', 'favor', 'quero', 'preciso', 'gostaria', 'tenho', 'estou',
    'como', 'qual', 'quais', 'quanto', 'quantos', 'onde', 'quando', 'porque', 'quem', 'que', 'tem',
    'pode', 'posso', 'voce', 'você', 'voces', 'vocês', 'saber', 'ver', 'conhecer', 'entender',
    'ajuda', 'ajudar', 'duvida', 'dúvida', 'duvidas', 'dúvidas', 'informacao', 'informação',
    'informacoes', 'informações', 'alguma', 'algumas', 'algum', 'alguns', 'uma', 'uns', 'sobre',
    'esse', 'essa', 'este', 'esta', 'isso', 'isto', 'aqui', 'agora', 'mais', 'menos', 'muito',
    'falar', 'atendente', 'humano', 'suporte', 'gestor', 'menu', 'opcoes', 'opções', 'opcao', 'opção',
    'inicio', 'início', 'voltar', 'principal', 'teste', 'testar', 'funciona', 'gratis', 'grátis',
    'gratuito', 'gratuita', 'aula', 'aulas', 'curso', 'cursos', 'n8n', 'valor', 'valores', 'preco',
    'preço', 'custa', 'custo', 'pix', 'cartao', 'cartão', 'pagar', 'pagamento', 'comprar', 'compra',
    'inscricao', 'inscrição', 'inscrever', 'matricula', 'matrícula', 'login', 'senha', 'acesso',
    'entrar', 'aluno', 'aluna', 'certificado', 'apostila', 'degustacao', 'degustação', 'mundo',
    'mundos', 'whatsapp', 'zap', 'grupo', 'vip', 'desconto', 'parcela', 'parcelar', 'celular',
    'computador', 'notebook', 'nada', 'ninguem', 'ninguém', 'anonimo', 'anônimo', 'visitante',
    'meu', 'minha', 'nome', 'chamo', 'sou', 'dizer', 'falar', 'passar', 'mandar', 'manda', 'envia',
    'enviar', 'mostra', 'mostrar', 'queria', 'gostei', 'legal', 'show', 'top', 'massa', 'certo',
    'claro', 'talvez', 'depois', 'antes', 'primeiro', 'outro', 'outra', 'coisa', 'coisas', 'problema',
    'erro', 'link', 'site', 'pagina', 'página', 'contato', 'email', 'telefone', 'numero', 'número'
}
NAME_PREPS = {'de', 'da', 'do', 'dos', 'das', 'e'}

def _format_name_words(words):
    out = []
    for i, w in enumerate(words):
        wl = w.lower()
        if i > 0 and wl in NAME_PREPS:
            out.append(wl)
        else:
            out.append(wl[0].upper() + wl[1:])
    return out[0], ' '.join(out)

def extract_visitor_name(text):
    raw = (text or '').strip()
    if not raw or len(raw) > 80:
        return None, None
    if re.search(r'[0-9@]|https?://|\.com', raw, flags=re.I):
        return None, None

    m = re.search(
        r'(?:meu\s+nome\s+[eé]|me\s+chamo|pode\s+me\s+chamar\s+de|aqui\s+[eé]\s+(?:o|a)?|eu\s+sou\s+(?:o|a)?|sou\s+(?:o|a)?)\s+([A-Za-zÀ-ÿ\'\-]+(?:\s+[A-Za-zÀ-ÿ\'\-]+){0,3})',
        raw,
        flags=re.I
    )
    if m:
        cand = m.group(1).strip(" .,!?;:")
        words = []
        for w in cand.split():
            wl = w.lower().strip(".,!?;:")
            if wl in NON_NAME_WORDS:
                break
            if wl in NAME_PREPS and words:
                words.append(wl)
                continue
            if len(wl) < 2 or not re.match(r"^[A-Za-zÀ-ÿ'\-]+$", wl):
                break
            words.append(wl)
        while words and words[-1].lower() in NAME_PREPS:
            words.pop()
        if words and words[0].lower() not in NAME_PREPS:
            return _format_name_words(words[:4])

    if '?' in raw:
        return None, None
    cleaned = re.sub(r'^(?:oi+|ol[aá]+|opa|e\s*a[ií]|bom\s+dia|boa\s+tarde|boa\s+noite)[,!.\s]+', '', raw, flags=re.I)
    cleaned = cleaned.strip(" .,!?;:-")
    if not cleaned:
        return None, None
    words = cleaned.split()
    if not (1 <= len(words) <= 4):
        return None, None
    if words[0].lower() in NAME_PREPS or words[-1].lower() in NAME_PREPS:
        return None, None
    for i, w in enumerate(words):
        wl = w.lower()
        if i > 0 and wl in NAME_PREPS:
            continue
        if len(wl) < 2 or not re.match(r"^[A-Za-zÀ-ÿ'\-]+$", wl):
            return None, None
        if wl in NON_NAME_WORDS:
            return None, None
    return _format_name_words(words)

def save_chatwoot_contact_name(cfg, contact_id, full_name):
    if not contact_id or not full_name: return
    try:
        chatwoot_api_req(cfg, 'PUT', f'/contacts/{contact_id}', {'name': full_name}, timeout=8)
    except Exception as e:
        print('[CHATWOOT-BOT-CONTACT-ERROR]', e)

def chatwoot_api_req(cfg, method, path, body=None, timeout=10):
    url = f"{cfg['chatwoot_url']}/api/v1/accounts/{CHATWOOT_BOT_ACCOUNT_ID}{path}"
    data_bytes = json.dumps(body).encode('utf-8') if body is not None else None
    headers = {'api_access_token': cfg['chatwoot_token']}
    if data_bytes is not None:
        headers['Content-Type'] = 'application/json'
    req = urllib.request.Request(url, data=data_bytes, headers=headers, method=method)
    with urllib.request.urlopen(req, timeout=timeout) as res:
        raw = res.read().decode('utf-8')
        return json.loads(raw) if raw else {}

def set_chatwoot_typing(cfg, conv_id, status='on'):
    try:
        chatwoot_api_req(cfg, 'POST', f'/conversations/{conv_id}/toggle_typing_status', {'typing_status': status}, timeout=5)
    except Exception:
        pass

def fetch_chatwoot_history(cfg, conv_id):
    try:
        res = chatwoot_api_req(cfg, 'GET', f'/conversations/{conv_id}/messages', timeout=8)
        return res.get('payload') if isinstance(res, dict) else []
    except Exception as e:
        print('[CHATWOOT-BOT-HIST-ERROR]', e)
        return []

def send_chatwoot_bot_message(cfg, conv_id, reply_data):
    try:
        body = {
            'content': reply_data.get('content', ''),
            'message_type': 'outgoing'
        }
        if reply_data.get('items'):
            body['content_type'] = 'input_select'
            body['content_attributes'] = {'items': reply_data['items']}
        chatwoot_api_req(cfg, 'POST', f'/conversations/{conv_id}/messages', body, timeout=10)
    except Exception as e:
        print('[CHATWOOT-BOT-SEND-ERROR]', e)

MAIN_MENU_ITEMS = [
    {'title': 'Apostila Grátis', 'value': 'apostila_gratis'},
    {'title': 'Preços', 'value': 'preco'},
    {'title': '4 Mundos', 'value': 'conteudo'},
    {'title': 'Sou Aluno', 'value': 'login'},
    {'title': 'Falar no WhatsApp', 'value': 'whatsapp'}
]

def get_button_response(value_key, sender_name, cfg):
    t = (value_key or '').lower().strip()
    link_pix = cfg['link_pix']
    link_cartao = cfg['link_cartao']
    link_vip = cfg['link_whatsapp_vip']
    nome = clean_visitor_name(sender_name)
    saud = bahia_greeting()

    if t in ('apostila_gratis', 'aula_gratis'):
        return {
            'content': (
                "🎁 **Apostila Grátis Liberada (Módulo 1)!**\n\n"
                "Entre agora no nosso **Grupo VIP do WhatsApp** para receber gratuitamente o **Módulo 1 da Apostila Inteligente do Curso N8N**:\n"
                f"👉 {link_vip}\n\n"
                "Se tiver qualquer dúvida, pode digitar aqui ou voltar ao menu:"
            ),
            'items': [
                {'title': '↩ Menu Principal', 'value': 'menu'}
            ]
        }

    if t == 'conteudo':
        return {
            'content': (
                "📖 **Jornada dos 4 Mundos do Curso N8N (Academia Agente3D):**\n\n"
                "🔹 **Mundo 1 — Primeiros Passos:** Fundamentos práticos no simulador, nós essenciais e manipulação de dados.\n"
                "🔹 **Mundo 2 — Dados e Decisões:** Webhooks, APIs externas, WhatsApp, integrações e fluxos condicionais.\n"
                "🔹 **Mundo 3 — Domador de Erros:** Blindagem profissional, loops, tratamento de falhas e boas práticas.\n"
                "🔹 **Mundo 4 — Forja da IA:** Agentes autônomos de IA conectados a ChatGPT/OpenAI, memórias e ferramentas.\n\n"
                "✨ Inclui **5 mentores**, tutor que analisa a sua tela, quizzes, **Apostila Interativa completa** e **Certificado**!\n"
                "Ficou alguma dúvida específica? Pode digitar livremente ou escolher abaixo:"
            ),
            'items': [
                {'title': 'Apostila Grátis', 'value': 'apostila_gratis'},
                {'title': 'Preços', 'value': 'preco'},
                {'title': 'WhatsApp', 'value': 'whatsapp'},
                {'title': '↩ Menu', 'value': 'menu'}
            ]
        }

    if t == 'preco':
        return {
            'content': (
                "💰 **Oferta de Lançamento (100 primeiros alunos):**\n\n"
                "⚡ **R$ 88,20 à vista no Pix** (10% de desconto)\n"
                "💳 **R$ 98,00 no Cartão** em até **6x de R$ 16,33**\n\n"
                "✅ 3 meses de acesso completo à plataforma com simulador\n"
                "✅ Todos os 4 Mundos + Apostila Completa + Certificado\n"
                "✅ Acompanhamento com a turma e sala no WhatsApp e Telegram\n\n"
                "Como você prefere fazer sua inscrição? (Ou digite sua dúvida aqui!)"
            ),
            'items': [
                {'title': 'Pagar Pix', 'value': 'pagar_pix'},
                {'title': 'Cartão 6x', 'value': 'pagar_cartao'},
                {'title': 'Apostila Grátis', 'value': 'apostila_gratis'},
                {'title': '↩ Menu', 'value': 'menu'}
            ]
        }

    if t == 'pagar_pix':
        return {
            'content': (
                "⚡ **Link Seguro para Pagamento no Pix (R$ 88,20 à vista):**\n\n"
                f"👉 {link_pix}\n\n"
                "Assim que o Pix for confirmado, seu login e senha chegam automaticamente por e-mail e WhatsApp!"
            ),
            'items': [
                {'title': 'Já paguei', 'value': 'whatsapp_paguei'},
                {'title': 'Cartão 6x', 'value': 'pagar_cartao'},
                {'title': '↩ Menu', 'value': 'menu'}
            ]
        }

    if t == 'pagar_cartao':
        return {
            'content': (
                "💳 **Link Seguro para Pagamento no Cartão (R$ 98 em até 6x de R$ 16,33):**\n\n"
                f"👉 {link_cartao}\n\n"
                "Você pode parcelar de 1x até 6x. Assim que aprovar, seu acesso chega por e-mail e WhatsApp!"
            ),
            'items': [
                {'title': 'Já paguei', 'value': 'whatsapp_paguei'},
                {'title': 'Pagar Pix', 'value': 'pagar_pix'},
                {'title': '↩ Menu', 'value': 'menu'}
            ]
        }

    if t == 'login':
        return {
            'content': (
                "🔑 **Área do Aluno — Academia N8N:**\n\n"
                "Acesse a plataforma com o usuário e senha enviados pelo gestor:\n"
                "👉 https://curson8n.agente3d.net/\n\n"
                "Precisa de ajuda com seu acesso? Escolha abaixo ou digite sua dúvida:"
            ),
            'items': [
                {'title': 'Esqueci Senha', 'value': 'esqueci_senha'},
                {'title': 'WhatsApp', 'value': 'whatsapp'},
                {'title': '↩ Menu', 'value': 'menu'}
            ]
        }

    if t == 'esqueci_senha':
        return {
            'content': (
                "🆘 **Recuperação de Login ou Senha:**\n\n"
                "Chame nosso gestor diretamente no WhatsApp para recuperar ou redefinir seu acesso rapidinho:\n"
                "👉 https://wa.me/5574998161911?text=Ol%C3%A1!%20Sou%20aluno%20do%20Curso%20N8N%20e%20preciso%20de%20ajuda%20com%20meu%20login%20ou%20senha"
            ),
            'items': [
                {'title': '↩ Menu', 'value': 'menu'}
            ]
        }

    if t in ('whatsapp', 'whatsapp_paguei'):
        msg_wa = (
            "Ol%C3%A1!%20Acabei%20de%20fazer%20o%20pagamento%20do%20Curso%20N8N%20e%20quero%20confirmar%20meu%20acesso"
            if t == 'whatsapp_paguei'
            else "Ol%C3%A1!%20Vim%20pelo%20Chat%20do%20Curso%20N8N%20e%20gostaria%20de%20atendimento"
        )
        return {
            'content': (
                "💬 **Atendimento Direto no WhatsApp:**\n\n"
                "Fale diretamente com nossa equipe pelo link abaixo:\n"
                f"👉 https://wa.me/5574998161911?text={msg_wa}\n\n"
                "📱 WhatsApp: **(74) 99816-1911** · E-mail comercial: `3digitos2023@gmail.com`\n"
                "Se quiser continuar tirando dúvidas aqui comigo, é só digitar!"
            ),
            'items': [
                {'title': 'Apostila Grátis', 'value': 'apostila_gratis'},
                {'title': '↩ Menu', 'value': 'menu'}
            ]
        }

    if t == 'menu':
        ola = f"{saud}, {nome}!" if nome else f"{saud}!"
        return {
            'content': (
                f"{ola} Seja bem-vindo à **Academia N8N**! 🤖✨\n\n"
                "Você pode **digitar qualquer pergunta livremente** aqui embaixo que eu respondo na hora, ou tocar em um dos atalhos rápidos:"
            ),
            'items': MAIN_MENU_ITEMS
        }

    return None

def pick_contextual_pills(user_text, ai_reply):
    return [
        {'title': '↩ Menu Principal', 'value': 'menu'}
    ]

def call_openai_hybrid(user_text, sender_name, history_msgs, cfg):
    api_key = cfg.get('openai_key')
    if not api_key:
        return None
    saud = bahia_greeting()
    nome = clean_visitor_name(sender_name)
    link_pix = cfg['link_pix']
    link_cartao = cfg['link_cartao']
    link_vip = cfg['link_whatsapp_vip']

    system_prompt = (
        "Você é o assistente virtual inteligente (modo híbrido: conversa livre + botões clicáveis) "
        "do curso N8N Academia Agente3D, da 3Dígitos / Agente3D (liderada por Adelmo Reis em Jacobina - BA).\n"
        f"Hoje é {saud.lower()} na Bahia. "
        + (f"O visitante se chama {nome}; trate-o pelo nome de forma natural.\n" if nome else "")
        + "ESTILO: Fale em português do Brasil, tom humano, simpático, direto e prestativo. "
        "Responda em 2 a 4 linhas curtas (sem textos gigantes nem listas enormes), pois logo abaixo da sua resposta haverá um botão discreto de 'Menu Principal' caso ele queira voltar às opções rápidas.\n"
        "FATOS OFICIAIS DO CURSO (não invente nada fora disso):\n"
        "- Curso prático de n8n para iniciantes totais (não precisa saber programar), 100% em português, gamificado, com simulador igual ao n8n de verdade.\n"
        "- 4 Mundos: Mundo 1 (Primeiros passos), Mundo 2 (Dados e decisões / APIs / Webhooks / WhatsApp), Mundo 3 (Domador de Erros), Mundo 4 (Forja da IA / Agentes de IA).\n"
        "- Inclui 5 mentores, tutor que analisa a tela do aluno, quizzes, apostila interativa completa e certificado de participação.\n"
        "- Funciona melhor em computador ou notebook (no celular a tela do n8n fica muito pequena).\n"
        "- OFERTA DE LANÇAMENTO (100 primeiros alunos): R$ 98,00 em até 6x de R$ 16,33 no Cartão, ou R$ 88,20 à vista no Pix (10% de desconto). Inclui 3 meses de acesso à plataforma, sala no WhatsApp e Telegram e apostila completa.\n"
        "- Pagamento no cartão tem taxa da operadora mesmo em 1x, por isso o desconto de 10% é exclusivo no Pix à vista.\n"
        "- Após o pagamento, usuário e senha chegam por e-mail e WhatsApp.\n"
        f"- DEMONSTRAÇÃO / AULA GRÁTIS: TEMOS SIM! O visitante pode testar uma aula prática de 3 minutos direto na página (https://curson8n.agente3d.net/pagina-de-vendas.html#demo) e entrar no Grupo VIP do WhatsApp para receber o Módulo 1 gratuito da Apostila:\n{link_vip}\n"
        f"- LINKS DE PAGAMENTO (envie em linha própria e sem ponto final grudado, SOMENTE se o cliente pedir ou escolher a forma): Pix -> {link_pix} | Cartão -> {link_cartao}\n"
        "- ASSUNTOS FORA DO TEMA (política, religião, futebol, piadas, etc.): responda com muita gentileza e carinho e traga a conversa suavemente de volta para o curso de n8n.\n"
        "- SUPORTE HUMANO / REEMBOLSO / NOTA FISCAL / PARCERIA: oriente com simpatia que ele pode falar diretamente com o Adelmo pelo WhatsApp (74) 99816-1911 ou e-mail 3digitos2023@gmail.com.\n"
        "Nunca diga 'vou transferir para um humano' — você atende até o fim e sempre oferece ajuda."
    )

    messages = [{'role': 'system', 'content': system_prompt}]
    for m in (history_msgs or [])[-14:]:
        if m.get('private'): continue
        mtype = m.get('message_type')
        txt = (m.get('content') or '').replace('\u200b', '').replace('\u200c', '').strip()
        if mtype in (0, 'incoming') and txt:
            messages.append({'role': 'user', 'content': txt})
        elif mtype in (1, 'outgoing'):
            if txt:
                messages.append({'role': 'assistant', 'content': txt})
            ca = m.get('content_attributes') or {}
            sv = ca.get('submitted_values') or []
            if sv and isinstance(sv, list):
                choice = sv[0].get('title') or sv[0].get('value') or ''
                if choice:
                    messages.append({'role': 'user', 'content': f'[Clicou no botão: {choice}]'})

    if not messages or messages[-1].get('role') != 'user' or messages[-1].get('content') != user_text:
        messages.append({'role': 'user', 'content': user_text})

    if len(messages) > 11:
        messages = [messages[0]] + messages[-10:]

    req_body = {
        'model': 'gpt-4o-mini',
        'temperature': 0.35,
        'max_tokens': 320,
        'messages': messages
    }
    try:
        req = urllib.request.Request(
            'https://api.openai.com/v1/chat/completions',
            data=json.dumps(req_body).encode('utf-8'),
            headers={
                'Authorization': f'Bearer {api_key}',
                'Content-Type': 'application/json'
            },
            method='POST'
        )
        with urllib.request.urlopen(req, timeout=15) as res:
            data = json.loads(res.read().decode('utf-8'))
            ai_txt = (data.get('choices') or [{}])[0].get('message', {}).get('content', '').strip()
            return ai_txt or None
    except Exception as e:
        print('[CHATWOOT-BOT-OPENAI-ERROR]', e)
        return None

def get_fallback_keyword_response(text, sender_name, cfg):
    t = (text or '').lower().strip()
    if any(k in t for k in ['aula_gratis', 'grátis', 'gratis', 'degusta', 'experimentar', 'teste', 'demonstração', 'demonstracao']):
        return get_button_response('aula_gratis', sender_name, cfg)
    if any(k in t for k in ['conteudo', 'conteúdo', 'mundo', 'grade', 'módulos', 'modulos', 'aprender', 'ementa']):
        return get_button_response('conteudo', sender_name, cfg)
    if any(k in t for k in ['pagar_pix', 'pix']):
        return get_button_response('pagar_pix', sender_name, cfg)
    if any(k in t for k in ['pagar_cartao', 'cartao', 'cartão', 'parcel']):
        return get_button_response('pagar_cartao', sender_name, cfg)
    if any(k in t for k in ['preco', 'preço', 'valor', 'custo', 'comprar', 'inscrever', 'inscrição', 'inscricao', 'matricula', 'matrícula', 'investimento', 'quanto']):
        return get_button_response('preco', sender_name, cfg)
    if any(k in t for k in ['esqueci', 'senha', 'recuperar']):
        return get_button_response('esqueci_senha', sender_name, cfg)
    if any(k in t for k in ['login', 'aluno', 'entrar', 'plataforma', 'acessar']):
        return get_button_response('login', sender_name, cfg)
    if any(k in t for k in ['whatsapp', 'humano', 'atendente', 'suporte', 'falar', 'paguei']):
        return get_button_response('whatsapp', sender_name, cfg)
    return get_button_response('menu', sender_name, cfg)

def is_explicit_menu_request(text):
    t = re.sub(r'[!?.…,\s]+', ' ', (text or '').lower()).strip()
    return t in {
        'menu', 'menu principal', 'ver menu', 'abrir menu', 'mostrar menu',
        'opcoes', 'opções', 'voltar ao menu', 'voltar ao menu principal'
    }

def process_chatwoot_n8n_webhook(payload):
    cfg = get_bot_cfg()
    conv_id = None
    typing_on = False
    try:
        if not isinstance(payload, dict): return
        if payload.get('private'): return

        inbox = payload.get('inbox') or {}
        if int(inbox.get('id') or 0) != cfg['inbox_id']: return

        conv = payload.get('conversation') or {}
        conv_id = conv.get('id')
        if not conv_id: return

        labels = conv.get('labels') or []
        if 'atendente_on' in labels or 'humano' in labels: return

        event = payload.get('event')
        msg_id = payload.get('id')
        raw_sender = payload.get('sender') or {}
        meta_sender = (conv.get('meta') or {}).get('sender') or {}
        sender_name = raw_sender.get('name') or ''
        if not sender_name or raw_sender.get('type') != 'contact':
            sender_name = meta_sender.get('name') or ''
        contact_id = meta_sender.get('id') or (raw_sender.get('id') if raw_sender.get('type') == 'contact' else None)

        with BOT_SEEN_LOCK:
            cached_name = BOT_CONV_NAMES.get(conv_id) or ''
        known_name = clean_visitor_name(sender_name) or cached_name

        if not known_name:
            if event == 'message_created' and payload.get('message_type') == 'incoming':
                if msg_id and not bot_seen_once(('msg', conv_id, msg_id)):
                    return
                content = (payload.get('content') or '').strip()
                if not content:
                    return
                first_name, full_name = extract_visitor_name(content)
                if first_name:
                    with BOT_SEEN_LOCK:
                        BOT_CONV_NAMES[conv_id] = first_name
                        BOT_ASKED_NAME.discard(conv_id)
                    save_chatwoot_contact_name(cfg, contact_id, full_name)
                    time.sleep(0.3)
                    send_chatwoot_bot_message(cfg, conv_id, {
                        'content': (
                            f"Prazer, **{first_name}**! 🎉 Seja muito bem-vindo à **Academia N8N**!\n\n"
                            "Agora você pode **digitar qualquer pergunta livremente** aqui embaixo que eu respondo na hora, ou escolher uma das opções abaixo:"
                        ),
                        'items': MAIN_MENU_ITEMS
                    })
                    return

                saud = bahia_greeting()
                with BOT_SEEN_LOCK:
                    already_asked = conv_id in BOT_ASKED_NAME
                    BOT_ASKED_NAME.add(conv_id)
                if already_asked:
                    ask_msg = (
                        "Com certeza vou te ajudar com isso! 😊\n\n"
                        "Mas antes de eu liberar o menu de opções e responder suas dúvidas, preciso primeiro saber o seu **nome**. Como posso te chamar?"
                    )
                else:
                    ask_msg = (
                        f"{saud}! Seja bem-vindo à **Academia N8N**! 🤖✨\n\n"
                        "Antes de liberar o menu e responder suas dúvidas, por favor me diga: **qual é o seu nome?**"
                    )
                time.sleep(0.3)
                send_chatwoot_bot_message(cfg, conv_id, {'content': ask_msg})
                return

            if event == 'message_updated' and payload.get('content_type') == 'input_select':
                ca = payload.get('content_attributes') or {}
                sv = ca.get('submitted_values') or []
                if sv and isinstance(sv, list):
                    choice = sv[0] if isinstance(sv[0], dict) else {}
                    val = str(choice.get('value') or choice.get('title') or '').strip()
                    if val and bot_seen_once(('sel_noname', conv_id, msg_id, val)):
                        with BOT_SEEN_LOCK:
                            BOT_ASKED_NAME.add(conv_id)
                        send_chatwoot_bot_message(cfg, conv_id, {
                            'content': "Antes de liberar as opções do menu, por favor me diga: **qual é o seu nome?** 😊"
                        })
                return
            return

        effective_name = known_name

        # CASE 1: Visitor clicked an interactive input_select button (message_updated)
        if event == 'message_updated' and payload.get('content_type') == 'input_select':
            ca = payload.get('content_attributes') or {}
            sv = ca.get('submitted_values') or []
            if not sv or not isinstance(sv, list):
                return
            choice = sv[0] if isinstance(sv[0], dict) else {}
            val = str(choice.get('value') or choice.get('title') or '').strip()
            if not val:
                return
            if not bot_seen_once(('sel', conv_id, msg_id, val)):
                return
            reply = get_button_response(val, effective_name, cfg)
            if not reply:
                reply = get_fallback_keyword_response(val, effective_name, cfg)
            if reply:
                time.sleep(0.35)
                send_chatwoot_bot_message(cfg, conv_id, reply)
            return

        # CASE 2: Visitor typed a free message (message_created + incoming)
        if event == 'message_created' and payload.get('message_type') == 'incoming':
            if msg_id and not bot_seen_once(('msg', conv_id, msg_id)):
                return
            content = (payload.get('content') or '').strip()
            if not content:
                return

            if is_explicit_menu_request(content):
                reply = get_button_response('menu', effective_name, cfg)
                time.sleep(0.3)
                send_chatwoot_bot_message(cfg, conv_id, reply)
                return

            exact_btn = get_button_response(content, effective_name, cfg)
            if exact_btn:
                time.sleep(0.3)
                send_chatwoot_bot_message(cfg, conv_id, exact_btn)
                return

            if cfg.get('hybrid_enabled') and cfg.get('openai_key'):
                set_chatwoot_typing(cfg, conv_id, 'on')
                typing_on = True
                history_msgs = fetch_chatwoot_history(cfg, conv_id)
                ai_reply = call_openai_hybrid(content, effective_name, history_msgs, cfg)
                if ai_reply:
                    pills = pick_contextual_pills(content, ai_reply)
                    send_chatwoot_bot_message(cfg, conv_id, {'content': ai_reply, 'items': pills})
                    return

            reply = get_fallback_keyword_response(content, effective_name, cfg)
            if reply:
                time.sleep(0.3)
                send_chatwoot_bot_message(cfg, conv_id, reply)
    except Exception as e:
        print('[CHATWOOT-BOT-PROCESS-ERROR]', e)
    finally:
        if typing_on and conv_id:
            set_chatwoot_typing(cfg, conv_id, 'off')

class H(BaseHTTPRequestHandler):
    protocol_version = 'HTTP/1.1'
    server_version = 'Curso/1'
    def log_message(self, *a): pass

    def send_json(self, code, obj, extra=None):
        b = json.dumps(obj, ensure_ascii=False).encode('utf-8')
        self.send_response(code)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(b)))
        self.send_header('Cache-Control', 'no-store')
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type, X-Token, X-Uid, Authorization')
        for k, v in (extra or {}).items(): self.send_header(k, v)
        self.end_headers(); self.wfile.write(b)

    def body(self):
        n = int(self.headers.get('Content-Length') or 0)
        if n > 8 * 1024 * 1024: raise ValueError('grande')
        raw = self.rfile.read(n) if n else b''
        return json.loads(raw.decode('utf-8')) if raw else {}

    def who(self):
        tok = self.headers.get('X-Token') or ''
        p = verify(tok) if tok else None
        uid = self.headers.get('X-Uid') or ''
        if not re.match(r'^[A-Za-z0-9_-]{8,48}$', uid): uid = ''
        return p, uid

    def limited(self):
        ip = self.client_address[0]
        t = [x for x in FAILS.get(ip, []) if x > time.time() - 300]
        FAILS[ip] = t
        return len(t) >= 10
    def fail(self):
        FAILS.setdefault(self.client_address[0], []).append(time.time())

    def allowed(self, method, path, p, uid):
        if p and p.get('r') == 'a': return True
        if '/' not in path: return False
        col, did = path.split('/', 1)
        sid = (p or {}).get('sid') if p and p.get('r') == 's' else ''
        if method == 'GET':
            if path == 'config/app': return True
            if col == 'students' and did in (sid, uid) and did: return True
            if col == 'saves' and sid and did == sid: return True
            return False
        if method == 'PUT':
            if col == 'progress': return bool(sid and did == sid)
            if col == 'duvidas' and did and did in (uid, sid): return True
            if col == 'saves' and sid and did == sid: return True
        return False

    def do_GET(self): self.route('GET')
    def do_HEAD(self): self.route('GET')
    def do_POST(self): self.route('POST')
    def do_PUT(self): self.route('PUT')
    def do_PATCH(self): self.route('PATCH')
    def do_DELETE(self): self.route('DELETE')
    def do_OPTIONS(self):
        self.send_response(204)
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type, X-Token, X-Uid, Authorization')
        self.send_header('Access-Control-Max-Age', '86400')
        self.end_headers()

    def route(self, method):
        u = urlparse(self.path); q = parse_qs(u.query)
        try:
            if u.path.startswith('/api/'): return self.api(method, u.path[5:], q)
            if method != 'GET': return self.send_json(405, {'err': 'metodo'})
            return self.static(u.path)
        except (ConnectionError, BrokenPipeError):
            pass
        except Exception as e:
            try: self.send_json(500, {'err': 'erro', 'msg': str(e)})
            except Exception: pass

    def static(self, path):
        path = path.split('?')[0]
        rel = 'index.html' if path in ('', '/') else path.lstrip('/')
        parts = [x for x in rel.replace('\\', '/').split('/') if x]
        if not parts or any(x in ('..', '.') or x.startswith('.') for x in parts) or parts[0].lower() == 'dados':
            self.send_response(404); self.send_header('Content-Length', '0'); self.end_headers(); return
        f = os.path.join(ROOT, *parts)
        ext = os.path.splitext(f)[1].lower()
        if ext not in STATIC_OK or not os.path.isfile(f):
            self.send_response(404); self.send_header('Content-Length', '0'); self.end_headers(); return
        data = open(f, 'rb').read()
        ct = mimetypes.guess_type(f)[0] or 'application/octet-stream'
        if ext in ('.html', '.js', '.css'): ct += '; charset=utf-8'
        self.send_response(200)
        self.send_header('Content-Type', ct); self.send_header('Content-Length', str(len(data)))
        self.send_header('Cache-Control', 'no-cache')
        self.send_header('Access-Control-Allow-Origin', '*')
        self.end_headers(); self.wfile.write(data)

    def api(self, method, ep, q):
        p, uid = self.who()
        isadmin = bool(p and p.get('r') == 'a')
        if ep == 'ping': return self.send_json(200, {'ok': True, 'v': 1})
        if ep == 'chatwoot-n8n-bot' and method == 'POST':
            b = self.body()
            threading.Thread(target=process_chatwoot_n8n_webhook, args=(b,), daemon=True).start()
            return self.send_json(200, {'ok': True})
        if ep == 'salt' and method == 'GET':
            u = (q.get('user') or [''])[0]
            _, d = find_login_doc(u)
            return self.send_json(200, {'salt': d.get('salt') if d else None})
        if ep == 'adminsalt' and method == 'GET':
            ad = DOCS.get('config/admin') or {}
            return self.send_json(200, {'salt': ad.get('salt'), 'setup': not bool(ad.get('hash'))})
        if ep == 'login' and method == 'POST':
            if self.limited(): return self.send_json(429, {'err': 'rate'})
            b = self.body(); u = str(b.get('user') or ''); h = str(b.get('h') or '')
            k, d = find_login_doc(u)
            if not d: return self.send_json(401, {'err': 'nouser'})
            if not hmac.compare_digest(h, d.get('hash') or ''):
                self.fail(); return self.send_json(401, {'err': 'bad'})
            sid = d.get('sid')
            s_doc = DOCS.get('students/' + sid) if sid else None
            if d.get('status') == 'bloqueado' or (s_doc and s_doc.get('status') == 'bloqueado'):
                return self.send_json(403, {'err': 'bloqueado', 'msg': 'Seu acesso está pausado. Fale com o seu gestor.'})
            tok = sign({'r': 's', 'sid': d.get('sid'), 'exp': time.time() + 30 * 86400})
            return self.send_json(200, {'token': tok, 'd': {k: d.get(k) for k in ('sid', 'name', 'status', 'perms')}})
        if ep == 'adminsetup' and method == 'POST':
            if self.limited(): return self.send_json(429, {'err': 'rate'})
            with LOCK:
                ad = DOCS.get('config/admin') or {}
                if ad.get('hash'):
                    return self.send_json(403, {'err': 'already_configured'})
                b = self.body()
                em = str(b.get('email') or '').strip().lower()
                ns = str(b.get('salt') or '').strip()
                nh = str(b.get('hash') or '').strip()
                if not re.match(r'^[^\s@]+@[^\s@]+\.[^\s@]+$', em) or len(ns) < 16 or len(nh) < 32:
                    return self.send_json(400, {'err': 'invalid'})
                DOCS['config/admin'] = {'email': em, 'salt': ns, 'hash': nh, 'def': False, 'v': 1, 'at': now()}
                write_db()
            tok = sign({'r': 'a', 'pv': nh[:10], 'exp': time.time() + 12 * 3600})
            return self.send_json(200, {'ok': True, 'token': tok, 'e': em, 'def': False})
        if ep == 'admin' and method == 'POST':
            if self.limited(): return self.send_json(429, {'err': 'rate'})
            b = self.body(); ad = DOCS.get('config/admin') or {}
            if not ad.get('hash'):
                return self.send_json(403, {'err': 'setup'})
            ok = str(b.get('email') or '').strip().lower() == str(ad.get('email') or '').lower() and hmac.compare_digest(str(b.get('h') or ''), ad.get('hash') or '')
            if not ok:
                self.fail(); return self.send_json(401, {'err': 'bad'})
            tok = sign({'r': 'a', 'pv': (ad.get('hash') or '')[:10], 'exp': time.time() + 12 * 3600})
            return self.send_json(200, {'token': tok, 'e': ad.get('email'), 'def': bool(ad.get('def'))})
        if ep == 'adminpass' and method == 'POST':
            if not isadmin: return self.send_json(403, {'err': 'negado'})
            if self.limited(): return self.send_json(429, {'err': 'rate'})
            b = self.body()
            with LOCK:
                ad = DOCS.get('config/admin') or {}
                cur_h = str(b.get('current_h') or '')
                if not ad.get('hash') or not hmac.compare_digest(cur_h, ad.get('hash') or ''):
                    self.fail(); return self.send_json(401, {'err': 'bad_current'})
                em = str(b.get('email') or ad.get('email') or '').strip().lower()
                ns = str(b.get('salt') or '').strip()
                nh = str(b.get('hash') or '').strip()
                if not re.match(r'^[^\s@]+@[^\s@]+\.[^\s@]+$', em) or len(ns) < 16 or len(nh) < 32:
                    return self.send_json(400, {'err': 'invalid'})
                DOCS['config/admin'] = {'email': em, 'salt': ns, 'hash': nh, 'def': False, 'v': 1, 'at': now()}
                write_db()
            tok = sign({'r': 'a', 'pv': nh[:10], 'exp': time.time() + 12 * 3600})
            return self.send_json(200, {'ok': True, 'token': tok, 'e': em, 'def': False})
        if ep == 'doc':
            path = (q.get('path') or [''])[0]
            if not re.match(r'^[a-z]+/[^/]+$', path): return self.send_json(400, {'err': 'caminho'})
            if not self.allowed(method, path, p, uid): return self.send_json(403, {'err': 'negado'})
            with LOCK:
                if method == 'GET':
                    d = DOCS.get(path)
                    if d is None and path.startswith('logins/'):
                        _, d = find_login_doc(path[7:])
                    return self.send_json(200, {'exists': d is not None, 'data': d})
                b = self.body()
                if not isinstance(b, dict): return self.send_json(400, {'err': 'formato'})
                if method == 'PUT':
                    if path.startswith('logins/'):
                        clean_path = 'logins/' + path[7:].strip().lower()
                        old_k, _ = find_login_doc(path[7:])
                        if old_k and old_k != clean_path:
                            DOCS.pop(old_k, None)
                        path = clean_path
                    DOCS[path] = b
                elif method == 'PATCH':
                    if path not in DOCS:
                        if path.startswith('logins/'):
                            real_k, _ = find_login_doc(path[7:])
                            if real_k: path = real_k
                            else: return self.send_json(404, {'err': 'nao existe'})
                        else:
                            return self.send_json(404, {'err': 'nao existe'})
                    DOCS[path] = merge_update(DOCS[path], b)
                elif method == 'DELETE':
                    DOCS.pop(path, None)
                    if path.startswith('logins/'):
                        real_k, _ = find_login_doc(path[7:])
                        if real_k: DOCS.pop(real_k, None)
                else: return self.send_json(405, {'err': 'metodo'})
                write_db()
            return self.send_json(200, {'ok': True})
        if ep == 'lead' and method == 'POST':
            if self.limited(): return self.send_json(429, {'err': 'rate'})
            b = self.body()
            name = str(b.get('name') or '').strip()
            phone = str(b.get('phone') or '').strip()
            email = str(b.get('email') or '').strip()
            origem = str(b.get('origem') or 'pagina-de-vendas').strip()
            if not (phone or email):
                return self.send_json(400, {'err': 'contato_obrigatorio'})
            clean_phone = re.sub(r'\D', '', phone)
            lead_id = clean_phone if len(clean_phone) >= 8 else re.sub(r'[^a-zA-Z0-9_-]', '', email)
            if not lead_id: lead_id = str(int(time.time()))
            path = 'leads/' + lead_id
            lead_data = {
                'id': lead_id,
                'name': name,
                'phone': phone,
                'email': email,
                'origem': origem,
                'status': 'novo',
                'ts': int(time.time()),
                'created_at': time.strftime('%Y-%m-%d %H:%M:%S')
            }
            with LOCK:
                DOCS[path] = lead_data
                write_db()
            webhook_url = os.environ.get('N8N_LEAD_WEBHOOK') or (DOCS.get('config/webhooks') or {}).get('n8n_lead') or 'https://n8nai.agente3d.net/webhook/lead-capturado-chatwoot'
            try:
                import threading, urllib.request, urllib.parse
                def fwd(url, payload):
                    try:
                        req = urllib.request.Request(
                            url,
                            data=json.dumps(payload).encode('utf-8'),
                            headers={'Content-Type': 'application/json', 'User-Agent': 'CursoChatwoot-LeadNotifier/1.0'}
                        )
                        urllib.request.urlopen(req, timeout=6)
                    except Exception:
                        pass
                def sync_chatwoot(lead):
                    try:
                        token = 'cnsoWqY9xnWS9NZbKF2avLWX'
                        account_id = 1
                        inbox_id = 19
                        base = 'https://chatwoot.agente3d.net'
                        name = lead.get('name') or 'Visitante'
                        phone = lead.get('phone') or ''
                        email = lead.get('email') or ''
                        digits = re.sub(r'\D', '', phone)
                        if len(digits) <= 11 and not digits.startswith('55'):
                            digits = '55' + digits
                        formatted = '+' + digits if digits else ''

                        contact_id = None
                        if digits:
                            url_s = f"{base}/api/v1/accounts/{account_id}/contacts/search?q={urllib.parse.quote(digits)}"
                            req_s = urllib.request.Request(url_s, headers={'api_access_token': token})
                            try:
                                with urllib.request.urlopen(req_s, timeout=6) as r:
                                    res = json.loads(r.read().decode())
                                    if res.get('payload'):
                                        contact_id = res['payload'][0]['id']
                            except Exception:
                                pass

                        if not contact_id:
                            url_c = f"{base}/api/v1/accounts/{account_id}/contacts"
                            body_c = {'name': name, 'email': email, 'phone_number': formatted, 'custom_attributes': {'origem': 'pagina_de_vendas_modulo1', 'cupom': 'VIP10'}}
                            req_c = urllib.request.Request(url_c, data=json.dumps(body_c).encode('utf-8'), headers={'api_access_token': token, 'Content-Type': 'application/json'})
                            try:
                                with urllib.request.urlopen(req_c, timeout=6) as r:
                                    res = json.loads(r.read().decode())
                                    contact_id = res['payload']['contact']['id']
                            except Exception:
                                pass

                        if contact_id:
                            url_conv = f"{base}/api/v1/accounts/{account_id}/conversations"
                            body_conv = {'inbox_id': inbox_id, 'contact_id': contact_id, 'status': 'open'}
                            req_conv = urllib.request.Request(url_conv, data=json.dumps(body_conv).encode('utf-8'), headers={'api_access_token': token, 'Content-Type': 'application/json'})
                            try:
                                with urllib.request.urlopen(req_conv, timeout=6) as r:
                                    res_conv = json.loads(r.read().decode())
                                    conv_id = res_conv.get('id')
                                    if conv_id:
                                        url_m = f"{base}/api/v1/accounts/{account_id}/conversations/{conv_id}/messages"
                                        txt = f"📥 *Novo Lead Pré-Cadastrado no Site!*\n\n👤 Nome: {name}\n📱 WhatsApp: {formatted}\n📧 E-mail: {email}\n🎁 Cupom: VIP10\n\n_Aguardando o lead enviar a mensagem no WhatsApp para resposta automática imediata._"
                                        req_m = urllib.request.Request(url_m, data=json.dumps({'content': txt, 'message_type': 'outgoing', 'private': True}).encode('utf-8'), headers={'api_access_token': token, 'Content-Type': 'application/json'})
                                        urllib.request.urlopen(req_m, timeout=6)
                            except Exception:
                                pass
                    except Exception:
                        pass

                if webhook_url:
                    threading.Thread(target=fwd, args=(webhook_url, lead_data), daemon=True).start()
                threading.Thread(target=sync_chatwoot, args=(lead_data,), daemon=True).start()
            except Exception:
                pass
            return self.send_json(200, {'ok': True, 'lead': lead_data})
        if not isadmin: return self.send_json(403, {'err': 'negado'})
        if ep == 'col' and method == 'GET':
            name = (q.get('name') or [''])[0]
            with LOCK:
                docs = [{'id': k.split('/', 1)[1], 'data': v} for k, v in DOCS.items() if k.startswith(name + '/')]
            return self.send_json(200, {'docs': docs})
        if ep == 'backup' and method == 'GET':
            with LOCK: raw = json.dumps({'v': 1, 'docs': DOCS}, ensure_ascii=False).encode('utf-8')
            self.send_response(200); self.send_header('Content-Type', 'application/json; charset=utf-8')
            self.send_header('Content-Length', str(len(raw)))
            self.send_header('Content-Disposition', 'attachment; filename="copia-curso-%s.json"' % time.strftime('%Y%m%d-%H%M'))
            self.end_headers(); self.wfile.write(raw); return
        if ep == 'backups' and method == 'GET':
            with LOCK: return self.send_json(200, {'list': backups_list()[:30], 'docs': len(DOCS), 'file': DB_FILE})
        if ep == 'restore' and method == 'POST':
            b = self.body()
            with LOCK:
                if b.get('name'):
                    name = os.path.basename(str(b['name']))
                    docs = read_file(os.path.join(BK, name))
                else:
                    docs = b.get('docs')
                    if not valid_docs(docs): return self.send_json(400, {'err': 'formato'})
                snapshot('antes-de-restaurar')
                keep = DOCS.get('config/admin')
                DOCS.clear(); DOCS.update(docs)
                if 'config/admin' not in DOCS and keep: DOCS['config/admin'] = keep
                write_db()
            return self.send_json(200, {'ok': True, 'docs': len(DOCS)})
        if ep == 'import' and method == 'POST':
            b = self.body(); docs = b.get('docs')
            if not valid_docs(docs): return self.send_json(400, {'err': 'formato'})
            n = 0
            with LOCK:
                snapshot('antes-de-importar')
                for k, v in docs.items():
                    if k == 'config/admin' or k in DOCS: continue
                    DOCS[k] = v; n += 1
                write_db()
            return self.send_json(200, {'ok': True, 'novos': n})
        return self.send_json(404, {'err': 'nao existe'})

def backup_loop():
    while True:
        time.sleep(900)
        with LOCK:
            if DIRTY['v']:
                DIRTY['v'] = False
                try: snapshot('auto')
                except Exception: pass

def main():
    global SECRET
    os.makedirs(DATA, exist_ok=True)
    load_db(); SECRET = secret()
    with open(os.path.join(DATA, 'LEIA-ME.txt'), 'w', encoding='utf-8') as f:
        f.write('Esta pasta guarda os dados do curso (alunos, progresso, pagamentos).\nNUNCA apague. Atualizar o curso nao mexe aqui.\nbanco.json = dados atuais | backups/ = copias automaticas.\nPara guardar com seguranca, copie a pasta dados para outro lugar de vez em quando.\n')
    threading.Thread(target=backup_loop, daemon=True).start()
    srv = ThreadingHTTPServer(('0.0.0.0', PORT), H)
    print('Curso no ar em http://localhost:%d' % PORT)
    print('Banco de dados protegido: %s (%d registros)' % (DB_FILE, len(DOCS)))
    try: srv.serve_forever()
    except KeyboardInterrupt: pass
    with LOCK:
        if DIRTY['v']:
            try: snapshot('final')
            except Exception: pass

if __name__ == '__main__':
    main()
