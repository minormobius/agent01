import json, sys, urllib.request, statistics
A = "234567abcdefghijklmnopqrstuvwxyz"
def frac(did):
    s = did.split(":")[2]; f = 0.0; w = 1.0
    for ch in s[:6]:
        w /= 32; f += A.index(ch) * w
    return f
for t in sys.argv[1:]:
    u = "https://plc.directory/export?count=1000&after=" + t
    ops = [json.loads(l) for l in urllib.request.urlopen(u, timeout=60).read().decode().splitlines() if l.strip()]
    kem = [o for o in ops if "atproto_kem" in json.dumps(o["operation"].get("verificationMethods", {}))]
    fs = sorted(frac(o["did"]) for o in kem) if kem else []
    print(t, len(ops), "kem", len(kem), "median", round(statistics.median(fs),3) if fs else None, kem[len(kem)//2]["did"] if kem else "")
