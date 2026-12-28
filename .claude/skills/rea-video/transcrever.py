"""Transcreve a fala com tempos (português por omissão); tudo local.

Uso: "$(uv tool dir)/rea-video/bin/python" transcrever.py <vídeo ou áudio> [língua]
"""
import os
import sys

os.environ.setdefault("HF_HUB_DISABLE_XET", "1")  # o servidor "xet" está bloqueado na nuvem
from faster_whisper import WhisperModel

path, lang = sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else "pt"
segments, _ = WhisperModel("medium", device="cpu", compute_type="int8").transcribe(path, language=lang, vad_filter=True)
for s in segments:
    print(f"{s.start:7.2f} {s.end:7.2f}  {s.text.strip()}")
