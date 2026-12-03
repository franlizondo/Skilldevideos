# Sonido del short «Tu celular y Einstein»: música original + efectos sintetizados + voz, a -14 LUFS.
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
TOTAL = 1860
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


# --- 1 · celular y Einstein
ping(0, 86, -17, name="ping GPS (igual que el final, para el bucle)")
whoosh(62, 0.4, 0.06, -14, 500, 3000, p=0.5, name="Einstein entra")
pop(66, -14, "Einstein aparece")
thump(64, -14, 70, "punch-in Einstein")
ping(86, 98, -19, 0.4, "guiño")
whoosh(146, 0.7, 0.25, -11, 400, 4000, p=0.4, name="el puntito sale volando")
thump(151, -8, 50, "sacudón")
# --- 2 · presentador
whoosh(184, 0.45, 0.12, -11, 300, 2600, name="whip pan")
for f, m in [(189, 74), (208, 77), (227, 81)]:
    ev(f, I.pluck(F(m), 0.8, rr(), dur=0.6, bright=0.7), -17, 0.3, name="signo de pregunta")
# --- 3 · gran zoom out
whoosh(269, 0.45, 0.12, -11, 300, 2600, name="whip pan")
ev(296, G.whoosh(4.4, rr(), 3.4, 150, 1400, 1.0, 0.6, 0.25), -15, anchor=0.0, send=0.2, name="subida al espacio (aire)")
ev(296, G.breeze(4.0, rr(), 1.0, 0.3, 700), -24, name="viento")
ev(404, G.whoosh(0.9, rr(), 0.3, 500, 4200, 0.7, 0.2, 0.35), -9, anchor=0.3, name="satélite pasa rozando")
thump(404, -16, 42, "golpe grave del satélite")
# --- 4 · satélite de costado: tic-tac del reloj atómico + señales
for k, f in enumerate(range(465, 596, 15)):
    tick(f, k % 2 == 0, -21 if f < 495 or f >= 527 else -16)
whoosh(495, 0.35, 0.08, -13, 600, 3200, name="punch-in reloj")
for f in range(505, 590, 16):
    ev(f, np.sin(phase(np.full(ns(0.09), 1320.0))) * np.exp(-tt(0.09) / 0.03), -25, name="señal")
ev(587, G.whoosh(0.5, rr(), 0.3, 400, 3500, 0.8, 0.3, 0.2), -11, anchor=0.3, name="entra en el reloj")
# --- 5 · cuatro satélites, círculos, wifi
for f, m in [(626, 81), (634, 84), (639, 86), (645, 89)]:
    ping(f, m, -17, name="aparece un satélite")
ev(668, G.whoosh(2.4, rr(), 1.9, 300, 2800, 1.0, 0.4, 0.15), -20, name="círculos que crecen")
ping(776, 93, -12, name="¡acá estás!")
thump(776, -15, 80, "punch-in")
pop(802, -15, "aparece el wifi")
r_ = rr()
buzz = np.sign(np.sin(phase(np.full(ns(0.32), 110.0)))) * np.exp(-tt(0.32) / 0.2)
ev(811, lp(buzz, 2500), -16, name="wifi tachado (bzz)")
# --- 6 · lo más loco
whoosh(825, 0.45, 0.12, -11, 300, 2600, name="whip pan")
d = 1.5
t = tt(d)
slow = np.sin(phase(np.linspace(90, 45, len(t)))) * np.sin(np.pi * t / d) ** 2
ev(845, lp(slow + 0.4 * G.whoosh(d, rr(), 1.0, 120, 600, 0.9, 0.4, 0.05), 1500), -13, send=0.3, name="cámara lenta (grave y lento)")
thump(891, -12, 60, "sacudón")
whoosh(901, 0.4, 0.1, -13, 400, 2800, p=-0.4, name="pantalla dividida")
whoosh(903, 0.4, 0.1, -14, 400, 2800, p=0.4)
for k, f in enumerate(range(901, 989, 5)):
    tick(f, True, -25, -0.4)
for k, f in enumerate(range(901, 989, 13)):
    tick(f, False, -23, 0.4)
# --- 7 · balanza
whoosh(989, 0.45, 0.12, -11, 300, 2600, name="whip pan")
whoosh(1000, 0.6, 0.25, -19, 300, 1500, p=-0.5, name="paneo")
whoosh(1076, 0.6, 0.25, -19, 300, 1500, p=0.5, name="paneo")
ev(1052, G.creak(0.6, rr(), 70, 130, G.TIMBER, rough=0.15), -17, -0.4, name="la balanza cruje")
ev(1155, G.creak(0.4, rr(), 90, 160, G.WOOD, rough=0.2), -15, 0.4, name="la balanza se inclina")
thump(1157, -7, 48, "sacudón: gana la gravedad")
ev(1157, G.clink(rr(), 900, 0.4, 0.6), -15, 0.3, name="metal")
# --- 8 · cámara lenta y ¡pum!
gaps = [1181, 1184, 1188, 1193, 1199, 1206, 1214]
for f in gaps:
    tick(f, True, -18)
ev(1220, G.whoosh(1.2, rr(), 1.15, 100, 2400, 1.0, 0.02, 0.4)[::1], -15, anchor=1.15, name="swell antes del número")
thump(1220, -4, 46, "¡PUM! 0,000038")
ev(1220, I.cymbal(0.8, rr(), dur=2.0), -12, name="platillo")
ev(1220, I.timpani(F(38), 0.9, rr()), -10, name="timbal")
# --- 9 · auto, campo y vaca
whoosh(1312, 0.45, 0.12, -11, 300, 2600, name="whip pan")
d = fr(1414 - 1312)
t = tt(d)
eng = np.zeros(len(t))
f0 = 42 + 6 * np.sin(2 * np.pi * 0.7 * t)
ph_ = phase(f0)
for k in range(1, 12):
    eng += np.sin(k * ph_) / k
eng = lp(eng, 700) * (0.8 + 0.2 * np.sin(2 * np.pi * 9 * t)) * np.minimum(1, t / 0.2) * np.minimum(1, (d - t) / 0.2)
ev(1312, eng, -22, name="motor del auto")
ping(1353, 88, -16, name="GPS: ding")
ping(1357, 93, -17)
for f in (1392, 1398, 1404, 1409):
    thump(f, -18, 70, "pozo en el pasto")
whoosh(1414, 1.4, 1.1, -14, 200, 2000, name="zoom out gigante")
# vaca: «muuu»
n = ns(1.15)
tc = np.arange(n) / SR
moo = G.vox(118 * np.interp(tc, [0, 0.15, 0.8, 1.15], [0.9, 1.08, 0.95, 0.78]), G.vowel_track(n, [(0, "U"), (0.25, "u"), (0.8, "o"), (1.15, "u")]),
            np.clip(tc / 0.08, 0, 1) * np.clip((1.15 - tc) / 0.25, 0, 1), rr(), 0.92, tilt=1.2, breath=0.15)
ev(1452, G.whoosh(0.3, rr(), 0.05, 600, 3500, 0.6, 0.1, 0.2), -13, name="punch-in cómico")
ev(1486, lp(moo, 2600), -12, 0.2, send=0.2, name="vaca: muuu")
# --- 10 · pizarrón y el puntito vuelve
whoosh(1495, 0.45, 0.12, -11, 300, 2600, name="whip pan")
for k in range(6):
    f = 1495 + k * 7
    r = rr()
    sq = bp(r.standard_normal(ns(0.28)), 2500, 7000, 2) * (0.5 + 0.5 * np.sin(2 * np.pi * 16 * tt(0.28))) * np.sin(np.pi * tt(0.28) / 0.28)
    ev(f, sq, -24, 0.2, name="tiza")
thump(1531, -16, 75, "punch-in pizarrón")
whoosh(1543, 0.5, 0.42, -15, 500, 3000, p=0.3, name="el puntito vuelve")
ping(1556, 86, -12, name="el puntito vuelve a su lugar")
ping(1557, 93, -15)
ev(1585, G.whoosh(0.4, rr(), 0.3, 400, 3500, 0.8, 0.3, 0.2), -12, anchor=0.3, name="entra en la pantalla")
# --- 11 · cierre
pop(1713, -15, "botón de seguir")
for m in [53, 57, 60, 65]:
    ev(1731, I.brass(F(m), 0.25, 0.8, rr(), "stab", scoop=-12), -17, (m - 58) / 20, name="El Club del Dato" if m == 53 else "")
ev(1731, I.cymbal(0.4, rr(), dur=1.4), -18)
ev(1815, G.whoosh(1.4, rr(), 1.2, 200, 2200, 1.0, 0.3, 0.15), -15, name="zoom out al celular")
ping(1852, 86, -17, name="ping GPS del final (bucle)")

valley = make_ir(1.0, 5, pre=0.01, hf=1.5)
sfx += 0.5 * convolve_st(rev_send, valley)
sfx = hp(sfx, 30, 2)

# ================================================================ música (re menor, 100 bpm; fa mayor en la parte cómica)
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
# 0-6.13 intriga
groove(0.0, fr(184), ["Dm", "Bb", "Dm"], vib=MOTIF)
# 6.13-9 pregunta
groove(fr(184), fr(269), ["Gm", "A7"], arp=False, vib=[(0, 74), (1, 76), (2, 77), (3, 79)])
# 9-15.5 subida al espacio: colchón que crece + arpegio ralo
for (a, b, ch) in [(fr(269), fr(352), "Dm"), (fr(352), fr(420), "Bb"), (fr(420), fr(465), "F")]:
    tri, root = CH[ch]
    add("pad", I.pad([F(m) for m in tri] + [F(root + 12)], b - a, 0.5, rr(), att=0.5, rel=0.5), a)
add("perc", I.timpani(F(38), 0.5, rr()), fr(269))
for k, tm in enumerate(np.arange(fr(296), fr(400), B / 2)):
    add("glock", I.glock(F([74, 77, 81, 86][k % 4]), 0.25 + 0.3 * k / 34, rr(), dur=0.6), tm, -0.35)
# 15.5-27.5 espacio: groove con más empuje
groove(fr(465), fr(825), ["Dm", "Bb", "F", "C"], eighth_bass=True, brush=True, vib=[(0, 81), (2, 77)])
# 27.5-28.2 «Pero» + cámara lenta: solo colchón grave
add("pad", I.pad([F(50), F(57), F(62)], fr(882) - fr(825), 0.55, rr(), att=0.2, rel=0.4, warm=500), fr(825))
# 29.4-33 pantalla dividida: tensión
groove(fr(882), fr(989), ["Gm", "A7"], arp=True, eighth_bass=True, vel=0.9)
# 33-39.4 balanza
groove(fr(989), fr(1181), ["Dm", "Gm", "Bb", "A7"], eighth_bass=True, brush=True, vib=[(0, 74), (2, 73)])
roll = I.snare_roll(fr(1150), fr(1178), 0.1, 0.4, rr())
for tm, vv in roll:
    add("perc", I.snare(vv, rr(), dur=0.14, buzz=True), tm, 0.05)
# 40.67 ¡PUM! + acorde que queda sonando
for m in [50, 57, 62, 65, 69]:
    add("brass", I.brass(F(m), 0.35, 0.85, rr(), "stab", scoop=-12), fr(1220), (m - 60) / 20)
add("pad", I.pad([F(m) for m in [50, 57, 62, 64, 65]], fr(1312) - fr(1222), 0.55, rr(), att=0.05, rel=0.5), fr(1222))
# 43.7-47.1 el auto (fa mayor, saltarín)
groove(fr(1312), fr(1414), ["F", "C", "Dm", "C"], arp=False, bounce=True, brush=True, vib=[(0, 77), (1, 81), (2, 84)])
# 47.1-48.4 zoom out: un timbal y silencio cómico
add("perc", I.timpani(F(41), 0.7, rr()), fr(1414))
# 48.4 vaca: «uah uah uaaah» de trombón
for k, (m, du) in enumerate([(45, 0.35), (44, 0.35), (43, 0.35), (42, 0.9)]):
    add("brass", I.brass(F(m), du, 0.6, rr(), "soft", scoop=-30, fall=-0.6 if k == 3 else 0.0), fr(1455) + k * 0.4, 0.0)
# 49.8-53.1 se arregla todo
for (a, b, ch) in [(fr(1495), fr(1531), "Dm"), (fr(1531), fr(1556), "Bb"), (fr(1556), fr(1594), "F")]:
    tri, root = CH[ch]
    add("pad", I.pad([F(m) for m in tri] + [F(root)], b - a, 0.5, rr(), att=0.15, rel=0.4), a)
for k, tm in enumerate(np.arange(fr(1495), fr(1594), B / 2)):
    add("pluck", I.pluck(F([65, 69, 72, 77][k % 4]), 0.4, rr(), dur=0.4), tm, 0.2 if k % 2 else -0.2)
# 53.1-62 cierre de marca
groove(fr(1594), fr(1837), ["F", "C", "Dm", "Bb"], eighth_bass=True, brush=True, vib=[(0, 77), (1.5, 81), (2, 79), (3, 84)])
for m in [53, 60, 65, 69, 72]:
    add("pad", I.pad([F(m)], 1.0, 0.5, rr(), att=0.02, rel=0.6), fr(1837))
add("vibes", I.vibes(F(77), 0.6, rr(), dur=1.0), fr(1837))

TARGET = {"bass": -2, "pluck": -5, "vibes": -4, "glock": -7, "pad": -4, "brush": -14, "brass": -3, "perc": -6}
music = np.zeros((2, N))
for k, x in mus.items():
    L = integrated(x)
    if np.isfinite(L):
        music += x * dbg(-20 + TARGET[k] - L)
hall = make_ir(1.4, 9, pre=0.015, hf=1.4)
music = music + 0.25 * convolve_st(music.mean(0), hall)
music = hp(music, 35, 2)

# música: 11 LU por debajo de la voz y 3 dB más abajo mientras se habla
music *= dbg(V_REF - 9.5 - integrated(music))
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
