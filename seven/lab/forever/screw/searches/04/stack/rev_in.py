"""Strip + every star of layers LOW..k, for lns.cpp: python3 lns_in.py STRIP.json LOW OUT"""
import sys, pathlib; H = pathlib.Path(__file__).resolve(); sys.path.insert(0, str(H.parents[4] / "balanced"))
import sys, json
from pathlib import Path
from strip import build, topology
from check import realize
d=json.loads(Path(sys.argv[1]).read_text()); k=d["rings"]-1; low=int(sys.argv[2]); assert not d.get("extra")
n0=len(build(k+1)[1]); B,P=build(k+1); D=topology(k+1,B,P); X=realize(d)[0]
with open(sys.argv[3],"w") as o:
    S=[v for v in range(len(P)) if low<=D[v]<=k]
    print(*d["rise"],len(P),n0,len(B),len(S),k,low,file=o)
    for v,p in enumerate(P): print(D[v],len(p),*[x for q in p for x in q],file=o)
    for p in X: print(*[(c.lo+c.hi)/2/10**120 for c in p],file=o)
    for f in B: print(*[x for q in f for x in q],file=o)
    for v in S:
        V=sorted({t for f in B if v in [a for a,_ in f] for t,_ in f})
        old=[t for t in V if D[t]<=D[v]]; new=[t for t in V if D[t]>D[v]]
        print(v,len(old),*old,len(new),*new,file=o)
