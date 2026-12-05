# Sonido del short «El secuestro de Fangio»: música original + efectos sintetizados + voz, a -14 LUFS.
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
TOTAL = 3240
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


SCN = [0, 92, 162, 280, 437, 640, 736, 908, 1097, 1159, 1261, 1355, 1484, 1539, 1660, 1795, 1923, 2033, 2159, 2275, 2362, 2567, 2663, 2746,
       2831, 2953, 3047, 3095]
ENT = ["cut", "cut", "whip", "whip", "whip", "whip", "whip", "whip", "cut", "whip", "whip", "cut", "cut", "cut", "zoom", "cut", "whip", "whip",
       "cut", "cut", "whip", "whip", "cut", "cut", "zoom", "whip", "cut", "whip"]
for f, e in zip(SCN, ENT):
    if e == "whip":
        whip(f)
    elif e == "zoom":
        zin(f)
    elif f > 0:
        whoosh(f, 0.3, 0.05, -16, 500, 3000, name="corte")
# cortes internos
for f in (339, 532, 879, 968, 1196, 1420, 1840, 1868, 2238 - 2000 + 0):
    pass
for f in (339, 532, 879, 968, 1196, 1420, 1840, 1868, 238):
    whoosh(f, 0.3, 0.05, -16, 500, 3000, name="corte interno")

# 1 · el auto a toda velocidad; la mano apaga la imagen
engine(0, 86, -14, 140, 190, name="motor de carrera")
crowd(0, 86, -27)
whoosh(66, 0.5, 0.4, -15, 300, 2400, name="entra la mano")
tvoff(82)
thump(82, -12, 60, "")
# 2-3 · silueta, casco, el apretón
thump(92, -9, 50, "aparece la silueta")
pop(100, -14, "signo de pregunta")
thump(136, -13, 60, "argentino")
bed(162, 238, -30, 100, 500, "zumbido del foco")
thump(212, -12, 55, "secuestro")
ping(238, 79, -16, name="el apretón")
thump(253, -13, 60, "terminó")
# 4 · Fangio y las copas
ping(291, 84, -16, name="Fangio")
for k, a in enumerate([359, 369, 379, 389, 399]):
    ping(a, 84 + [0, 2, 4, 7, 9][k], -15, (k - 2) * 0.3, "copa" if k == 0 else "")
    ev(a + 4, G.clink(rr(), 3600, 0.2), -22, (k - 2) * 0.3)
thump(408, -12, 60, "Fórmula 1")
# 5 · 1957, la carrera y el podio
engine(437, 532, -17, 120, 200, name="motor 1957")
crowd(437, 640, -26)
passby(445, -14)
ev(500, G.whoosh(0.3, rr(), 0.15, 600, 3000, 0.8, 0.2, 0.2), -20, name="bandera a cuadros")
sea(532, 640, -30)
thump(581, -14, 60, "Batista")
ev(604, G.clink(rr(), 2400, 0.4), -17, name="la copa")
ev(620, I.cymbal(0.5, rr(), dur=1.4), -18, name="levanta la copa")
whoosh(620, 0.9, 0.6, -15, 200, 2000, name="zoom out al Malecón")
# 6 · vuelve a La Habana
bed(640, 700, -20, 150, 1400, "avión")
crowd(660, 736, -27)
passby(670, -16, 0.6, -0.6)
passby(700, -16)
# 7 · guerra en la sierra
sea(736, 760, -34)
bed(736, 879, -30, 80, 400, "viento de la sierra")
ev(736, fades(st(bp(rr().standard_normal(ns(4.7)), 600, 5000, 1) * (rr().random(ns(4.7)) > 0.995) * 3), 0.2, 0.3), -26, name="fogata")
thump(771, -9, 45, "guerra")
for k in range(3):
    thump(780 + k * 22, -24, 40, "truenos lejanos" if k == 0 else "")
thump(887, -11, 55, "Batista")
ev(887, I.cymbal(0.5, rr(), dur=1.4), -20)
# 8-9 · la noche en el hotel
bed(908, 968, -31, 150, 900, "noche")
ev(968, G.babble(4.0, rr(), 200, 1.0), -29, name="charla del lobby")
slowmo(1018, 1.5)
thump(1053, -10, 50, "Fangio se da vuelta")
ev(1075, G.clink(rr(), 900, 0.1), -14, name="pistola")
thump(1075, -13, 70, "")
bed(1097, 1159, -32, 100, 400, "silencio tenso")
thump(1133, -12, 55, "acompañar")
creak_car_door(1145)
# 10 · el auto se va; los diarios
engine(1159, 1196, -19, 80, 140, name="el auto arranca")
for k in range(9):
    ev(1196 + k * 5, G.whoosh(0.3, rr(), 0.1, 1000, 5000, 0.8, 0.2, 0.2), -18, ((k % 3) - 1) * 0.5, name="diarios" if k == 0 else "")
    pop(1200 + k * 5, -22)
thump(1240, -11, 60, "lo lograron")
# 11-14 · el trato amable
ev(1318, G.whoosh(0.3, rr(), 0.1, 600, 3000, 0.8, 0.2, 0.2), -18, name="venda")
thump(1336, -11, 60, "¡no!")
for k in range(3):
    ping(1373 + k * 7, 81 + k * 3, -16, (k - 1) * 0.5, "tres casas" if k == 0 else "")
ev(1434, hp(rr().standard_normal(ns(0.7)), 2500) * (0.4 + 0.6 * np.abs(np.sin(2 * np.pi * 6 * tt(0.7)))), -24, name="lapicera")
pop(1484, -15, "la radio")
static(1500, 1539, -28)
ev(1507, G.clink(rr(), 1500, 0.06), -20, name="perilla")
thump(1585, -15, 60, "Faustino Pérez")
for k in range(5):
    ev(1545 + k * 7, G.clink(rr(), 700, 0.07), -20, 0.4 - k * 0.1, name="pasos" if k == 0 else "")
thump(1629, -11, 60, "el apretón")
ping(1629, 86, -16)
# 15-16 · la carrera y la tragedia
static(1640, 1672, -26, "estática al entrar en la radio")
engine(1660, 1795, -15, 150, 200, name="motores de la carrera")
crowd(1660, 1795, -26)
for f_ in (1680, 1712, 1740):
    passby(f_, -16)
thump(1772, -11, 45, "tragedia")
engine(1795, 1840, -15, 190, 230, name="el auto se descontrola")
ev(1810, G.creak(0.8, rr(), 1400, 800, G.WOOD, rough=0.4), -16, name="derrape")
slowmo(1838, 1.2)
ev(1846, I.glock(F(96), 0.8, rr(), dur=1.2), -18, name="brillo del aceite")
thump(1879, -7, 45, "¡choque! (sin ver)")
ev(1879, I.cymbal(0.5, rr(), dur=1.6), -17)
flag(1868, 1923, -20)
ev(1884, G.babble(1.4, rr(), 260, 1.0), -24, name="gente que corre (lejos)")
# 17 · tal vez le salvó la vida
static(1923, 2033, -32, "la radio")
ping(2003, 81, -15, name="salvó la vida")
# 18-21 · la liberación
bed(2033, 2159, -32, 150, 900, "noche")
engine(2033, 2150, -24, 70, 110, name="el auto busca")
ev(2062, I.glock(F(79), 0.8, rr(), dur=2.0), -19, name="campana de iglesia")
ping(2120, 86, -15, name="embajada")
flag(2110, 2159, -27)
engine(2159, 2190, -21, 110, 60, name="el auto llega")
creak_car_door(2200)
thump(2193, -14, 60, "sano")
ev(2275, G.babble(2.9, rr(), 160, 1.0), -27, name="periodistas")
for k in [2280, 2290, 2299, 2312, 2326, 2343, 2350]:
    flash(k, ((k * 13) % 7 - 3) / 4)
thump(2343, -14, 60, "bien")
bed(2362, 2567, -33, 150, 900, "noche")
engine(2362, 2567, -30, 60, 62, name="motor en marcha")
ping(2472, 84, -17, name="revolución")
ev(2528, I.glock(F(91), 0.8, rr(), dur=1.6), -15, name="invitado de honor")
# 22-25 · el final increíble
slowmo(2567, 1.0)
bed(2580, 2650, -22, 150, 1400, "avión")
sea(2567, 2746, -31)
thump(2621, -14, 60, "Cuba")
ping(2692, 84, -16, name="el abrazo")
ev(2751, I.glock(F(88), 0.8, rr(), dur=1.8), -16, name="brillo de la placa")
sea(2831, 2953, -31)
for k in range(3):
    ev(2891 + k * 2, G.clink(rr(), 3800 + 300 * k, 0.3), -15, (k - 1) * 0.4, name="¡salud!" if k == 0 else "")
# 26-28 · cierre
pop(3002, -14, "comentario")
pop(3050, -14, "botón de seguir")
for m in [57, 60, 64, 69]:
    ev(3066, I.brass(F(m), 0.25, 0.8, rr(), "stab", scoop=-12), -17, (m - 62) / 20, name="El Club del Dato" if m == 57 else "")
ev(3066, I.cymbal(0.4, rr(), dur=1.4), -18)
ev(3095, G.whoosh(3.0, rr(), 2.8, 250, 2600, 1.0, 0.05, 0.15), -15, name="zoom out al auto")
engine(3110, TOTAL, -16, 135, 140, name="motor (empalma con el principio)", fade=0.6)
crowd(3150, TOTAL, -28)

valley = make_ir(1.0, 5, pre=0.01, hf=1.5)
sfx += 0.5 * convolve_st(rev_send, valley)
sfx = hp(sfx, 30, 2)


# ================================================================ música: montuno caribeño en la menor; misterio en los giros
B = 0.5  # negra (120 bpm)
mus = {k: np.zeros((2, N)) for k in ["bass", "pluck", "vibes", "glock", "pad", "brush", "brass", "perc"]}
CH = {"Am": ([57, 60, 64], 33), "F": ([57, 60, 65], 29), "Dm": ([57, 62, 65], 38), "E": ([56, 59, 64], 28), "C": ([55, 60, 64], 36),
      "G": ([55, 59, 62], 31), "E7": ([56, 62, 64], 28)}


def add(trk, x, t, p=0.0, g=1.0):
    place(mus[trk], pan(x, p) if np.ndim(x) == 1 else x, t, g)


CLAVE = [0, 0.75, 1.5, 2.5, 3.0]  # 3-2 en negras de un compás de 2x(2/2) comprimido a 4 negras


def montuno(t0, t1, chords, vel=1.0, clave=True, vib=None):
    t = t0
    bar = 0
    while t < t1 - 1e-6:
        tri, root = CH[chords[bar % len(chords)]]
        # bajo tumbao: anticipado en el 2-y y el 4
        for beat, nm, v in [(1.5, root, 0.9), (3.0, root + 7, 0.75)]:
            if t + beat * B < t1:
                add("bass", I.pluck(F(nm), v * vel, rr(), dur=0.6), t + beat * B, -0.05)
        # montuno de tres (corcheas sincopadas)
        for e, on in enumerate([1, 0, 1, 1, 0, 1, 1, 0]):
            if on and t + e * B / 2 < t1:
                nm = tri[e % 3] + (12 if e in (3, 6) else 0)
                add("pluck", I.pluck(F(nm), 0.4 * vel, rr(), dur=0.35, bright=0.7), t + e * B / 2, 0.35 if e % 2 else -0.25)
        if clave:
            for c in CLAVE:
                if t + c * B < t1:
                    add("perc", G.clink(rr(), 2500, 0.05), t + c * B, 0.2)
            for e in range(8):
                if t + e * B / 2 < t1:
                    add("brush", I.brush(0.35 if e % 2 else 0.2, rr(), dur=0.15), t + e * B / 2, -0.2)
        if vib:
            for (beat, m) in vib:
                if t + beat * B < t1:
                    add("vibes", I.vibes(F(m), 0.55 * vel, rr(), dur=1.2, damp=0.8), t + beat * B, -0.2)
        t += 4 * B
        bar += 1


def pads(t0, t1, chords, gain=0.4):
    n = len(chords)
    for i, ch in enumerate(chords):
        a = t0 + (t1 - t0) * i / n
        b = t0 + (t1 - t0) * (i + 1) / n
        tri, root = CH[ch]
        add("pad", I.pad([F(m) for m in tri] + [F(root + 12)], b - a, gain, rr(), att=0.4, rel=0.5), a)


def pulse(t0, t1, root=33):
    for tm in np.arange(t0, t1, 2 * B):
        add("bass", I.pluck(F(root), 0.8, rr(), dur=1.0), tm)


# gancho: suspenso
pads(0.0, fr(280), ["Am", "F", "Dm", "E"], 0.35)
pulse(0.0, fr(280))
for m in [45, 52, 57, 64]:
    add("brass", I.brass(F(m), 0.3, 0.8, rr(), "stab", scoop=-12), fr(92), (m - 55) / 20)
# el campeón: montuno alegre
montuno(fr(280), fr(736), ["Am", "Dm", "E", "Am"], vib=[(0, 76), (1.5, 74), (2, 72), (3, 71)])
for m in [57, 60, 64]:
    add("brass", I.brass(F(m + 12), 0.3, 0.8, rr(), "stab", scoop=-12), fr(620), 0)
# el secuestro: misterio
pads(fr(736), fr(1261), ["Am", "F", "Dm", "E", "Am", "E7"], 0.45)
pulse(fr(736), fr(1261))
for tm in np.arange(fr(908), fr(1097), B):
    add("perc", I.snare(0.12, rr(), dur=0.08), tm + B / 2, 0.1)
for tm, vv in I.snare_roll(fr(1220), fr(1240), 0.1, 0.4, rr()):
    add("perc", I.snare(vv, rr(), dur=0.14, buzz=True), tm, 0.05)
# el giro: amable
montuno(fr(1261), fr(1660), ["C", "G", "Am", "F"], vel=0.7, clave=False, vib=[(0, 79), (2, 76)])
# la carrera y la tragedia
montuno(fr(1660), fr(1772), ["Am", "E"], vel=0.9)
pads(fr(1772), fr(2033), ["Dm", "Am", "E"], 0.5)
pulse(fr(1772), fr(2033), 28)
for m in [40, 47, 52, 56]:
    add("brass", I.brass(F(m), 0.35, 0.85, rr(), "stab", scoop=-12), fr(1879), (m - 50) / 20)
# la liberación y la promesa
pads(fr(2033), fr(2567), ["F", "C", "G", "Am", "F", "G"], 0.45)
for k, tm in enumerate(np.arange(fr(2362), fr(2567), B)):
    m = [72, 76, 79, 84, 79, 76][k % 6] + [0, -3, 2, -1][(k // 6) % 4]
    add("glock", I.musicbox(F(m), 0.45, rr(), dur=1.2), tm, 0.2 if k % 2 else -0.2)
# final increíble: montuno en do mayor
montuno(fr(2567), fr(2953), ["C", "G", "Am", "F"], vib=[(0, 79), (1.5, 76), (2, 77), (3, 84)])
pads(fr(2953), fr(3095), ["F", "G"], 0.4)
montuno(fr(3095), fr(TOTAL), ["Am", "F"], vel=0.6, clave=False)
pulse(fr(3095), fr(TOTAL))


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
