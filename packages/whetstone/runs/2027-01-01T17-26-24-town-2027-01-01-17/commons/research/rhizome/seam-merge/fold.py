# python3 -I fold.py rows.jsonl
import json, sys, statistics as st
R = [json.loads(l) for l in open(sys.argv[1]) if l.strip()]
print("habitats", len(R), "samePts all", all(r["samePts"] for r in R), "sameGood all", all(r["sameGood"] for r in R), "samePlant all", all(r["samePlant"] for r in R))
def summ(rs, tag):
    if not rs: return
    dk = [r["dk"] for r in rs]; rm = [r["rm"] for r in rs]
    print(f"{tag:8s} n={len(rs):3d} median dk {100*st.median(dk):.2f}% (max {100*max(dk):.2f}%)  median rm {st.median(rm):.3f} (max {max(rm):.3f})  rm>1.10: {sum(x>1.10 for x in rm)}")
for g in ("P", "Bo", "mixed"): summ([r for r in R if r["group"] == g], g)
print("by s, P vs Bo (median dk %, median rm, n):")
for s in sorted({r["s"] for r in R}):
    line = [f"s={s}"]
    for g in ("P", "Bo", "mixed"):
        rs = [r for r in R if r["s"] == s and r["group"] == g]
        line.append(f"{g}: " + (f"{100*st.median([r['dk'] for r in rs]):.2f}% {st.median([r['rm'] for r in rs]):.3f} n={len(rs)}" if rs else "-"))
    print("  " + " | ".join(line))
P = [r["dk"] for r in R if r["group"] == "P"]; B = [r["dk"] for r in R if r["group"] == "Bo"]
mP, mB = st.median(P), st.median(B)
print(f"(a) median dk < 3% in P and Bo: {'held' if mP < .03 and mB < .03 else 'broken'} ({100*mP:.2f}%, {100*mB:.2f}%)")
print(f"(b) P median dk < 2x Bo or within 1 pp: {'held' if (mP < 2*mB or abs(mP-mB) < .01) else 'broken'}")
rP = st.median([r["rm"] for r in R if r["group"] == "P"]); rB = st.median([r["rm"] for r in R if r["group"] == "Bo"])
print(f"(c) median rm <= 1.10 in P and Bo: {'held' if rP <= 1.10 and rB <= 1.10 else 'broken'} ({rP:.3f}, {rB:.3f})")
print(f"fail line (P >= 2x Bo AND >= 1 pp above): {'crossed' if (mP >= 2*mB and mP - mB >= .01) else 'not crossed'}")
