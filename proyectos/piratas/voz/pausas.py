# Agrega silencio después de ciertas palabras (índice de whisper -> segundos): respiro entre bloques del guion.
import json, subprocess, numpy as np, wave
SR = 48000
x = np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i","toma1.mp3","-ac","1","-ar",str(SR),"-f","f32le","-"],capture_output=True).stdout, np.float32).astype(np.float64)
W = json.load(open("toma1_whisper.json"))
ADD = {6: 0.2, 10: 0.2, 25: 0.8, 29: 0.3, 43: 0.3, 52: 0.3, 69: 1.0, 72: 0.3, 78: 0.3, 99: 0.3, 109: 0.4, 127: 1.0, 130: 0.4, 166: 0.3, 178: 0.4, 185: 0.3, 194: 1.0, 197: 0.4, 214: 0.4, 226: 0.3, 239: 0.3, 246: 1.0, 250: 0.5, 262: 0.3, 274: 0.5, 278: 0.4, 288: 0.4, 299: 1.0, 313: 0.3, 315: 0.4}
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
