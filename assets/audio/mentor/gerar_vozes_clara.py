"""Gera os áudios neurais de estúdio (MP3) da Mentora Clara usando edge-tts.
Rode no terminal do Windows (fora de sandbox):
    python assets/audio/mentor/gerar_vozes_clara.py
Os arquivos são salvos nesta mesma pasta e detectados automaticamente pelo live-playground.js.
"""
import asyncio
import pathlib
import edge_tts

AQUI = pathlib.Path(__file__).resolve().parent
VOZ = "pt-BR-FranciscaNeural"  # Alternativa: "pt-BR-ThalitaMultilingualNeural"

CLIPES = {
    "boas-vindas": (
        "Seja muito bem-vindo ao Laboratório da Agente 3D. "
        "Fique à vontade: aqui você pode testar tudo com tranquilidade, sem cadastro. "
        "Comece digitando o seu ramo lá em cima; eu acompanho você em cada etapa."
    ),
    "tom-consultivo": (
        "Tom consultivo ativado. Ele abre a conversa com elegância, "
        "fazendo uma pergunta leve que desperta curiosidade sem parecer propaganda."
    ),
    "tom-direto": (
        "Tom direto ativado. Ideal para quem prefere objetividade "
        "e quer deixar o benefício claro logo na primeira frase."
    ),
    "tom-amigavel": (
        "Tom amigável ativado. Perfeito para criar proximidade "
        "e leveza logo no primeiro contato pelo WhatsApp."
    ),
    "passo-2-automacao": (
        "Agora vamos simular um cliente enviando mensagem fora do horário comercial. "
        "Escolha quem responde e o que acontece depois, e compare na prática "
        "a diferença entre aguardar até amanhã e acolher em segundos."
    ),
    "passo-2-ideal": (
        "Perfeito. Repare como o cliente foi acolhido com cordialidade em poucos segundos "
        "e já teve o retorno organizado na agenda, mesmo enquanto você descansa."
    ),
    "passo-2-manual": (
        "Observe como a demora esfria o interesse. Quando a resposta chega apenas no dia seguinte, "
        "muitas oportunidades acabam indo para o concorrente."
    ),
    "passo-3-noite": (
        "Imagine quatro clientes chamando ao mesmo tempo, às vinte e uma e quarenta e cinco. "
        "Clique em Ativar Agente 3D para acompanhar como todas as conversas são organizadas em segundos."
    ),
    "passo-3-resolvido": (
        "Pronto. Nenhuma oportunidade esfriou, cada conversa recebeu a etiqueta correta "
        "e os casos prioritários já estão prontos para você apenas assumir e fechar."
    ),
}


async def gerar():
    for nome, texto in CLIPES.items():
        destino = AQUI / f"{nome}.mp3"
        print(f"Gerando {destino.name}...")
        comunicador = edge_tts.Communicate(texto, VOZ, rate="-4%", pitch="+0Hz")
        await comunicador.save(str(destino))
    print("\nPronto! Todos os áudios da Mentora Clara foram salvos em:", AQUI)


if __name__ == "__main__":
    asyncio.run(gerar())
