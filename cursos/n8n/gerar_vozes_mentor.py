#!/usr/bin/env python3
"""
Gera os audios MP3 do mentor (Prof. Adelmo) com Microsoft Edge Neural TTS (pt-BR-AntonioNeural).
- Extrai automaticamente todas as falas fixas, tours, dicas dos Mundos 1-4 e mensagens da tela inicial do index.html
- Salva cada frase em audio/mentor/m_<hash>.mp3 (pula arquivos ja gerados)
- Gera audio/mentor/mapa.js (usado pelo index.html) e audio/mentor/frases.json (catalogo para referencia/clonagem futura)

Uso:
  python gerar_vozes_mentor.py              # gera todos os MP3s faltantes
  python gerar_vozes_mentor.py --dry-run    # apenas extrai e mostra quantas frases foram encontradas
  python gerar_vozes_mentor.py --teste 5    # gera apenas as 5 primeiras frases para teste rapido
"""
import asyncio
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.abspath(__file__))
INDEX_HTML = os.path.join(ROOT, "index.html")
OUT_DIR = os.path.join(ROOT, "audio", "mentor")
MAPA_JS = os.path.join(OUT_DIR, "mapa.js")
FRASES_JSON = os.path.join(OUT_DIR, "frases.json")

VOICE = "pt-BR-AntonioNeural"
RATE = "+4%"
CONCURRENCY = 4
RETRIES = 3

MENTOR_NAMES = [
    "Prof. Adelmo",
    "Capitão Webhook",
    "Dra. Json",
    "Nodo",
    "Fluxa",
    "Trigger",
]


def norm_key_text(text: str) -> str:
    """Normaliza o texto exatamente igual ao audioNorm() no index.html."""
    s = str(text or "")
    s = s.replace("SEU_NOME", "")
    # Remove ", <nome>" antes de ! ou . quando vier de placeholder {NOME}
    s = re.sub(r",\s*\{NOME\}(?=[!.?])", "", s)
    s = s.replace("{NOME}", "")
    # Normaliza nome do mentor na apresentacao
    for mn in MENTOR_NAMES:
        s = re.sub(r"\bEu sou " + re.escape(mn) + r"\b", "Eu sou Prof. Adelmo", s)
    # Remove marcadores visuais [[...]]
    s = re.sub(r"\[\[([^\]]+)\]\]", r"\1", s)
    # Normalizacoes de frases com valores digitados pelo aluno (identico ao JS)
    s = re.sub(r"Seu resultado: [^.]+\. Como o valor virou número", "Seu resultado ficou pronto. Como o valor virou número", s, flags=re.I)
    s = re.sub(r"devolveu 3 campos: [^.]+\. Cada \{\{ \}\} foi trocado", "devolveu 3 campos. Cada {{ }} foi trocado", s, flags=re.I)
    s = re.sub(r'A equipe recebeu: "[^"]*"\. Assim, o erro não passa batido', "A equipe recebeu o aviso. Assim, o erro não passa batido", s, flags=re.I)
    s = re.sub(r'escreve "[^"]*" como texto\.', "escreve esse valor como texto.", s, flags=re.I)
    s = re.sub(r'escreve "[^"]*" literalmente no resultado\.', "escreve esse valor literalmente no resultado.", s, flags=re.I)
    s = re.sub(r'Você escreveu "[^"]*"\.', "Corrija esse campo.", s, flags=re.I)
    s = re.sub(r"lembrar das últimas \d+ mensagens\.", "lembrar das últimas mensagens.", s, flags=re.I)
    s = re.sub(r'O campo "[^"]*" guarda true como TEXTO\.', "Esse campo guarda true como TEXTO.", s, flags=re.I)
    s = re.sub(r'mesma etiqueta \("[^"]*"\)', "mesma etiqueta", s, flags=re.I)
    s = re.sub(r"só aceita [A-Z]+, mas o site envia com POST\.", "aceita outro método, mas o site envia com POST.", s, flags=re.I)
    s = re.sub(r'mas o seu Path está "[^"]*"\.', "mas o seu Path está diferente.", s, flags=re.I)
    # Limpa espacos e pontuacao duplicada antes de pontuacao final
    s = re.sub(r"\s+([!.,?;:])", r"\1", s)
    s = re.sub(r",\s*([!.?])", r"\1", s)
    s = re.sub(r"\s+", " ", s).strip().lower()
    return s


def fnv1a_32_hex(s: str) -> str:
    """Hash FNV-1a 32-bit sobre UTF-8 (identico ao JS no index.html)."""
    h = 0x811C9DC5
    for b in s.encode("utf-8"):
        h ^= b
        h = (h * 0x01000193) & 0xFFFFFFFF
    return f"m_{h:08x}"


def audio_key(text: str) -> str:
    return fnv1a_32_hex(norm_key_text(text))


def tts_clean(text: str) -> str:
    """Prepara texto para soar natural em portugues brasileiro no Edge Neural."""
    s = str(text or "")
    s = s.replace("SEU_NOME", "")
    s = re.sub(r",\s*\{NOME\}(?=[!.?])", "", s)
    s = s.replace("{NOME}", "")
    s = re.sub(r"\[\[([^\]]+)\]\]", r"\1", s)

    def repl_expr(m):
        ex = m.group(1).strip()
        if not ex:
            return " "
        ex = ex.replace("$json", "json")
        ex = re.sub(r"\[(\d+)\]", r" posição \1 ", ex)
        ex = ex.replace(".", " ponto ")
        return f" chaves duplas, {ex}, fecha chaves, "

    s = re.sub(r"\{\{\s*([\s\S]*?)\s*\}\}", repl_expr, s)
    s = re.sub(r"\bProf\.\s*Adelmo\b", "Professor Adelmo", s)
    s = re.sub(r"\bn8n\b", "êne oito êne", s, flags=re.I)
    s = re.sub(r'["“”]', "", s)
    s = re.sub(r",\s*([!.?])", r"\1", s)
    s = re.sub(r"\s+([!.,?;:])", r"\1", s)
    s = re.sub(r"\s+", " ", s).strip()
    return s


def unescape_js_str(raw: str) -> str:
    """Decodifica escapes basicos de string literal JS."""
    out = []
    i = 0
    n = len(raw)
    while i < n:
        ch = raw[i]
        if ch == "\\" and i + 1 < n:
            nxt = raw[i + 1]
            if nxt == "n":
                out.append(" ")
            elif nxt == "t":
                out.append(" ")
            elif nxt in ("'", '"', "\\"):
                out.append(nxt)
            elif nxt == "u" and i + 5 < n:
                try:
                    out.append(chr(int(raw[i + 2 : i + 6], 16)))
                    i += 6
                    continue
                except ValueError:
                    out.append(nxt)
            else:
                out.append(nxt)
            i += 2
        else:
            out.append(ch)
            i += 1
    return "".join(out)


def parse_js_expr_to_variants(expr: str, consts: dict) -> list[str]:
    """Expande expressoes JS simples (literais, concatenacoes, ternarios, S.name) em variantes de texto."""
    expr = expr.strip()
    if not expr:
        return []
    # Remove parenteses externos balanceados
    while expr.startswith("(") and expr.endswith(")"):
        depth = 0
        in_str = None
        esc = False
        wraps = True
        for idx, ch in enumerate(expr):
            if in_str:
                if esc:
                    esc = False
                elif ch == "\\":
                    esc = True
                elif ch == in_str:
                    in_str = None
            else:
                if ch in ("'", '"'):
                    in_str = ch
                elif ch == "(":
                    depth += 1
                elif ch == ")":
                    depth -= 1
                    if depth == 0 and idx < len(expr) - 1:
                        wraps = False
                        break
        if wraps:
            expr = expr[1:-1].strip()
        else:
            break

    # Procura ternario top-level (? ... :)
    depth = 0
    in_str = None
    esc = False
    q_idx = -1
    c_idx = -1
    ternary_depth = 0
    for idx, ch in enumerate(expr):
        if in_str:
            if esc:
                esc = False
            elif ch == "\\":
                esc = True
            elif ch == in_str:
                in_str = None
        else:
            if ch in ("'", '"'):
                in_str = ch
            elif ch in "([{":
                depth += 1
            elif ch in ")]}":
                depth -= 1
            elif depth == 0:
                if ch == "?":
                    if q_idx == -1:
                        q_idx = idx
                    ternary_depth += 1
                elif ch == ":" and ternary_depth > 0:
                    ternary_depth -= 1
                    if ternary_depth == 0 and c_idx == -1:
                        c_idx = idx
                        break
    if q_idx != -1 and c_idx != -1:
        b1 = parse_js_expr_to_variants(expr[q_idx + 1 : c_idx], consts)
        b2 = parse_js_expr_to_variants(expr[c_idx + 1 :], consts)
        return b1 + b2

    # Divide por '+' top-level
    parts = []
    depth = 0
    in_str = None
    esc = False
    last = 0
    for idx, ch in enumerate(expr):
        if in_str:
            if esc:
                esc = False
            elif ch == "\\":
                esc = True
            elif ch == in_str:
                in_str = None
        else:
            if ch in ("'", '"'):
                in_str = ch
            elif ch in "([{":
                depth += 1
            elif ch in ")]}":
                depth -= 1
            elif ch == "+" and depth == 0:
                parts.append(expr[last:idx].strip())
                last = idx + 1
    parts.append(expr[last:].strip())

    if len(parts) > 1:
        combos = [""]
        for p in parts:
            sub = parse_js_expr_to_variants(p, consts)
            if not sub:
                return []
            new_combos = []
            for a in combos:
                for b in sub:
                    new_combos.append(a + b)
                    if len(new_combos) > 12:
                        break
                if len(new_combos) > 12:
                    break
            combos = new_combos
        return combos

    # Literal simples
    if (expr.startswith("'") and expr.endswith("'")) or (expr.startswith('"') and expr.endswith('"')):
        return [unescape_js_str(expr[1:-1])]

    # Identificadores conhecidos
    if expr in ("S.name", "n"):
        return ["{NOME}"]
    if expr == "a.n":
        return ["Prof. Adelmo"]
    if expr in consts:
        return [consts[expr]]
    return []


def extract_call_arg0(src: str, fn_names: list[str]) -> list[str]:
    out = []
    pat = re.compile(r"\b(" + "|".join(fn_names) + r")\s*\(")
    for m in pat.finditer(src):
        before = src[max(0, m.start() - 16) : m.start()]
        if "function" in before:
            continue
        i = m.end()
        depth = 0
        in_str = None
        esc = False
        start = i
        while i < len(src):
            ch = src[i]
            if in_str:
                if esc:
                    esc = False
                elif ch == "\\":
                    esc = True
                elif ch == in_str:
                    in_str = None
            else:
                if ch in ("'", '"', "`"):
                    in_str = ch
                elif ch in "([{":
                    depth += 1
                elif ch in ")]}":
                    if depth == 0:
                        break
                    depth -= 1
                elif ch == "," and depth == 0:
                    break
            i += 1
        out.append(src[start:i].strip())
    return out


def extract_all_phrases(html: str) -> dict[str, dict]:
    consts = {
        "WFN": "Mundo 1 · Meu primeiro workflow",
        "PG": "{{ $json.body.pago }}",
    }
    raw_phrases: list[str] = []

    # 1. Todas as chamadas say(), oops(), note(), cont()
    for arg in extract_call_arg0(html, ["say", "oops", "note", "cont"]):
        raw_phrases.extend(parse_js_expr_to_variants(arg, consts))

    # 1b. Todas as fichas dos nodes (fichaSpeakText(f)) — usadas no painel lateral e antes de abrir cada no
    def _extract_fichas_spoken(src: str) -> list[str]:
        out_f = []
        # Extrai cada entrada {t:..., what:..., why:..., ex:[...]} de FICHAS
        for fm in re.finditer(
            r"(?:^|\n)\s*(?:FICHAS\.)?(\w+)\s*[:=]\s*\{t:('(?:\\.|[^'\\])*'|\"(?:\\.|[^\"\\])*\"),what:('(?:\\.|[^'\\])*'|\"(?:\\.|[^\"\\])*\"),why:('(?:\\.|[^'\\])*'|\"(?:\\.|[^\"\\])*\"),ex:\[([^\]]+)\]",
            src,
        ):
            t_v = unescape_js_str(fm.group(2)[1:-1])
            w_v = unescape_js_str(fm.group(3)[1:-1])
            y_v = unescape_js_str(fm.group(4)[1:-1])
            ex_list = [unescape_js_str(em.group(1)[1:-1]) for em in re.finditer(r"('(?:\\.|[^'\\])*'|\"(?:\\.|[^\"\\])*\")", fm.group(5))]
            ex_txt = (" Exemplos de uso: " + " ".join(ex_list)) if ex_list else ""
            out_f.append(f"Antes de abrir o node {t_v}. {w_v} {y_v}{ex_txt}")
        return out_f

    raw_phrases.extend(_extract_fichas_spoken(html))

    # 1c. Desafios dinamicos da Missao 1.2 (nextChallenge) e Missao 1.3 (m13Step)
    m12_txts = [
        "Os campos estão prontos. Clique em Execute step e confira o resultado no Output.",
        "Desafio 1: pegar o telefone do cliente. No quadro do NOME, escreva telefone. No quadro do VALOR, escreva {{ $json.telefone }} (ou arraste o campo telefone, da esquerda, até lá). Depois clique em Execute step.",
    ]
    for add in ["No campo novo", "Clique em Add Field e, no novo campo"]:
        m12_txts.append(f'Desafio 2: pegar o modelo da moto. O modelo está dentro de "moto". {add}, escreva modelo no quadro do NOME e {{{{ $json.moto.modelo }}}} no quadro do VALOR.')
        m12_txts.append(f'Desafio 3: pegar o primeiro acessório da lista "extras". Em listas a contagem começa do 0. {add}, escreva acessorio no quadro do NOME e {{{{ $json.extras[0] }}}} no quadro do VALOR.')
    for pre in ["", "Isso! "]:
        for t in m12_txts:
            raw_phrases.append(pre + t)

    m13_txts = [
        'Desafio 3: o Output perdeu o cliente. Ligue a chave "Include Other Input Fields" para manter os outros dados, e execute de novo.',
    ]
    for nm, tipo, n, tipo_txt in [
        ("valor", "Number", 1, "de String para Number"),
        ("pago", "Boolean", 2, "para Boolean"),
    ]:
        ex = "{{ $json." + nm + " }}"
        m13_txts.extend([
            f"Desafio {n}: no campo novo, no quadro do NOME, escreva {nm}. No quadro do VALOR, escreva {ex}. Depois troque o tipo (à direita do nome) {tipo_txt} e clique em Execute step.",
            f"Desafio {n}: clique em Add Field e, no quadro do NOME, escreva {nm}. No quadro do VALOR, escreva {ex}. Depois troque o tipo (à direita do nome) {tipo_txt} e clique em Execute step.",
            f"O campo {nm} já está criado. Falta o quadro do VALOR dele: escreva {ex}.",
            f"O campo {nm} já está pronto, não precisa criar de novo. Agora troque o tipo dele (à direita do nome) {tipo_txt}. Depois clique em Execute step.",
            f"O campo {nm} está certo e já é {tipo}. Clique em Execute step para conferir o resultado.",
        ])
    for pre3 in ["", "Isso! "]:
        for t in m13_txts:
            raw_phrases.append(pre3 + t)

    # 1d. Frases normalizadas de feedback com valores dinamicos (M1, M2, M3, M4)
    raw_phrases.extend([
        'Olhe a aba JSON do Output, destacada. Repare: texto vem entre aspas, número e true/false vêm sem aspas. Seu resultado ficou pronto. Como o valor virou número, agora dá para somar e comparar. E o Include Other Input Fields manteve o cliente. Entendeu? Então é só concluir.',
        'Olhe o Output, o quadro destacado à direita: é o resultado do seu node. Você pediu 3 dados e o n8n devolveu 3 campos. Cada {{ }} foi trocado pelo valor que chegou no Input. Quando entender, clique em "Entendi, concluir missão".',
        'Dois campos estão com a mesma etiqueta, e o último apaga o primeiro. Dê um nome diferente para cada um: valor e pago.',
        'Faltaram as chaves duplas {{ }}. Sem elas o n8n escreve esse valor como texto.',
        'Faltaram as chaves duplas {{ }}. Sem elas, o n8n entende como texto simples e escreve esse valor literalmente no resultado.',
        'Esse campo guarda true como TEXTO. Troque o tipo para Boolean (verdadeiro/falso) e execute de novo.',
        'O n8n respondeu 404: este webhook aceita outro método, mas o site envia com POST. É como bater na porta errada. Troque o HTTP Method para POST, clique em Listen for test event e mande o pedido de novo.',
        'O n8n respondeu 404: o site envia para o final "pedido", mas o seu Path está diferente. O endereço precisa ser igual nos dois lados. Escreva pedido no Path, clique em Listen for test event e mande o pedido de novo.',
        'A Regra 2 ainda está incompleta: no Value 2 dela escreva cartao, sem acento e tudo minúsculo. Corrija esse campo.',
        'Aviso enviado! A equipe recebeu o aviso. Assim, o erro não passa batido: o pedido de Bruno é tratado e todo mundo sabe. Clique em "Continuar".',
        'Memória ligada: o agente vai lembrar das últimas mensagens. Feche este node e teste de novo no chat. Clique em "Continuar".',
        'O agente escreveu: "Olá, Bruno Lima! Recebemos o seu pedido de R$ 800 e o pagamento foi confirmado. Obrigado pela compra!". Repare que a resposta saiu em campos fixos, cliente e mensagem, por causa do Output Parser que já estava ligado. Clique em "Continuar: enviar no Telegram".',
    ])

    # 1e. Perguntas do plano de automacao (PLF em m24Plan)
    for pm in re.finditer(r"\['[a-z]','((?:\\.|[^'\\])*)','((?:\\.|[^'\\])*)','((?:\\.|[^'\\])*)','", html):
        raw_phrases.append(f"{unescape_js_str(pm.group(1))} {unescape_js_str(pm.group(2))} Por exemplo: {unescape_js_str(pm.group(3))}.")

    # 1f. Erros de validacao do Mundo 4 (err:{m:'...'})
    for em in re.finditer(r"err:\{[^}]*?m:'((?:\\.|[^'\\])*)'", html):
        msg = unescape_js_str(em.group(1))
        raw_phrases.append(msg)
        raw_phrases.append("O prompt não funcionou: " + msg)
        raw_phrases.append("Deu erro: " + msg + " Feche este node e conecte o Output Parser.")
        raw_phrases.append(msg + " Escreva {{ $json.body.pago }}.")

    # 1g. Respostas curtas do Tutor (TFAQ)
    m_tfaq = re.search(r"var TFAQ=\{[\s\S]*?\n\};", html)
    if m_tfaq:
        for am in re.finditer(r",a:'((?:\\.|[^'\\])*)'", m_tfaq.group(0)):
            ans = unescape_js_str(am.group(1))
            if len(ans) < 260 and "\n" not in ans:
                raw_phrases.append(ans)

    # 1h. Mensagens de selecao incorreta de nodes (M2, M3, M4)
    for n2n in ["HTTP Request", "Edit Fields", "If", "Switch", "Merge"]:
        raw_phrases.append(f'Esse node é bom, mas fica para outra missão. Para o que estamos montando agora, escolha "{n2n}".')
    for n3n in ["Telegram", "Split Out", "Loop Over Items", "Wait", "Execute Workflow", "HTTP Request"]:
        raw_phrases.append(f'Esse node é bom, mas hoje não é o que a missão pede. Para o que estamos montando agora, escolha "{n3n}".')
    for n4n in ["AI Agent", "If", "Telegram"]:
        raw_phrases.append(f'Esse node é bom, mas hoje não é o que a missão pede. Escolha "{n4n}".')
    for n4s, extra in [
        ("OpenAI Chat Model", ""),
        ("Simple Memory", ""),
        ("Structured Output Parser", ""),
        ("Call n8n Workflow Tool", " Queremos reaproveitar o Buscar CEP que você criou na Missão 3.3."),
    ]:
        raw_phrases.append(f'Esse sub-node existe, mas hoje queremos outro: escolha "{n4s}".{extra}')

    # 2. TOURS (list e editor)
    m_tours = re.search(r"var TOURS=\{[\s\S]*?\n\};", html)
    if m_tours:
        for tm in re.finditer(r"t:'((?:\\.|[^'\\])*)'", m_tours.group(0)):
            raw_phrases.append(unescape_js_str(tm.group(1)))

    # 3. Dicas estruturadas dos Mundos 2, 3 e 4: return {s: ... , p: ...}
    for m in re.finditer(r"return\s*\{s:([^,]+?),\s*p:", html):
        raw_phrases.extend(parse_js_expr_to_variants(m.group(1), consts))

    # 4. Mensagens de conclusao M3WIN e M4WIN (msg:'...')
    for m in re.finditer(r"msg:'((?:\\.|[^'\\])*)'", html):
        raw_phrases.append(unescape_js_str(m.group(1)))

    # 5. Mensagens gate:'...' e erros estruturados m:'...' do Mundo 4
    for m in re.finditer(r"gate:'((?:\\.|[^'\\])*)'", html):
        raw_phrases.append(unescape_js_str(m.group(1)))

    # 6. Todas as variantes da apresentacao inicial (homeSay)
    m2_labels = [
        "Começar a Missão 2.1",
        "Começar a Missão 2.2",
        "Começar a Missão 2.3",
        "Começar o projeto do Mundo 2",
        "Fazer o quiz do Mundo 2",
        "Rever o curso",
    ]
    m3_labels = [
        "Começar a Missão 3.1",
        "Começar a Missão 3.2",
        "Começar a Missão 3.3",
        "Fazer o quiz do Mundo 3",
        "Rever o curso",
    ]
    m4_labels = [
        "Começar a Missão 4.1",
        "Começar a Missão 4.2",
        "Começar o projeto final",
        "Fazer o quiz final",
        "Rever o curso",
    ]
    home_bases = [
        "Oi, {NOME}! Eu sou Prof. Adelmo. Você vai montar workflows de verdade no n8n, um passo de cada vez. Dê uma olhada no sumário e clique em Começar.",
        "Oi, {NOME}! Aqui está o sumário. Você já tem missões feitas. Clique em Continuar de onde parei.",
        "Que bom te ver de volta, {NOME}! O Mundo 1 já está concluído. Agora o seu mentor vai liberar o Mundo 2 para você.",
        'Que bom te ver de volta, {NOME}! O Mundo 1 está concluído e o seu mentor liberou o Mundo 2. Clique em "Começar a Missão 2.1".',
        'Boa, {NOME}! A missão 2.1 já está concluída. Clique em "Começar a Missão 2.2" para continuar.',
        'Boa, {NOME}! A missão 2.2 já está concluída. Clique em "Começar a Missão 2.3" para continuar.',
        'Boa, {NOME}! As missões 2.1 e 2.2 já estão concluídas. Clique em "Começar a Missão 2.3" para continuar.',
        'Muito bem, {NOME}! Você concluiu as missões 2.1, 2.2 e 2.3. Falta o projeto do Mundo 2, em que você junta tudo em um fluxo só. Clique em "Começar o projeto do Mundo 2".',
        'Parabéns, {NOME}! O projeto do Mundo 2 está concluído. Falta só o quiz do Mundo 2 para fechar o Mundo. Clique em "Fazer o quiz do Mundo 2".',
        'Parabéns, {NOME}! Você concluiu o Mundo 2 e o Mundo 3 já está aberto: ele continua a história do pedido, agora para quando algo dá errado. Clique em "Começar a Missão 3.1".',
        'Muito bem, {NOME}! A missão 3.1 já está concluída. Clique em "Começar a Missão 3.2" para continuar.',
        'Muito bem, {NOME}! As missões 3.1 e 3.2 já estão concluídas. Clique em "Começar a Missão 3.3" para continuar.',
        'Parabéns, {NOME}! As três missões do Mundo 3 estão concluídas. Falta só o quiz do Mundo 3 para fechar o Mundo. Clique em "Fazer o quiz do Mundo 3".',
        'Parabéns, {NOME}! Você concluiu o Mundo 3 e o Mundo 4 já está aberto: o último. Agora o pedido ganha inteligência: você vai montar um Agente de IA que usa o Buscar CEP que você criou. Clique em "Começar a Missão 4.1".',
        'Muito bem, {NOME}! A missão 4.1 já está concluída. Clique em "Começar a Missão 4.2" para dar memória ao agente.',
        'Muito bem, {NOME}! As missões 4.1 e 4.2 já estão concluídas. Falta o projeto final, em que você junta tudo o que aprendeu. Clique em "Começar o projeto final".',
        'Parabéns, {NOME}! O projeto final está concluído. Falta só o quiz final, com 15 perguntas, para você receber o certificado. Clique em "Fazer o quiz final".',
        "Parabéns, {NOME}! Você concluiu o curso inteiro. Seu certificado de participação está disponível, e você pode rever qualquer missão pelo sumário. A apostila continua sempre à mão.",
    ]
    home_suffixes = [
        "",
        " Escolha o seu objetivo logo acima do botão: aprender a ferramenta ou automatizar o seu negócio.",
        " Seu objetivo é automatizar o seu negócio: no fim do Mundo 2 você escreve o plano da sua automação.",
        " Seu objetivo é automatizar o seu negócio: ao fim do projeto você escreve o plano da sua automação.",
        " Seu objetivo é dominar a ferramenta: no fim do Mundo 2 você faz um projeto completo.",
        " Seu objetivo é dominar a ferramenta: o projeto é o seu teste final do Mundo 2.",
        ' O plano da sua automação está salvo: abra em "Ver o plano da minha automação".',
    ]
    for b in home_bases:
        for suf in home_suffixes:
            raw_phrases.append(b + suf)

    # 7. Quiz parabens comuns
    for title in [
        "Você concluiu o curso.",
        "Você concluiu o Mundo 2!",
        "Você concluiu o Mundo 3!",
    ]:
        raw_phrases.append(f"Parabéns, {{NOME}}! {title}")
    raw_phrases.append("Boa, {NOME}!")

    # Deduplica pelo hash normalizado
    catalog: dict[str, dict] = {}
    for p in raw_phrases:
        nk = norm_key_text(p)
        if not nk or len(nk) < 3:
            continue
        k = fnv1a_32_hex(nk)
        if k not in catalog:
            catalog[k] = {
                "key": k,
                "file": f"audio/mentor/{k}.mp3",
                "norm": nk,
                "tts": tts_clean(p),
            }
    return catalog


def write_mapa_js(catalog: dict[str, dict]):
    os.makedirs(OUT_DIR, exist_ok=True)
    existing = {}
    for k, item in sorted(catalog.items()):
        mp3_path = os.path.join(OUT_DIR, f"{k}.mp3")
        if os.path.isfile(mp3_path) and os.path.getsize(mp3_path) > 500:
            existing[k] = item["file"]
    js = (
        "// Gerado automaticamente por gerar_vozes_mentor.py\n"
        "window.MENTOR_AUDIO="
        + json.dumps(existing, ensure_ascii=False, separators=(",", ":"))
        + ";\n"
    )
    with open(MAPA_JS, "w", encoding="utf-8") as f:
        f.write(js)
    return len(existing)


async def generate_all(catalog: dict[str, dict], limit: int | None = None):
    try:
        import edge_tts
    except ImportError:
        print("ERRO: pacote edge-tts nao encontrado. Instale com: python -m pip install edge-tts")
        sys.exit(1)

    os.makedirs(OUT_DIR, exist_ok=True)
    items = list(catalog.values())
    if limit:
        items = items[:limit]

    todo = []
    skipped = 0
    for it in items:
        mp3_path = os.path.join(OUT_DIR, f"{it['key']}.mp3")
        if os.path.isfile(mp3_path) and os.path.getsize(mp3_path) > 500:
            skipped += 1
        else:
            todo.append((it, mp3_path))

    print(f"Voz: {VOICE} (velocidade {RATE})")
    print(f"Total no catalogo: {len(items)} | Ja prontos: {skipped} | Faltam gerar: {len(todo)}")
    if not todo:
        n_map = write_mapa_js(catalog)
        print(f"Tudo ja estava pronto! mapa.js atualizado com {n_map} audios.")
        return

    sem = asyncio.Semaphore(CONCURRENCY)
    done = 0
    failed = []

    async def worker(it, mp3_path):
        nonlocal done
        tmp_path = mp3_path + ".tmp"
        async with sem:
            last_err = None
            for attempt in range(1, RETRIES + 1):
                try:
                    comm = edge_tts.Communicate(it["tts"], VOICE, rate=RATE)
                    await comm.save(tmp_path)
                    if os.path.isfile(tmp_path) and os.path.getsize(tmp_path) > 500:
                        os.replace(tmp_path, mp3_path)
                        done += 1
                        if done % 10 == 0 or done == len(todo):
                            print(f"  [{done}/{len(todo)}] gerados...")
                        return
                except Exception as e:
                    last_err = e
                    await asyncio.sleep(1.2 * attempt)
                finally:
                    if os.path.exists(tmp_path):
                        try:
                            os.remove(tmp_path)
                        except OSError:
                            pass
            failed.append((it["key"], str(last_err)))

    await asyncio.gather(*(worker(it, p) for it, p in todo))
    n_map = write_mapa_js(catalog)
    total_mb = sum(
        os.path.getsize(os.path.join(OUT_DIR, fn))
        for fn in os.listdir(OUT_DIR)
        if fn.endswith(".mp3")
    ) / (1024 * 1024)
    print(f"\nCONCLUIDO: {done} novos audios gerados | {skipped} ja existiam | {len(failed)} falhas")
    print(f"mapa.js atualizado com {n_map} audios ({total_mb:.1f} MB total em audio/mentor/)")
    if failed:
        print("Falhas (rode novamente para tentar so as que faltaram):")
        for k, err in failed[:10]:
            print(f"  - {k}: {err}")


def main():
    dry = "--dry-run" in sys.argv
    limit = None
    if "--teste" in sys.argv:
        idx = sys.argv.index("--teste")
        limit = int(sys.argv[idx + 1]) if idx + 1 < len(sys.argv) else 5

    html = open(INDEX_HTML, encoding="utf-8").read()
    catalog = extract_all_phrases(html)
    os.makedirs(OUT_DIR, exist_ok=True)
    with open(FRASES_JSON, "w", encoding="utf-8") as f:
        json.dump(list(catalog.values()), f, ensure_ascii=False, indent=2)

    tot_chars = sum(len(x["tts"]) for x in catalog.values())
    print(f"Extraidas {len(catalog)} falas unicas do mentor ({tot_chars} caracteres).")
    print(f"Catalogo salvo em: {FRASES_JSON}")

    if dry:
        n_map = write_mapa_js(catalog)
        print(f"Dry-run concluido. mapa.js atual tem {n_map} audios prontos.")
        return

    asyncio.run(generate_all(catalog, limit=limit))


if __name__ == "__main__":
    main()
