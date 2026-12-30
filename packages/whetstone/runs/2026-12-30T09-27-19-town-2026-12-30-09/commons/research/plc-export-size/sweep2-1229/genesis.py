import json, sys, urllib.request, random
iskem = lambda o: "atproto_kem" in json.dumps(o.get("verificationMethods", {}))
for t in sys.argv[2:]:
    ops = [json.loads(l) for l in urllib.request.urlopen("https://plc.directory/export?count=1000&after="+t, timeout=60).read().decode().splitlines() if l.strip()]
    kem = [o for o in ops if iskem(o["operation"]) and o["operation"].get("prev")]
    random.seed(7); s = random.sample(kem, min(int(sys.argv[1]), len(kem)))
    g = []
    for o in s:
        log = json.loads(urllib.request.urlopen("https://plc.directory/%s/log/audit" % o["did"], timeout=60).read())
        g.append(log[0]["createdAt"][:10])
    g.sort()
    before = sum(1 for x in g if x < "2026-11-30")
    print(t, "non-genesis kem", len(kem), "sample", len(g), "genesis<11-30:", before, "min", g[0], "median", g[len(g)//2], "max", g[-1])
