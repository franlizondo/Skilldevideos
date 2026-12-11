# Agrega silencio entre bloques del guion (respiro para cambios de escena y golpes de música).
import json, subprocess, numpy as np, wave
SR = 48000
x = np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i","toma1.mp3","-ac","1","-ar",str(SR),"-f","f32le","-"],capture_output=True).stdout, np.float32).astype(np.float64)
W = json.load(open("toma1_whisper.json"))
W = W["words"] if isinstance(W, dict) else W
# palabra -> pausa (s); listas = una pausa por aparición
ADD = {"pensás.": 0.8, "13,": 0.4, "2022.": 0.9, "siguiente.": 0.5, "iniesta.": [0.9], "neymar.": 0.4, "oro.": [0, 0.9],
       "haaland.": 0.8, "distintas,": 0.9, "dueño.": 0.5, "temporada.": 0.5, "quinto.": 1.0, "ellos?": 0.4, "punto.": 0.5,
       "verdad.": 0.5, "campeones,": 0.4, "era.": 1.0, "comentarios,": 0.4}
seen = {}
cuts = []
for a, b in zip(W, W[1:]):
    k = a["w"].lower()
    d = ADD.get(k, 0)
    if isinstance(d, list):
        n = seen.get(k, 0); seen[k] = n + 1
        d = d[n] if n < len(d) else 0
    if d: cuts.append(((a["e"] + b["s"]) / 2, d))
parts, pos = [], 0
for t, d in cuts:
    i = int(t * SR); parts += [x[pos:i], np.zeros(int(d * SR))]; pos = i
parts.append(x[pos:])
y = np.concatenate(parts)
print(len(cuts), "pausas, total", round(len(y) / SR, 2), "s")
q = np.clip(np.round(y * 32767), -32768, 32767).astype("<i2")
with wave.open("voz.wav", "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(q.tobytes())
