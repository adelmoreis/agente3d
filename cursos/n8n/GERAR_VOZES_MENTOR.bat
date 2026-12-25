@echo off
chcp 65001 >nul
cd /d "%~dp0"
title Gerar Vozes do Mentor (Edge Neural pt-BR) - Agente3D
echo.
echo  ==========================================================
echo   GERAR VOZES DO MENTOR - Prof. Adelmo (Edge Neural pt-BR)
echo  ==========================================================
echo   Voz: pt-BR-AntonioNeural (100%% gratuito, gera uma unica vez)
echo   Pasta de saida: audio\mentor\
echo   Se interromper, pode rodar de novo que continua de onde parou.
echo  ==========================================================
echo.
python -m pip show edge-tts >nul 2>nul
if not %errorlevel%==0 (
  echo Instalando edge-tts...
  python -m pip install edge-tts
)
python gerar_vozes_mentor.py
echo.
echo  ==========================================================
echo   Pronto! Agora de Ctrl+F5 em http://localhost:8080 para ouvir.
echo  ==========================================================
pause
