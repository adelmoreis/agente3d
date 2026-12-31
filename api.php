<?php
/**
 * 3Dígitos - API de Persistência Leve para VPS Hostinger
 * Permite atualizar configurações da vitrine, notícias do blog e projetos direto pelo navegador.
 */

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

$action = isset($_GET['action']) ? $_GET['action'] : '';
$dataDir = __DIR__ . '/data';

if (!file_exists($dataDir)) {
    mkdir($dataDir, 0755, true);
}

function getJsonFile($filePath, $default = []) {
    if (!file_exists($filePath)) {
        return $default;
    }
    $content = file_get_contents($filePath);
    $data = json_decode($content, true);
    return ($data !== null) ? $data : $default;
}

function saveJsonFile($filePath, $data) {
    return file_put_contents($filePath, json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));
}

switch ($action) {
    // 0. Bot Interativo Chatwoot (Curso N8N)
    case 'chatwoot_bot':
        if (function_exists('fastcgi_finish_request')) {
            echo json_encode(['ok' => true]);
            fastcgi_finish_request();
        }
        $payload = json_decode(file_get_contents('php://input'), true);
        if ($payload && is_array($payload)) {
            $event = $payload['event'] ?? '';
            $msgType = $payload['message_type'] ?? '';
            $isPrivate = $payload['private'] ?? false;
            $inboxId = $payload['inbox']['id'] ?? 0;
            $convId = $payload['conversation']['id'] ?? 0;
            if ($event === 'message_created' && $msgType === 'incoming' && !$isPrivate && $inboxId == 29 && $convId) {
                $labels = $payload['conversation']['labels'] ?? [];
                if (!in_array('atendente_on', $labels) && !in_array('humano', $labels)) {
                    $content = trim($payload['content'] ?? '');
                    $senderName = $payload['sender']['name'] ?? '';
                    $reply = getChatwootBotResponse($content, $senderName);
                    if ($reply) {
                        usleep(350000);
                        sendChatwootBotMsg($convId, $reply);
                    }
                }
            }
        }
        if (!function_exists('fastcgi_finish_request')) {
            echo json_encode(['ok' => true]);
        }
        exit;

    // 1. Configurações Gerais do Site (Contatos, Banner, Textos, Redes)
    case 'get_settings':
        $settingsFile = $dataDir . '/site_settings.json';
        $settings = getJsonFile($settingsFile, null);
        echo json_encode(['success' => true, 'data' => $settings]);
        break;

    case 'save_settings':
        $input = json_decode(file_get_contents('php://input'), true);
        if (!$input) {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'Dados inválidos']);
            exit;
        }
        $settingsFile = $dataDir . '/site_settings.json';
        saveJsonFile($settingsFile, $input);
        echo json_encode(['success' => true, 'message' => 'Configurações salvas com sucesso!', 'updated_at' => date('Y-m-d H:i:s')]);
        break;

    // 2. Matérias do Blog
    case 'get_blog':
        $blogFile = $dataDir . '/blog_posts.json';
        $posts = getJsonFile($blogFile, []);
        echo json_encode(['success' => true, 'data' => $posts]);
        break;

    case 'save_blog':
        $input = json_decode(file_get_contents('php://input'), true);
        if (!is_array($input)) {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'Dados inválidos']);
            exit;
        }
        $blogFile = $dataDir . '/blog_posts.json';
        saveJsonFile($blogFile, $input);
        echo json_encode(['success' => true, 'message' => 'Blog atualizado com sucesso!']);
        break;

    // 3. Projetos da Vitrine
    case 'get_projects':
        $projFile = $dataDir . '/projects.json';
        $projects = getJsonFile($projFile, []);
        echo json_encode(['success' => true, 'data' => $projects]);
        break;

    case 'save_projects':
        $input = json_decode(file_get_contents('php://input'), true);
        if (!is_array($input)) {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'Dados inválidos']);
            exit;
        }
        $projFile = $dataDir . '/projects.json';
        saveJsonFile($projFile, $input);
        echo json_encode(['success' => true, 'message' => 'Projetos atualizados com sucesso!']);
        break;

    // 4. Leads do Formulário de Contato
    case 'get_leads':
        $leadsFile = $dataDir . '/leads.json';
        $leads = getJsonFile($leadsFile, []);
        echo json_encode(['success' => true, 'data' => $leads]);
        break;

    case 'save_lead':
        $input = json_decode(file_get_contents('php://input'), true);
        if (!is_array($input) || empty($input['name']) || empty($input['phone'])) {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'Informe nome e WhatsApp.']);
            exit;
        }
        $leadsFile = $dataDir . '/leads.json';
        $leads = getJsonFile($leadsFile, []);
        $record = [
            'id' => 'lead_' . round(microtime(true) * 1000),
            'protocolo' => $input['protocolo'] ?? ('3D-' . date('Ymd') . '-' . rand(1000, 9999)),
            'name' => mb_substr(trim((string)$input['name']), 0, 160),
            'email' => mb_substr(trim((string)($input['email'] ?? '')), 0, 160),
            'phone' => mb_substr(trim((string)$input['phone']), 0, 40),
            'service' => mb_substr(trim((string)($input['service'] ?? 'Consultoria')), 0, 120),
            'message' => mb_substr(trim((string)($input['message'] ?? '')), 0, 3000),
            'attachmentName' => mb_substr(trim((string)($input['attachmentName'] ?? '')), 0, 200),
            'attachmentSize' => mb_substr(trim((string)($input['attachmentSize'] ?? '')), 0, 40),
            'source' => mb_substr(trim((string)($input['source'] ?? 'portal_contato')), 0, 80),
            'createdAt' => date('c')
        ];
        array_unshift($leads, $record);
        saveJsonFile($leadsFile, array_slice($leads, 0, 1000));
        echo json_encode(['success' => true, 'data' => $record, 'message' => 'Solicitação registrada com sucesso.']);
        break;

    // 5. Autenticação do Painel Administrativo
    case 'auth_login':
        $input = json_decode(file_get_contents('php://input'), true);
        $email = mb_strtolower(trim((string)($input['email'] ?? '')));
        $password = (string)($input['password'] ?? '');
        $expectedHash = getenv('ADMIN_PASSWORD_HASH') ?: 'c557a57f7d58659fd4da06e4bc7168ec1714661c516b505e9202f9a2ff39ffc0';
        $computed = hash('sha256', 'agente3d-auth-v1:' . $email . ':' . $password);
        if ($email !== '' && $password !== '' && hash_equals($expectedHash, $computed)) {
            echo json_encode([
                'success' => true,
                'user' => [
                    'name' => 'Adelmo Reis',
                    'email' => $email,
                    'role' => 'Super Administrador',
                    'department' => 'Diretoria Executiva',
                    'access' => 'admin'
                ]
            ]);
        } else {
            http_response_code(401);
            echo json_encode(['success' => false, 'message' => 'E-mail ou senha incorretos.']);
        }
        break;

    default:
        echo json_encode([
            'status' => 'online',
            'api' => '3Dígitos Portal API',
            'version' => '1.0',
            'time' => date('Y-m-d H:i:s')
        ]);
        break;
}

function getChatwootBotResponse($text, $senderName) {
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

function sendChatwootBotMsg($convId, $reply) {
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
