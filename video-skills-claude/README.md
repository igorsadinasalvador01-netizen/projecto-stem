# Vídeo: 30 skills para o Claude

Vídeo vertical (1080x1920) em Remotion, com narração sincronizada palavra a palavra.
Conteúdo baseado no carrossel de @gut1n; ícones Lucide (ISC).

1. `npm install`
2. Colocar a narração em `public/voz/` (`intro`, `design`, `marketing`, `estrategia`, `pesquisa`, `funil`, `fim`, em `.wav`). Está fora do Git de propósito: é uma voz clonada de uma pessoa real.
   Cada leitura passa por `python scripts/tratar_voz.py entrada.wav public/voz/<id>.wav` (encurta pausas, limpa e nivela; não altera o timbre).
3. Se o áudio mudar: `python scripts/sincronizar.py` (precisa de `faster-whisper`, `numpy`, `soundfile`) refaz `src/timing.json`.
   Depois, `python scripts/musica.py musica.wav` recompõe a música original com a nova duração (converter para `public/sfx/musica.m4a`).
4. `npm run studio` para editar, `npm run render` para exportar para `out/`.

O guião está em `scripts/guiao.json`; textos, cores e ícones em `src/data.ts`.

## Personalidade dos vídeos

Base a repetir em todos os vídeos desta série:

- **Tom:** seguro e expressivo, de quem domina o assunto. Frases curtas, verbos fortes.
- **Voz:** nítida e limpa, fiel à original. Sem mudar tom nem velocidade.
- **Som:** música original leve, a 103 bpm, cerca de 14 dB abaixo da voz, com reforço só nas transições. Sem toques nem pop-ups.
- **Movimento:** entradas de 8 a 13 fotogramas com ligeiro ressalto, saídas de 4 a 7, transições de cena de cerca de 0,4 s.
- **Sincronia:** cada ícone e cada palavra entram quando são ditos.
- **Visual:** minimalista, fundos brancos e azuis alternados, ícones do tema a conduzir a história.
