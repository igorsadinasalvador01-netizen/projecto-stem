"""Limpa a narração sem mudar a voz: aperta pausas, devolve presença, nivela. Uso: tratar_voz.py entrada.wav saida.wav [leve]
"leve": para vozes já limpas e nítidas; só corrige o mínimo e guarda as pausas."""
import subprocess, sys, tempfile
import numpy as np, soundfile as sf

MAX_PAUSE = 0.26  # s; pausas maiores são encurtadas para este valor
CHAIN = ",".join([
    "highpass=f=75",
    "equalizer=f=260:t=q:w=1.0:g=-1.5",   # menos abafado
    "equalizer=f=3400:t=q:w=0.8:g=2.6",   # articulação
    "treble=g=1.2:f=8500",                  # ar
    "deesser=i=0.25:m=0.4:f=0.5",
    "acompressor=threshold=-22dB:ratio=2.2:attack=10:release=140:makeup=1.5",
])

if "leve" in sys.argv[3:]:
    MAX_PAUSE = 0.40
    CHAIN = "highpass=f=70,equalizer=f=3400:t=q:w=0.8:g=1.2,deesser=i=0.2:m=0.4:f=0.5,acompressor=threshold=-20dB:ratio=1.6:attack=12:release=150"

def tighten(x, sr):
    n = int(sr * 0.01)
    e = np.sqrt((x[: len(x) // n * n].reshape(-1, n) ** 2).mean(1))
    q = e < 0.0126
    out, i, fade = [], 0, int(sr * 0.008)
    keep = np.ones(len(x), bool); cuts = []
    while i < len(q):
        if not q[i]: i += 1; continue
        j = i
        while j < len(q) and q[j]: j += 1
        lim = 0.04 if i == 0 else 0.12 if j == len(q) else MAX_PAUSE
        if (j - i) * 0.01 > lim:
            # corta no meio do silêncio; no início e no fim corta o excesso exterior
            half = int(lim * sr / 2)
            a, b = i * n + half, j * n - half
            if i == 0: a, b = 0, j * n - int(lim * sr)
            if j == len(q): a, b = i * n + int(lim * sr), len(x)
            cuts.append((a, b))
        i = j
    pos = 0
    for a, b in cuts + [(len(x), len(x))]:
        seg = x[pos:a].copy()
        if len(seg) > 2 * fade:
            seg[:fade] *= np.linspace(0, 1, fade); seg[-fade:] *= np.linspace(1, 0, fade)
        out.append(seg); pos = b
    return np.concatenate(out)

src, dst = sys.argv[1:3]
x, sr = sf.read(src)
with tempfile.TemporaryDirectory() as d:
    sf.write(f"{d}/a.wav", tighten(x, sr), sr, subtype="FLOAT")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{d}/a.wav", "-af", CHAIN, "-c:a", "pcm_f32le", f"{d}/b.wav"], check=True)
    r = subprocess.run(["ffmpeg", "-hide_banner", "-i", f"{d}/b.wav", "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
    lufs = float(r.rsplit("I:", 1)[1].split("LUFS")[0])
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{d}/b.wav", "-af", f"volume={-14.5 - lufs}dB,alimiter=limit=0.84:level=false:attack=3:release=60", "-ar", "48000", "-c:a", "pcm_s16le", dst], check=True)
