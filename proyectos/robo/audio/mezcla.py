# Sonido del short «El robo del siglo (Acassuso, 2006)»: música original + efectos sintetizados + voz, a -14 LUFS.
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
TOTAL = 3510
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


def engine(f0, f1, lu=-20, f_a=90, f_b=160, p=0.0, name="motor", fade=0.2):
    d = fr(f1 - f0)
    t = tt(d)
    fq = f_a + (f_b - f_a) * (t / d) + 6 * np.sin(2 * np.pi * 9 * t)
    ph = phase(fq)
    y = 0.6 * signal.sawtooth(ph) + 0.4 * signal.sawtooth(2 * ph) * (0.6 + 0.4 * np.sin(2 * np.pi * 23 * t))
    y = lp(y, 1400) + 0.15 * bp(rr().standard_normal(len(t)), 300, 2000, 1)
    ev(f0, fades(lp(y, 2200), fade, fade), lu, p, send=0.05, name=name)


def passby(f, lu=-15, p0=-0.8, p1=0.8, name="auto que pasa"):
    d = 1.2
    t = tt(d)
    fq = 150 * np.where(t < d / 2, 1.15, 0.85) + 20 * np.sin(2 * np.pi * 11 * t)
    y = signal.sawtooth(phase(fq)) + 0.5 * signal.sawtooth(phase(2 * fq))
    y = lp(y, 2400) * np.exp(-((t - d / 2) / 0.28) ** 2)
    ev(f, st(y) * 0 + np.vstack([y * (1 - (np.clip(t / d, 0, 1))), y * np.clip(t / d, 0, 1)]), lu, anchor=d / 2, send=0.05, name=name)


def crowd(f0, f1, lu=-26, name="público"):
    ev(f0, fades(st(G.babble(fr(f1 - f0), rr(), 180, 1.0)), 0.3, 0.3), lu, send=0.1, name=name)


def sea(f0, f1, lu=-30, name="mar"):
    d = fr(f1 - f0)
    t = tt(d)
    x = lp(rr().standard_normal(len(t)), 900) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.18 * t) ** 2)
    ev(f0, fades(st(x), 0.5, 0.5), lu, send=0.0, name=name)


def static(f0, f1, lu=-27, name="estática de radio"):
    d = fr(f1 - f0)
    t = tt(d)
    x = bp(rr().standard_normal(len(t)), 1200, 4500, 1) * (0.6 + 0.4 * (rr().random(len(t)) > 0.97))
    ev(f0, fades(st(x), 0.1, 0.2), lu, send=0.0, name=name)


def flag(f0, f1, lu=-22, name="bandera"):
    d = fr(f1 - f0)
    t = tt(d)
    x = bp(rr().standard_normal(len(t)), 150, 1500, 1) * np.abs(np.sin(2 * np.pi * 4.5 * t)) ** 3
    ev(f0, fades(st(x), 0.1, 0.2), lu, name=name)


def slowmo(f, d=1.4, lu=-13):
    t = tt(d)
    y = np.sin(phase(np.linspace(100, 45, len(t)))) * np.sin(np.pi * t / d) ** 2
    ev(f, lp(y + 0.4 * G.whoosh(d, rr(), d * 0.8, 120, 600, 0.9, 0.4, 0.05), 1500), lu, send=0.35, name="cámara lenta")


def tvoff(f):
    t = tt(0.5)
    y = np.sin(phase(np.linspace(9000, 300, len(t)))) * np.exp(-t / 0.12) * 0.5 + bp(rr().standard_normal(len(t)), 1000, 5000, 1) * np.exp(-t / 0.05)
    ev(f, y, -12, name="tele que se apaga")


def creak_car_door(f):
    ev(f, G.clink(rr(), 600, 0.12), -16, name="puerta del auto")
    thump(f + 2, -17, 90, "")



def siren(f0, f1, lu=-24, p=0.0, rate=0.55, name="sirenas"):
    """sirena de patrullero (wail) a lo lejos"""
    d = fr(f1 - f0)
    t = tt(d)
    fq = 900 + 450 * (0.5 - 0.5 * np.cos(2 * np.pi * rate * t + 1.3 * p))
    y = np.sin(phase(fq)) + 0.35 * np.sin(phase(2 * fq)) + 0.15 * np.sin(phase(3 * fq))
    ev(f0, fades(lp(y, 2600), 0.4, 0.5), lu, p, send=0.4, name=name)


def heli(f0, f1, lu=-24, name="helicóptero"):
    d = fr(f1 - f0)
    t = tt(d)
    chop = np.abs(np.sin(2 * np.pi * 6.5 * t)) ** 6
    x = lp(rr().standard_normal(len(t)), 700) * (0.25 + chop) + 0.3 * np.sin(phase(np.full(len(t), 55.0))) * chop
    ev(f0, fades(st(x), 0.5, 0.5), lu, send=0.1, name=name)


def ring(f, n=2, lu=-15, p=0.0, name="teléfono"):
    t = tt(0.9)
    y = (np.sin(phase(np.full(len(t), 1100.0))) + np.sin(phase(np.full(len(t), 1340.0)))) * (np.sin(2 * np.pi * 20 * t) > 0) * np.minimum(1, (0.9 - t) / 0.05)
    for k in range(n):
        ev(f + k * 45, lp(y, 4000) * 0.5, lu, p, name=name if k == 0 else "")


def drip(f, lu=-20, p=0.0, name="gota"):
    d = 0.2
    t = tt(d)
    y = np.sin(phase(900 * (1 + 1.2 * t / d))) * np.exp(-t / 0.03) * np.minimum(1, t / 0.002)
    ev(f, y, lu, p, send=0.6, name=name)


def cuffs(f, lu=-12, name="esposas"):
    for k in range(3):
        ev(f + k * 2, G.clink(rr(), 2600 + 500 * k, 0.12), lu - 3 * k, 0.1, name=name if k == 0 else "")


def cash(f, lu=-14, name="caja registradora"):
    ev(f, G.clink(rr(), 4200, 0.4), lu, name=name)
    ping(f + 3, 91, lu - 2)


def scribble(f0, f1, lu=-23, name="lapicera"):
    d = fr(f1 - f0)
    t = tt(d)
    x = hp(rr().standard_normal(len(t)), 2500) * (0.3 + 0.7 * np.abs(np.sin(2 * np.pi * 5 * t)))
    ev(f0, fades(x, 0.05, 0.1), lu, name=name)


def slam(f, lu=-8, name="golpe"):
    thump(f, lu, 50, name)
    ev(f, I.cymbal(0.4, rr(), dur=1.0, bright=0.6), lu - 9)


def tv(f0, f1, lu=-27, name="tele"):
    ev(f0, fades(st(G.babble(fr(f1 - f0), rr(), 150, 1.0)), 0.1, 0.1), lu, send=0.0, name=name)
    static(f0, f0 + 10, lu - 2, "")


SCN = [0, 44, 112, 202, 269, 352, 490, 575, 655, 737, 784, 877, 976, 1102, 1176, 1300, 1401, 1566, 1639, 1778, 1886, 1954, 2043, 2122,
       2163, 2327, 2476, 2612, 2656, 2716, 2864, 2967, 3055, 3175, 3266, 3315, 3366]
ENT = ["cut", "whip", "whip", "whip", "cut", "whip", "cut", "whip", "cut", "whip", "whip", "whip", "whip", "cut", "whip", "cut", "zoom", "cut",
       "whip", "whip", "cut", "cut", "whip", "cut", "cut", "whip", "whip", "cut", "zoom", "whip", "whip", "whip", "cut", "whip", "cut", "cut", "whip"]
assert len(SCN) == len(ENT)
for f, e in zip(SCN, ENT):
    if e == "whip":
        whip(f)
    elif e == "zoom":
        zin(f)
    elif f > 0:
        whoosh(f, 0.3, 0.05, -16, 500, 3000, name="corte")
for f in (836, 1709, 1828, 2698):
    whoosh(f, 0.3, 0.05, -16, 500, 3000, name="corte interno")

# 1 · gancho: la nota en el banco vacío, las sirenas afuera
siren(0, 112, -30, -0.4, name="sirenas lejanas (empalma con el final)")
bed(0, 112, -33, 120, 700, "salón vacío")
ping(18, 81, -17, name="banco")
thump(90, -9, 55, "ni una bala")
pop(141, -15, "cumpleaños")
thump(173, -12, 60, "ningún rehén")
ping(248, 86, -15, name="una carta")
ev(248, G.whoosh(0.4, rr(), 0.2, 800, 4000, 0.8, 0.2, 0.2), -19)
cuffs(334)
# 2 · Acassuso, verano 2006
crowd(352, 490, -31, "avenida")
for f_ in (365, 420, 470):
    passby(f_, -17)
thump(430, -13, 60, "13 de enero")
ping(458, 84, -16, name="2006")
for k in range(6):
    tick(500 + k * 7, k % 2 == 0, -19)
ping(535, 88, -15, name="mediodía")
slowmo(560, 1.3)
for k in range(5):
    ev(586 + k * 8, G.boot(rr(), 0.7), -20, (k - 2) * 0.2, name="pasos" if k == 0 else "")
thump(664, -10, 55, "armas")
sweep(716, 0.35, 900, 1500, -16, "juguete (chirrido)", shape="rubber")
bed(655, 784, -32, 150, 900, "salón")
ping(746, 79, -15, name="23 rehenes")
tv(784, 877, -28, "noticiero en la tele")
pop(860, -16, "la tele")
# 3 · el sitio, el negociador, las pizzas, el cumpleaños
heli(877, 1102, -24)
siren(877, 1102, -24, 0.3)
crowd(877, 976, -29, "curiosos")
thump(917, -12, 55, "200 policías")
ring(985, 2, -17, -0.3, "teléfono del negociador")
bed(976, 1102, -33, 150, 700, "calma")
ping(1067, 79, -18, name="calma")
thump(1109, -14, 70, "pizzas")
pop(1126, -14, "gaseosas")
ev(1128, fades(hp(rr().standard_normal(ns(0.5)), 3000), 0.01, 0.3), -24, name="burbujas")
crowd(1176, 1300, -30, "rehenes")
for k, (m, b) in enumerate([(67, 0), (67, .75), (69, 1), (67, 2), (72, 3), (71, 4)]):
    ev(1258 + int(b * 9), I.musicbox(F(m + 12), 0.5, rr(), dur=1.0), -18, name="feliz cumpleaños" if k == 0 else "")
pop(1290, -16, "vela")
slowmo(1340, 1.3)
thump(1370, -8, 45, "distracción")
ev(1370, I.cymbal(0.5, rr(), dur=1.6), -17)
# 4 · el teléfono lleva a la bóveda
bed(1401, 1639, -31, 60, 300, "bóveda")
thump(1472, -12, 50, "vaciaba")
for k in range(10):
    ev(1519 + k * 4, G.clink(rr(), 1200 + 200 * (k % 3), 0.15), -19, ((k % 5) - 2) * 0.3, name="cajas que se abren" if k == 0 else "")
ping(1566, 86, -15, name="plata")
ping(1591, 91, -15, name="joyas")
cash(1613, -14, "dólares")
thump(1674, -8, 45, "agujero")
for k, f_ in enumerate(range(1680, 1778, 14)):
    drip(f_, -20, ((k % 3) - 1) * 0.5, "agua del túnel" if k == 0 else "")
bed(1709, 1778, -29, 80, 600, "agua")
ping(1760, 77, -17, name="meses")
# 5 · siete horas después: entra la policía
for k in range(8):
    tick(1778 + k * 4, k % 2 == 0, -17)
whoosh(1790, 0.8, 0.5, -15, 300, 2400, name="reloj que gira")
siren(1828, 1954, -23, -0.2)
slam(1850, -7, "entra la policía")
for k in range(6):
    ev(1855 + k * 5, G.boot(rr(), 1.0), -17, (k - 3) * 0.15)
ev(1891, G.applause(2.0, rr(), people=20), -22, name="rehenes sanos")
ping(1912, 84, -16, name="sanos")
thump(1981, -13, 70, "de juguete")
bed(1954, 2163, -33, 150, 800, "salón vacío")
slowmo(2070, 1.4)
thump(2096, -8, 45, "no estaban")
ev(2096, I.cymbal(0.5, rr(), dur=1.4), -18)
ping(2144, 86, -15, name="la nota")
scribble(2170, 2300, -26, "la nota se escribe")
# 6 · la noche, la esposa, la caída
engine(2327, 2476, -21, 70, 90, name="la camioneta de noche")
ev(2327, fades(st(G.crickets(fr(149), rr())), 0.3, 0.3), -30, name="grillos")
cash(2371, -13, "19 millones")
ping(2445, 84, -16, name="perfecto")
thump(2485, -12, 60, "esposa")
bed(2476, 2612, -33, 150, 900, "cocina")
ping(2546, 79, -17, name="marido")
ring(2612, 2, -15, 0.2, "llama a la fiscalía")
for k, p in enumerate((-0.6, 0.0, 0.6)):
    siren(2716 + k * 12, 2864, -22, p, 0.6 + 0.1 * k, "patrulleros en las casas" if k == 0 else "")
cuffs(2698, -11)
cuffs(2730, -14, "")
slowmo(2755, 1.0)
ev(2776, I.glock(F(93), 0.8, rr(), dur=1.8), -15, name="amores")
ev(2843, I.glock(F(96), 0.8, rr(), dur=1.8), -15, name="amores (otra vez)")
# 7 · el final
slam(2882, -9, "condenados")
ev(2920, G.creak(1.0, rr(), 90, 140, G.WOOD, rough=0.3), -15, name="se abre la reja")
ping(2943, 84, -15, name="libres")
ev(2985, G.creak(0.9, rr(), 60, 90, G.WOOD, rough=0.2), -17, name="la caja fuerte")
thump(3010, -11, 50, "nunca")
pop(3020, -15, "signo de pregunta")
sweep(3122, 1.2, 440, 330, -19, "tono triste")
ping(3182, 84, -16, name="genios")
thump(3227, -12, 55, "ladrones")
pop(3284, -14, "comentarios")
pop(3318, -14, "botón de seguir")
for m in [50, 53, 57, 62]:
    ev(3334, I.brass(F(m), 0.25, 0.8, rr(), "stab", scoop=-12), -17, (m - 55) / 20, name="El Club del Dato" if m == 50 else "")
ev(3334, I.cymbal(0.4, rr(), dur=1.4), -18)
ev(3366, G.whoosh(4.5, rr(), 4.3, 250, 2600, 1.0, 0.05, 0.15), -17, name="zoom a la nota (empalma con el principio)")
siren(3380, TOTAL, -30, -0.4, name="sirenas lejanas")
bed(3380, TOTAL, -33, 120, 700, "")

valley = make_ir(1.0, 5, pre=0.01, hf=1.5)
sfx += 0.5 * convolve_st(rev_send, valley)
sfx = hp(sfx, 30, 2)


# ================================================================ música: groove de atraco (jazz-funk) en re menor
B = 60 / 100  # negra a 100 bpm
mus = {k: np.zeros((2, N)) for k in ["bass", "pluck", "vibes", "glock", "pad", "brush", "brass", "perc"]}
CH = {"Dm": ([62, 65, 69, 72], 38), "Gm": ([62, 65, 67, 70], 43), "Bb": ([62, 65, 69, 70], 46), "A7": ([61, 64, 67, 69], 45),
      "F": ([60, 65, 69, 72], 41), "C": ([60, 64, 67, 70], 36), "Em7b5": ([62, 64, 67, 70], 40)}


def add(trk, x, t, p=0.0, g=1.0):
    place(mus[trk], pan(x, p) if np.ndim(x) == 1 else x, t, g)


BASSLINE = [(0, 0, 0.9), (0.75, 0, 0.6), (1.5, 12, 0.7), (2, 7, 0.8), (2.75, 10, 0.6), (3.5, 12, 0.7)]


def groove(t0, t1, chords, vel=1.0, drums=True, vib=None, chops=True):
    t = t0
    bar = 0
    while t < t1 - 1e-6:
        tri, root = CH[chords[bar % len(chords)]]
        for beat, iv, v in BASSLINE:
            if t + beat * B < t1:
                add("bass", I.pluck(F(root + iv), v * vel, rr(), dur=0.45, bright=0.3), t + beat * B, -0.05)
        if chops:
            for beat in (0.5, 1.5, 2.5, 3.25):
                if t + beat * B < t1:
                    for m in tri[:3]:
                        add("pluck", I.pluck(F(m), 0.22 * vel, rr(), dur=0.18, bright=0.8), t + beat * B, 0.35)
        if drums:
            for e in range(8):
                if t + e * B / 2 < t1:
                    add("brush", I.brush(0.4 if e % 2 else 0.25, rr(), dur=0.12), t + e * B / 2, -0.25)
            for beat in (1, 3):
                if t + beat * B < t1:
                    add("perc", I.snare(0.25 * vel, rr(), dur=0.12), t + beat * B, 0.05)
        if vib:
            for (beat, m) in vib[bar % len(vib)]:
                if t + beat * B < t1:
                    add("vibes", I.vibes(F(m), 0.55 * vel, rr(), dur=1.4, damp=0.8), t + beat * B, -0.2)
        t += 4 * B
        bar += 1


def pads(t0, t1, chords, gain=0.4):
    n = len(chords)
    for i, ch in enumerate(chords):
        a = t0 + (t1 - t0) * i / n
        b = t0 + (t1 - t0) * (i + 1) / n
        tri, root = CH[ch]
        add("pad", I.pad([F(m) for m in tri[:3]] + [F(root + 12)], b - a, gain, rr(), att=0.4, rel=0.5), a)


def pulse(t0, t1, root=38):
    for tm in np.arange(t0, t1, 2 * B):
        add("bass", I.pluck(F(root), 0.8, rr(), dur=1.0, bright=0.3), tm)


def stab(t, chord="Dm", up=0):
    tri, root = CH[chord]
    for m in [root + 12] + tri[:3]:
        add("brass", I.brass(F(m + up), 0.25, 0.8, rr(), "stab", scoop=-12), t, (m - 60) / 30)


MOT = [[(0, 74), (1.5, 72), (2, 69)], [(0, 70), (1.5, 69), (3, 65)], [(0, 74), (1.5, 77), (2, 76)], [(0, 73), (2, 69)]]
# gancho: suspenso
pads(0.0, fr(352), ["Dm", "Bb", "Gm", "A7"], 0.35)
pulse(0.0, fr(352))
stab(fr(90))
stab(fr(248), "A7")
# el plan: groove de atraco
groove(fr(352), fr(877), ["Dm", "Gm", "Bb", "A7"], vib=MOT)
stab(fr(664))
# el sitio y la calma del negociador
groove(fr(877), fr(1340), ["Dm", "Gm", "Dm", "A7"], vel=0.75, vib=[[(0, 74)], [(0, 70)], [(0, 74)], [(0, 73)]])
pads(fr(1340), fr(1401), ["A7"], 0.5)
stab(fr(1370), "Dm", -12)
# la bóveda y el túnel: misterio
pads(fr(1401), fr(1778), ["Dm", "Bb", "Em7b5", "A7"], 0.45)
pulse(fr(1401), fr(1778))
for k, tm in enumerate(np.arange(fr(1519), fr(1639), B / 2)):
    add("glock", I.musicbox(F([86, 81, 77, 74][k % 4]), 0.35, rr(), dur=1.0), tm, 0.2 if k % 2 else -0.2)
# entra la policía
groove(fr(1778), fr(2070), ["Dm", "Gm", "Bb", "A7"], vel=0.9, vib=MOT)
pads(fr(2070), fr(2163), ["Bb", "A7"], 0.5)
stab(fr(2096), "Dm", -12)
# la nota (poema): caja de música
pads(fr(2163), fr(2327), ["F", "C", "Dm", "Bb"], 0.4)
for k, tm in enumerate(np.arange(fr(2163), fr(2327), B)):
    m = [77, 81, 84, 81, 76, 79, 81, 74][k % 8]
    add("glock", I.musicbox(F(m), 0.4, rr(), dur=1.4), tm, 0.2 if k % 2 else -0.2)
# la noche y la esposa
groove(fr(2327), fr(2755), ["Dm", "Gm", "Bb", "A7"], vel=0.8, vib=MOT, drums=True)
pads(fr(2755), fr(2864), ["Bb", "F"], 0.45)
# el final
groove(fr(2864), fr(3055), ["Dm", "Bb", "Gm", "A7"], vel=0.85, vib=MOT)
pads(fr(3055), fr(3175), ["Gm", "Dm"], 0.45)
groove(fr(3175), fr(3366), ["Dm", "Gm", "Bb", "A7"], vel=0.8, vib=MOT)
pads(fr(3366), fr(TOTAL), ["Dm", "Bb"], 0.35)
pulse(fr(3366), fr(TOTAL))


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
