"""Frame + whole next ring, star by star round the rim: python3 ring_in.py STRIP.json OUT"""
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[3] / "balanced"))
import sys,json
from pathlib import Path
from strip import build, rim
from check import realize
d=json.loads(Path(sys.argv[1]).read_text()); k=d["rings"]; assert not d.get("extra")
B,P=build(k); n0=len(P); B2,P2=build(k+1); X=realize(d)[0]; R=rim(B); cyc=[min(R)]
while R[cyc[-1]][0]!=cyc[0]: cyc.append(R[cyc[-1]][0])
with open(sys.argv[2],"w") as o:
    print(d["rise"][0],d["rise"][1],len(P2),n0,len(B),len(B2),len(cyc),k,file=o)
    for t,p in enumerate(X): print(*[(c.lo+c.hi)/2/10**120 for c in p],file=o)
    for c in d["choices"]: print(*( [1,c,0,0] if isinstance(c,int) else [3]+c),file=o)
    for f in B2: print(*[x for q in f for x in q],file=o)
    for p in P2[n0:]: print(len(p),*[x for q in p for x in q],file=o)
    for v in cyc:
        F=[i for i,f in enumerate(B2) if i>=len(B) and v in [t for t,_ in f]]
        N=sorted({t for i in F for t,_ in B2[i] if t>=n0})
        print(v,len(N),*N,len(F),*F,file=o)
