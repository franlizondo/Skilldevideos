import sys, json
from faster_whisper import WhisperModel
m = WhisperModel("small", device="cpu", compute_type="int8")
for path in sys.argv[1:]:
    import subprocess, numpy as np
    a = np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",path,"-ac","1","-ar","16000","-f","f32le","-"],capture_output=True).stdout, np.float32)
    segs, info = m.transcribe(a, language="es", word_timestamps=True, vad_filter=False, beam_size=5)
    words = []
    for s in segs:
        for w in s.words:
            words.append({"w": w.word.strip(), "s": round(w.start, 3), "e": round(w.end, 3), "p": round(w.probability, 2)})
    json.dump(words, open(path.rsplit(".", 1)[0] + "_whisper.json", "w"), ensure_ascii=False, indent=0)
    gaps = [(round(words[i]["s"] - words[i-1]["e"], 2), words[i-1]["w"], words[i]["w"]) for i in range(1, len(words)) if words[i]["s"] - words[i-1]["e"] > 0.35]
    print(path, len(words), "palabras", round(words[-1]["e"], 2), "s")
    print(" ".join(w["w"] for w in words))
    print("pausas >0.35s:", gaps)
    print("baja confianza:", [(w["w"], w["p"]) for w in words if w["p"] < 0.6])
