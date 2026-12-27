"""Música de fundo original (sem amostras), leve, a 103 bpm, com a duração e as transições de src/timing.json.
Baixa sozinha quando há voz. Uso: musica.py saida.wav"""
import json, sys
from pathlib import Path
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve

ROOT = Path(__file__).resolve().parents[1]
T = json.loads((ROOT / "src/timing.json").read_text())
SR, BEAT = 48000, 60 / 103
scenes = T["scenes"]
rng = np.random.default_rng(7)

def voice_track():
    ends, out = 0, []
    for s in scenes:
        x, sr = sf.read(ROOT / f"public/voz/{s['id']}.wav")
        assert sr == SR
        out.append((int(s["voice"] * SR), x if x.ndim == 1 else x.mean(1)))
        ends = max(ends, out[-1][0] + len(x))
    return ends, out

total = float(T["total"])
N = int(total * SR)
_, voices = voice_track()
v = np.zeros(N)
for a, x in voices:
    b = min(N, a + len(x)); v[a:b] += x[: b - a]

hz = lambda m: 440 * 2 ** ((m - 69) / 12)
filt = lambda x, kind, fc: sosfilt(butter(2, fc, kind, fs=SR, output="sos"), x)
bus = {k: np.zeros(N + SR * 4) for k in ("pad", "keys", "bass", "drum")}
def add(k, t, x):
    a = int(t * SR)
    if 0 <= a < N: bus[k][a : a + len(x)] += x[: len(bus[k]) - a]

CH = [(38, [57, 61, 64, 66]), (35, [57, 62, 64, 66]), (31, [59, 62, 66, 69]), (33, [57, 59, 64, 69])]
ARP = [0, 2, 1, 3, 2, 1, 3, 2]
bar = 4 * BEAT
starts = [s["start"] for s in scenes]
for n in range(int(total / bar) + 1):
    t0 = n * bar
    root, notes = CH[(n // 2) % 4]
    sc = sum(t0 >= s for s in starts) - 1
    full = 0 < sc < len(scenes) - 1       # abertura e fecho mais despidos
    if n % 2 == 0:
        d = 2 * bar + 1.2; t = np.arange(int(d * SR)) / SR
        env = np.minimum(1, t / 0.9) * np.minimum(1, (d - t) / 1.2)
        add("pad", t0, env * sum(np.sin(2 * np.pi * hz(m) * k * t + rng.uniform(0, 6)) / 4 / (3 if abs(k - 2) < .1 else 1) for m in notes for k in (.998, 1.002, 2.0)))
    for i in range(8):
        if i in (3, 6) and n % 2: continue
        t = np.arange(int(1.4 * SR)) / SR; f = hz(notes[ARP[i]] + 12)
        x = (np.sin(2 * np.pi * f * t) + .28 * np.sin(4 * np.pi * f * t) * np.exp(-t * 6)) * np.exp(-t * 4.2) * np.minimum(1, t / .006)
        add("keys", t0 + i * BEAT / 2, x * (.9 if i % 2 == 0 else .6) * rng.uniform(.9, 1.05))
    for b in ((0, 2.5) if full else (0,)):
        t = np.arange(int(BEAT * 1.8 * SR)) / SR
        add("bass", t0 + b * BEAT, (np.sin(2 * np.pi * hz(root) * t) + .35 * np.sin(4 * np.pi * hz(root) * t)) * np.exp(-t * 2) * np.minimum(1, t / .015))
    if full:
        for b in (0, 2):
            t = np.arange(int(.28 * SR)) / SR
            add("drum", t0 + b * BEAT, .8 * np.sin(2 * np.pi * (48 * t + 5 * (1 - np.exp(-t * 28)))) * np.exp(-t * 14))
        for i in range(8):
            t = np.arange(int(.07 * SR)) / SR
            add("drum", t0 + i * BEAT / 2, filt(rng.standard_normal(len(t)), "highpass", 7000) * np.exp(-t * 60) * np.minimum(1, t / .004) * (.09 if i % 2 else .045))
# transições: sopro suave que cresce até à mudança de cena
for s in starts[1:]:
    d = 1.1; t = np.arange(int(d * SR)) / SR
    add("drum", s - d + .1, filt(rng.standard_normal(len(t)), "bandpass", [900, 5000]) * (t / d) ** 3 * np.minimum(1, (d - t) / .06) * .10)

ir_t = np.arange(int(1.6 * SR)) / SR
wet = lambda x, seed: fftconvolve(x, filt(np.random.default_rng(seed).standard_normal(len(ir_t)), "lowpass", 4200) * np.exp(-ir_t * 3.6), "full")[:N] * .012
pad, keys = filt(bus["pad"], "lowpass", 1500)[:N], filt(bus["keys"], "lowpass", 3800)[:N]
dry = .22 * pad + .34 * keys + .42 * bus["bass"][:N] + .5 * bus["drum"][:N]
send = .22 * pad + .34 * keys
m = np.stack([dry + wet(send, 1), dry + wet(send, 2)], 1)

rms = lambda x: np.sqrt((x ** 2).mean())
act = np.sqrt(np.convolve(v ** 2, np.ones(4800) / 4800, "same"))
speech = rms(v[act > .02])
# baixa ~4 dB enquanto a voz fala, com subida e descida suaves
g, tgt = np.empty(N // 480 + 1), (act[::480] > .02)
cur = 1.0
for i in range(len(g)):
    want = 10 ** (-4 / 20) if i < len(tgt) and tgt[min(i + 8, len(tgt) - 1)] else 1.0
    cur += (want - cur) * (.12 if want < cur else .035); g[i] = cur
g = np.interp(np.arange(N), np.arange(len(g)) * 480, g)
m *= g[:, None]
BED = -14  # dB da música em relação à voz, enquanto se fala
m *= speech * 10 ** (BED / 20) / rms(m[act > .02])
t = np.arange(N) / SR
m *= (np.minimum(1, t / .5) * np.minimum(1, (total - t) / 1.8).clip(0))[:, None]
sf.write(sys.argv[1], m, SR, subtype="PCM_16")
print("voz %.1f dB | música sob a voz %.1f dB | nas pausas %.1f dB | pico %.2f" % tuple([20 * np.log10(q) for q in (speech, rms(m[act > .02]), rms(m[(act <= .02) & (t > 1) & (t < total - 2)]))] + [abs(m).max()]))
