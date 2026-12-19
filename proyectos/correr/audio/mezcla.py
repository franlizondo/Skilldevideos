# Sonido del video «Qué le pasa a tu cuerpo cuando corres»: música original + efectos sintetizados + voz, a -14 LUFS.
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
    whoosh(a, 0.22, 0.04, -26, 700, 3800, name="corte" if a == SHOT_A[1] else "")
for w in WHIPS:
    whip(w)
for f in PUNCH:
    thump(f, -25, 62, "punch")
for f, a in TL["shakes"]:
    if a >= 20:
        boom(f - 4, -11, "golpe de sello")
        thump(f - 4, -14, 70, "sello")

# ---------------------------------------------------------------- efectos sobrios
def wind(f0, f1, lu=-28, name="viento frío"):
    d = (fr(f1) - fr(f0))
    t = tt(d)
    x = lp(rr().standard_normal(len(t)), 700) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.11 * t) ** 2)
    ev(f0, fades(st(x), 0.6, 0.6), lu, send=0.1, name=name)


def waves(f0, f1, lu=-29, name="mar"):
    d = (fr(f1) - fr(f0))
    t = tt(d)
    x = lp(rr().standard_normal(len(t)), 1100) * (0.35 + 0.65 * np.sin(2 * np.pi * 0.16 * t) ** 4)
    ev(f0, fades(st(x), 0.5, 0.5), lu, send=0.1, name=name)


def flap(f, n=6, lu=-24, name="bandera al viento"):
    for k in range(n):
        ev(f + k * 5, G.whoosh(0.18, rr(), 0.04, 600, 3000, 0.6, 0.1, 0.2), lu - (k % 2) * 2, name=name if k == 0 else "")


def page(f, lu=-22, name="hoja"):
    ev(f, G.whoosh(0.25, rr(), 0.05, 1500, 6000, 0.6, 0.1, 0.2), lu, name=name)


def coins(f, n=6, lu=-21, name="monedas"):
    for k in range(n):
        ev(f + k * 2 + (k % 3), G.clink(rr(), 2600 + 500 * (k % 4), 0.18), lu - (k % 3), ((k % 5) - 2) * 0.25, name=name if k == 0 else "")


def quill(f0, f1, lu=-27, name="pluma que escribe"):
    for k in range(int((f1 - f0) / 3)):
        ev(f0 + 3 * k, G.whoosh(0.08, rr(), 0.02, 3000, 9000, 0.6, 0.1, 0.2), lu - (k % 2) * 3, name=name if k == 0 else "")


def drip(f0, f1, lu=-30, name="gotas en la cloaca"):
    k = 0
    f = f0
    while f < f1:
        bloop(f, lu - (k % 3) * 2, 0.0, 700 + 300 * (k % 4), name if k == 0 else "")
        f += 22 + (k * 7) % 25
        k += 1


def tunnel_bed(f0, f1, lu=-31, name="eco de la cloaca"):
    bed(f0, f1, lu, 60, 400, name)


# ---------------------------------------------------------------- efectos por escena (según el plano)
def heartbeat(f, lu=-17, name="latido"):
    thump(f, lu, 48, name)
    thump(f + 7, lu - 4, 44, "")


def breath(f0, f1, rate=0.9, lu=-27, name="respiración"):
    d = fr(f1) - fr(f0)
    t = tt(d)
    env = np.maximum(0, np.sin(2 * np.pi * rate * t)) ** 2
    x = bp(rr().standard_normal(len(t)), 500, 2600, 1) * env
    ev(f0, fades(st(x), 0.2, 0.3), lu, send=0.05, name=name)


def steps(f0, f1, per=9, lu=-29, name="pasos"):
    k = 0
    while f0 + k * per < f1 - 3:
        thump(f0 + k * per, lu - (k % 2) * 2, 95, name if k == 0 else "")
        k += 1


IMGS = TL["imgs"]
SB = TL["shotsb"]
RUN = {"START": 12, "STREET": 9, "FAST": 5, "JOG": 11, "TIRED": 14, "SLOW": 18, "ADAPT": 9, "OVERUSE": 7, "SPLITM": 9, "SPLITH": 9, "SPLITL": 9, "SPLITCALM": 9, "KNEEHIT": 11}
for a, b, img in zip(SHOT_A, SB, IMGS):
    if img in RUN:
        steps(a + (20 if img == "START" else 0), b, RUN[img], -30 if img.startswith("SPLIT") else -28)
    if img in ("LUNGS", "SPLITL"):
        breath(a, b, 0.9, -26)
    if img == "LUNGSCALM":
        breath(a, b, 0.4, -29, "respiración tranquila")
    if img in ("ATP", "CELLPAY"):
        for k in range(0, b - a - 10, 16):
            coins(a + k, 2, -27, "monedas" if k == 0 else "")
    if img == "GLYCO":
        coins(a + 20, 6, -24, "se rompe el glucógeno")
    if img in ("CARD1", "CARD2", "CARD3", "CARD4", "CARD5", "CARD6"):
        ping(a + 4, 79, -18, 0.0, "mito")
        ping(a + 10, 86, -21, 0.0, "")
    if img in ("BRAINJOY", "HAPPY", "BRAINCLEAR", "MEDAL"):
        for k in range(3):
            sparkle(a + 10 + k * 20, -24)
    if img in ("STOPWATCH", "STOPWATCH5", "COUCH"):
        for k in range(0, b - a, 15):
            tick(a + k, (k // 15) % 2 == 0, -27)
    if img == "ENGINE":
        engine(a, b, -24, 60, 75, 0.0, "motor que arranca en frío")
    if img == "SWIM":
        bubbles_(a, b, -27)
    if img in ("PRESQ", "BRAINQ", "KNEEBAD"):
        sweep(a + 6, 1.0, 600, 900, -26, "duda")
    if img in ("CHATTER", "BOARD", "SPORTS", "LEVELS", "NOREL"):
        for k in range(4):
            pop(a + 8 + k * 8, -24, "aparecen" if k == 0 else "")
    if img == "FINISH":
        sweep(a + 30, 1.2, 500, 300, -24, "frena")
    if img == "STAMPTOOL":
        for k in range(0, b - a - 6, 40):
            thump(a + k + 6, -24, 80, "sellito")
# latidos: los mismos cuadros que los sacudones chicos del corazón
for f, amp in TL["shakes"]:
    if amp < 20:
        heartbeat(f, -18 if amp >= 5 else -22)
# barras de la revisión y cifras
for i in (620, 631, 645):
    pop(wf(i), -18, "barra")
for i in (1313, 1325):
    sweep(wf(i), 0.9, 700, 300, -22, "baja el riesgo")
ping(wf(1341), 84, -18, 0.0, "+3 años")
ping(wf(1465), 91, -16, 0.0, "logo")


# banda.wav se arma con ffmpeg (no está en git: pesa >100 MB): innovation.mp3 (-0.5 dB) + exploration.mp3 (+6.1 dB) + investigate.mp3 (+5.1 dB) + innovation.mp3 + inspire.mp3, acrossfade d=4.
# pista de fondo de la biblioteca de Clippie («Innovation», «Exploration Time», «Investigate» e «Inspire», sin aviso de copyright), encadenadas con fundidos.
# Liviana y curiosa: acompaña el viaje por el cuerpo y los mitos.
import subprocess
_raw = subprocess.run(["ffmpeg", "-v", "error", "-i", os.path.join(HERE, "musica", "banda.wav"), "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout
trk = np.frombuffer(_raw, np.float32).astype(np.float64).reshape(-1, 2).T
music = np.zeros((2, N))
m = min(N, trk.shape[1])
music[:, :m] = trk[:, :m]
music = fades(music, 0.4, 2.5)

# música: 12 LU por debajo de la voz y 3 dB más abajo mientras se habla
music *= dbg(V_REF - 12 - integrated(music))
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
