"""Controla o andamento da narração sem mudar o tom: abranda a fala e acerta as pausas pela pontuação do guião.
Uso: tempos.py <id> entrada.wav saida.wav [andamento]   (andamento: 1.0 = igual, 0.9 = 10 % mais calmo)"""
import difflib, json, re, subprocess, sys, tempfile, unicodedata
from pathlib import Path
import numpy as np, soundfile as sf
from faster_whisper import WhisperModel

PAUSE = {",": 0.30, ".": 0.50, "?": 0.55, "!": 0.50, ":": 0.38}
ROOT = Path(__file__).resolve().parents[1]
sid, src, dst = sys.argv[1:4]
tempo = float(sys.argv[4]) if len(sys.argv) > 4 else 1.0
norm = lambda w: re.sub(r"[^a-z0-9]", "", unicodedata.normalize("NFD", w.lower()).encode("ascii", "ignore").decode())

with tempfile.TemporaryDirectory() as d:
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-af", f"atempo={tempo}", f"{d}/a.wav"], check=True)
    x, sr = sf.read(f"{d}/a.wav")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{d}/a.wav", "-ar", "16000", f"{d}/b.wav"], check=True)
    y = sf.read(f"{d}/b.wav", dtype="float32")[0]
raw = [w for w in json.loads((ROOT / "scripts/guiao.json").read_text())[sid].split() if norm(w)]
model = WhisperModel("medium", device="cpu", compute_type="int8")
heard = [w for s in model.transcribe(y, language="pt", word_timestamps=True, beam_size=5, initial_prompt="Português de Portugal. Equipas, skills, Claude, aspeto, emails.")[0] for w in s.words]
a, b = [norm(w) for w in raw], [norm(w.word) for w in heard]
pos = {}
for o, i, j, p, q in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
    if o == "equal" or (o == "replace" and j - i == q - p):
        for k in range(j - i): pos[i + k] = heard[p + k]

n = int(sr * .005)
e = np.sqrt((x[: len(x) // n * n].reshape(-1, n) ** 2).mean(1)); quiet = max(.006, np.percentile(e, 95) * .035)
edits, log = [], []
for k, w in enumerate(raw[:-1]):
    if w[-1] not in PAUSE or k not in pos or k + 1 not in pos: continue
    lo, hi = int((pos[k].end - .22) / .005), int((pos[k + 1].start + .22) / .005)
    lo, hi = max(lo, int(pos[k].start / .005) + 10), min(hi, len(e) - 1, int(pos[k + 1].end / .005) - 10)
    runs, st = [], None
    for i in range(lo, hi + 1):
        if e[i] < quiet: st = i if st is None else st
        elif st is not None: runs.append((i - st, st, i)); st = None
    if st is not None: runs.append((hi - st, st, hi))
    if not runs or max(runs)[0] < 5: log.append(f"{w} ligada"); continue   # palavras coladas: não se corta a meio
    _, s0, s1 = max(runs)
    while s0 > 0 and e[s0 - 1] < quiet: s0 -= 1
    while s1 < len(e) and e[s1] < quiet: s1 += 1
    edits.append((s0 * n, s1 * n, PAUSE[w[-1]])); log.append(f"{w} {(s1 - s0) * .005:.2f}->{PAUSE[w[-1]]:.2f}")

first = np.argmax(e > quiet) * n; lastn = (len(e) - np.argmax(e[::-1] > quiet)) * n
out, p, f = [], max(0, first - int(.03 * sr)), int(.008 * sr)
def put(seg):
    seg = seg.copy()
    if len(seg) > 2 * f: seg[:f] *= np.linspace(0, 1, f); seg[-f:] *= np.linspace(1, 0, f)
    out.append(seg)
for s0, s1, t in edits:
    keep = min(int(.05 * sr), (s1 - s0) // 2)               # guarda a respiração junto às palavras
    put(x[p : s0 + keep]); out.append(np.zeros(max(0, int(t * sr) - 2 * keep))); p = s1 - keep
put(x[p : min(len(x), lastn + int(.12 * sr))])
z = np.concatenate(out); sf.write(dst, z, sr)
print(f"{sid} {len(x) / sr:.1f}s -> {len(z) / sr:.1f}s |", " · ".join(log))
