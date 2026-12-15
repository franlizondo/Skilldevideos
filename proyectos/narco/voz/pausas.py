# Agrega silencio después de ciertas palabras (índice de whisper -> segundos): respiro entre bloques del guion.
import json, subprocess, numpy as np, wave
SR = 48000
x = np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i","toma1.mp3","-ac","1","-ar",str(SR),"-f","f32le","-"],capture_output=True).stdout, np.float32).astype(np.float64)
W = json.load(open("toma1_whisper.json"))
ADD = {14: 0.5, 20: 0.6, 23: 0.4, 40: 0.3, 69: 0.6, 87: 0.3, 102: 0.8, 108: 0.4, 118: 0.3, 145: 1.0, 164: 0.4, 168: 0.5, 182: 0.4, 194: 1.0, 197: 0.4, 216: 0.4, 237: 0.6, 271: 1.0, 280: 0.5, 296: 0.3, 312: 1.0, 319: 0.5, 324: 0.6}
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
