# Sonido del short «¿Por qué se arrugan los dedos?»: música original + efectos sintetizados + voz, a -14 LUFS.
# Usa el kit de audio de la skill (plantillas/audio: dsp.py, instruments.py, sfx_gen.py). Todo sale de código: sin
# muestras ni bibliotecas con licencia. Los tiempos vienen de los cuadros de src/story.ts (30 fps).
# Uso: python audio/mezcla.py   ->  audio/mezcla.wav (+ stems y reporte)
import os
import sys
import json
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
SKILL_AUDIO = os.path.abspath(os.path.join(ROOT, "..", "..", ".claude", "skills", "shorts-animados-3d", "plantillas", "audio"))
sys.path.insert(0, SKILL_AUDIO)
from scipy import ndimage, signal  # noqa: E402
from dsp import (SR, ns, tt, rng, dbg, lp, hp, bp, pan, st, place, fades, widen, make_ir, convolve_st,  # noqa: E402
                 integrated, momentary_max, true_peak, read_wav, write_wav, colored, modal, phase)
import instruments as I  # noqa: E402
import sfx_gen as G  # noqa: E402

FPS = 30
TOTAL = 1830
DUR = TOTAL / FPS
N = ns(DUR)
fr = lambda f: f / FPS
F = I.m2f
R = rng(2026)
rr = lambda: rng(int(R.integers(1 << 30)))

# ================================================================ voz
v, sr = read_wav(os.path.join(ROOT, "voz", "voz.wav"))
assert sr == SR, sr
v = v.mean(0)
voice = np.zeros(N)
voice[: min(N, len(v))] = v[:N]
voice = st(voice)
V_REF = integrated(voice)
words = json.load(open(os.path.join(ROOT, "voz", "palabras.json"), encoding="utf-8"))

# ================================================================ efectos
sfx = np.zeros((2, N))
rev_send = np.zeros(N)
cues = []


def ev(f, x, lu, p=0.0, anchor=0.0, send=0.1, name=""):
    """coloca un efecto con su pico (max momentáneo) a `lu` LU respecto de la voz; anchor = segundo del pico"""
    x = np.asarray(x, float)
    x = pan(x, p) if x.ndim == 1 else x
    cur = momentary_max(x)
    if np.isfinite(cur):
        x = x * dbg(V_REF + lu - cur)
    t0 = fr(f) - anchor
    place(sfx, x, t0)
    G._place_mono(rev_send, send * x.mean(0), t0)
    cues.append((f, name, lu))


def whoosh(f, dur=0.55, peak=0.28, lu=-13, lo=300, hi=2400, p=0.0, name="whoosh"):
    ev(f, G.whoosh(dur, rr(), peak, lo, hi, 0.8, 0.16, 0.2), lu, p, anchor=peak, name=name)


def thump(f, lu=-10, freq=55, name="impacto"):
    r = rr()
    d = 0.7
    t = tt(d)
    y = np.exp(-t / 0.16) * np.sin(phase(freq * (1 + 0.6 * np.exp(-t / 0.02)))) * 2
    y += bp(r.standard_normal(len(t)), 200, 3000, 1) * np.exp(-t / 0.012) * 0.6
    ev(f, y, lu, name=name)


def ping(f, m=86, lu=-15, p=0.0, name="ping"):
    ev(f, I.glock(F(m), 0.8, rr(), dur=1.4), lu, p, name=name)


def tick(f, hi=True, lu=-21, p=0.0):
    ev(f, G.clink(rr(), 3400 if hi else 2500, 0.08), lu, p, name="tic" if hi else "tac")


def pop(f, lu=-14, name="pop"):
    r = rr()
    d = 0.12
    t = tt(d)
    y = np.sin(phase(380 * (1 + 2.2 * np.exp(-t / 0.012)))) * np.exp(-t / 0.03)
    ev(f, y + hp(r.standard_normal(len(t)), 2000) * np.exp(-t / 0.002) * 0.2, lu, name=name)




def bloop(f, lu=-18, p=0.0, f0=500, name="gota"):
    d = 0.16
    t = tt(d)
    y = np.sin(phase(f0 * (1 + 1.6 * t / d))) * np.exp(-t / 0.04) * np.minimum(1, t / 0.004)
    ev(f, y, lu, p, name=name)


def crackle(f0, f1, lu=-30, name="película vieja"):
    r = rr()
    d = fr(f1 - f0)
    n = ns(d)
    x = np.zeros(n)
    idx = r.integers(0, n, int(d * 40))
    x[idx] = r.uniform(-1, 1, len(idx))
    x = bp(x, 800, 6000, 1) + 0.05 * hp(r.standard_normal(n), 3000)
    ev(f0, fades(st(x), 0.05, 0.2), lu, send=0.0, name=name)


def bed(f0, f1, lu, lo, hi, name, swell=0.3):
    r = rr()
    d = fr(f1 - f0)
    n = ns(d)
    x = bp(r.standard_normal(n), lo, hi, 2) * (0.8 + 0.2 * np.sin(2 * np.pi * 0.3 * tt(d)))
    ev(f0, fades(st(x), swell, swell), lu, send=0.0, name=name)


def sweep(f, d, a, b, lu, name, vib=0.0, shape="sine"):
    t = tt(d)
    fr_ = np.exp(np.linspace(np.log(a), np.log(b), len(t))) * (1 + vib * np.sin(2 * np.pi * 7 * t))
    y = np.sin(phase(fr_))
    if shape == "rubber":
        y = np.tanh(2.2 * y)
    y *= np.sin(np.pi * t / d) ** 0.6
    ev(f, lp(y, 3000), lu, name=name)


# --- 1 · dedos en la bañera (gotas y burbujas)
ev(0, G.bubbles(2.4, rr(), 5, 300, 1800), -26, name="burbujas")
bed(0, 70, -28, 200, 900, "agua")
for k in range(4):
    for g in range(0, 70, 26 + k * 3):
        bloop(g + (k * 9) % (26 + k * 3) + 18, -21 - k, (k - 1.5) / 3, 520 + 90 * k, "gota")
whoosh(70, 0.45, 0.12, -11, 300, 2600, name="whip pan")
# --- 2 · cerebro con control remoto
ev(99, G.clink(rr(), 2600, 0.06), -14, 0.4, name="clic del control")
thump(101, -11, 65, "punch-in «a propósito»")
for k, f in enumerate((101, 106, 111)):
    ping(f, 93 + k * 2, -19, 0.4, "señal del control")
# --- 3 · presentador con lupa
whoosh(128, 0.45, 0.12, -11, 300, 2600, name="whip pan")
ping(158, 98, -17, 0.3, "brillo de la lupa")
# --- 4 · esponja y cruz
whoosh(188, 0.3, 0.05, -15, 500, 3000, name="corte")
for k in range(8):
    bloop(232 + k * 4, -20, (k % 3 - 1) * 0.4, 380 + 40 * k, "gotas que entran")
sweep(226, 1.5, 110, 260, -16, "el dedo se infla (goma)", vib=0.04, shape="rubber")
buzz = np.sign(np.sin(phase(np.full(ns(0.45), 98.0)))) * np.exp(-tt(0.45) / 0.3)
ev(288, lp(buzz, 2200), -13, name="¡falso! (bzz)")
thump(289, -9, 55, "sacudón")
ev(293, G.whoosh(0.5, rr(), 0.3, 400, 3500, 0.8, 0.3, 0.2), -11, anchor=0.3, name="entra en el dedo")
# --- 5 · consultorio en sepia
crackle(302, 524)
whoosh(384, 0.3, 0.05, -16, 500, 3000, name="corte")
pop(412, -13, "se desenchufa el nervio")
ev(414, lp(bp(rr().standard_normal(ns(0.35)), 2000, 7000, 2) * (np.sin(2 * np.pi * 31 * tt(0.35)) > 0.3), 7000), -20, name="chispitas")
thump(466, -14, 70, "punch-in dedo liso")
ping(476, 86, -17, name="dedo liso")
# --- 6 · ¿ves?
whoosh(524, 0.45, 0.12, -11, 300, 2600, name="whip pan")
ping(548, 93, -17, -0.3, "¿ves?")
ev(603, G.whoosh(0.4, rr(), 0.3, 400, 3500, 0.8, 0.3, 0.2), -12, anchor=0.3, name="entra en el dedo")
# --- 7 · corte del dedo
bed(612, 890, -27, 120, 500, "adentro del dedo (grave)", swell=0.6)
for k in range(12):
    for j in range(3):
        ev(659 + k * 11 + j * 3, np.sin(phase(np.full(ns(0.07), 1500.0 + 200 * j))) * np.exp(-tt(0.07) / 0.02), -26, (j - 1) * 0.4, name="señal del nervio" if k == 0 and j == 0 else "")
pop(716, -16, "aparecen los pulmones")
ev(716, G.breeze(1.6, rr(), 1.0, 0.5, 600), -22, name="respiración")
for k in range(4):
    thump(743 + k * 18, -17, 60, "latido" if k == 0 else "")
ev(763, G.creak(0.5, rr(), 120, 70, G.WOOD, rough=0.1), -17, name="los vasitos se achican")
sweep(763, 0.6, 420, 150, -18, "squish")
r_ = rr()
fold = bp(r_.standard_normal(ns(1.0)), 900, 5000, 2) * (0.5 + 0.5 * np.sin(2 * np.pi * 14 * tt(1.0))) * np.sin(np.pi * tt(1.0))
ev(846, fold, -17, name="la piel se frunce (cortina)")
thump(869, -14, 70, "punch-in")
# --- 8 · ¿para qué?
whoosh(890, 0.45, 0.12, -11, 300, 2600, name="whip pan")
d = 1.1
t = tt(d)
slow = np.sin(phase(np.linspace(90, 45, len(t)))) * np.sin(np.pi * t / d) ** 2
ev(897, lp(slow + 0.4 * G.whoosh(d, rr(), 0.9, 120, 600, 0.9, 0.4, 0.05), 1500), -13, send=0.3, name="cámara lenta")
thump(953, -8, 50, "¡¿para qué?!")
ev(953, I.cymbal(0.5, rr(), dur=1.4), -18)
# --- 9 · cubierta y dedo en la lluvia
whoosh(975, 0.45, 0.12, -11, 300, 2600, name="whip pan")
whoosh(977, 0.35, 0.1, -14, 400, 2800, p=-0.5, name="pantalla dividida")
whoosh(979, 0.35, 0.1, -14, 400, 2800, p=0.5)
bed(975, 1156, -22, 2500, 9000, "lluvia")
bed(977, 1156, -25, 600, 3000, "rocío de la cubierta")
for k in range(9):
    bloop(990 + k * 9, -24, 0.3 * ((k % 3) - 1), 600 + 30 * k, "agua por los surcos" if k == 0 else "")
thump(1010, -17, 75, "punch-in arrugas")
thump(1048, -17, 75, "punch-in dibujo")
whoosh(1093, 1.3, 0.9, -14, 200, 2000, name="zoom out al auto")
d = fr(1156 - 1093)
t = tt(d)
f0 = 48 + 5 * np.sin(2 * np.pi * 0.6 * t)
ph_ = phase(f0)
eng = sum(np.sin(k * ph_) / k for k in range(1, 12))
eng = lp(eng, 700) * np.minimum(1, t / 0.4) * np.minimum(1, (d - t) / 0.15)
ev(1093, eng, -22, name="motor")
# --- 10 · bolitas
whoosh(1156, 0.45, 0.12, -11, 300, 2600, name="whip pan")
whoosh(1193, 1.6, 1.0, -21, 300, 1500, name="travelling")
for i, (per, p) in enumerate(((36, -0.4), (22, 0.4))):
    for k in range(10):
        f = 1168 + k * per + int(0.6 * per)
        if f < 1366:
            ev(f, G.clink(rr(), 3000 + 400 * i, 0.12), -22 if i == 0 else -20, p, name="bolita" if k == 0 else "")
for f in range(1334, 1366, 8):
    tick(f, True, -20)
ev(1346, G.clink(rr(), 2200, 0.1), -12, name="clic del cronómetro")
thump(1346, -13, 65, "punch-in cronómetro")
for m in [65, 69, 72, 77]:
    ev(1348, I.brass(F(m), 0.22, 0.8, rr(), "stab", scoop=-12), -19, (m - 70) / 20, name="¡ganó!" if m == 65 else "")
# --- 11 · científicos discutiendo
whoosh(1366, 0.45, 0.12, -11, 300, 2600, name="whip pan")
ev(1370, G.babble(1.7, rr(), 150, 1.0), -24, -0.5, name="bla bla (izquierda)")
ev(1421, G.babble(1.6, rr(), 120, 1.1), -24, 0.5, name="bla bla (derecha)")
pop(1398, -16, "signo de pregunta")
ev(1415, hp(rr().standard_normal(ns(1.2)), 3000) * np.sin(np.pi * tt(1.2) / 1.2), -26, -0.4, name="vapor")
# --- 12 · cierre
whoosh(1515, 0.45, 0.12, -11, 300, 2600, name="whip pan")
pop(1652, -15, "botón de seguir")
for m in [53, 57, 60, 65]:
    ev(1667, I.brass(F(m), 0.25, 0.8, rr(), "stab", scoop=-12), -17, (m - 58) / 20, name="El Club del Dato" if m == 53 else "")
ev(1667, I.cymbal(0.4, rr(), dur=1.4), -18)
ev(1792, G.whoosh(1.25, rr(), 1.15, 250, 2600, 1.0, 0.05, 0.15), -14, name="zoom in a la foto")
bloop(1820, -19, 0.0, 520, "gota (empalma con el principio)")

valley = make_ir(1.0, 5, pre=0.01, hf=1.5)
sfx += 0.5 * convolve_st(rev_send, valley)
sfx = hp(sfx, 30, 2)


# ================================================================ música (re menor; fa mayor en el experimento y el cierre)
B = 0.6  # negra
mus = {k: np.zeros((2, N)) for k in ["bass", "pluck", "vibes", "glock", "pad", "brush", "brass", "perc"]}
CH = {"Dm": ([62, 65, 69], 38), "Bb": ([58, 62, 65], 34), "F": ([60, 65, 69], 41), "C": ([60, 64, 67], 36),
      "Gm": ([62, 67, 70], 43), "A": ([61, 64, 69], 33), "A7": ([61, 64, 67], 33)}


def add(trk, x, t, p=0.0, g=1.0):
    place(mus[trk], pan(x, p) if np.ndim(x) == 1 else x, t, g)


def groove(t0, t1, chords, arp=True, eighth_bass=False, vib=None, brush=False, bounce=False, vel=1.0):
    """bajo pizzicato en los tiempos + arpegio en corcheas, un acorde por compás (4 tiempos)"""
    t = t0
    bar = 0
    while t < t1 - 1e-6:
        tri, root = CH[chords[bar % len(chords)]]
        for b in range(4):
            tb = t + b * B
            if tb >= t1:
                break
            m = root if (b % 2 == 0 or not bounce) else root + 7
            add("bass", I.pluck(F(m), 0.9 * vel, rr(), dur=0.7), tb, -0.05)
            if eighth_bass:
                add("bass", I.pluck(F(root + 12), 0.55 * vel, rr(), dur=0.4), tb + B / 2, -0.05)
            if arp:
                for e in range(2):
                    nm = tri[(b * 2 + e) % 3] + (12 if (b * 2 + e) % 4 == 3 else 0)
                    add("pluck", I.pluck(F(nm), 0.45 * vel, rr(), dur=0.5, bright=0.6), tb + e * B / 2, 0.3 if e else -0.3)
            if brush and b % 2 == 1:
                add("brush", I.brush(0.5, rr(), dur=0.3), tb, 0.1)
            if bounce and b % 2 == 1:
                for k, nm in enumerate(tri):
                    add("pluck", I.pluck(F(nm), 0.4 * vel, rr(), dur=0.3, bright=0.7), tb + 0.004 * k, 0.25)
        if vib:
            for (beat, m) in vib:
                if t + beat * B < t1:
                    add("vibes", I.vibes(F(m), 0.6 * vel, rr(), dur=1.4, damp=0.8), t + beat * B, -0.2)
        t += 4 * B
        bar += 1




MOTIF = [(0, 74), (1.5, 77), (2, 76), (3, 69)]
groove(0.0, fr(128), ["Dm", "Bb"], vib=MOTIF)
groove(fr(128), fr(188), ["Gm", "A7"], arp=False, vib=[(0, 74), (1, 76), (2, 77), (3, 79)])
groove(fr(188), fr(302), ["Dm", "Bb", "Dm", "A7"], brush=True, vib=[(0, 81), (2, 77)])
# sepia: cajita de música vieja, sin bajo
for k, tm in enumerate(np.arange(fr(302), fr(524), B)):
    m = [62, 65, 69, 74, 69, 65][k % 6] + (0 if (k // 6) % 2 == 0 else -2)
    add("glock", I.musicbox(F(m + 12), 0.5, rr(), dur=1.2), tm, 0.2 if k % 2 else -0.2)
for (a, b, ch) in [(fr(302), fr(413), "Dm"), (fr(413), fr(524), "Bb")]:
    tri, root = CH[ch]
    add("pad", I.pad([F(m) for m in tri], b - a, 0.35, rr(), att=0.6, rel=0.6, warm=600), a)
groove(fr(524), fr(612), ["F", "C"], arp=True, brush=True)
# adentro del dedo: colchón + arpegio de glock que crece
for (a, b, ch) in [(fr(612), fr(700), "Dm"), (fr(700), fr(763), "Bb"), (fr(763), fr(846), "Gm"), (fr(846), fr(890), "A")]:
    tri, root = CH[ch]
    add("pad", I.pad([F(m) for m in tri] + [F(root + 12)], b - a, 0.5, rr(), att=0.3, rel=0.4), a)
for k, tm in enumerate(np.arange(fr(659), fr(886), B / 2)):
    add("glock", I.glock(F([74, 77, 81, 86][k % 4]), 0.2 + 0.25 * min(1, k / 40), rr(), dur=0.6), tm, -0.3 if k % 2 else 0.3)
for k, tm in enumerate(np.arange(fr(659), fr(886), B)):
    add("bass", I.pluck(F(38 if tm < fr(763) else 43), 0.7, rr(), dur=0.6), tm)
add("pad", I.pad([F(50), F(57), F(62)], fr(925) - fr(890), 0.55, rr(), att=0.2, rel=0.4, warm=500), fr(890))
groove(fr(925), fr(951), ["Gm"], arp=True, eighth_bass=True, vel=0.85)
for tm, vv in I.snare_roll(fr(935), fr(951), 0.1, 0.45, rr()):
    add("perc", I.snare(vv, rr(), dur=0.14, buzz=True), tm, 0.05)
for m in [50, 57, 62, 65, 69]:
    add("brass", I.brass(F(m), 0.35, 0.85, rr(), "stab", scoop=-12), fr(953), (m - 60) / 20)
groove(fr(975), fr(1156), ["Dm", "Bb", "F", "C"], eighth_bass=True, brush=True, vib=[(0, 81), (2, 77)])
groove(fr(1156), fr(1366), ["F", "C", "Dm", "C"], arp=False, bounce=True, brush=True, vib=[(0, 77), (1, 81), (2, 84)])
groove(fr(1366), fr(1515), ["Gm", "A7", "Dm"], arp=True, vib=[(0, 74), (2, 73)])
groove(fr(1515), fr(1791), ["F", "C", "Dm", "Bb"], eighth_bass=True, brush=True, vib=[(0, 77), (1.5, 81), (2, 79), (3, 84)])
for m in [53, 60, 65, 69, 72]:
    add("pad", I.pad([F(m)], 1.0, 0.5, rr(), att=0.02, rel=0.6), fr(1791))
add("vibes", I.vibes(F(77), 0.6, rr(), dur=1.0), fr(1791))

TARGET = {"bass": -2, "pluck": -5, "vibes": -4, "glock": -7, "pad": -4, "brush": -14, "brass": -3, "perc": -6}
music = np.zeros((2, N))
for k, x in mus.items():
    L = integrated(x)
    if np.isfinite(L):
        music += x * dbg(-20 + TARGET[k] - L)
hall = make_ir(1.4, 9, pre=0.015, hf=1.4)
music = music + 0.25 * convolve_st(music.mean(0), hall)
music = hp(music, 35, 2)

# música: 15 LU por debajo de la voz y 3 dB más abajo mientras se habla
music *= dbg(V_REF - 15 - integrated(music))
ctrl = 1000
va = np.zeros(int(DUR * ctrl) + 2)
for w in words:
    va[max(0, int((w["s"] - 0.08) * ctrl)): int((w["e"] + 0.12) * ctrl)] = 1
env = np.zeros_like(va)
e = 0.0
for i in range(len(va)):
    k = 1 - np.exp(-1 / ((0.07 if va[i] > e else 0.45) * ctrl))
    e += (va[i] - e) * k
    env[i] = e
duck = np.interp(np.arange(N) / SR, np.arange(len(env)) / ctrl, -3.0 * env)
music *= dbg(duck)[None, :]

# ================================================================ master: -14 LUFS, pico real <= -1 dBTP
def limiter(x, ceil_db=-1.2, look=0.003, rel=0.08):
    c = dbg(ceil_db)
    n = x.shape[1]
    up = np.abs(signal.resample_poly(x, 4, 1, axis=-1)).max(0)
    pk = np.pad(up, (0, max(0, 4 * n - len(up))))[: 4 * n].reshape(n, 4).max(1)
    gr = np.minimum(1.0, c / np.maximum(pk, 1e-12))
    La = max(1, ns(look))
    g1 = ndimage.minimum_filter1d(gr, 2 * La + 1, mode="nearest")
    g2 = g1.copy()
    kr = 1 - np.exp(-1 / (rel * SR))
    idx = np.flatnonzero(g1 < 1.0)
    if len(idx):
        g = 1.0
        last = -10
        for i in range(idx[0], min(n, idx[-1] + ns(rel * 8))):
            g = min(g1[i], g + (1 - g) * kr)
            g2[i] = g
    g3 = np.minimum(ndimage.uniform_filter1d(g2, 2 * La + 1, mode="nearest"), 1.0)
    return x * g3[None, :], g3


mix0 = voice + music + sfx
Gm = -14.0 - integrated(mix0)
for it in range(5):
    y, g3 = limiter(mix0 * dbg(Gm))
    L = integrated(y)
    if abs(L + 14.0) < 0.03:
        break
    Gm += -14.0 - L
y = fades(y, 0.0, 0.03)
write_wav(os.path.join(HERE, "mezcla.wav"), y)
write_wav(os.path.join(HERE, "stem_voz.wav"), voice * dbg(Gm))
write_wav(os.path.join(HERE, "stem_musica.wav"), music * dbg(Gm))
write_wav(os.path.join(HERE, "stem_efectos.wav"), sfx * dbg(Gm))
rep = {
    "LUFS_integrado": round(integrated(y), 2),
    "pico_real_dBTP": round(true_peak(y), 2),
    "voz_LUFS": round(integrated(voice * dbg(Gm)), 2),
    "musica_LUFS": round(integrated(music * dbg(Gm)), 2),
    "efectos_LUFS": round(integrated(sfx * dbg(Gm)), 2),
    "reduccion_max_limitador_dB": round(float(-20 * np.log10(g3.min())), 2),
    "segundos": round(y.shape[1] / SR, 3),
}
print(json.dumps(rep, ensure_ascii=False))
with open(os.path.join(HERE, "efectos.md"), "w", encoding="utf-8") as fh:
    fh.write("# Efectos (cuadro, qué, nivel LU respecto de la voz)\n\n| cuadro | seg | efecto | LU |\n|---|---|---|---|\n")
    for f, nm, lu in sorted(cues):
        if nm:
            fh.write(f"| {f} | {f / FPS:.2f} | {nm} | {lu} |\n")
    fh.write("\n" + json.dumps(rep, ensure_ascii=False, indent=1) + "\n")
