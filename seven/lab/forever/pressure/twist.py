"""Outward motions on two repeating surfaces when the motion may be multiplied by a factor round every loop.  A search, see README.md.
The factors are exp(w) for a class w in H^1 of the surface in the 3-torus (6 numbers; the harmonic representative is used). For each w a linear programme gives the
least total edge error of a motion with n.V >= 0 at all 168 face corners and sum n.V = 1. Zero would be a twisted outward motion.
   python3 twist.py <fcc|icosahedra> <cap on |w| on an edge> <seed> <seconds>      (numpy, scipy; reads ../squeeze/bases.json)"""
import itertools, json, os, sys, time
import numpy as np
from scipy.optimize import linprog

B = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'squeeze', 'bases.json'))); g = (1 + 5**.5) / 2; CAP = float(sys.argv[2])


def edges(name):
    if name=='icosahedra': return [(a,b,np.array([(x+y*g+z*2**.5)/6 for x,y,z in e])) for a,b,e in B[name]]
    return [(a,b,np.array(e,float)[:3]/2**.5) for a,b,e in B[name]]
def surface(name):
    E=edges(name); out={}
    for i,(a,b,e) in enumerate(E): out.setdefault(a,[]).append((b,e,i,1)); out.setdefault(b,[]).append((a,-e,i,-1))
    tri=set()
    for a in out:
        for (b,e,i,s),(c,f,j,t) in itertools.permutations(out[a],2):
            for (d,h,k,u) in out[b]:
                if d==c and np.abs(e+h-f).max()<1e-9: tri.add(frozenset((i,k,j)) if len({i,j,k})==3 else None)
    return E,out,tri
def build(name):
    E,out,tri=surface(name); cnt={i:[t for t in tri if i in t] for i in range(84)}
    tri=[t for t in tri if not all(len(cnt[i])==3 for i in t)]; assert len(tri)==56 and all(sum(i in t for t in tri)==2 for i in range(84))
    F=[]
    for t in tri:                                             # each as (corner, corner, corner, oriented edges)
        i=min(t); a,b,e=E[i]; j,k=[x for x in t if x!=i]
        for x,y in ((j,k),(k,j)):
            for sx in (1,-1):
                p,q,f=E[x] if sx>0 else (E[x][1],E[x][0],-E[x][2])
                if p!=b: continue
                for sy in (1,-1):
                    r,s,h=E[y] if sy>0 else (E[y][1],E[y][0],-E[y][2])
                    if r==q and s==a and np.abs(e+f+h).max()<1e-9: F.append([(a,b,q),[(i,1),(x,sx),(y,sy)],np.cross(e,-h)])
    G={}
    for f in F: G.setdefault(frozenset(i for i,_ in f[1]),f)
    F=list(G.values()); assert len(F)==56; done={0}; st=[0]
    while st:                                                 # one orientation
        m=st.pop()
        for i,s in F[m][1]:
            for n in range(56):
                if n==m or n in done: continue
                for j,t in F[n][1]:
                    if j==i:
                        if t==s: c,ed,no=F[n]; F[n]=[(c[1],c[0],c[2]),[(ed[0][0],-ed[0][1]),(ed[2][0],-ed[2][1]),(ed[1][0],-ed[1][1])],-no]
                        done.add(n); st.append(n)
    assert len(done)==56
    for i in range(84): assert sorted(t for f in F for j,t in f[1] if j==i)==[-1,1]
    return E,F
def classes(E,F):
    D=np.zeros((56,84)); C=np.zeros((84,24))
    for m,f in enumerate(F):
        for i,s in f[1]: D[m,i]+=s
    for i,(a,b,_) in enumerate(E): C[i,b]+=1; C[i,a]-=1
    u,s,v=np.linalg.svd(np.vstack([D,C.T])); return v[(s>1e-9).sum():]          # harmonic: closed and coclosed
def lp(E,F,w,sg):
    n=24; R=np.zeros((84,72)); G=[]; 
    for i,(a,b,e) in enumerate(E): m=max(w[i],-w[i])/2; R[i,3*b:3*b+3]+=e*np.exp(w[i]/2-m); R[i,3*a:3*a+3]-=e*np.exp(-w[i]/2-m)
    for c,_,no in F:
        no=sg*no/np.linalg.norm(no)
        for v in c: r=np.zeros(72); r[3*v:3*v+3]=no; G.append(r)
    G=np.array(G); I=np.eye(84); z=linprog(np.r_[np.zeros(72),np.ones(168)],np.c_[-G,np.zeros((168,168))],np.zeros(168),np.r_[np.c_[R,-I,I],np.r_[G.sum(0),np.zeros(168)][None]],np.r_[np.zeros(84),1],bounds=[(None,None)]*72+[(0,None)]*168,method='highs'); f=z.fun if z.status==0 and z.fun is not None and np.abs(w).max()<=CAP else 9.; return f,np.linalg.svd(R)[1][-1]


name, seed, sec = sys.argv[1], int(sys.argv[3]), float(sys.argv[4]); E, F = build(name); H = classes(E, F); assert len(H) == 6; rng = np.random.default_rng(seed); end = time.time() + sec; best = []
flat = min(lp(E, F, np.zeros(84), 1)[0], lp(E, F, np.zeros(84), -1)[0])
while time.time() < end:
    sg = rng.choice([1, -1]); w = rng.normal(size=6) @ H; w *= CAP * rng.uniform(.2, 1) / np.abs(w).max(); f = lp(E, F, w, sg)[0]; st = CAP / 4
    while st > 2e-3 * CAP and time.time() < end:
        x = w + (rng.normal(size=6) * st) @ H; m = np.abs(x).max(); x = x * min(1, .999999 * CAP / m); v = lp(E, F, x, sg)[0]
        if v < f - 1e-9: w, f = x, v; st *= 1.3
        else: st *= .92
    best.append((float(f), float(np.abs(w).max())))
best.sort(); print('%s: no twist %.4f | factor at most exp(%g) an edge: least error %.4f at exp(%.2f), next %s, %d searches' % (name, flat, CAP, *best[0], [round(x, 4) for x, _ in best[1:4]], len(best)))
