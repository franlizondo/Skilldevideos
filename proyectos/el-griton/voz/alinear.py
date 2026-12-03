import os, sys, json, re, difflib, unicodedata
wj, out = sys.argv[1:3]
GUION = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "guion.txt"), encoding="utf-8").read().strip()
def norm(s):
    s = unicodedata.normalize("NFD", s.lower()); s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    s = re.sub(r"[^\w]", "", s)
    return {"cybsec": "cibsec", "5000": "5000"}.get(s, s)
G = GUION.split()
W = [w for w in json.load(open(wj)) if norm(w["w"]) not in ("", "000", "mil")]
sm = difflib.SequenceMatcher(None, [norm(g) for g in G], [norm(w["w"]) for w in W], autojunk=False)
t = [None]*len(G)
for a, b, n in sm.get_matching_blocks():
    for k in range(n): t[a+k] = (W[b+k]["s"], W[b+k]["e"])
for op in sm.get_opcodes():
    if op[0] != "equal": print(op[0], G[op[1]:op[2]], [w["w"] for w in W[op[3]:op[4]]])
# rellenar sin coincidencia interpolando
i = 0
while i < len(G):
    if t[i] is None:
        j = i
        while j < len(G) and t[j] is None: j += 1
        s0 = t[i-1][1] if i else 0.0; s1 = t[j][0] if j < len(G) else s0 + 0.4*(j-i)
        for k in range(i, j):
            u0, u1 = (k-i)/(j-i), (k-i+1)/(j-i)
            t[k] = (s0+(s1-s0)*u0, s0+(s1-s0)*u1)
        i = j
    i += 1
res = [{"w": g, "s": round(a,3), "e": round(b,3), "f": round(a*30)} for g, (a,b) in zip(G, t)]
json.dump(res, open(out, "w"), ensure_ascii=False, indent=1)
print(len(res), "palabras, fin", res[-1]["e"])
