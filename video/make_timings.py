import json, os
from timing_src import W
os.makedirs('timing', exist_ok=True)
for name, (src, keys) in W.items():
    words = []
    for item in src.split('|'):
        t, a, b = item.split(); words.append((t, float(a), float(b)))
    out, sent, si = [], [{"start": 0}], 0
    for i, (t, a, b) in enumerate(words):
        out.append({"text": t, "start": a, "end": b, "si": si, "key": False})
        if t.endswith('.') and i + 1 < len(words):
            si += 1; sent.append({"start": words[i + 1][1]})
    # one keyword per sentence: first match of keys[si] inside sentence si
    for s, k in enumerate(keys):
        for w in out:
            if w["si"] == s and w["text"] == k: w["key"] = True; break
        else: raise SystemExit(f"{name}: keyword {k} not in sentence {s}")
    assert len(keys) == len(sent), (name, len(keys), len(sent))
    json.dump({"duration": round(words[-1][2] + 0.9, 2), "words": out, "sentences": sent},
              open(f"timing/{name}.json", "w"), ensure_ascii=False, indent=1)
    print(name, len(sent), "frases", round(words[-1][2] + 0.9, 2), "s")
