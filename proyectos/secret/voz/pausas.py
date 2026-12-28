# Agrega silencio después de ciertas palabras (índice de whisper -> segundos): respiro entre bloques del guion.
import json, subprocess, numpy as np, wave
SR = 48000
x = np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i","toma1.mp3","-ac","1","-ar",str(SR),"-f","f32le","-"],capture_output=True).stdout, np.float32).astype(np.float64)
W = json.load(open("toma1_whisper.json"))
ADD = {16: 0.5, 31: 0.7, 106: 0.3, 123: 0.3, 131: 0.4, 141: 0.8, 199: 0.3, 245: 0.4, 257: 0.8, 261: 0.4, 275: 0.4, 285: 0.9, 299: 0.3, 346: 0.8, 367: 0.6, 381: 0.8, 393: 0.4, 402: 0.3}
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
