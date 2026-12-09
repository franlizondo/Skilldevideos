# Agrega silencio entre bloques del guion (respiro para cambios de escena y golpes de música).
import json, subprocess, numpy as np, wave, sys
SR = 48000
x = np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i","toma1.mp3","-ac","1","-ar",str(SR),"-f","f32le","-"],capture_output=True).stdout, np.float32).astype(np.float64)
W = json.load(open("toma1_whisper.json"))
ADD = {"jardín.": 0.7, "tierra.": 0.8, "importa.": 0.7, "rompan.": 0.8, "funcionó.": 0.8, "asia.": 0.8}
cuts = []
seen_seg = 0
for a, b in zip(W, W[1:]):
    k = a["w"].lower()
    d = ADD.get(k, 0)
    if k == "segundo.":
        seen_seg += 1
        if seen_seg == 2: d = 0.7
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
