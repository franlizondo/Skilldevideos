# Sonido del short «Los cables submarinos»: música original + efectos sintetizados + voz, a -14 LUFS.
# Usa el kit de audio de la skill (plantillas/audio: dsp.py, instruments.py, sfx_gen.py). Todo sale de código: sin
# muestras ni bibliotecas con licencia. Los tiempos vienen de audio/timeline.json (sale de src/story.ts) y de las palabras.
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
TL = json.load(open(os.path.join(HERE, "timeline.json"), encoding="utf-8"))
TOTAL = TL["total"]
DUR = TOTAL / FPS
N = ns(DUR)
fr = lambda f: f / FPS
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



WD = [w["f"] - 2 for w in words]
wf = lambda i: WD[i]


def boom(f, lu=-10, name="golpe grave"):
    d = 2.5
    t = tt(d)
    y = np.sin(phase(42 * (1 + 0.8 * np.exp(-t / 0.05)))) * np.exp(-t / 0.7)
    y += lp(rr().standard_normal(len(t)), 300) * np.exp(-t / 0.3) * 0.6
    ev(f, y, lu, send=0.4, name=name)


def zap(f, lu=-18, f0=2400, f1=600, d=0.18, name="láser"):
    t = tt(d)
    y = np.sin(phase(np.exp(np.linspace(np.log(f0), np.log(f1), len(t))))) * np.exp(-t / (d / 3))
    ev(f, y, lu, send=0.2, name=name)


def charge(f, lu=-18, name="amplificador"):
    d = 0.35
    t = tt(d)
    y = np.sin(phase(np.linspace(300, 1400, len(t)))) * (t / d) * np.exp(-np.maximum(0, t - d * 0.8) / 0.03)
    ev(f, y, lu, send=0.2, name=name)


def bubbles_(f0, f1, lu=-28, name="burbujas"):
    ev(f0, fades(st(G.bubbles((fr(f1) - fr(f0)), rr(), 3.0)), 0.3, 0.3), lu, send=0.2, name=name)


def snap(f, lu=-10, name="se corta el cable"):
    ev(f, G.bolt_snap(rr()), lu, send=0.3, name=name)


SHOT_A = TL["shots"]
WHIPS = TL["whips"]
PUNCH = TL["punches"]
for a in SHOT_A:
    if a in WHIPS or a == 0:
        continue
    whoosh(a, 0.22, 0.04, -22, 700, 3800, name="corte" if a == SHOT_A[1] else "")
for w in WHIPS:
    whip(w)
for f in PUNCH:
    thump(f, -21, 62, "punch")
for f, a in TL["shakes"]:
    boom(f, -11, "sacudón")

# gancho
ev(wf(0), G.whoosh(0.5, rr(), 0.1, 1500, 5000, 0.6, 0.1, 0.2), -22, name="mensaje enviado")
pop(wf(11) + 4, -16, "sale el mensaje")
ping(wf(16), 88, -17, 0.2, "llega en un segundo")
ev(wf(17), G.whoosh(2.8, rr(), 1.2, 400, 2400, 0.9, 0.2, 0.2), -22, name="vuela el mensaje")
sweep(wf(20), 1.2, 900, 1500, -24, "satélite", vib=6.0)
ev(wf(26), I.brass(F(40), 0.4, 0.8, rr(), "stab", scoop=-14), -14, name="¡y no!")
ev(wf(27), G.whoosh(3.2, rr(), 2.6, 200, 1600, 1.0, 0.1, 0.1), -20, name="bajamos al fondo")
splash(wf(27), -18, "entra al agua")
bubbles_(wf(27), wf(43), -27)
# dato clave
for i in range(10):
    ping(wf(43) + 10 + i * 30, 84 + (i % 5) * 2, -22, float(np.sin(i)), "se encienden los cables" if i == 0 else "")
ev(wf(62), G.whoosh(2.2, rr(), 1.8, 300, 2200, 1.0, 0.1, 0.2), -20, name="vueltas a la Tierra")
# cómo funciona
ev(wf(73), G.whoosh(2.8, rr(), 2.6, 200, 3000, 1.0, 0.05, 0.2), -18, name="zoom adentro del cable")
for i in range(8):
    zap(wf(84) + i * 8, -22 - (i % 3), name="pulsos de luz" if i == 0 else "")
for i in range(5):
    charge(wf(97) + i * 22, -20, "amplificador" if i == 0 else "")
pop(wf(110) + 30, -14, "vuelve a ser mensaje")
ping(wf(113), 86, -16, 0.0, "")
for i in range(16):
    zap(wf(117) + i * 4, -24, 3000, 1500, 0.1, "torrente de datos" if i == 0 else "")
# satélite vs cable
rain(wf(133), wf(151), -26, "tormenta (lado del satélite)")
thunder(wf(133) + 18, -14, "trueno")
thunder(wf(144) + 10, -16)
bubbles_(wf(133), wf(151), -30)
# cómo los ponen
sea(wf(151), wf(171), -26, "mar")
engine(wf(151), wf(160), -24, 60, 80, name="motor del barco")
ev(wf(156), G.chain_groan(2.5, rr()), -24, name="carretel que gira")
bubbles_(wf(160), wf(171), -29)
sea(wf(171), wf(187), -28, "olas en la costa")
# la historia
crackle(wf(187), wf(236), -30, "película vieja")
for i in range(12):
    tick(wf(190) + 20 + i * 9, i % 2 == 0, -22)
for i in range(18):
    tick(wf(207) + i * 3, i % 2 == 0, -21)
ev(wf(216), G.wood_crack(rr()), -14, name="el cable se muere")
ev(wf(216) + 2, I.brass(F(38), 0.6, 0.7, rr(), "tuba", scoop=-20, fall=-12), -16, name="")
sea(wf(221), wf(236), -26)
ev(wf(221) + 10, I.brass(F(43), 0.8, 0.7, rr(), "tuba"), -18, name="bocina del Great Eastern")
# lo frágil
for i in range(6):
    ev(wf(240) + 10 + i * 9, G.clink(rr(), 1800 + 150 * i, 0.08), -22, name="fallas" if i == 0 else "")
ev(wf(247), G.chain_groan(3.0, rr()), -18, name="ancla arrastrándose")
snap(wf(256) + 6, -9)
bubbles_(wf(257), wf(271), -28)
sour(wf(259) + 20, -18, "el tiburón")
boom(wf(273), -12, "cortes en el Mar Rojo")
sweep(wf(273), 0.8, 900, 300, -18, "se apaga la línea")
# cierre
ev(wf(288), G.whoosh(3.0, rr(), 2.6, 200, 2200, 1.0, 0.05, 0.2), -20, name="zoom out por el cable")
for m in (53, 57, 60, 65):
    ev(wf(315), I.brass(F(m), 0.25, 0.8, rr(), "stab", scoop=-12), -17, (m - 58) / 20, name="El Club del Dato" if m == 53 else "")
ev(wf(315), I.cymbal(0.4, rr(), dur=1.4), -18)

hallv = make_ir(1.2, 6, pre=0.012, hf=1.4)
sfx += 0.5 * convolve_st(rev_send, hallv)
sfx = hp(sfx, 30, 2)


# ================================================================ música: groove curioso y rápido (re menor; fa mayor en las revelaciones)
B = 60 / 112
mus = {k: np.zeros((2, N)) for k in ["bass", "pluck", "vibes", "glock", "pad", "brush", "brass", "perc"]}
CH = {"Dm": ([62, 65, 69], 38), "Bb": ([58, 62, 65], 34), "F": ([60, 65, 69], 41), "C": ([60, 64, 67], 36),
      "Gm": ([62, 67, 70], 43), "A": ([61, 64, 69], 33), "A7": ([61, 64, 67], 33), "Am": ([60, 64, 69], 33)}


def add(trk, x, t, p=0.0, g=1.0):
    place(mus[trk], pan(x, p) if np.ndim(x) == 1 else x, t, g)


def groove(t0, t1, chords, arp=True, eighth_bass=False, vib=None, brush=False, bounce=False, vel=1.0):
    t = t0
    bar = 0
    while t < t1 - 1e-6:
        tri, root = CH[chords[bar % len(chords)]]
        for b in range(4):
            tb = t + b * B
            if tb >= t1:
                break
            m = root if (b % 2 == 0 or not bounce) else root + 7
            add("bass", I.pluck(F(m), 0.9 * vel, rr(), dur=0.6), tb, -0.05)
            if eighth_bass:
                add("bass", I.pluck(F(root + 12), 0.55 * vel, rr(), dur=0.35), tb + B / 2, -0.05)
            if arp:
                for e in range(2):
                    nm = tri[(b * 2 + e) % 3] + (12 if (b * 2 + e) % 4 == 3 else 0)
                    add("pluck", I.pluck(F(nm), 0.45 * vel, rr(), dur=0.45, bright=0.6), tb + e * B / 2, 0.3 if e else -0.3)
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
S = lambda i: fr(wf(i))
groove(0.0, S(43), ["Dm", "Bb", "Gm", "A7"], vib=MOTIF, brush=True)
groove(S(43), S(73), ["F", "C", "Dm", "Bb"], eighth_bass=True, brush=True, vib=[(0, 81), (2, 77)])
# adentro del cable: colchón + glock que crece
for (a, b, ch) in [(S(73), S(95), "Dm"), (S(95), S(117), "Bb")]:
    tri, root = CH[ch]
    add("pad", I.pad([F(m) for m in tri] + [F(root + 12)], b - a, 0.5, rr(), att=0.3, rel=0.4), a)
for k, tm in enumerate(np.arange(S(73), S(117), B / 2)):
    add("glock", I.glock(F([74, 77, 81, 86][k % 4]), 0.2 + 0.25 * min(1, k / 40), rr(), dur=0.6), tm, -0.3 if k % 2 else 0.3)
for k, tm in enumerate(np.arange(S(73), S(117), B)):
    add("bass", I.pluck(F(38 if tm < S(95) else 34), 0.7, rr(), dur=0.5), tm)
groove(S(117), S(128), ["Gm", "A7"], eighth_bass=True, bounce=True)
groove(S(128), S(151), ["Dm", "Bb", "Gm", "A7"], brush=True, vib=MOTIF)
groove(S(151), S(187), ["F", "C", "Dm", "Bb"], brush=True, bounce=True)
# sepia: cajita de música vieja
for k, tm in enumerate(np.arange(S(187), S(221), B)):
    m = [62, 65, 69, 74, 69, 65][k % 6] + (0 if (k // 6) % 2 == 0 else -2)
    add("glock", I.musicbox(F(m + 12), 0.5, rr(), dur=1.2), tm, 0.2 if k % 2 else -0.2)
for (a, b, ch) in [(S(187), S(207), "Dm"), (S(207), S(221), "Bb")]:
    tri, root = CH[ch]
    add("pad", I.pad([F(m) for m in tri], b - a, 0.35, rr(), att=0.6, rel=0.6, warm=600), a)
groove(S(221), S(236), ["F", "C"], brush=True, vib=[(0, 77), (2, 81)])
groove(S(236), S(288), ["Dm", "Bb", "Gm", "A7"], eighth_bass=True, brush=True)
groove(S(288), fr(TOTAL), ["F", "C", "Dm", "Bb"], brush=True, vib=MOTIF)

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
