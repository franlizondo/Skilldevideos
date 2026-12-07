# Sonido del short «Fernando, el perro de Resistencia»: música original + efectos sintetizados + voz, a -14 LUFS.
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
TOTAL = 2760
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


SCN = [0, 82, 145, 200, 251, 316, 386, 503, 568, 629, 675, 761, 864, 922, 986, 1100, 1175, 1231, 1302, 1391, 1490, 1564, 1643, 1741,
       1796, 1887, 1969, 2033, 2156, 2224, 2309, 2428, 2517, 2585]
ENT = ["cut", "whip", "cut", "cut", "whip", "cut", "cut", "whip", "cut", "cut", "whip", "whip", "cut", "whip", "cut", "whip", "zoom", "cut",
       "whip", "cut", "whip", "cut", "whip", "cut", "whip", "cut", "cut", "cut", "whip", "cut", "whip", "whip", "cut", "whip"]
assert len(SCN) == len(ENT)
for f, e in zip(SCN, ENT):
    if f in (1796, 1887, 1969, 2033):
        continue  # la despedida: sin golpes de transición
    if e == "whip":
        whip(f)
    elif e == "zoom":
        zin(f)
    elif f > 0:
        whoosh(f, 0.3, 0.05, -17, 500, 3000, name="corte")
whoosh(530, 0.3, 0.05, -17, 500, 3000, name="corte interno")

# 1 · el gancho: la plaza con flores
crowd(0, 145, -32, "murmullo de la plaza (empalma con el final)")
birds(0, 145, -30)
ping(52, 76, -17, name="funeral")
ping(97, 81, -15, name="un perro de la calle")
bark(100, -21, 0.2)
crowd(145, 200, -32, "gente con flores")
ev(176, G.whoosh(0.4, rr(), 0.2, 600, 3000, 0.8, 0.2, 0.2), -24, name="deja las flores")
bed(200, 251, -32, 150, 700, "atardecer")
# 2 · la tormenta de Nochebuena
rain(251, 316, -28, "lluvia suave")
for k in range(3):
    ev(258 + k * 10, I.glock(F(84 + 3 * k), 0.4, rr(), dur=1.2), -22, (k - 1) * 0.4, name="guirnalda" if k == 0 else "")
rain(316, 503, -21, "tormenta")
thunder(324, -7)
thunder(362, -14, "otro trueno")
for k in range(12):
    ev(400 + k * 9, G.clink(rr(), 700, 0.04), -30, 0.1, name="patitas en el agua" if k == 0 else "")
ping(442, 79, -18, name="perrito blanco")
rain(503, 530, -22)
ev(505, G.creak(0.6, rr(), 120, 200, G.WOOD, rough=0.2), -18, name="se abre la puerta")
crowd(530, 761, -30, "el bar")
rain(530, 761, -36, "lluvia afuera (amortiguada)")
splash(533, -13)
clinks(580, 3, -22)
pop(590, -17, "signo de pregunta")
ping(644, 84, -14, name="Fernando")
ev(700, G.clink(rr(), 1800, 0.2), -18, name="el plato")
ping(734, 88, -16, name="para siempre")
# 3 · el bohemio
crowd(761, 864, -31, "la calle de día")
birds(761, 922, -30)
for f_ in (797, 830, 856):
    pop(f_, -21, "saludo")
crowd(864, 922, -29, "vereda del bar")
clinks(880, 2, -23)
crowd(922, 986, -29, "la fiesta")
ev(922, G.applause(1.4, rr(), people=14), -27, name="fiesta")
crowd(986, 1100, -31, "el bar de los artistas")
ping(1011, 79, -18, name="músicos")
ping(1038, 83, -18, name="artistas")
ping(1070, 86, -18, name="políticos")
ping(1133, 91, -15, name="el oído")
sour(1196, -12)
sour(1206, -16, "")
thump(1231, -14, 60, "Fernando ofendido")
for k in range(5):
    ev(1258 + k * 8, G.clink(rr(), 900, 0.05), -24, -0.2 * k, name="se va" if k == 0 else "")
sweep(1275, 0.5, 600, 400, -19, "los músicos se miran")
# 4 · el perro civilizado
birds(1302, 1643, -31)
crowd(1302, 1564, -32, "la fila")
for k, f_ in enumerate((1312, 1340, 1366, 1420, 1470)):
    bark(f_, -22, (k % 3 - 1) * 0.5, 480 + 60 * k)
ping(1409, 79, -16, name="solo")
pop(1493, -15, "el veterinario se sorprende")
ev(1505, G.clink(rr(), 1500, 0.12), -18, name="hebilla del collar")
ev(1520, I.glock(F(96), 0.8, rr(), dur=1.8), -13, name="la chapita brilla")
ev(1590, G.applause(3.0, rr(), people=30), -19, name="aplausos")
ev(1598, I.cymbal(0.3, rr(), dur=1.2), -20)
crowd(1643, 1796, -30, "el bar")
ev(1690, G.babble(1.2, rr(), 140, 1.1), -20, name="el señor se burla")
slowmo(1738, 1.4, -16)
for k in range(4):
    ev(1758 + k * 10, G.clink(rr(), 900, 0.05), -24, -0.2 * k, name="se va con dignidad" if k == 0 else "")
# 5 · la despedida (sin mostrar nada)
bed(1796, 2033, -31, 100, 500, "viento del atardecer")
birds(1796, 1887, -33)
car_far(1900, 1952, -26)
ev(1948, G.whoosh(1.4, rr(), 1.2, 200, 1500, 1.0, 0.3, 0.1), -20, name="destello")
slowmo(1940, 1.6, -17)
ev(1970, I.glock(F(69), 0.6, rr(), dur=3.0), -18, name="campana")
crowd(2033, 2156, -33, "el entierro (silencio)")
# 6 · la leyenda
birds(2156, 2428, -29)
ping(2170, 84, -15, name="dos")
ping(2179, 88, -16, name="monumentos")
ev(2235, G.babble(1.6, rr(), 300, 0.7), -27, name="chicos")
ev(2252, I.glock(F(93), 0.7, rr(), dur=1.4), -18, name="brillo del bronce")
ev(2352, I.glock(F(88), 0.7, rr(), dur=2.0), -15, name="Callejero")
pop(2462, -16, "Fernando")
pop(2504, -14, "comentarios")
bark(2470, -20, 0.3, 560)
pop(2537, -14, "botón de seguir")
for m in [57, 60, 64, 69]:
    ev(2554, I.brass(F(m), 0.25, 0.8, rr(), "stab", scoop=-12), -17, (m - 62) / 20, name="El Club del Dato" if m == 57 else "")
ev(2554, I.cymbal(0.4, rr(), dur=1.4), -18)
ev(2585, G.whoosh(5.5, rr(), 5.2, 250, 2600, 1.0, 0.05, 0.15), -18, name="zoom a la estatua (empalma con el principio)")
crowd(2600, TOTAL, -32, "murmullo de la plaza")
birds(2600, TOTAL, -30)

valley = make_ir(1.0, 5, pre=0.01, hf=1.5)
sfx += 0.5 * convolve_st(rev_send, valley)
sfx = hp(sfx, 30, 2)


# ================================================================ música: vals criollo nostálgico (guitarra + "bandoneón" de pad)
B = 60 / 88  # negra a 88 bpm, compás de 3/4
mus = {k: np.zeros((2, N)) for k in ["bass", "pluck", "vibes", "glock", "pad", "brush", "brass", "perc"]}
CH = {"Am": ([57, 60, 64], 45), "Dm": ([57, 62, 65], 38), "E7": ([56, 62, 64], 40), "F": ([57, 60, 65], 41), "C": ([55, 60, 64], 36),
      "G": ([55, 59, 62], 43), "G7": ([53, 59, 62], 43), "Em": ([55, 59, 64], 40)}


def add(trk, x, t, p=0.0, g=1.0):
    place(mus[trk], pan(x, p) if np.ndim(x) == 1 else x, t, g)


def waltz(t0, t1, chords, vel=1.0, band=True, brush=False, mel=None, bright=0.5):
    t = t0
    bar = 0
    while t < t1 - 1e-6:
        tri, root = CH[chords[bar % len(chords)]]
        if t < t1:
            add("bass", I.pluck(F(root), 0.8 * vel, rr(), dur=1.4, bright=0.25), t, -0.05)
        for beat in (1, 2):
            if t + beat * B < t1:
                for j, m in enumerate(tri):
                    add("pluck", I.pluck(F(m), 0.25 * vel, rr(), dur=0.5, bright=bright), t + beat * B + j * 0.012, 0.3)
        if band:
            add("pad", I.pad([F(m) for m in tri] + [F(root + 12)], min(3 * B, t1 - t), 0.3 * vel, rr(), att=0.15, rel=0.3, trem=TR(5.5)), t, -0.2)
        if brush:
            for beat in range(3):
                if t + beat * B < t1:
                    add("brush", I.brush(0.35 if beat else 0.2, rr(), dur=0.2), t + beat * B, -0.2)
        if mel:
            for (beat, m) in mel[bar % len(mel)]:
                if t + beat * B < t1:
                    add("vibes", I.vibes(F(m), 0.5 * vel, rr(), dur=1.6, damp=0.7), t + beat * B, 0.15)
        t += 3 * B
        bar += 1


def pads(t0, t1, chords, gain=0.4, trem=None):
    n = len(chords)
    for i, ch in enumerate(chords):
        a = t0 + (t1 - t0) * i / n
        b = t0 + (t1 - t0) * (i + 1) / n
        tri, root = CH[ch]
        add("pad", I.pad([F(m) for m in tri] + [F(root + 12)], b - a, gain, rr(), att=0.6, rel=0.8, trem=trem), a)


def mbox(t0, t1, notes, step=B, gain=0.4):
    for k, tm in enumerate(np.arange(t0, t1, step)):
        add("glock", I.musicbox(F(notes[k % len(notes)]), gain, rr(), dur=1.6), tm, 0.2 if k % 2 else -0.2)


TR = lambda hz: (lambda t: 1 + 0.12 * np.sin(2 * np.pi * hz * t))
MEL_SAD = [[(0, 76), (2, 74)], [(0, 72), (2, 71)], [(0, 69)], [(0, 71), (2, 68)]]
MEL_HAPPY = [[(0, 76), (1, 79), (2, 77)], [(0, 76), (2, 72)], [(0, 74), (1, 77), (2, 76)], [(0, 74), (2, 71)]]
# gancho: vals triste (sin percusión) — el final repite este colchón para el bucle
waltz(0.0, fr(251), ["Am", "F", "C", "E7"], vel=0.7, mel=MEL_SAD)
# la tormenta: misterio
pads(fr(251), fr(629), ["Am", "Dm", "Am", "E7"], 0.35)
mbox(fr(251), fr(316), [81, 84, 88, 84], B / 2, 0.25)
# el bar: calidez
waltz(fr(629), fr(761), ["C", "Am", "F", "G7"], vel=0.75, mel=MEL_HAPPY)
# el bohemio: vals alegre con escobillas
waltz(fr(761), fr(1196), ["C", "G7", "C", "F", "C", "Am", "Dm", "G7"], vel=0.95, brush=True, mel=MEL_HAPPY, bright=0.7)
# desafina: la música se corta un momento
waltz(fr(1231), fr(1302), ["Am", "E7"], vel=0.5, band=False)
# el perro civilizado: vals alegre
waltz(fr(1302), fr(1643), ["F", "C", "G7", "C"], vel=0.9, brush=True, mel=MEL_HAPPY, bright=0.7)
for m in [60, 64, 67, 72]:
    add("brass", I.brass(F(m), 0.3, 0.7, rr(), "stab", scoop=-12), fr(1598), (m - 66) / 20)
waltz(fr(1643), fr(1796), ["Am", "Dm", "E7", "Am"], vel=0.6, band=True)
# la despedida: pads y caja de música
pads(fr(1796), fr(1945), ["Am", "F", "Dm", "E7"], 0.4, trem=TR(4.5))
mbox(fr(1800), fr(1940), [76, 74, 72, 71, 69, 71, 72, 74], B, 0.3)
pads(fr(1975), fr(2156), ["F", "C", "Dm", "Am"], 0.45, trem=TR(4.5))
waltz(fr(2033), fr(2156), ["Am", "F", "C", "E7"], vel=0.45, band=False, mel=MEL_SAD)
# la leyenda: vals esperanzado
waltz(fr(2156), fr(2428), ["C", "Em", "F", "G7", "C", "Am", "F", "G7"], vel=0.9, mel=MEL_HAPPY, bright=0.6)
waltz(fr(2428), fr(2585), ["F", "C", "G7", "C"], vel=0.75, brush=True)
# cierre: vuelve el vals triste del principio
waltz(fr(2585), fr(TOTAL), ["Am", "F", "C", "E7"], vel=0.7, mel=MEL_SAD)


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
