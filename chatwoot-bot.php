<?php
// Chatwoot Bot Interativo para o Curso N8N (Academia Agente3D)
header('Content-Type: application/json; charset=utf-8');

$input = file_get_contents('php://input');
$data = json_decode($input, true);

if (!$data || !is_array($data)) {
    echo json_encode(['ok' => true]);
    exit;
}

// Responde 200 imediatamente para o Chatwoot caso o servidor suporte
if (function_exists('fastcgi_finish_request')) {
    echo json_encode(['ok' => true]);
    fastcgi_finish_request();
}

$event = $data['event'] ?? '';
$msgType = $data['message_type'] ?? '';
$isPrivate = $data['private'] ?? false;
$inboxId = $data['inbox']['id'] ?? 0;
$convId = $data['conversation']['id'] ?? 0;

// Validações essenciais para evitar loops e interferir em outros canais
if ($event !== 'message_created' || $msgType !== 'incoming' || $isPrivate || $inboxId != 29 || !$convId) {
    if (!function_exists('fastcgi_finish_request')) echo json_encode(['ok' => true]);
    exit;
}

$labels = $data['conversation']['labels'] ?? [];
if (in_array('atendente_on', $labels) || in_array('humano', $labels)) {
    if (!function_exists('fastcgi_finish_request')) echo json_encode(['ok' => true]);
    exit;
}

$content = trim($data['content'] ?? '');
$senderName = $data['sender']['name'] ?? '';

// Obter resposta do bot com botões interativos
$reply = getBotResponse($content, $senderName);
if ($reply) {
    usleep(350000); // 350ms pausa para naturalidade
    sendChatwootMessage($convId, $reply);
}

if (!function_exists('fastcgi_finish_request')) {
    echo json_encode(['ok' => true]);
}

function getBotResponse($text, $senderName) {
    $t = mb_strtolower(trim($text));
    
    // 1. Aula Grátis / Degustação
    if (preg_match('/(aula_gratis|grátis|gratis|degusta|experimentar|teste|demonstração|demonstracao)/i', $t)) {
        return [
            'content' => "🚀 **Degustação Liberada do Mundo 1!**\n\nVocê pode experimentar a primeira aula e ver a tela real do N8N agora mesmo no navegador, sem precisar instalar nada:\n\n👉 [Clique aqui para abrir a Degustação Gratuita](https://curson8n.agente3d.net/pagina-de-vendas.html#demo)\n\nVocê vai conhecer o ambiente do N8N e montar seu primeiro fluxo guiado passo a passo!",
            'items' => [
                ['title' => '📖 Conteúdo dos 4 Mundos', 'value' => 'conteudo'],
                ['title' => '💰 Quanto Custa e Como Inscrever?', 'value' => 'preco'],
                ['title' => '💬 Falar no WhatsApp', 'value' => 'whatsapp'],
                ['title' => '↩ Voltar ao Menu Principal', 'value' => 'menu']
            ]
        ];
    }
    
    // 2. Conteúdo dos 4 Mundos
    if (preg_match('/(conteudo|conteúdo|mundo|grade|módulos|modulos|aprender|ementa)/i', $t)) {
        return [
            'content' => "📖 **Conheça a Jornada dos 4 Mundos do Curso N8N:**\n\n🔹 **Mundo 1 - O Despertar:**\nFundamentos práticos, nós essenciais, manipulação de dados com Edit Fields e Code em JavaScript/Python.\n\n🔹 **Mundo 2 - Conexões Reais:**\nWebhooks de entrada, integração com APIs externas, WhatsApp, bancos de dados (PostgreSQL/MySQL) e Google Sheets.\n\n🔹 **Mundo 3 - Blindagem Profissional:**\nTratamento robusto de erros, loops, re-tentativas automáticas, logs de auditoria e alertas em tempo real.\n\n🔹 **Mundo 4 - Maestria com IA:**\nCriação de Agentes Autônomos de IA, conexão com OpenAI/ChatGPT, Claude e Gemini, memórias de conversação e ferramentas (tools).\n\n✨ Você também ganha acesso à **Apostila Interativa Completa** com todos os códigos para copiar e colar!",
            'items' => [
                ['title' => '🚀 Experimentar Aula Grátis', 'value' => 'aula_gratis'],
                ['title' => '💰 Quanto Custa e Como Inscrever?', 'value' => 'preco'],
                ['title' => '💬 Falar no WhatsApp', 'value' => 'whatsapp'],
                ['title' => '↩ Voltar ao Menu Principal', 'value' => 'menu']
            ]
        ];
    }
    
    // 3. Quanto Custa / Valores / Inscrição
    if (preg_match('/(preco|preço|valor|custo|comprar|inscrever|inscrição|inscricao|matricula|matrícula|investimento|quanto)/i', $t)) {
        return [
            'content' => "💰 **Investimento Especial no Curso N8N:**\n\nDe ~R$ 147,00~ por apenas:\n🔥 **R$ 88,20 à vista no Pix** ou no Cartão de Crédito!\n\n✅ Acesso imediato à plataforma interativa com simulador\n✅ Todos os 4 Mundos completos do zero ao avançado\n✅ Apostila interativa e modelos de fluxos prontos para importar\n✅ Certificado digital de conclusão\n✅ Suporte direto no WhatsApp para tirar dúvidas\n\nComo você prefere fazer a sua inscrição?",
            'items' => [
                ['title' => '⚡ Pagar no Pix (R$ 88,20)', 'value' => 'pagar_pix'],
                ['title' => '💳 Pagar no Cartão de Crédito', 'value' => 'pagar_cartao'],
                ['title' => '💬 Falar no WhatsApp', 'value' => 'whatsapp'],
                ['title' => '↩ Voltar ao Menu Principal', 'value' => 'menu']
            ]
        ];
    }
    
    // 4. Pagamento via Pix
    if (preg_match('/(pagar_pix|pix)/i', $t)) {
        return [
            'content' => "⚡ **Pagamento com Desconto via Pix (R$ 88,20):**\n\nVocê pode pagar diretamente pelo link de checkout seguro com liberação imediata:\n\n👉 [Clique aqui para Pagar no Pix (R$ 88,20)](https://curson8n.agente3d.net/pagina-de-vendas.html#oferta)\n\nAssim que o Pix for aprovado, seu usuário e senha são liberados na hora!",
            'items' => [
                ['title' => '💬 Já paguei / Falar com Gestor', 'value' => 'whatsapp_paguei'],
                ['title' => '↩ Voltar ao Menu Principal', 'value' => 'menu']
            ]
        ];
    }
    
    // 5. Pagamento via Cartão
    if (preg_match('/(pagar_cartao|cartao|cartão|parcel)/i', $t)) {
        return [
            'content' => "💳 **Pagamento no Cartão de Crédito:**\n\nAcesse a página de checkout para parcelar com total segurança:\n\n👉 [Clique aqui para Pagar no Cartão](https://curson8n.agente3d.net/pagina-de-vendas.html#oferta)\n\nLiberação imediata do seu acesso assim que a operadora aprovar!",
            'items' => [
                ['title' => '💬 Falar no WhatsApp', 'value' => 'whatsapp'],
                ['title' => '↩ Voltar ao Menu Principal', 'value' => 'menu']
            ]
        ];
    }
    
    // 6. Já sou Aluno / Login
    if (preg_match('/(login|aluno|entrar|plataforma|acessar)/i', $t)) {
        return [
            'content' => "🔑 **Área de Acesso do Aluno:**\n\nSe você já tem sua matrícula ativa, acesse a plataforma aqui:\n\n👉 [Clique aqui para Entrar no Curso](https://curson8n.agente3d.net/)\n\nDigite seu usuário e senha cadastrados pelo gestor.\n\nPrecisa de ajuda com o seu login?",
            'items' => [
                ['title' => '🆘 Esqueci minha senha ou Usuário', 'value' => 'esqueci_senha'],
                ['title' => '💬 Falar com o Gestor', 'value' => 'whatsapp'],
                ['title' => '↩ Voltar ao Menu Principal', 'value' => 'menu']
            ]
        ];
    }
    
    // 7. Esqueci Senha / Suporte Aluno
    if (preg_match('/(esqueci_senha|esqueci|senha|recuperar)/i', $t)) {
        return [
            'content' => "🆘 **Recuperação de Login ou Senha:**\n\nO seu usuário e senha são gerenciados diretamente pelo gestor da Academia N8N.\n\nFale diretamente conosco no WhatsApp para receber ou redefinir seus dados de acesso:\n\n👉 [Chamar Gestor no WhatsApp](https://wa.me/5574998161911?text=Ol%C3%A1!%20Sou%20aluno%20do%20Curso%20N8N%20e%20preciso%20de%20ajuda%20com%20meu%20login%20ou%20senha)",
            'items' => [
                ['title' => '↩ Voltar ao Menu Principal', 'value' => 'menu']
            ]
        ];
    }
    
    // 8. WhatsApp / Humano
    if (preg_match('/(whatsapp|humano|atendente|suporte|falar|paguei|ajuda)/i', $t)) {
        return [
            'content' => "💬 **Atendimento Direto no WhatsApp:**\n\nNosso especialista está pronto para te atender, tirar qualquer dúvida e te ajudar com a sua inscrição ou acesso:\n\n👉 [Clique aqui para Conversar no WhatsApp](https://wa.me/5574998161911?text=Ol%C3%A1!%20Vim%20pelo%20Chat%20do%20Curso%20N8N%20e%20gostaria%20de%20ajuda)\n\n📱 WhatsApp: **(74) 99816-1911**",
            'items' => [
                ['title' => '↩ Voltar ao Menu Principal', 'value' => 'menu']
            ]
        ];
    }
    
    // 9. Default / Menu Principal
    $saudacao = !empty($senderName) ? "Olá, {$senderName}!" : "Olá!";
    return [
        'content' => "{$saudacao} Seja muito bem-vindo à **Academia N8N**! 🤖✨\n\nSou o assistente interativo do curso. Como posso te ajudar hoje? Toque em uma das opções abaixo:",
        'items' => [
            ['title' => '🚀 Experimentar Aula Grátis', 'value' => 'aula_gratis'],
            ['title' => '📖 Conteúdo dos 4 Mundos', 'value' => 'conteudo'],
            ['title' => '💰 Quanto Custa e Como Inscrever?', 'value' => 'preco'],
            ['title' => '🔑 Já sou Aluno (Entrar)', 'value' => 'login'],
            ['title' => '💬 Falar no WhatsApp', 'value' => 'whatsapp']
        ]
    ];
}

function sendChatwootMessage($convId, $reply) {
    $token = 'cnsoWqY9xnWS9NZbKF2avLWX';
    $url = "https://chatwoot.agente3d.net/api/v1/accounts/1/conversations/{$convId}/messages";
    
    $body = [
        'content' => $reply['content'] ?? '',
        'message_type' => 'outgoing'
    ];
    if (!empty($reply['items'])) {
        $body['content_type'] = 'input_select';
        $body['content_attributes'] = ['items' => $reply['items']];
    }
    
    $ch = curl_init($url);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_POST, true);
    curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($body));
    curl_setopt($ch, CURLOPT_HTTPHEADER, [
        'api_access_token: ' . $token,
        'Content-Type: application/json'
    ]);
    curl_setopt($ch, CURLOPT_TIMEOUT, 10);
    $res = curl_exec($ch);
    curl_close($ch);
    return $res;
}
