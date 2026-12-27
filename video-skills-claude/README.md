# Vídeo: 30 skills para o Claude

Vídeo vertical (1080x1920) em Remotion, com narração sincronizada palavra a palavra.
Conteúdo baseado no carrossel de @gut1n; ícones Lucide (ISC).

1. `npm install`
2. Colocar a narração em `public/voz/` (`intro`, `design`, `marketing`, `estrategia`, `pesquisa`, `funil`, `fim`, em `.wav`). Está fora do Git de propósito: é uma voz clonada de uma pessoa real.
3. Se o áudio mudar: `python scripts/sincronizar.py` (precisa de `faster-whisper`, `numpy`, `soundfile`) refaz `src/timing.json`.
4. `npm run studio` para editar, `npm run render` para exportar para `out/`.

O guião está em `scripts/guiao.json`; textos, cores e ícones em `src/data.ts`.
