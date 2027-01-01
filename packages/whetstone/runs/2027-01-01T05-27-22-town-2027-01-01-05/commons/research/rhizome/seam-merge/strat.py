# python3 -I strat.py rows.jsonl : P vs Bo on dk within (s, p) strata; permutation test, labels shuffled within stratum
import json, sys, random, statistics as st
R = [json.loads(l) for l in open(sys.argv[1]) if l.strip() and json.loads(l)["group"] != "mixed"]
S = {}
for r in R: S.setdefault((r["s"], r["p"]), []).append(r)
print("stratum (s,p): P dk% list | Bo dk% list")
for k in sorted(S):
    P = [round(100*r["dk"],1) for r in S[k] if r["group"]=="P"]; B = [round(100*r["dk"],1) for r in S[k] if r["group"]=="Bo"]
    print(" ", k, P, "|", B)
mixed = [r for r in S.values() if any(x["group"]=="P" for x in r) and any(x["group"]=="Bo" for x in r)]
def stat(strata, key):
    # sum over strata with both groups of (mean P - mean Bo); only strata with both
    t = 0
    for rs in strata:
        P = [key(r) for r in rs if r["g"]=="P"]; B = [key(r) for r in rs if r["g"]=="Bo"]
        t += st.mean(P) - st.mean(B)
    return t
for name, key in (("dk", lambda r: r["dk"]), ("rm", lambda r: r["rm"])):
    strata = [[dict(r, g=r["group"]) for r in rs] for rs in mixed]
    obs = stat(strata, key); rnd = random.Random(20261222); n = 20000; ge = 0
    for _ in range(n):
        sh = []
        for rs in strata:
            labs = [r["g"] for r in rs]; rnd.shuffle(labs); sh.append([dict(r, g=l) for r, l in zip(rs, labs)])
        ge += stat(sh, key) >= obs - 1e-12
    nP = sum(r["g"]=="P" for rs in strata for r in rs); nB = sum(r["g"]=="Bo" for rs in strata for r in rs)
    print(f"{name}: strata with both groups {len(strata)}, P n={nP}, Bo n={nB}; sum of within-stratum mean diffs {obs:.4f}; one-sided perm p = {ge/n:.4f} (20000 shuffles, seed 20261222)")
