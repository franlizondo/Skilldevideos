# Agrega silencio después de ciertas palabras (índice de whisper -> segundos): respiro entre bloques del guion.
import json, subprocess, numpy as np, wave
SR = 48000
x = np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i","toma1.mp3","-ac","1","-ar",str(SR),"-f","f32le","-"],capture_output=True).stdout, np.float32).astype(np.float64)
W = json.load(open("toma1_whisper.json"))
ADD = {40: 0.3, 110: 1.0, 131: 0.5, 223: 0.6, 326: 0.5, 425: 0.5, 504: 1.2, 746: 0.5, 751: 1.3, 887: 0.5, 890: 1.3, 967: 0.5, 969: 1.3, 1057: 0.5, 1059: 1.3, 1138: 0.5, 1141: 1.3, 1238: 0.5, 1240: 1.5, 1404: 0.8, 1432: 0.6, 1442: 0.6}
cuts = [((W[i]["e"] + W[i + 1]["s"]) / 2, d) for i, d in sorted(ADD.items())]
parts, pos = [], 0
for t, d in cuts:
    i = int(t * SR); parts += [x[pos:i], np.zeros(int(d * SR))]; pos = i
parts.append(x[pos:])
y = np.concatenate(parts)
print(len(cuts), "pausas, total", round(len(y) / SR, 2), "s")
q = np.clip(np.round(y * 32767), -32768, 32767).astype("<i2")
with wave.open("voz.wav", "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(q.tobytes())
