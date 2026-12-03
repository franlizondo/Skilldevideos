import sys, json, subprocess, numpy as np, wave
src, words_json, out = sys.argv[1:4]
SR = 48000
x = np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",src,"-ac","1","-ar",str(SR),"-f","f32le","-"],capture_output=True).stdout, np.float32).astype(np.float64)
W = json.load(open(words_json))
MAXG, KEEP = 0.30, 0.14
cuts = []
for a, b in zip(W, W[1:]):
    g = b["s"] - a["e"]
    if g > MAXG:
        c0, c1 = a["e"] + KEEP, b["s"] - KEEP
        seg = x[int(c0*SR):int(c1*SR)]
        rms = 20*np.log10(np.sqrt(np.mean(seg**2)) + 1e-9)
        if rms < -45:
            cuts.append((c0, c1, round(rms,1)))
        else:
            print("no corto (hay sonido)", a["w"], b["w"], round(rms,1))
f = int(0.01*SR); fade = np.linspace(1, 0, f)
parts, pos = [], 0
for c0, c1, _ in cuts:
    i0, i1 = int(c0*SR), int(c1*SR)
    p = x[pos:i0].copy(); p[-f:] *= fade; parts.append(p); pos = i1
    x[pos:pos+f] *= fade[::-1]
parts.append(x[pos:])
y = np.concatenate(parts)
print("cortes:", len(cuts), "ahorro:", round(sum(c1-c0 for c0,c1,_ in cuts),2), "s ->", round(len(y)/SR,2), "s")
q = np.clip(np.round(y*32767), -32768, 32767).astype("<i2")
with wave.open(out, "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(q.tobytes())
