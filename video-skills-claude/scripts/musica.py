"""Música de fundo original (sem amostras): dramática, curiosa, elegante, com impacto em cada mudança de cena.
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
def spicc(f):                                       # cordas curtas, a pulsação
    t = tt(.26); return filt(saw(f, t), "lowpass", 2100) * np.exp(-t * 15) * np.minimum(1, t / .006)
def piano(f, d=2.6):
    t = tt(d); return sum(np.sin(2 * np.pi * f * h * np.sqrt(1 + .0004 * h * h) * t) * a * np.exp(-t * (1.5 + h * .9)) for h, a in ((1, 1), (2, .45), (3, .2), (4, .1), (5, .05))) * np.minimum(1, t / .003)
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

# ré menor: Rém(add9) · Si♭maj7 · Solm(add9) · Lá — a dominante fica sempre antes do golpe seguinte
DM, BB, GM, A7 = (38, [62, 65, 69, 76]), (34, [62, 65, 69, 74]), (31, [62, 67, 70, 77]), (33, [61, 64, 69, 73])
MOTIF = [(0, 0), (1.5, 1), (2, 3), (3.5, 2)]         # pergunta que fica no ar
POWER = [.45, .7, .75, .85, .9, 1.0, .8]
for n, s in enumerate(scenes):
    a = s["start"]; z = scenes[n + 1]["start"] if n + 1 < len(scenes) else total
    beats = max(4, round((z - a) / (60 / 92))); beat = (z - a) / beats; p = POWER[n]; last = n == len(scenes) - 1
    if n: add(a - .03, impact(1.15 if n in (1, last and n) else .95), .62, 0, .35)
    if n: add(a - 1.35, riser(1.3), .55 * p, 0, .5)
    bars = int(np.ceil(beats / 4))
    for b in range(bars):
        t0 = a + b * 4 * beat; nb = min(4, beats - b * 4)
        root, ch = A7 if (b == bars - 1 and not last and bars > 1) else (DM if last and b == bars - 1 else (DM, BB, GM, DM)[b % 4])
        d = nb * beat
        for i, m in enumerate(ch[:3]): add(t0, strings(hz(m - (12 if i == 0 else 0)), d + .4), .085 * (.6 + .5 * p), (-.5, .1, .5)[i], .5)
        add(t0, strings(hz(root), d + .2), .16 * p, 0, .2)
        if n and not (last and b >= bars - 1):
            for q in range(nb * 2):                   # pulsação em colcheias, acentos 3-3-2
                acc = 1.0 if q % 8 in (0, 3, 6) else .55
                add(t0 + q * beat / 2, spicc(hz((root + 24, ch[1] - 0, root + 31)[(0, 1, 2, 0, 1, 2, 0, 2)[q % 8]])), .20 * p * acc, .35 if q % 2 else -.35, .25)
            for q in (0, 2.5) if nb == 4 else (0,):
                t = tt(.6); add(t0 + q * beat, np.sin(2 * np.pi * (46 * t + 3.2 * (1 - np.exp(-t * 30)))) * np.exp(-t * 7), .34 * p, 0, .15)
        for q, i in MOTIF:
            if q < nb and (n == 0 or b % 2 == 0 or last): add(t0 + q * beat, piano(hz(ch[i] + 12)), .15 if n else .20, .2 - i * .12, .6)
        if n == 0:                                    # abertura: tique-taque discreto, curiosidade
            for q in range(nb * 2):
                t = tt(.05); add(t0 + q * beat / 2, filt(rng.standard_normal(len(t)), "bandpass", [2500, 6000]) * np.exp(-t * 110), .07 if q % 2 else .12, .3 if q % 2 else -.3, .3)
add(scenes[-1]["cues"][-1] - .03, impact(1.1), .6, 0, .4)   # último golpe no «começa já»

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
BED = -13.5  # dB da música em relação à voz, enquanto se fala
m *= speech * 10 ** (BED / 20) / rms(m[on])
lim = speech * 1.5; m = np.tanh(m / lim) * lim         # os golpes têm peso sem passar por cima da voz
t = np.arange(N) / SR
m *= (np.minimum(1, t / .15) * np.minimum(1, (total - t) / 1.4).clip(0))[:, None]
sf.write(sys.argv[1], m, SR, subtype="PCM_16")
print("voz %.1f dB | música sob a voz %.1f dB | nas pausas %.1f dB | pico %.2f" % tuple([20 * np.log10(q) for q in (speech, rms(m[on]), rms(m[~on & (t > 1) & (t < total - 2)]))] + [abs(m).max()]))
