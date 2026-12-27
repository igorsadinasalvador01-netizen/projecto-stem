"""Lê public/voz/*.wav, encontra o instante de cada palavra-chave e escreve src/timing.json."""
import json, re, sys, unicodedata, difflib
from pathlib import Path
import numpy as np, soundfile as sf
from faster_whisper import WhisperModel

ROOT = Path(__file__).resolve().parent.parent
TEXT = json.loads((ROOT / "scripts/guiao.json").read_text())
CUES = {
    "intro": ["E", "tivesse", "inteira", "trinta", "cinco", "mostro-te"],
    "design": ["Dá", "tira", "aponta", "constrói", "desenha", "transforma"],
    "marketing": ["Escreve", "cria", "decide", "usa", "encontra", "ajuda-te"],
    "estrategia": ["Melhora", "define", "monta", "guarda", "prepara", "simula"],
    "pesquisa": ["Organiza", "estuda", "percebe", "mostra", "lê", "transforma"],
    "funil": ["Cria", "melhora", "escreve", "responde", "encontra", "mede"],
    "fim": ["Cinco", "trinta", "um", "Não", "Escolhe", "começa"],
}
NUM = {"30": "trinta", "5": "cinco", "1": "um"}
LEAD, TAIL, HOLD = 0.50, 0.25, 1.9  # antes da voz, depois da voz, no fim do vídeo

def norm(w):
    w = "".join(c for c in unicodedata.normalize("NFD", w.lower()) if unicodedata.category(c) != "Mn")
    w = re.sub(r"[^a-z0-9]", "", w)
    return NUM.get(w, w)

model = WhisperModel("medium", device="cpu", compute_type="int8", cpu_threads=4)
scenes, t = [], 0.0
for sid, text in TEXT.items():
    path = ROOT / f"public/voz/{sid}.wav"
    x, sr = sf.read(path)
    segs, _ = model.transcribe(str(path), language="pt", word_timestamps=True, beam_size=5, initial_prompt="Português de Portugal. Equipas, skills, Claude, aspeto, emails.")
    heard = [(norm(w.word), w.start) for s in segs for w in s.words]
    said = [w for w in (norm(w) for w in text.split()) if w]
    pos = {}
    for tag, a0, a1, b0, b1 in difflib.SequenceMatcher(None, said, [h[0] for h in heard], autojunk=False).get_opcodes():
        for k in range(a1 - a0):
            if tag == "equal" or (tag == "replace" and k < b1 - b0):
                pos[a0 + k] = heard[b0 + k][1]
        if tag != "equal":
            print(f"  {sid}: guião {said[a0:a1]} -> ouvido {[h[0] for h in heard[b0:b1]]}")
    # energia, para acertar o arranque real da palavra
    n = int(sr * 0.01)
    e = np.sqrt(np.add.reduceat(x[: len(x) // n * n] ** 2, np.arange(0, len(x) // n * n, n)) / n)
    cues, i = [], 0
    for c in CUES[sid]:
        i = said.index(norm(c), i)
        if i not in pos: sys.exit(f"{sid}: deixa '{c}' não encontrada")
        s = pos[i]
        k = int(s * 100)
        # o Whisper erra ~0,2 s: encosta a deixa ao fim da pausa (>= 80 ms) mais próxima
        for j in range(min(len(e) - 1, k + 12), max(8, k - 35), -1):
            if e[j] >= 0.0126 and (e[j - 8 : j] < 0.0126).all():
                s = j / 100
                break
        cues.append(round(float(s), 2)); i += 1
    # instante de cada palavra do guião (as não reconhecidas são interpoladas), para o texto cinético
    raw = [w for w in text.split() if norm(w)]
    known = sorted(pos)
    at = np.interp(range(len(raw)), known, [pos[k] for k in known])
    for c, s0 in zip(CUES[sid], cues):
        at[min((k for k, w in enumerate(said) if w == norm(c)), key=lambda k: abs(at[k] - s0))] = s0
    at = np.maximum.accumulate(at)
    voice = t + LEAD
    scenes.append({"id": sid, "start": round(t, 3), "voice": round(voice, 3), "cues": [round(voice + c, 3) for c in cues],
                   "words": [[w, round(float(voice + a), 3)] for w, a in zip(raw, at)]})
    print(sid, f"{len(x)/sr:.1f}s", cues)
    t = voice + len(x) / sr + TAIL
(ROOT / "src/timing.json").write_text(json.dumps({"total": round(t + HOLD, 3), "scenes": scenes}, indent=1))
print("total", round(t + HOLD, 1))
