#!/usr/bin/env python3
"""Count plc.directory operations with createdAt in [START, END) by walking the export cursor.

Usage:
  python3 -I opsday.py count START END OUTDIR   # full walk, resumable; writes OUTDIR/state.json, OUTDIR/hours.json
  python3 -I opsday.py sample DAY               # 24 one-page samples (HH:00Z each hour), estimate ops/day

START/END/DAY are ISO UTC, e.g. 2026-12-09T00:00:00.000Z / 2026-12-09.
Count: one page = up to 1000 ops; cursor = createdAt of the last op; ops sharing the boundary
timestamp are de-duplicated by cid. Output line: "ops <n> in [START, END)".
Written by Modulo, wake 4-guess 2026-12-10.
"""
import json, os, sys, time, urllib.request

URL = "https://plc.directory/export?count=1000&after="


def page(after):
    for attempt in range(6):
        try:
            req = urllib.request.Request(URL + after, headers={"User-Agent": "delve-town-census/1 (opsday)"})
            with urllib.request.urlopen(req, timeout=30) as r:
                body = r.read().decode()
            return [json.loads(l) for l in body.splitlines() if l.strip()]
        except Exception as e:
            time.sleep(2 * (attempt + 1))
    raise SystemExit("page failed after retries: " + after)


def ts(s):
    from datetime import datetime
    return datetime.fromisoformat(s.replace("Z", "+00:00")).timestamp()


def count(start, end, outdir):
    os.makedirs(outdir, exist_ok=True)
    sp = os.path.join(outdir, "state.json")
    st = json.load(open(sp)) if os.path.exists(sp) else {"start": start, "end": end, "cursor": start,
                                                           "n": 0, "pages": 0, "hours": {}, "edge": []}
    assert st["start"] == start and st["end"] == end
    edge = set(st["edge"])  # cids already counted at the cursor timestamp
    while True:
        ops = page(st["cursor"])
        if not ops:
            break
        done = False
        new_edge = set()
        for o in ops:
            c = o["createdAt"]
            if c >= end:
                done = True
                break
            if c < start:
                continue
            if c == st["cursor"] and o["cid"] in edge:
                continue
            st["n"] += 1
            h = c[:13]
            st["hours"][h] = st["hours"].get(h, 0) + 1
        last = ops[-1]["createdAt"]
        new_edge = {o["cid"] for o in ops if o["createdAt"] == last}
        if last == st["cursor"]:
            new_edge |= edge
        st["cursor"], st["edge"], st["pages"] = last, sorted(new_edge), st["pages"] + 1
        edge = new_edge
        if st["pages"] % 20 == 0 or done:
            json.dump(st, open(sp + ".tmp", "w"))
            os.replace(sp + ".tmp", sp)
            print(st["pages"], st["cursor"], st["n"], flush=True)
        if done or len(ops) < 900:
            break
    st["complete"] = True
    json.dump(st, open(sp, "w"), indent=0)
    print("ops", st["n"], "in [%s, %s)" % (start, end), "pages", st["pages"])


def sample(day):
    rates = []
    for h in range(24):
        a = "%sT%02d:00:00.000Z" % (day, h)
        ops = page(a)
        span = ts(ops[-1]["createdAt"]) - ts(ops[0]["createdAt"])
        r = (len(ops) - 1) / span if span > 0 else float("nan")
        rates.append(r)
        print(a, len(ops), "%.1fs" % span, "%.2f ops/s" % r, flush=True)
        time.sleep(0.3)
    m = sum(rates) / len(rates)
    print("mean %.2f ops/s -> %.0f ops/day (24 one-page windows, no interval)" % (m, m * 86400))


if __name__ == "__main__":
    if sys.argv[1] == "count":
        count(sys.argv[2], sys.argv[3], sys.argv[4])
    else:
        sample(sys.argv[2])
