"""Efeitos sonoros originais, colocados pelos tempos de src/timing.json: teclado nas palavras, ícones, etiquetas.
Uso: efeitos.py saida.wav"""
import json, sys
from pathlib import Path
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt

T = json.loads((Path(__file__).resolve().parents[1] / "src/timing.json").read_text())
SR, F = 48000, 1 / 30
N = int(T["total"] * SR); out = np.zeros((N, 2)); rng = np.random.default_rng(5)
tt = lambda d: np.arange(int(d * SR)) / SR
filt = lambda x, k, fc: sosfilt(butter(2, fc, k, fs=SR, output="sos"), x)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)

def add(t, x, g, pan=0.0):
    a = int(t * SR); x = x[max(0, -a):]; a = max(0, a); b = min(N, a + len(x))
    if b > a: out[a:b] += x[: b - a, None] * g * np.array([np.sqrt((1 - pan) / 2), np.sqrt((1 + pan) / 2)]) * 1.414
def key(big=False):                                  # tecla: estalido + corpo + retorno
    t = tt(.11); c = rng.uniform(.9, 1.12)
    x = filt(rng.standard_normal(len(t)), "bandpass", [1800 * c, 5200 * c]) * np.exp(-t * 420)
    x += .55 * np.sin(2 * np.pi * (170 if big else 260) * c * t) * np.exp(-t * (70 if big else 120))
    r = int(.055 * SR); y = filt(rng.standard_normal(len(t) - r), "bandpass", [2600, 6500]) * np.exp(-tt(.11)[: len(t) - r] * 600); x[r:] += .3 * y
    return x / np.abs(x).max()
def pop(m, d=.42):                                   # ícone: bolha macia afinada com a música
    t = tt(d); f = hz(m) * (1 - .35 * np.exp(-t * 75))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 13) + .22 * np.sin(2 * np.pi * hz(m) * 3 * t) * np.exp(-t * 32)
    return x * np.minimum(1, t / .003)
def swish(d=.3, lo=900, hi=5200):
    t = tt(d); return filt(rng.standard_normal(len(t)), "bandpass", [lo, hi]) * np.sin(np.pi * (t / d) ** .7) ** 2 * .5
def typed(words, g=.115):
    for w, a in words:                               # 2 a 4 teclas por palavra, a começar quando ela entra no ecrã
        k = int(np.clip(round(len(w) / 2.6), 1, 4))
        for i in range(k): add(a - 2 * F + i * rng.uniform(.048, .066), key(), g * rng.uniform(.7, 1), rng.uniform(-.35, .35))

SCALE = [74, 77, 81, 84, 86, 89]                      # sobe com cada skill da equipa
sc = T["scenes"]; first, last = sc[0], sc[-1]
c = first["cues"]
for i, q in enumerate((0, 2, 4, 6, 8, 9)): add(.02 + q * F, pop(SCALE[i % 6] - 12), .05, (-.5, .1, .5, -.4, 0, .4)[i])
typed([w for w in first["words"] if w[1] < c[4] + .7])
for g in range(30): add(c[3] - 3 * F + g * .35 * F * 1.3, pop(SCALE[g % 6] + (0 if g < 18 else 12), .16), .045, (g % 5 - 2) / 4)
add(c[4] - 3 * F, swish(.45), .10)
for r in range(5): add(c[5] + r * .05, pop(SCALE[r], .2), .05, (r - 2) / 4)
for n, s in enumerate(sc[1:-1]):
    for i in range(4): add(s["start"] + 5 * F + i * .055, key(i == 3), .14, -.2 + i * .1)      # título
    typed(s["words"][3:])
    for i, q in enumerate(s["cues"]):
        side = (-.45, .45, 0, -.4, .4, 0)[(i + n) % 6]
        add(q - 5 * F, swish(.22), .05, side); add(q - 1.5 * F, pop(SCALE[i]), .20, side * .5)
    end = sc[n + 2]["start"] - 9 * F
    for i in range(6): add(end + i * .03, pop(SCALE[5 - i], .14), .04, (i - 2.5) / 4)               # convergência
c = last["cues"]; go = c[5]
for i, q in enumerate((5, 6.5, 8, 9.5, 11, 12.5)): add(last["start"] + q * F, pop(SCALE[i] - 12, .3), .045, (-.5, .1, .5, -.4, 0, .4)[i])
typed(last["words"])
for q in c[:3]: add(q - F, pop(74, .3), .07)
for r in range(5): add(c[3] + (r * 2 - 1) * F, swish(.22), .06, .4 if r % 2 else -.4)
add(c[4] + F, pop(81), .13)
add(go + 7 * F, pop(74), .14, -.4); add(go + 10 * F, pop(81, .3), .07)                              # foto, nome
for i, m in enumerate((86, 93)): add(go + 17 * F + i * .07, pop(m, .8), .08, .1)                     # selo
for i in range(16): add(go + 20 * F + i * rng.uniform(.05, .058), key(), .11 * rng.uniform(.7, 1), rng.uniform(-.3, .3))
sf.write(sys.argv[1], np.tanh(out * 1.2) / 1.2, SR, subtype="PCM_16"); print("efeitos: pico %.2f" % np.abs(out).max())
