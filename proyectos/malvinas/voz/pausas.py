# Agrega silencio después de ciertas palabras (índice de whisper -> segundos): respiro entre bloques del guion.
import json, subprocess, numpy as np, wave
SR = 48000
x = np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i","toma1.mp3","-ac","1","-ar",str(SR),"-f","f32le","-"],capture_output=True).stdout, np.float32).astype(np.float64)
W = json.load(open("toma1_whisper.json"))
ADD = {14: 0.6, 19: 0.2, 30: 1.1, 41: 0.4, 57: 0.4, 74: 0.6, 96: 1.1, 121: 0.3, 129: 1.2, 140: 0.4, 158: 0.4, 176: 1.2,
       189: 0.4, 203: 0.5, 223: 1.2, 229: 0.4, 240: 0.5, 256: 0.3, 262: 1.2, 274: 0.4, 281: 0.5, 301: 1.2, 316: 0.5, 324: 0.8,
       337: 0.6, 344: 0.8, 358: 0.3}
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
