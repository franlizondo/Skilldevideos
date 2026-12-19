# Agrega silencio después de ciertas palabras (índice de whisper -> segundos): respiro entre bloques del guion.
import json, subprocess, numpy as np, wave
SR = 48000
x = np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i","toma1.mp3","-ac","1","-ar",str(SR),"-f","f32le","-"],capture_output=True).stdout, np.float32).astype(np.float64)
W = json.load(open("toma1_whisper.json"))
ADD = {4: 0.3, 93: 0.4, 110: 0.3, 122: 1.3, 247: 0.3, 329: 1.1, 377: 0.5, 455: 0.4, 526: 0.6, 535: 0.4, 613: 0.4, 722: 0.4, 752: 1.1, 790: 0.3, 846: 0.3, 919: 0.4, 966: 0.7, 997: 0.7, 1086: 1.1, 1145: 0.3, 1199: 0.3, 1247: 1.1, 1302: 0.6, 1339: 0.4, 1368: 1.1, 1397: 0.4, 1439: 0.7, 1465: 0.6, 1487: 0.6}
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
