#!/usr/bin/env bash
# Instala o programa rea-video (versão fixa) e a transcrição em português. Pode repetir-se sem problema.
set -euo pipefail
REV=fc2879f92e7392311aa312bbba2fe5c1a7c30362
export PATH="$HOME/.local/bin:$PATH"
command -v ffmpeg >/dev/null || { echo "Falta o ffmpeg." >&2; exit 1; }
if ! command -v rea-video >/dev/null; then
  uv tool install -q --python 3.11 --with faster-whisper \
    "rea-video[ocr,asr] @ git+https://github.com/JuneYaooo/rea-video.git@$REV"
  PY="$(uv tool dir)/rea-video/bin/python"
  # o OCR traz um segundo OpenCV que entra em conflito com o do programa
  uv pip uninstall -q --python "$PY" opencv-python
  uv pip install -q --python "$PY" --reinstall --no-deps "opencv-python-headless>=4.8,<5"
fi
rea-video --help >/dev/null && echo "rea-video pronto"
