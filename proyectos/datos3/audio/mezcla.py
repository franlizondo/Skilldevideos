# Sonido del short «3 datos de historia»: música original + efectos sintetizados + voz, a -14 LUFS.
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
# los cuadros de este archivo y de story.ts están escritos sobre la voz anterior: W() los lleva a la voz actual
_old = json.load(open(os.path.join(ROOT, "src", "palabras_old.json"), encoding="utf-8"))
_new = json.load(open(os.path.join(ROOT, "src", "palabras.json"), encoding="utf-8"))
OLD_TOTAL = 5640
TOTAL = round((_new[-1]["e"] + 1.6) * FPS)
_xs = np.array([0] + [w["f"] for w in _old] + [OLD_TOTAL], float)
_ys = np.array([0] + [w["f"] for w in _new] + [TOTAL], float)
W = lambda f: float(np.interp(f, _xs, _ys))
DUR = TOTAL / FPS
N = ns(DUR)
fr = lambda f: W(f) / FPS
F = I.m2f
R = rng(2026)
rr = lambda: rng(int(R.integers(1 << 30)))

# ================================================================ voz
v, sr = read_wav(os.path.join(ROOT, "public", "voz.wav"))
assert sr == SR, sr
v = v.mean(0)
voice = np.zeros(N)
voice[: min(N, len(v))] = v[:N]
voice = st(voice)
V_REF = integrated(voice)
words = json.load(open(os.path.join(ROOT, "src", "palabras.json"), encoding="utf-8"))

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
    d = (fr(f1) - fr(f0))
    n = ns(d)
    x = np.zeros(n)
    idx = r.integers(0, n, int(d * 40))
    x[idx] = r.uniform(-1, 1, len(idx))
    x = bp(x, 800, 6000, 1) + 0.05 * hp(r.standard_normal(n), 3000)
    ev(f0, fades(st(x), 0.05, 0.2), lu, send=0.0, name=name)


def bed(f0, f1, lu, lo, hi, name, swell=0.3):
    r = rr()
    d = (fr(f1) - fr(f0))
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
    d = (fr(f1) - fr(f0))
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
    ev(f0, fades(st(G.babble((fr(f1) - fr(f0)), rr(), 180, 1.0)), 0.3, 0.3), lu, send=0.1, name=name)


def sea(f0, f1, lu=-30, name="mar"):
    d = (fr(f1) - fr(f0))
    t = tt(d)
    x = lp(rr().standard_normal(len(t)), 900) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.18 * t) ** 2)
    ev(f0, fades(st(x), 0.5, 0.5), lu, send=0.0, name=name)


def static(f0, f1, lu=-27, name="estática de radio"):
    d = (fr(f1) - fr(f0))
    t = tt(d)
    x = bp(rr().standard_normal(len(t)), 1200, 4500, 1) * (0.6 + 0.4 * (rr().random(len(t)) > 0.97))
    ev(f0, fades(st(x), 0.1, 0.2), lu, send=0.0, name=name)


def flag(f0, f1, lu=-22, name="bandera"):
    d = (fr(f1) - fr(f0))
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




def rain(f0, f1, lu=-24, name="lluvia"):
    d = (fr(f1) - fr(f0))
    t = tt(d)
    x = bp(rr().standard_normal(len(t)), 900, 7000, 1) * (0.8 + 0.2 * np.sin(2 * np.pi * 0.2 * t))
    drops = (rr().random(len(t)) > 0.9985) * rr().uniform(0.5, 1.5, len(t))
    x += 2 * bp(drops, 1500, 6000, 1)
    ev(f0, fades(st(x), 0.4, 0.5), lu, send=0.1, name=name)


def thunder(f, lu=-8, name="trueno"):
    d = 3.0
    t = tt(d)
    x = lp(rr().standard_normal(len(t)), 260) * (np.exp(-t / 0.9) * (1 + 0.6 * np.sin(2 * np.pi * 3 * t) ** 2))
    x += bp(rr().standard_normal(len(t)), 800, 5000, 1) * np.exp(-t / 0.05) * 0.8
    ev(f, x, lu, send=0.5, name=name)


def bark(f, lu=-16, p=0.0, f0=520, name="ladrido"):
    d = 0.18
    t = tt(d)
    fq = f0 * (1.3 - 0.5 * t / d)
    y = np.tanh(2 * (np.sin(phase(fq)) + 0.5 * np.sin(phase(2 * fq)))) * np.sin(np.pi * t / d) ** 0.5
    y = bp(y + 0.3 * rr().standard_normal(len(t)) * np.exp(-t / 0.03), 300, 3500, 1)
    ev(f, y, lu, p, send=0.15, name=name)


def splash(f, lu=-14, name="se sacude"):
    d = 0.9
    t = tt(d)
    x = bp(rr().standard_normal(len(t)), 1200, 7000, 1) * np.abs(np.sin(2 * np.pi * 9 * t)) * np.sin(np.pi * t / d)
    ev(f, x, lu, name=name)


def clinks(f, n=3, lu=-20, name="copas"):
    for k in range(n):
        ev(f + k * 4, G.clink(rr(), 3200 + 400 * k, 0.25), lu - k, (k - 1) * 0.4, name=name if k == 0 else "")


def sour(f, lu=-14, name="nota desafinada"):
    t = tt(0.9)
    y = sum(np.sin(phase(np.full(len(t), fq))) for fq in (220, 233, 311 + 9 * np.sin(1)))
    y = y * np.exp(-t / 0.35)
    ev(f, lp(y, 3000), lu, name=name)
    sweep(f + 8, 0.5, 330, 250, lu - 2, "", vib=0.03)


def birds(f0, f1, lu=-27, name="pájaros"):
    ev(f0, fades(st(G.bird_chirps((fr(f1) - fr(f0)), rr(), 0.5)), 0.3, 0.3), lu, send=0.2, name=name)


def car_far(f0, f1, lu=-24, name="auto a lo lejos"):
    engine(f0, f1, lu, 70, 120, name=name, fade=1.0)



# ---------------------------------------------------------------- efectos propios de la corte Tudor
def rip(f, lu=-10, d=0.45, name="papel que se rompe"):
    t = tt(d)
    r = rr()
    x = bp(r.standard_normal(len(t)), 900, 6500, 1) * (0.5 + 0.5 * (r.random(len(t)) > 0.6)) * np.sin(np.pi * t / d) ** 0.4
    ev(f, x, lu, name=name)


def fire(f0, f1, lu=-31, name="fuego de la chimenea"):
    crackle(f0, f1, lu, name)
    bed(f0, f1, lu - 2, 80, 400, "")


def bell(f, m=62, lu=-14, p=0.0, name="campana"):
    r = rr()
    y = sum(I.glock(F(m + k), v, r, dur=3.5)[: ns(3.5)] for k, v in ((0, 0.8), (12, 0.35), (19, 0.2)))
    ev(f, y, lu, p, send=0.4, name=name)


def gallop(f0, f1, lu=-18, name="galope"):
    for k, fq in enumerate(range(f0, f1, 9)):
        for j, dd in enumerate((0, 2, 4)):
            thump(fq + dd, lu - 2 * j, 120 + 20 * j, name if (k == 0 and j == 0) else "")


def caw(f, lu=-14, name="cuervo"):
    for k in range(2):
        d = 0.32
        t = tt(d)
        fq = 700 * (1.1 - 0.4 * t / d)
        y = np.tanh(3 * signal.sawtooth(phase(fq))) * np.sin(np.pi * t / d) ** 0.5
        ev(f + k * 11, bp(y + 0.4 * rr().standard_normal(len(t)), 400, 3000, 1), lu - 2 * k, 0.4, send=0.4, name=name if k == 0 else "")


def wind(f0, f1, lu=-25, name="viento nocturno"):
    ev(f0, fades(st(G.breeze((fr(f1) - fr(f0)), rr(), 1.0, 0.3, 700)), 0.4, 0.5), lu, send=0.0, name=name)


def puff(f, lu=-16, name="vela que se apaga"):
    t = tt(0.35)
    ev(f, bp(rr().standard_normal(len(t)), 300, 1500, 1) * np.exp(-t / 0.08), lu, name=name)


def sparkle(f, lu=-17, name="brillo"):
    for k, m in enumerate((88, 91, 95, 100)):
        ev(f + 2 * k, I.glock(F(m), 0.6, rr(), dur=1.0), lu - k, (k - 1.5) * 0.3, name=name if k == 0 else "")


def baby(f, lu=-20, name="bebé"):
    d = 0.5
    t = tt(d)
    fq = 520 + 120 * np.sin(np.pi * t / d)
    y = np.sin(phase(fq)) * np.sin(np.pi * t / d) ** 2 * (1 + 0.3 * np.sin(2 * np.pi * 6 * t))
    ev(f, lp(y, 2500), lu, name=name)



import importlib.util  # noqa: E402,F401
STORY = open(os.path.join(ROOT, "src", "story.ts"), encoding="utf-8").read()
import re  # noqa: E402
SHOT_A = sorted(set(int(m) for m in re.findall(r"^\s*\[(\d+), '\d\d'", STORY, re.M)))
PUNCH = [int(x) for x in re.search(r"PUNCHES_OLD = \[([^\]]+)\]", STORY).group(1).split(",")]
WHIPS = [int(x) for x in re.search(r"WHIPS_OLD = \[([^\]]+)\]", STORY).group(1).split(",")]
NUMS = [348, 2249, 3895]


def boom(f, lu=-10, name="golpe grave"):
    d = 2.5
    t = tt(d)
    y = np.sin(phase(42 * (1 + 0.8 * np.exp(-t / 0.05)))) * np.exp(-t / 0.7)
    y += lp(rr().standard_normal(len(t)), 300) * np.exp(-t / 0.3) * 0.6
    ev(f, y, lu, send=0.4, name=name)


def riser(f_end, d=1.6, lu=-16, name="subida"):
    t = tt(d)
    y = bp(rr().standard_normal(len(t)), 400, 5000, 1) * (t / d) ** 2.5
    y += 0.4 * np.sin(phase(np.exp(np.linspace(np.log(150), np.log(900), len(t))))) * (t / d) ** 2
    ev(f_end - int(d * FPS), y, lu, anchor=0.0, send=0.3, name=name)


def drumroll(f0, f1, lu=-17, name="redoble de tambores"):
    x = np.zeros((2, ns((fr(f1) - fr(f0))) + ns(0.5)))
    t = 0.0
    d = (fr(f1) - fr(f0))
    while t < d:
        place(x, pan(I.snare(0.5 + 0.3 * (t / d), rr(), dur=0.2, tune=0.8), rr().uniform(-0.3, 0.3)), t)
        t += 1 / 14
    ev(f0, fades(x, 0.2, 0.2), lu, send=0.2, name=name)


def shatter(f, lu=-8, name="vasija que se rompe"):
    for k in range(14):
        ev(f + int(rr().integers(0, 6)), G.clink(rr(), float(rr().uniform(900, 3500)), 0.18), lu - 6 - k * 0.6, float(rr().uniform(-0.8, 0.8)), name=name if k == 0 else "")
    thump(f, lu - 2, 80, "")


def shimmer(f0, f1, lu=-22, name="brillo dorado"):
    for k, fq in enumerate(range(f0, f1, 5)):
        ev(fq, I.glock(F(84 + int(rr().integers(0, 12))), 0.5, rr(), dur=1.2), lu - 2 * (k % 3), float(rr().uniform(-0.7, 0.7)), name=name if k == 0 else "")


def whisper(f, d=1.4, lu=-24, name="susurro"):
    t = tt(d)
    y = bp(rr().standard_normal(len(t)), 1500, 6000, 1) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 3.5 * t))) * np.sin(np.pi * t / d)
    ev(f, y, lu, send=0.5, name=name)


# transiciones
for a in SHOT_A:
    if a in WHIPS or a == 0:
        continue
    whoosh(a, 0.25, 0.05, -21, 600, 3500, name="corte" if a == SHOT_A[1] else "")
for w in WHIPS:
    whip(w)
for f in PUNCH:
    if f not in NUMS:
        thump(f, -20, 60, "punch")
for n in NUMS:
    riser(n, 1.4, -15, "subida al número")
    boom(n, -9, "golpe del número")
    ev(n, I.cymbal(0.5, rr(), dur=2.2), -19)

# intro: la biblioteca (empalma con el final)
fire(0, 348, -32, "velas de la biblioteca")
fire(5272, OLD_TOTAL, -32, "velas de la biblioteca")
ev(0, G.whoosh(3.6, rr(), 3.2, 250, 2600, 1.0, 0.05, 0.15), -21, name="avance por el pasillo")
shimmer(112, 160, -22, "los libros se iluminan")
boom(320, -11, "perturbador")
# dato 1
crowd(348, 465, -33, "París")
crowd(578, 767, -30, "asamblea")
ev(901, G.clink(rr(), 2400, 0.1), -22, name="cerradura")
ev(925, G.clink(rr(), 2000, 0.1), -23, name="")
ev(950, G.clink(rr(), 2600, 0.1), -24, name="")
ev(1130, G.whoosh(0.4, rr(), 0.2, 2000, 6000, 0.6, 0.1, 0.3), -20, name="pluma diagonal")
crowd(1216, 1294, -24, "multitud furiosa")
fire(1216, 1294, -26, "antorchas")
boom(1267, -11, "estalla la revolución")
boom(1405, -13, "condenado")
boom(1486, -9, "esa misma máquina")
wind(1575, 1929, -27, "viento de invierno")
crowd(1575, 1754, -30, "la plaza")
drumroll(1852, 2002, -15)
ev(1993, G.creak(0.4, rr(), 300, 120, G.WOOD, rough=0.2), -16, name="la cuchilla se suelta")
slowmo(1985, 0.6, -14)
boom(2080, -16, "dos veces")
fire(2100, 2249, -30, "vela")
ev(2125, G.whoosh(0.6, rr(), 0.4, 1500, 5000, 0.6, 0.2, 0.2), -24, name="pluma sobre la carta")
# dato 2
birds(2249, 2575, -31)
ev(2884, G.whoosh(0.8, rr(), 0.6, 800, 3000, 0.7, 0.3, 0.1), -22, name="palo en la arena")
shimmer(3001, 3176, -21, "decimales sin fin")
whisper(3290, 1.5, -22)
rain(3412, 3589, -22, "tormenta")
thunder(3412, -8, "trueno: ahogado")
thunder(3515, -12)
sea(3412, 3589, -22, "mar embravecido")
sea(3589, 3728, -30, "mar en calma")
car_far(3728, 3895, -28, "ciudad")
# dato 3
fire(3895, 4233, -27, "antorchas del templo")
whisper(4380, 1.8, -20)
fire(4678, 4897, -29, "antorchas")
ev(4700, G.whoosh(0.5, rr(), 0.3, 2000, 6000, 0.6, 0.1, 0.2), -26, name="pincel")
slowmo(4800, 0.7, -15)
shatter(4819, -8)
boom(4819, -12, "")
whisper(5050, 1.6, -20, "Ra le dice su nombre")
shimmer(5108, 5198, -18, "resplandor de Isis")
boom(5166, -12, "poder enorme")
# cierre
for k, f in enumerate((5290, 5330, 5370)):
    thump(f, -16 - k, 90, "se cierran los libros" if k == 0 else "")
ev(5525, I.brass(F(50), 0.5, 0.8, rr(), "stab", scoop=-10), -14, name="logo")
ev(5510, G.whoosh(4.0, rr(), 3.6, 250, 2600, 1.0, 0.05, 0.15), -21, name="zoom out por el pasillo (empalma con el principio)")

hallv = make_ir(1.8, 8, pre=0.015, hf=1.2)
sfx += 0.5 * convolve_st(rev_send, hallv)
sfx = hp(sfx, 30, 2)


# ================================================================ música: suspenso (pads graves, pulso de timbal, caja de música) que sube en las revelaciones
B = 60 / 84
mus = {k: np.zeros((2, N)) for k in ["bass", "pluck", "vibes", "glock", "pad", "brush", "brass", "perc"]}
CH = {"Dm": ([62, 65, 69], 38), "Bb": ([62, 65, 70], 34), "Gm": ([62, 67, 70], 43), "A": ([61, 64, 69], 45), "F": ([60, 65, 69], 41),
      "C": ([60, 64, 67], 36), "Em": ([59, 64, 67], 40), "E": ([59, 64, 68], 40), "Am": ([60, 64, 69], 45), "Cm": ([60, 63, 67], 36),
      "Fm": ([60, 65, 68], 41), "G": ([62, 67, 71], 43)}
TR = lambda hz: (lambda t: 1 + 0.12 * np.sin(2 * np.pi * hz * t))


def add(trk, x, t, p=0.0, g=1.0):
    place(mus[trk], pan(x, p) if np.ndim(x) == 1 else x, t, g)


def suspense(t0, t1, chords, gain=0.4, pulse=0.6, box=True, notes=(74, 77, 81, 77, 76, 73)):
    n = len(chords)
    for i, ch in enumerate(chords):
        a = t0 + (t1 - t0) * i / n
        b = t0 + (t1 - t0) * (i + 1) / n
        tri, root = CH[ch]
        add("pad", I.pad([F(m - 12) for m in tri] + [F(root)], b - a, gain, rr(), att=0.8, rel=1.0, trem=TR(3)), a)
        add("bass", I.pad([F(root - 12)], b - a, 0.5 * gain, rr(), att=0.6, rel=0.8), a, 0.0)
    if pulse:
        for k, tm in enumerate(np.arange(t0, t1, B)):
            add("perc", I.timpani(F(38 - 12), pulse * (0.8 if k % 2 == 0 else 0.45), rr(), dur=1.2), tm)
    if box:
        for k, tm in enumerate(np.arange(t0 + B / 2, t1, 2 * B)):
            add("glock", I.musicbox(F(notes[k % len(notes)]), 0.35, rr(), dur=2.0), tm, 0.25 if k % 2 else -0.25)


def swell(f, chord="Dm", d=2.2, gain=0.8):
    tri, root = CH[chord]
    t = fr(f) - 0.2
    for j, m in enumerate(tri + [root + 12]):
        add("brass", I.brass(F(m), d, 0.6 * gain, rr(), "soft", scoop=-6), t, (j - 1.5) * 0.3)
    add("perc", I.timpani(F(26), gain, rr(), dur=2.4), t + 0.2)
    add("perc", I.cymbal(0.4 * gain, rr(), dur=2.4, bright=0.6), t + 0.2)


SEC = [0, 348, 1216, 1575, 2002, 2100, 2249, 2884, 3412, 3589, 3895, 4678, 4897, 5272, OLD_TOTAL]
suspense(0.0, fr(348), ["Dm", "Bb", "Gm", "A"], 0.35, pulse=0.0)
suspense(fr(348), fr(1216), ["Dm", "Bb", "F", "C", "Dm", "Gm", "A", "A"], 0.35, pulse=0.5)
suspense(fr(1216), fr(1575), ["Dm", "Bb", "Gm", "A"], 0.45, pulse=0.8, box=False)
suspense(fr(1575), fr(2002), ["Dm", "Cm", "Bb", "A"], 0.45, pulse=0.9, box=False)
# corte a negro: silencio total de la música
suspense(fr(2100), fr(2249), ["Dm", "A"], 0.3, pulse=0.0)
suspense(fr(2249), fr(2884), ["Am", "F", "C", "G", "Am", "F", "E", "E"], 0.35, pulse=0.4, notes=(76, 79, 83, 79, 77, 76))
suspense(fr(2884), fr(3412), ["Am", "Dm", "F", "E"], 0.4, pulse=0.6, notes=(81, 83, 84, 86, 88, 89))
suspense(fr(3412), fr(3589), ["Dm", "Bb"], 0.55, pulse=1.0, box=False)
suspense(fr(3589), fr(3895), ["F", "C", "Dm", "A"], 0.3, pulse=0.0, notes=(77, 81, 84, 81))
suspense(fr(3895), fr(4678), ["Em", "C", "Am", "E", "Em", "C", "Am", "E"], 0.4, pulse=0.5, notes=(76, 77, 80, 77, 76, 71))
suspense(fr(4678), fr(4897), ["Em", "Fm"], 0.5, pulse=0.9, box=False)
suspense(fr(4897), fr(5272), ["Em", "C", "G", "E"], 0.45, pulse=0.6, notes=(83, 84, 88, 84))
suspense(fr(5272), fr(OLD_TOTAL), ["Dm", "Bb", "Gm", "A"], 0.35, pulse=0.0)
for f, ch in ((348, "Dm"), (1486, "Bb"), (2080, "A"), (2249, "Am"), (2947, "F"), (3412, "Dm"), (3754, "F"), (3895, "Em"), (4819, "Fm"), (5166, "E")):
    swell(f, ch)

TARGET = {"bass": -4, "pluck": -4, "vibes": -5, "glock": -7, "pad": -5, "brush": -15, "brass": -4, "perc": -6}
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
