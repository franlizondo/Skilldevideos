# Acomoda una toma nueva de la voz a los tiempos de la animación (que siguen la toma anterior, voz/palabras.json).
# Por frase: estira o encoge como mucho ±8 % (rubberband, sin cambiar el tono) y la ubica para que su primera palabra
# clave (o su primera palabra) empiece en el mismo instante que antes. Escribe voz.wav y palabras.json nuevos.
# Uso: python conformar.py toma.mp3 toma_guion.json referencia_palabras.json salida_dir
import json
import os
import re
import subprocess
import sys
import wave

import numpy as np

SR = 48000
KEYWORDS = {7, 17, 23, 29, 35, 43, 51, 52, 57, 68, 83, 87, 93, 96, 104, 108, 115, 120, 121, 127, 132, 136, 137, 150, 157,
            166, 167, 168, 169, 178}
MAXSTRETCH = 0.08
GAP = 0.05
TOTAL = 62.16

src, njson, ojson, outdir = sys.argv[1:5]


def decode(path, filt=None):
    cmd = ["ffmpeg", "-v", "error", "-i", path]
    if filt:
        cmd += ["-af", filt]
    cmd += ["-ac", "1", "-ar", str(SR), "-f", "f32le", "-"]
    return np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, np.float32).astype(np.float64)


x = decode(src)
O = json.load(open(ojson, encoding="utf-8"))
N = json.load(open(njson, encoding="utf-8"))
assert len(O) == len(N)

ph, a = [], 0
for i, w in enumerate(O):
    if re.search(r"[.,:;…?!]$", w["w"]) or i == len(O) - 1:
        ph.append((a, i))
        a = i + 1

out = np.zeros(int(TOTAL * SR))
words = [None] * len(O)
prev_end = 0.0
tmp = os.path.join(outdir, "_seg.wav")
for k, (a, b) in enumerate(ph):
    # recorte en la toma nueva, con un poco de aire sin invadir la frase vecina
    gl = N[a]["s"] - (N[a - 1]["e"] if a else 0.0)
    gr = (N[b + 1]["s"] if b + 1 < len(N) else len(x) / SR) - N[b]["e"]
    s0 = N[a]["s"] - min(0.08, max(0.0, gl / 2))
    s1 = N[b]["e"] + min(0.14, max(0.0, gr / 2))
    r = (N[b]["e"] - N[a]["s"]) / (O[b]["e"] - O[a]["s"])  # >1: la nueva es más larga
    tempo = float(np.clip(r, 1 - MAXSTRETCH, 1 + MAXSTRETCH))
    seg = x[int(s0 * SR): int(s1 * SR)].astype(np.float32)
    q = np.clip(np.round(seg * 32767), -32768, 32767).astype("<i2")
    with wave.open(tmp, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(q.tobytes())
    y = decode(tmp, f"rubberband=tempo={tempo:.4f}:transients=mixed:formant=preserved") if abs(tempo - 1) > 0.004 else seg.astype(np.float64)
    # dónde va: la primera palabra clave de la frase (o la primera) cae donde caía antes
    anc = next((i for i in range(a, b + 1) if i in KEYWORDS), a)
    t0 = O[anc]["s"] - (N[anc]["s"] - s0) / tempo
    t0 = max(t0, prev_end + GAP - (N[a]["s"] - s0) / tempo)
    i0 = int(round(t0 * SR))
    f = int(0.006 * SR)
    y = y.copy()
    y[:f] *= np.linspace(0, 1, f)
    y[-f:] *= np.linspace(1, 0, f)
    out[i0: i0 + len(y)] += y[: max(0, len(out) - i0)]
    for i in range(a, b + 1):
        words[i] = {"w": O[i]["w"], "s": round(t0 + (N[i]["s"] - s0) / tempo, 3), "e": round(t0 + (N[i]["e"] - s0) / tempo, 3)}
        words[i]["f"] = round(words[i]["s"] * 30)
    prev_end = words[b]["e"]
    print(f"{a:3d}-{b:3d} tempo {tempo:4.2f} ancla '{O[anc]['w']}' cuadro {O[anc]['f']} -> {words[anc]['f']}  fin {O[b]['e']:6.2f} -> {words[b]['e']:6.2f}")
os.remove(tmp)

q = np.clip(np.round(out * 32767), -32768, 32767).astype("<i2")
with wave.open(os.path.join(outdir, "voz.wav"), "wb") as w:
    w.setnchannels(1)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(q.tobytes())
json.dump(words, open(os.path.join(outdir, "palabras.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
d = [abs(words[i]["f"] - O[i]["f"]) for i in range(len(O))]
dk = [abs(words[i]["f"] - O[i]["f"]) for i in sorted(KEYWORDS)]
print("desfase medio", round(float(np.mean(d)), 1), "cuadros; máx", max(d), "| palabras clave: medio", round(float(np.mean(dk)), 1), "máx", max(dk))
