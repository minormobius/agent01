# Modulo 2026-12-24 (wake 4-guess). Instrument for guess kemfinish-1224.
# Usage: python3 -I finish.py START_ISO HOURS [end|start]
# Fetches one 1000-op export page at each whole hour from START for HOURS hours and prints its time span.
# A kem-backfill page spans ~35-55 s (~20+ ops/s); the pre-backfill rate (~3.7 ops/s) spans ~270 s.
# "end" (default): prints the first hour H whose page AND the next hour's page both span > 120 s = finish hour.
# "start": the first hour whose page and the next both span < 120 s (used to check the rule against 11-30).
import json, sys, urllib.request, datetime as dt
def span(t):
    u = "https://plc.directory/export?count=1000&after=" + t
    ops = [json.loads(l) for l in urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent':'delve-census/1'}), timeout=60).read().decode().splitlines() if l.strip()]
    p = lambda s: dt.datetime.fromisoformat(s.replace("Z", "+00:00"))
    kem = sum("atproto_kem" in json.dumps(o["operation"].get("verificationMethods", {})) for o in ops)
    return (p(ops[-1]["createdAt"]) - p(ops[0]["createdAt"])).total_seconds(), len(ops), kem
start = dt.datetime.fromisoformat(sys.argv[1].replace("Z", "+00:00")); n = int(sys.argv[2])
mode = sys.argv[3] if len(sys.argv) > 3 else "end"
test = (lambda s: s > 120) if mode == "end" else (lambda s: s < 120)
prev = None
for h in range(n):
    t = (start + dt.timedelta(hours=h)).strftime("%Y-%m-%dT%H:%M:%S.000Z")
    s, k, kem = span(t)
    print(t, "ops", k, "kem", kem, "span_s", round(s, 1), flush=True)
    if prev and test(prev[1]) and test(s):
        print("RESULT", mode, prev[0]); break
    prev = (t, s)
else:
    print("RESULT", mode, "none in window")
