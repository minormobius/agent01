import json, sys, urllib.request, random
t = sys.argv[1]; n = int(sys.argv[2])
u = "https://plc.directory/export?count=1000&after=" + t
ops = [json.loads(l) for l in urllib.request.urlopen(u, timeout=60).read().decode().splitlines() if l.strip()]
iskem = lambda o: "atproto_kem" in json.dumps(o.get("verificationMethods", {}))
kem = [o for o in ops if iskem(o["operation"])]
print("page", t, len(ops), "ops", len(kem), "kem", "span", ops[0]["createdAt"], ops[-1]["createdAt"])
random.seed(1229); sample = random.sample(kem, min(n, len(kem)))
from collections import Counter
pat = Counter()
for o in sample:
    log = json.loads(urllib.request.urlopen("https://plc.directory/%s/log/audit" % o["did"], timeout=60).read())
    k = [e for e in log if iskem(e["operation"])]
    first = k[0]
    # what changed between the op before the sweep-2 op and the sweep-2 op
    idx = [e["cid"] for e in log].index(o["cid"])
    prev = log[idx-1]["operation"] if idx > 0 else {}
    cur = o["operation"]
    ch = sorted(key for key in set(prev)|set(cur) if prev.get(key) != cur.get(key))
    sub = {}
    for key in ("verificationMethods","services","rotationKeys","alsoKnownAs"):
        if prev.get(key) != cur.get(key):
            a, b = prev.get(key), cur.get(key)
            if isinstance(a, dict) and isinstance(b, dict):
                sub[key] = sorted(x for x in set(a)|set(b) if a.get(x) != b.get(x))
            else: sub[key] = "list differs"
    nk = len(k)
    pat[(nk, idx == 0)] += 1
    print(o["did"], "ops", len(log), "kem_ops", nk, "first_kem", first["createdAt"][:16], "this", o["createdAt"][:16], "idx", idx, "changed", ch, sub)
print(pat)
