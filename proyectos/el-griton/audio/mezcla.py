# Sonido del short «El Gritón»: música original + efectos sintetizados + voz, a -14 LUFS.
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
TOTAL = 4140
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



def keys(f0, f1, lu=-25, rate=11, p=0.0, name="teclado"):
    r = rr()
    t = f0
    first = True
    while t < f1:
        ev(int(t), G.clink(r, 1800 + 1400 * r.random(), 0.03), lu + 3 * r.random(), p + 0.2 * (r.random() - 0.5), send=0.02, name=name if first else "")
        first = False
        t += 30 / rate * (0.5 + r.random())


def modem(f, d=1.2, lu=-24):
    t = tt(d)
    fq = np.where((t * 6).astype(int) % 2 == 0, 1200, 2100) * (1 + 0.02 * np.sin(2 * np.pi * 37 * t))
    y = np.sign(np.sin(phase(fq))) * 0.5 + 0.3 * bp(rr().standard_normal(len(t)), 1500, 4000, 1)
    ev(f, lp(y * np.sin(np.pi * t / d) ** 0.3, 4000), lu, 0.3, name="módem")


def siren(f0, f1, lu=-22, name="alarmas"):
    d = fr(f1 - f0)
    t = tt(d)
    fq = 700 + 250 * np.sin(2 * np.pi * 0.9 * t)
    y = np.sin(phase(fq)) + 0.3 * np.sin(phase(2 * fq))
    ev(f0, fades(lp(y, 2500), 0.2, 0.3), lu, send=0.3, name=name)


def whip(f):
    whoosh(f, 0.45, 0.12, -11, 300, 2600, name="whip pan")


def zin(f, name="zoom a la pantalla"):
    ev(f - 9, G.whoosh(0.7, rr(), 0.35, 300, 3500, 0.8, 0.3, 0.2), -12, anchor=0.0, name=name)


def knock(f):
    r = rr()
    t = tt(0.25)
    y = np.sin(phase(np.full(len(t), 140.0))) * np.exp(-t / 0.05) + bp(r.standard_normal(len(t)), 300, 1800, 1) * np.exp(-t / 0.015)
    ev(f, y, -9, -0.4, name="golpe en la puerta")


def flash(f, p=0.0):
    r = rr()
    t = tt(0.3)
    y = hp(r.standard_normal(len(t)), 2500) * np.exp(-t / 0.01) * 0.7 + np.sin(phase(np.linspace(3000, 6000, len(t)))) * np.exp(-t / 0.08) * 0.3
    ev(f, y, -20, p, name="flash")


SCN = [0, 61, 128, 261, 407, 487, 664, 704, 769, 842, 899, 1475, 1613, 1691, 1772, 1918, 2006, 2125, 2255, 2340, 2425, 2546, 2737, 2887,
       2957, 3190, 3290, 3478, 3694, 3845, 3952, 4006]
ENT = ["cut", "cut", "zoom", "whip", "whip", "whip", "zoom", "whip", "cut", "zoom", "whip", "whip", "whip", "cut", "cut", "whip", "cut",
       "whip", "zoom", "whip", "cut", "whip", "whip", "whip", "whip", "whip", "cut", "whip", "whip", "whip", "cut", "whip"]
for f, e in zip(SCN, ENT):
    if e == "whip":
        whip(f)
    elif e == "zoom":
        zin(f)
    elif f > 0:
        whoosh(f, 0.3, 0.05, -16, 500, 3000, name="corte")

# 1-2 · cuarto de noche
bed(0, 128, -30, 150, 600, "zumbido del CRT")
ev(0, np.sin(phase(np.full(ns(4.2), 15700.0))) * 0.2, -34, name="pitido del CRT")
keys(4, 128, -24)
modem(70, 1.4)
thump(98, -15, 80, "punch-in teclado")
# 3 · mapa
whoosh(131, 1.0, 0.7, -14, 200, 2400, name="zoom out al mapa")
sweep(132, 1.1, 300, 1400, -20, "la línea sube")
ping(162, 88, -15, name="llega a EE. UU.")
pop(165, -15, "cohete")
pop(172, -15, "barco")
whoosh(198, 0.5, 0.25, -13, 300, 2600, name="vuelta a Buenos Aires")
ping(236, 81, -18, name="la casa")
# 4 · alarmas, FBI
siren(261, 407, -20)
thump(299, -8, 50, "¡el FBI!")
ev(299, I.cymbal(0.5, rr(), dur=1.4), -18)
for k in range(3):
    ev(295 + k * 3, G.clink(rr(), 900, 0.05), -20, (k - 1) * 0.5, name="pasos" if k == 0 else "")
thump(337, -16, 70, "anteojos")
# 5-7 · Jujuy
crackle(407, 704, -32)
bed(407, 487, -28, 400, 2500, "viento en los cerros")
thump(430, -15, 70, "punch-in Jujuy")
keys(571, 664, -27, 5)
ping(530, 90, -15, name="asombro")
ev(597, I.glock(F(93), 0.8, rr(), dur=1.6), -15, name="brillo de la pantalla")
for k in range(5):
    ping(664 + k * 7, 84 + k * 3, -20, (k - 2) * 0.3, "atrapado" if k == 0 else "")
thump(688, -13, 60, "atrapado")
# 8-10 · adolescente, underground, firma
for k in range(4):
    ev(704 + k * 12 + 38, G.clink(rr(), 1300, 0.06), -18, (k - 1.5) * 0.4, name="disquete cae" if k == 0 else "")
keys(704, 769, -25)
bed(806, 842, -26, 60, 300, "bajo tierra")
whoosh(806, 0.6, 0.3, -13, 200, 1500, name="la cámara baja")
for k in range(6):
    ping(800 + k * 3, 76 + (k % 3) * 5, -22, (k - 2.5) * 0.3, "se conectan" if k == 0 else "")
sweep(862, 0.9, 500, 1800, -17, "firma luminosa")
thump(874, -10, 55, "¡El Gritón!")
ev(874, I.cymbal(0.5, rr(), dur=1.4), -17)
# 11 · la línea de luz
sweep(929, 1.4, 250, 900, -19, "la línea sale de la casa")
for k in range(6):
    ev(940 + k * 6, G.clink(rr(), 2600, 0.04), -24, -0.5 + k * 0.2, name="postes" if k == 0 else "")
thump(971, -12, 60, "central telefónica")
modem(975, 1.0, -24)
whoosh(1016, 1.2, 0.8, -12, 200, 2200, name="salta")
ping(1054, 86, -15, name="llega a la universidad")
thump(1072, -13, 60, "punch-in universidad")
for k in range(9):
    pop(1094 + k * 7, -19, "se roba cuentas" if k == 0 else "")
sweep(1176, 0.8, 1200, 300, -17, "cae al trampolín")
sweep(1200, 0.5, 200, 900, -12, "¡boing!", vib=0.05, shape="rubber")
thump(1200, -12, 70, "trampolín")
for f_, nm in [(1226, "rama a la base naval"), (1318, "rama a la base de cohetes"), (1362, "rama al laboratorio")]:
    whoosh(f_, 1.0, 0.7, -16, 300, 2400, name=nm)
for f_ in (1260, 1345, 1406):
    thump(f_, -12, 60, "llega")
    ping(f_, 88, -17)
whoosh(1408, 1.5, 1.0, -13, 150, 1800, name="zoom out a toda la red")
# 12 · mapa mundial
for f_ in (1513, 1537, 1554, 1562, 1592):
    ping(f_, 84 + (f_ % 7), -14, name="se enciende un punto")
    pop(f_, -18)
whoosh(1556, 0.4, 0.15, -13, 400, 3000, name="paneo a Asia")
# 13 · algo raro (cámara lenta)
keys(1613, 1650, -27)
d = 1.2
t = tt(d)
slow = np.sin(phase(np.linspace(90, 40, len(t)))) * np.sin(np.pi * t / d) ** 2
ev(1655, lp(slow + 0.4 * G.whoosh(d, rr(), 0.9, 120, 600, 0.9, 0.4, 0.05), 1500), -12, send=0.3, name="cámara lenta")
thump(1668, -9, 45, "¡algo raro!")
# 14-15 · rastro y huella
for k in range(10):
    ping(1693 + k * 8, 96, -26, 0.4 - k * 0.08, "puntos del rastro" if k == 0 else "")
ev(1700, G.whoosh(0.8, rr(), 0.4, 800, 3000, 0.8, 0.3, 0.2), -24, name="linterna")
sweep(1772, 0.8, 200, 1000, -17, "se arma la huella")
thump(1780, -9, 55, "¡huella digital!")
ev(1780, I.cymbal(0.5, rr(), dur=1.4), -18)
bed(1814, 1918, -27, 2000, 7000, "código que corre")
pop(1856, -16, "el intruso")
for k in range(4):
    pop(1884 + k * 4, -19)
# 16 · juez
whoosh(1936, 0.3, 0.2, -18, 500, 2500, name="levanta el martillo")
thump(1948, -6, 60, "¡martillazo!")
ev(1948, G.clink(rr(), 1100, 0.15), -11, name="madera")
# 17 · intervención
ev(2019, G.clink(rr(), 1500, 0.1), -11, name="pinza")
thump(2019, -11, 70, "")
modem(2025, 1.6, -26)
whoosh(2053, 1.0, 0.7, -15, 200, 2000, name="zoom out a la red")
for k in range(12):
    tick(2040 + k * 7, k % 2 == 0, -27)
# 18-19 · meses, FBI, lupa
for f_ in (2140, 2160, 2180, 2198):
    ev(f_, G.whoosh(0.35, rr(), 0.1, 1000, 5000, 0.8, 0.2, 0.2), -18, 0.3, name="hoja de calendario")
keys(2213, 2255, -26)
bed(2255, 2340, -24, 1500, 6000, "río de datos")
for k in range(6):
    ping(2258 + k * 7, 100, -27, (k % 2 - 0.5), "escaneo" if k == 0 else "")
thump(2316, -10, 50, "¡la huella!")
for k in range(3):
    ping(2318 + k * 6, 81, -15, name="alarma de hallazgo" if k == 0 else "")
# 20-21 · allanamiento
keys(2340, 2392, -24)
for f_ in (2392, 2401, 2410):
    knock(f_)
thump(2447, -6, 55, "¡se abre la puerta!")
ev(2447, G.creak(0.6, rr(), 300, 180, G.WOOD, rough=0.2), -14, -0.4, name="bisagra")
for k in range(8):
    ev(2452 + k * 7, G.clink(rr(), 700, 0.07), -18, -0.5 + k * 0.12, name="pasos de la policía" if k == 0 else "")
whoosh(2505, 1.0, 0.5, -17, 200, 1500, name="se llevan la computadora")
# 22 · conferencia
ev(2546, G.babble(2.0, rr(), 160, 1.0), -27, name="murmullo de periodistas")
for k in range(40):
    f_ = 2546 + int(rand_ := (k * 37) % 191)
    flash(f_, ((k * 13) % 7 - 3) / 4)
thump(2661, -13, 60, "anunció")
# 23 · tratado, NO
thump(2759, -14, 70, "problema")
ev(2790, G.whoosh(0.5, rr(), 0.2, 800, 4000, 0.8, 0.3, 0.2), -16, name="se despliega el tratado")
bed(2831, 2846, -20, 200, 1200, "avión")
thump(2846, -5, 45, "¡sello NO!")
ev(2846, I.cymbal(0.5, rr(), dur=1.4), -16)
# 24 · lo más increíble (cámara lenta)
d = 2.0
t = tt(d)
slow = np.sin(phase(np.linspace(110, 55, len(t)))) * np.sin(np.pi * t / d) ** 2
ev(2887, lp(slow + 0.4 * G.whoosh(d, rr(), 1.6, 120, 600, 0.9, 0.4, 0.05), 1500), -13, send=0.4, name="cámara lenta")
ev(2925, I.glock(F(88), 0.8, rr(), dur=2), -14, name="levanta la vista")
# 25 · oficina
thump(3080, -11, 60, "escudo")
for m in [69, 72, 76]:
    ping(3080, m + 12, -19)
sweep(3136, 0.9, 200, 800, -17, "domo de protección")
# 26 · avión
bed(3204, 3290, -18, 150, 1400, "avión cruzando")
# 27 · tribunal
thump(3322, -10, 60, "martillo")
for k, f_ in enumerate((3353, 3358, 3363)):
    pop(f_, -14, "tres" if k == 0 else "")
ev(3380, G.clink(rr(), 2200, 0.3), -17, name="cadena que se suelta")
thump(3428, -9, 70, "¡la multa!")
ev(3430, G.whoosh(0.3, rr(), 0.1, 1000, 5000, 0.8, 0.2, 0.2), -19, name="billetes")
# 28 · contrato, consultora, socios
ev(3486, hp(rr().standard_normal(ns(1.4)), 2500) * (0.4 + 0.6 * np.abs(np.sin(2 * np.pi * 6 * tt(1.4)))), -24, name="lapicera")
thump(3524, -10, 65, "sello de aprobado")
whoosh(3545, 1.4, 1.0, -14, 150, 2000, name="sube por la torre")
whoosh(3651, 1.3, 0.9, -14, 150, 2000, name="zoom out al edificio")
ping(3634, 91, -15, name="apretón de manos")
# 29-31 · cierre
whoosh(3764, 0.3, 0.1, -12, 400, 2800, name="whip vertical")
whoosh(3810, 0.6, 0.3, -15, 300, 2400, name="pantalla dividida")
pop(3854, -14, "esposas")
pop(3888, -14, "foco")
ping(3888, 93, -17)
pop(3912, -14, "comentario")
pop(3956, -14, "botón de seguir")
for m in [57, 60, 64, 69]:
    ev(3973, I.brass(F(m), 0.25, 0.8, rr(), "stab", scoop=-12), -17, (m - 62) / 20, name="El Club del Dato" if m == 57 else "")
ev(3973, I.cymbal(0.4, rr(), dur=1.4), -18)
# 32 · vuelta al cuarto y zoom al monitor (empalma con el principio)
bed(4006, 4140, -30, 150, 600, "zumbido del CRT")
keys(4010, 4140, -26)
ev(4066, G.whoosh(2.4, rr(), 2.2, 250, 2600, 1.0, 0.05, 0.15), -14, name="zoom al monitor")

valley = make_ir(1.0, 5, pre=0.01, hf=1.5)
sfx += 0.5 * convolve_st(rev_send, valley)
sfx = hp(sfx, 30, 2)


# ================================================================ música (la menor, misterio; do mayor en el final)
B = 0.6  # negra
mus = {k: np.zeros((2, N)) for k in ["bass", "pluck", "vibes", "glock", "pad", "brush", "brass", "perc"]}
CH = {"Am": ([57, 60, 64], 33), "F": ([57, 60, 65], 29), "Dm": ([57, 62, 65], 38), "E": ([56, 59, 64], 28), "C": ([55, 60, 64], 36),
      "G": ([55, 59, 62], 31), "E7": ([56, 62, 64], 28)}


def add(trk, x, t, p=0.0, g=1.0):
    place(mus[trk], pan(x, p) if np.ndim(x) == 1 else x, t, g)


def groove(t0, t1, chords, arp=True, eighth_bass=False, vib=None, brush=False, vel=1.0):
    t = t0
    bar = 0
    while t < t1 - 1e-6:
        tri, root = CH[chords[bar % len(chords)]]
        for b in range(4):
            tb = t + b * B
            if tb >= t1:
                break
            add("bass", I.pluck(F(root), 0.9 * vel, rr(), dur=0.7), tb, -0.05)
            if eighth_bass:
                add("bass", I.pluck(F(root + 12), 0.55 * vel, rr(), dur=0.4), tb + B / 2, -0.05)
            if arp:
                for e in range(2):
                    nm = tri[(b * 2 + e) % 3] + (12 if (b * 2 + e) % 4 == 3 else 0)
                    add("pluck", I.pluck(F(nm), 0.45 * vel, rr(), dur=0.5, bright=0.6), tb + e * B / 2, 0.3 if e else -0.3)
            if brush and b % 2 == 1:
                add("brush", I.brush(0.5, rr(), dur=0.3), tb, 0.1)
        if vib:
            for (beat, m) in vib:
                if t + beat * B < t1:
                    add("vibes", I.vibes(F(m), 0.6 * vel, rr(), dur=1.4, damp=0.8), t + beat * B, -0.2)
        t += 4 * B
        bar += 1


def pads(t0, t1, chords, gain=0.4):
    n = len(chords)
    for i, ch in enumerate(chords):
        a = t0 + (t1 - t0) * i / n
        b = t0 + (t1 - t0) * (i + 1) / n
        tri, root = CH[ch]
        add("pad", I.pad([F(m) for m in tri] + [F(root + 12)], b - a, gain, rr(), att=0.4, rel=0.5), a)


MOT = [(0, 76), (1.5, 72), (2, 71), (3, 69)]
groove(0.0, fr(407), ["Am", "F", "Dm", "E"], eighth_bass=True, vib=MOT)
pads(0.0, fr(407), ["Am", "F", "Dm", "E"] * 2, 0.3)
for m in [45, 52, 57, 64]:
    add("brass", I.brass(F(m), 0.3, 0.8, rr(), "stab", scoop=-12), fr(299), (m - 55) / 20)
# origen: cajita de música
for k, tm in enumerate(np.arange(fr(407), fr(899), B)):
    m = [69, 72, 76, 81, 76, 72][k % 6] + [0, -4, -7, -2][(k // 6) % 4]
    add("glock", I.musicbox(F(m), 0.5, rr(), dur=1.2), tm, 0.2 if k % 2 else -0.2)
pads(fr(407), fr(899), ["Am", "F", "C", "G"] * 2, 0.35)
groove(fr(769), fr(899), ["Am", "F"], arp=False, eighth_bass=True, brush=True, vel=0.8)
# ataque
groove(fr(899), fr(1613), ["Am", "F", "C", "G"], eighth_bass=True, brush=True, vib=[(0, 81), (1.5, 79), (2, 76), (3, 72)])
for tm in np.arange(fr(1168), fr(1613), B):
    add("perc", I.snare(0.25, rr(), dur=0.12), tm + B / 2, 0.1)
# giro
pads(fr(1613), fr(1691), ["Am"], 0.5)
groove(fr(1691), fr(2340), ["Dm", "Am", "E", "Am"], arp=True, vib=[(0, 74), (2, 71)], vel=0.85)
for tm, vv in I.snare_roll(fr(2296), fr(2316), 0.1, 0.45, rr()):
    add("perc", I.snare(vv, rr(), dur=0.14, buzz=True), tm, 0.05)
# caída
pads(fr(2340), fr(2887), ["Am", "Dm", "E", "Am", "F", "E"], 0.45)
for tm in np.arange(fr(2340), fr(2887), 2 * B):
    add("bass", I.pluck(F(33), 0.8, rr(), dur=1.0), tm)
for m in [40, 47, 52, 56]:
    add("brass", I.brass(F(m), 0.35, 0.85, rr(), "stab", scoop=-12), fr(2846), (m - 50) / 20)
# lo más increíble
pads(fr(2887), fr(2957), ["F", "G"], 0.55)
# final increíble
groove(fr(2957), fr(3694), ["C", "G", "Am", "F"], eighth_bass=True, brush=True, vib=[(0, 79), (1.5, 76), (2, 77), (3, 84)])
groove(fr(3694), fr(TOTAL), ["F", "G", "C", "Am"], eighth_bass=True, brush=True, vib=[(0, 77), (1.5, 79), (2, 76), (3, 72)])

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
