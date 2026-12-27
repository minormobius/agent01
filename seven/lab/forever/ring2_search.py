"""Which two-ring sheets K can move, to first order and with rigid faces, so that every face goes to the same side of itself,
and the middle corners go straight up?   python ring2_search.py <seed> <seconds>   (needs numpy, scipy; the saved shape is seed 14, 60 s)"""
import numpy as np,subprocess,sys,itertools
from scipy.optimize import linprog
F=[(0,1,2)]; W,E,A,B,X,Y,Z=3,6,9,12,15,18,21
for i in range(3):
    j=(i+2)%3;k=(i+1)%3; F+=[(i,j,W+i),(i,W+i,E+i),(i,E+i,W+k),(E+i,W+k,A+i),(E+i,A+i,X+i),(E+i,X+i,Y+i),(E+i,Y+i,B+i),(E+i,B+i,W+i),(W+i,B+i,Z+i),(W+i,Z+i,A+j)]
# orient all faces alike
or_={F[0]}; done=[F[0]]; rest=[f for f in F[1:]]
while rest:
    for f in rest:
        for q in (f,f[::-1]):
            d={(q[a],q[(a+1)%3]) for a in range(3)}
            if any((b,a) in d for g in done for a,b in zip(g,g[1:]+g[:1])): done.append(q); rest.remove(f); break
        else: continue
        break
assert len({frozenset(f) for f in F})==len(F)==31
edge={tuple(sorted(e)) for f in F for e in itertools.combinations(f,2)}; edge=sorted(edge); deg=[sum(v in f for f in F) for v in range(24)]
out=subprocess.run(['./ring2_shapes',sys.argv[1],sys.argv[2],'4000'],capture_output=True,text=True); P=np.array([l.split() for l in out.stdout.splitlines()],float).reshape(-1,24,3); mu=[]; keep=[]
for p in P:
    Ae=np.zeros((len(edge),73)); 
    for r,(a,b) in enumerate(edge): d=p[a]-p[b]; Ae[r,3*a:3*a+3]=d; Ae[r,3*b:3*b+3]=-d
    N=np.zeros((6,73))
    for q,(a,b) in enumerate(itertools.permutations(range(3),2)): N[q,3*a:3*a+3]=p[a]-p[b]
    G=[]
    for f in done:
        n=np.cross(p[f[1]]-p[f[0]],p[f[2]]-p[f[0]]); n/=np.linalg.norm(n)
        for v in f: r=np.zeros(73); r[3*v:3*v+3]=-n; r[72]=1; G.append(r)
    c=np.zeros(73); c[72]=-1; s=linprog(c,A_ub=np.array(G),b_ub=np.zeros(len(G)),A_eq=np.vstack([Ae,N]),b_eq=np.zeros(len(edge)+6),bounds=[(-1,1)]*72+[(None,1)],method='highs')
    mu.append(s.x[72]); rank=np.linalg.matrix_rank(Ae[:,:72],1e-7); keep.append((s.x[72],rank))
mu=np.array(mu); i=int(np.argmax(mu)); print('faces',len(F),'edges',len(edge),'degrees',deg[:9],'| shapes',len(P),'one-sided motion exists for',int((mu>1e-7).sum()),'best margin %.3f'%mu.max(),'edge equations independent there',keep[i][1]==len(edge)); np.save('ring2_found_%s.npy'%sys.argv[1],P[mu>1e-6][np.argsort(-mu[mu>1e-6])][:20] if (mu>1e-6).any() else P[:0])
