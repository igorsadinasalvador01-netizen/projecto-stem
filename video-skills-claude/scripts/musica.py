"""Música de fundo original (sem amostras): cordas dedilhadas, violinos e ritmo suave; cresce nas entradas de cena.
O andamento ajusta-se a cada cena (cerca de 92 bpm) para o golpe cair na transição. Uso: musica.py saida.wav"""
import json, sys
from pathlib import Path
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, sosfiltfilt, fftconvolve

ROOT = Path(__file__).resolve().parents[1]
T = json.loads((ROOT / "src/timing.json").read_text())
SR = 48000
scenes, total = T["scenes"], float(T["total"])
N = int(total * SR)
rng = np.random.default_rng(11)

v = np.zeros(N)
for s in scenes:
    x, sr = sf.read(ROOT / f"public/voz/{s['id']}.wav"); assert sr == SR
    x = x if x.ndim == 1 else x.mean(1); a = int(s["voice"] * SR); b = min(N, a + len(x)); v[a:b] += x[: b - a]

hz = lambda m: 440 * 2 ** ((m - 69) / 12)
filt = lambda x, kind, fc: sosfilt(butter(2, fc, kind, fs=SR, output="sos"), x)
tt = lambda d: np.arange(int(d * SR)) / SR
saw = lambda f, t, k=14: sum(np.sin(2 * np.pi * f * h * t + h * h) / h for h in range(1, k) if f * h < 9000)
L, Rr, W = np.zeros(N + SR * 6), np.zeros(N + SR * 6), np.zeros(N + SR * 6)  # esquerda, direita, envio p/ reverberação

def add(t, x, gain, pan=0.0, wet=0.3):
    a = int(t * SR)
    if a < 0: x, a = x[-a:], 0
    if a >= N: return
    L[a : a + len(x)] += x * gain * np.sqrt((1 - pan) / 2) * 1.414
    Rr[a : a + len(x)] += x * gain * np.sqrt((1 + pan) / 2) * 1.414
    W[a : a + len(x)] += x * gain * wet

def strings(f, d):                                  # cordas longas, lentas a abrir
    t = tt(d); vib = 1 + .0025 * np.sin(2 * np.pi * 5.1 * t)
    x = sum(saw(f * c, t * 1.0, 10) for c in (.9975, 1.0, 1.003)) / 3
    return filt(x * vib, "lowpass", 1500) * np.minimum(1, t / .7) * np.minimum(1, (d - t) / .5)
def pluck(f, d=1.5, soft=.5, seed=0):               # corda dedilhada (Karplus-Strong), som de harpa/guitarra
    n = max(2, int(SR / f - .5)); ratio = f * (n + .5) / SR; r = np.random.default_rng(seed)
    exc = r.uniform(-1, 1, n)
    for _ in range(3): exc = soft * exc + (1 - soft) * np.roll(exc, 1)
    exc -= exc.mean(); out = np.empty(int(d * SR * ratio) + 2); buf = exc
    damp = .5 ** (1 / (f * .55))
    for i in range(0, len(out), n):
        k = min(n, len(out) - i); out[i : i + k] = buf[:k]; buf = damp * .5 * (buf + np.roll(buf, 1))
    t = tt(d); out = np.interp(np.arange(len(t)) * ratio, np.arange(len(out)), out)   # afinação exata
    return filt(out, "lowpass", 3200) * np.minimum(1, t / .002) * np.minimum(1, (d - t) / .1) / (np.abs(exc).max() + 1e-9)
def violin(f, d):                                    # melodia ligada, vibrato que cresce
    t = tt(d); ph = 2 * np.pi * np.cumsum(f * (1 + .0045 * np.minimum(1, t / .5) * np.sin(2 * np.pi * 5.4 * t))) / SR
    x = sum(np.sin(h * ph) / h ** 1.5 for h in range(1, 9))
    return filt(x, "lowpass", 2600) * np.minimum(1, t / .16) * np.minimum(1, (d - t) / .22)
def shaker(d=.09):
    t = tt(d); return filt(rng.standard_normal(len(t)), "bandpass", [5000, 11000]) * np.minimum(1, t / .018) * np.exp(-t * 38)
def impact(big=1.0):                                # golpe grave + metal escuro
    t = tt(3.0)
    boom = np.sin(2 * np.pi * (38 * t + 9 * (1 - np.exp(-t * 16)) / 1.6)) * np.exp(-t * 2.3)
    hit = filt(rng.standard_normal(len(t)), "lowpass", 900) * np.exp(-t * 22) * .8
    brass = filt(saw(hz(38), t, 20) + saw(hz(38) * 1.006, t, 20) + .7 * saw(hz(45), t, 16), "lowpass", 520) * np.minimum(1, t / .03) * np.exp(-t * 1.7) * .32
    return (boom + hit + brass) * big
def riser(d):
    t = tt(d); u = t / d
    n = filt(rng.standard_normal(len(t)), "bandpass", [700, 6000]) * .5
    tone = sum(np.sin(2 * np.pi * np.cumsum(hz(m) * (1 + .5 * u ** 2)) / SR) for m in (57, 64)) * .16
    return (n + tone) * u ** 3 * np.minimum(1, (d - t) / .03)

# ré menor: Rém9 · Si♭maj7 · Fá · Dó — e Lá antes de cada entrada, para pedir a resolução
DM, BB, FA, DO, A7 = (38, [62, 65, 69, 76]), (34, [62, 65, 69, 74]), (41, [60, 65, 69, 72]), (36, [60, 64, 67, 74]), (33, [61, 64, 69, 73])
PLUCK = [0, 2, 3, 1, 2, 3, 2, 1]                     # dedilhado contínuo em colcheias, acentos 3-3-2
TUNE = [[(0, 1.5, 81), (1.5, 1, 79), (2.5, 1.5, 77)], [(0, 2.5, 74), (2.5, 1.5, 77)], [(0, 1.5, 81), (1.5, 1, 84), (2.5, 1.5, 81)], [(0, 3, 79), (3, 1, 76)]]
POWER = [.55, .75, .8, .85, .9, 1.0, .85]
for n, s in enumerate(scenes):
    a = s["start"]; z = scenes[n + 1]["start"] if n + 1 < len(scenes) else total
    beats = max(4, round((z - a) / (60 / 96))); beat = (z - a) / beats; p = POWER[n]; last = n == len(scenes) - 1
    if n: add(a - .03, impact(1.0), .5, 0, .35); add(a - 1.35, riser(1.3), .5 * p, 0, .5)
    bars = int(np.ceil(beats / 4))
    for b in range(bars):
        t0 = a + b * 4 * beat; nb = min(4, beats - b * 4); end = b == bars - 1
        root, ch = A7 if end and not last and bars > 1 else (DM if last and end else (DM, BB, FA, DO)[b % 4])
        d = nb * beat
        for i, m in enumerate(ch[:3]): add(t0, strings(hz(m - (12 if i == 0 else 0)), d + .4), .07 * (.6 + .5 * p), (-.5, .1, .5)[i], .5)
        for q in range(nb * 2):
            if last and end and q: break
            swing = .035 * beat if q % 2 else 0
            add(t0 + q * beat / 2 + swing, pluck(hz(ch[PLUCK[q % 8]]), 1.4, .5, q + 10 * b), .30 * (1.0 if q % 8 in (0, 3, 6) else .62) * (.7 + .3 * p), .3 if q % 2 else -.25, .35)
        for q, l in ((0, 1.4), (1.5, .9), (2.5, 1.4)):       # baixo redondo, a cantar com o dedilhado
            if q < nb and n:
                t = tt(l * beat); f = hz(root + (7 if q == 1.5 else 0))
                add(t0 + q * beat, (np.sin(2 * np.pi * f * t) + .25 * np.sin(4 * np.pi * f * t)) * np.minimum(1, t / .02) * np.exp(-t * 1.8) * np.minimum(1, (l * beat - t) / .05), .26 * p, 0, .1)
        if not end or last:                                   # melodia: pergunta e resposta
            for q, l, m in TUNE[b % 4]:
                if q < nb and (n or b % 2 == 0): add(t0 + q * beat, violin(hz(m), min(l, nb - q) * beat + .12), .075 * p, .15, .7)
        if n and not (last and end):
            for q in range(nb * 4): add(t0 + q * beat / 4, shaker(), .05 * p * (1, .45, .75, .45)[q % 4], .4, .15)
            for q in (0, 2.5):
                if q < nb: t = tt(.4); add(t0 + q * beat, np.sin(2 * np.pi * (48 * t + 2.4 * (1 - np.exp(-t * 32)))) * np.exp(-t * 10), .30 * p, 0, .1)
            for q in (1, 3):
                if q < nb: t = tt(.18); add(t0 + q * beat, filt(rng.standard_normal(len(t)), "bandpass", [900, 3200]) * np.exp(-t * 34) * np.minimum(1, t / .004), .07 * p, -.1, .5)
add(scenes[-1]["cues"][-1] - .03, impact(.9), .5, 0, .4)   # último golpe no «começa já»

ir = tt(2.6)
rev = lambda seed: fftconvolve(W, filt(filt(np.random.default_rng(seed).standard_normal(len(ir)), "lowpass", 3800), "highpass", 180) * np.exp(-ir * 2.4), "full")[:N] * .02
m = np.stack([L[:N] + rev(1), Rr[:N] + rev(2)], 1)
m = np.stack([sosfiltfilt(butter(2, 32, "highpass", fs=SR, output="sos"), c) for c in m.T], 1)

rms = lambda x: np.sqrt((x ** 2).mean())
act = np.sqrt(np.convolve(v ** 2, np.ones(4800) / 4800, "same")); on = act > .02
speech = rms(v[on])
# baixa enquanto a voz fala (4,5 dB; mais nos médios, onde vivem as palavras) e respira nas pausas
want = np.where(np.roll(on[::480], -8), 1.0, 0.0); duck = np.zeros(len(want)); c = 0.0
for i, w in enumerate(want): c += (w - c) * (.12 if w > c else .05); duck[i] = c
duck = np.interp(np.arange(N), np.arange(len(duck)) * 480, duck)[:, None]
mid = np.stack([sosfiltfilt(butter(1, [600, 3800], "bandpass", fs=SR, output="sos"), c) for c in m.T], 1)
m = (m - mid * .35 * duck) * 10 ** (-4.5 * duck / 20)
BED = -21  # dB da música em relação à voz, enquanto se fala
# nas entradas de cena a música cresce ~6 dB e depois recolhe devagar
t = np.arange(N) / SR; swell = np.zeros(N)
for s in [x["start"] for x in scenes[1:]] + [scenes[-1]["cues"][-1]]:
    swell = np.maximum(swell, np.clip((t - s + 1.3) / 1.2, 0, 1) * np.clip(1 - (t - s - .45) / 1.3, 0, 1))
m *= speech * 10 ** (BED / 20) / rms(m[on & (swell < .05)])
m *= 10 ** (6 * swell / 20)[:, None]
lim = speech * 1.5; m = np.tanh(m / lim) * lim         # os golpes têm peso sem passar por cima da voz
t = np.arange(N) / SR
m *= (np.minimum(1, t / .15) * np.minimum(1, (total - t) / 1.4).clip(0))[:, None]
sf.write(sys.argv[1], m, SR, subtype="PCM_16")
print("voz %.1f dB | música sob a voz %.1f dB | nas pausas %.1f dB | pico %.2f" % tuple([20 * np.log10(q) for q in (speech, rms(m[on]), rms(m[~on & (t > 1) & (t < total - 2)]))] + [abs(m).max()]))
