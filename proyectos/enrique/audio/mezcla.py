# Sonido del short «Enrique VIII y sus seis esposas»: música original + efectos sintetizados + voz, a -14 LUFS.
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
TOTAL = 3690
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




def rain(f0, f1, lu=-24, name="lluvia"):
    d = fr(f1 - f0)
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
    ev(f0, fades(st(G.bird_chirps(fr(f1 - f0), rr(), 0.5)), 0.3, 0.3), lu, send=0.2, name=name)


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
    ev(f0, fades(st(G.breeze(fr(f1 - f0), rr(), 1.0, 0.3, 700)), 0.4, 0.5), lu, send=0.0, name=name)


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


SCN = [0, 96, 170, 224, 309, 422, 538, 682, 814, 928, 965, 1019, 1072, 1169, 1240, 1314, 1399, 1469, 1573, 1681, 1759, 1904,
       2044, 2101, 2164, 2269, 2351, 2516, 2615, 2702, 2773, 2860, 2922, 3027, 3097, 3326, 3440, 3505]
ENT = ["cut", "cut", "whip", "whip", "whip", "cut", "whip", "whip", "whip", "cut", "cut", "whip", "cut", "whip", "cut", "zoom", "cut",
       "cut", "zoom", "cut", "zoom", "cut", "zoom", "cut", "zoom", "whip", "cut", "whip", "cut", "cut", "whip", "cut", "cut", "cut",
       "whip", "whip", "cut", "whip"]
assert len(SCN) == len(ENT)
for f, e in zip(SCN, ENT):
    if e == "whip":
        whip(f)
    elif e == "zoom":
        zin(f, "zoom a la carta")
    elif f > 0:
        whoosh(f, 0.3, 0.05, -17, 500, 3000, name="corte")

# gancho: el salón con fuego (empalma con el final)
fire(0, 309)
fire(3505, TOTAL)
rip(66, -9, name="rompe la carta")
thump(72, -12, 60, "golpe")
ev(110, G.whoosh(0.9, rr(), 0.3, 600, 3000, 0.8, 0.3, 0.3), -22, name="las mitades caen")
for i in range(6):
    pop(178 + 5 * i, -19 - i * 0.5, "aparecen las siluetas" if i == 0 else "")
ev(276, G.whoosh(0.3, rr(), 0.2, 300, 2000, 0.8, 0.1, 0.1), -16, name="el reloj gira")
thump(281, -9, 50, "el reloj de arena cae")
ev(282, G.clink(rr(), 1400, 0.3), -17, name="vidrio")
# el joven rey
gallop(309, 422, -20)
crowd(309, 422, -27, "público del torneo")
flag(309, 422, -27)
ev(352, G.hurrah(rr(), 180, 1.0), -21, name="¡hurra!")
sparkle(448, -18, "guiño")
ev(512, G.whoosh(0.3, rr(), 0.15, 1500, 5000, 0.6, 0.1, 0.3), -22, name="pluma")
ping(563, 81, -16, name="obsesión")
ev(588, G.whoosh(0.3, rr(), 0.1, 1500, 4000, 0.6, 0.1, 0.3), -20, name="globo de pensamiento")
baby(620, -21)
sparkle(656, -16, "la corona brilla")
baby(745, -22, "bebé (niña)")
sweep(794, 0.6, 300, 200, -16, "decepción", vib=0.02)
# Roma
bed(814, 965, -30, 200, 900, "eco de la basílica")
ev(850, G.creak(0.5, rr(), 90, 140, G.WOOD, rough=0.1), -24, name="se arrodilla")
sweep(905, 0.4, 260, 200, -17, "el Papa niega")
sweep(912, 0.4, 260, 190, -18, "")
thump(946, -11, 70, "se levanta furioso")
ev(948, G.oof(rr(), "grr") if False else G.whoosh(0.8, rr(), 0.2, 150, 900, 0.9, 0.3, 0.05), -18, name="vapor")
thunder(971, -7, "rayo: rompe con Roma")
thump(971, -9, 45, "")
# la nueva iglesia
for k, m in enumerate((62, 66, 69, 74)):
    ev(1024 + 3 * k, I.brass(F(m), 0.5, 0.8, rr(), "stab", scoop=-10), -15 - k, (k - 1.5) * 0.3, name="fanfarria 1534" if k == 0 else "")
ev(1082, G.whoosh(0.6, rr(), 0.5, 800, 4000, 0.7, 0.2, 0.3), -20, name="baja la mitra")
thump(1100, -13, 90, "la mitra encaja")
sparkle(1103, -15, "jefe de la Iglesia")
ev(1180, G.creak(1.0, rr(), 50, 80, G.WOOD, rough=0.3), -20, name="sube la iglesia")
bell(1195, 62, -13, name="campanas")
bell(1216, 67, -15, 0.3, "")
birds(1169, 1240, -28)
bell(1262, 74, -15, -0.3, "campanas de boda")
bell(1279, 79, -16, 0.3, "")
crowd(1240, 1314, -30, "invitados")
# las esposas
for a in (1322, 1584, 2052, 2174):
    ev(a, G.whoosh(0.3, rr(), 0.15, 800, 4000, 0.6, 0.1, 0.2), -16, name="la carta se da vuelta")
    pop(a + 7, -18, "")
baby(1350, -22)
sparkle(1375, -16, "Isabel")
sweep(1428, 0.7, 330, 210, -16, "le da la espalda", vib=0.02)
for a, b, c in ((1469, 1573, 1490), (2101, 2164, 2118)):
    wind(a, b, -24)
    slowmo(a + 2, 1.6, -15)
    caw(c, -14)
    bell(a + 30, 50, -20, name="campana lejana")
baby(1640, -21, "bebé (varón)")
for k, m in enumerate((67, 71, 74, 79)):
    ev(1669 + 2 * k, I.brass(F(m), 0.35, 0.7, rr(), "stab", scoop=-10), -17 - k, name="¡un varón!" if k == 0 else "")
puff(1693, -14)
sweep(1698, 1.4, 400, 220, -19, "tono triste")
sparkle(1840, -15, "retrato")
sparkle(1868, -14, "favorecedor")
sour(1925, -14, "la real")
sweep(1951, 0.8, 300, 180, -14, "no le gustó", vib=0.04, shape="rubber")
rip(1972, -10, name="anula el casamiento")
for k in range(6):
    tick(2006 + 4 * k, k % 2 == 0, -20)
for i, a in enumerate((2351, 2381, 2411, 2437, 2464, 2494)):
    pop(a, -12, "ícono")
    ping(a + 1, (81, 76, 74, 81, 76, 88)[i], -18, name="")
sparkle(2212, -15, "sobrevivió")
ev(2185, G.stroll_step(rr(), 0.3), -24, name="bastón")
ev(2215, G.stroll_step(rr(), 0.3), -25, name="")
# el final irónico
bell(2542, 50, -15, name="campana de duelo")
sparkle(2683, -18, "niño rey")
slowmo(2706, 1.6, -15)
ev(2712, G.whoosh(1.4, rr(), 0.9, 200, 1500, 0.9, 0.4, 0.05), -20, name="se desvanece")
ev(2815, G.whoosh(1.0, rr(), 0.6, 150, 900, 0.9, 0.4, 0.05), -20, name="aparece el fantasma")
slowmo(2862, 1.4, -14)
for k, m in enumerate((62, 66, 69, 74, 78)):
    ev(2884 + 2 * k, I.brass(F(m), 0.9, 0.8, rr(), "stab", scoop=-8), -12 - k, (k - 2) * 0.25, name="Isabel I: fanfarria" if k == 0 else "")
ev(2884, I.cymbal(0.6, rr(), dur=2.0), -16)
sparkle(2890, -14, "corona")
sea(2922, 3027, -24, "el mar")
flag(2922, 3027, -25, "banderas")
crowd(2950, 3027, -29, "vítores")
sweep(3062, 0.6, 500, 160, -13, "boquiabierto", shape="rubber")
for a in (3167, 3215, 3237, 3270):
    ev(a - 3, G.whoosh(0.3, rr(), 0.12, 300, 2600, 0.8, 0.1, 0.2), -14, name="látigo entre mitades")
# cierre
for i in range(6):
    pop(3330 + 4 * i, -19, "cartitas" if i == 0 else "")
pop(3418, -15, "globo")
pop(3457, -12, "botón seguir")
ev(3475, I.brass(F(62), 0.4, 0.8, rr(), "stab", scoop=-10), -13, name="logo")
ev(3505, G.whoosh(6.0, rr(), 5.6, 250, 2600, 1.0, 0.05, 0.15), -18, name="zoom a la carta (empalma con el principio)")

hallv = make_ir(1.2, 7, pre=0.01, hf=1.3)
sfx += 0.5 * convolve_st(rev_send, hallv)
sfx = hp(sfx, 30, 2)


# ================================================================ música: gallarda renacentista (laúd + flauta dulce + tamboril)
B = 60 / 108
mus = {k: np.zeros((2, N)) for k in ["bass", "pluck", "vibes", "glock", "pad", "brush", "brass", "perc"]}
CH = {"Dm": ([62, 65, 69], 38), "C": ([60, 64, 67], 36), "F": ([60, 65, 69], 41), "A": ([61, 64, 69], 45), "Gm": ([62, 67, 70], 43),
      "Bb": ([62, 65, 70], 34), "Am": ([60, 64, 69], 45), "G": ([62, 67, 71], 43), "D": ([62, 66, 69], 38)}
TR = lambda hz: (lambda t: 1 + 0.12 * np.sin(2 * np.pi * hz * t))


def add(trk, x, t, p=0.0, g=1.0):
    place(mus[trk], pan(x, p) if np.ndim(x) == 1 else x, t, g)


def galliard(t0, t1, chords, vel=1.0, drum=True, mel=None, pad_=False, bright=0.55):
    t = t0
    bar = 0
    while t < t1 - 1e-6:
        tri, root = CH[chords[bar % len(chords)]]
        add("bass", I.pluck(F(root), 0.8 * vel, rr(), dur=1.4, bright=0.3), t, -0.1)
        for k, beat in enumerate((0, 1, 1.5, 2)):
            if t + beat * B < t1:
                m = tri[k % 3] + (12 if k == 3 else 0)
                add("pluck", I.pluck(F(m), 0.3 * vel, rr(), dur=0.6, bright=bright, pos=0.12), t + beat * B, 0.3)
        if pad_:
            add("pad", I.pad([F(m) for m in tri], min(3 * B, t1 - t), 0.3 * vel, rr(), att=0.2, rel=0.4, trem=TR(5)), t, -0.2)
        if drum:
            for beat, v in ((0, 0.6), (2, 0.35), (2.5, 0.3)):
                if t + beat * B < t1:
                    add("perc", I.snare(v * vel, rr(), dur=0.18, tune=0.6, snappy=0.2), t + beat * B, -0.15)
        if mel:
            for (beat, m, d) in mel[bar % len(mel)]:
                if t + beat * B < t1:
                    add("vibes", I.fife(F(m), min(d * B, t1 - t - beat * B), 0.55 * vel, rr()), t + beat * B, 0.15)
        t += 3 * B
        bar += 1


def pads(t0, t1, chords, gain=0.4, trem=None, low=False):
    n = len(chords)
    for i, ch in enumerate(chords):
        a = t0 + (t1 - t0) * i / n
        b = t0 + (t1 - t0) * (i + 1) / n
        tri, root = CH[ch]
        fs = [F(m - (12 if low else 0)) for m in tri] + [F(root)]
        add("pad", I.pad(fs, b - a, gain, rr(), att=0.6, rel=0.8, trem=trem), a)


def lutearp(t0, t1, chords, gain=0.25):
    n = len(chords)
    for i, ch in enumerate(chords):
        a = t0 + (t1 - t0) * i / n
        b = t0 + (t1 - t0) * (i + 1) / n
        tri, _ = CH[ch]
        for k, tm in enumerate(np.arange(a, b, B / 2)):
            add("pluck", I.pluck(F(tri[k % 3] + 12 * (k % 6 >= 3)), gain, rr(), dur=0.8, bright=0.5), tm, 0.25 if k % 2 else -0.25)


def fanfare(t, root=62, vel=0.8):
    for k, (dm, beat, d) in enumerate(((0, 0, 0.5), (0, 0.5, 0.5), (4, 1, 0.5), (7, 1.5, 1.5), (12, 3, 2.5))):
        for j, iv in enumerate((0, 4, 7) if k == 4 else (0,)):
            add("brass", I.brass(F(root + dm + iv), d * B, vel, rr(), "trumpet" if False else "stab", scoop=-8), t + beat * B, (j - 1) * 0.3)
    add("perc", I.timpani(F(root - 24), vel, rr()), t)
    add("perc", I.timpani(F(root - 24), vel, rr()), t + 3 * B)


MEL_A = [[(0, 74, 1), (1, 76, 0.5), (1.5, 77, 0.5), (2, 76, 1)], [(0, 74, 1), (1, 72, 1), (2, 72, 1)],
         [(0, 69, 1), (1, 72, 0.5), (1.5, 74, 0.5), (2, 76, 1)], [(0, 73, 2), (2, 76, 1)]]
MEL_B = [[(0, 81, 1), (1, 79, 1), (2, 77, 1)], [(0, 76, 2), (2, 72, 1)], [(0, 74, 1), (1, 77, 1), (2, 81, 1)], [(0, 79, 3)]]
DOR = ["Dm", "C", "F", "A"]
# gancho: misterio en el salón (el final repite este colchón para el bucle)
pads(0.0, fr(309), ["Dm", "Bb", "Gm", "A"], 0.35, trem=TR(4.5))
lutearp(0.0, fr(309), ["Dm", "Bb", "Gm", "A"], 0.18)
# el joven rey: gallarda
galliard(fr(309), fr(538), DOR, 1.0, mel=MEL_A, bright=0.65)
galliard(fr(538), fr(814), ["Dm", "Gm", "C", "A"], 0.8, drum=False, mel=MEL_A, pad_=True)
# Roma: tensión
pads(fr(814), fr(965), ["Gm", "Dm", "Bb", "A"], 0.4, trem=TR(3), low=True)
# la ruptura: fanfarria y nueva iglesia
fanfare(fr(1019), 62, 0.8)
galliard(fr(1072), fr(1314), ["D", "G", "D", "A"], 0.95, mel=MEL_B, bright=0.7)
# las esposas
galliard(fr(1314), fr(1469), DOR, 0.8, mel=MEL_A)
pads(fr(1469), fr(1573), ["Dm", "Gm"], 0.4, trem=TR(2), low=True)
galliard(fr(1573), fr(1694), ["F", "C", "Dm", "A"], 0.85, mel=MEL_B)
pads(fr(1694), fr(1759), ["Dm", "Bb"], 0.35, low=True)
galliard(fr(1759), fr(2044), ["F", "C", "Bb", "C"], 0.8, drum=True, mel=MEL_B, bright=0.75)
galliard(fr(2044), fr(2101), DOR, 0.75, mel=MEL_A)
pads(fr(2101), fr(2164), ["Dm", "Gm"], 0.4, trem=TR(2), low=True)
galliard(fr(2164), fr(2269), ["F", "C", "Dm", "A"], 0.7, drum=False, pad_=True, mel=MEL_A)
# el truco: ritmo marcado
galliard(fr(2269), fr(2516), DOR, 0.95, mel=None, bright=0.7)
# el final irónico
pads(fr(2516), fr(2773), ["Dm", "Bb", "Gm", "A"], 0.4, trem=TR(3.5))
lutearp(fr(2773), fr(2884), ["Dm", "Bb", "C", "A"], 0.22)
fanfare(fr(2884), 62, 1.0)
galliard(fr(2922), fr(3097), ["D", "G", "D", "A"], 1.0, mel=MEL_B, pad_=True, bright=0.7)
galliard(fr(3097), fr(3326), ["Dm", "C", "F", "D"], 0.85, mel=MEL_A)
galliard(fr(3326), fr(3505), ["F", "C", "Dm", "A"], 0.75, mel=MEL_B)
# cierre: vuelve el colchón del principio
pads(fr(3505), fr(TOTAL), ["Dm", "Bb", "Gm", "A"], 0.35, trem=TR(4.5))
lutearp(fr(3505), fr(TOTAL), ["Dm", "Bb", "Gm", "A"], 0.18)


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
