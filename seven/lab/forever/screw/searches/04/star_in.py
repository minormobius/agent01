"""Frame + one open star, for star_fill.cpp: python3 star_in.py STRIP.json OUTDIR"""
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[3] / "balanced"))
import sys,json,os
from pathlib import Path
from strip import build, rim
from check import realize
d=json.loads(Path(sys.argv[1]).read_text()); k=d["rings"]; sel=set(d.get("extra",[])); out=sys.argv[2]; os.makedirs(out,exist_ok=True)
B,P=build(k); n0=len(P); B2,P2=build(k+1)
def active(s):
    a=set(range(n0))
    for f in B2[len(B):]:
        if f[0][0] in s and f[2][0]>=n0: a.update(v for v,_ in f)
    return a
def faces(a): return [f for f in B2 if all(v in a for v,_ in f)]
a0=active(sel); lab=sorted(a0); X=realize(d)[0]; X={lab[i]:[(c.lo+c.hi)/2/10**120 for c in p] for i,p in enumerate(X)}
F0=faces(a0)
for v in sorted(rim(B)):
    if v in sel: continue
    a1=active(sel|{v}); new=sorted(a1-a0); F1=[f for f in faces(a1) if f not in F0]
    with open(f"{out}/{v}.txt","w") as o:
        print(d["rise"][0]/d["rise"][1],len(P2),len(X),len(F0),len(new),len(F1),v,file=o)
        for t,p in X.items(): print(t,*p,file=o)
        for f in F0: print(*[x for q in f for x in q],file=o)
        for t in new: print(t,len(P2[t]),*[x for q in P2[t] for x in q],file=o)
        for f in F1: print(*[x for q in f for x in q],file=o)
