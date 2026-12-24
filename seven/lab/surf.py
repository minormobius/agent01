# The forever surfaces as triangle meshes with shared vertex indices, consistently oriented,
# and the developing map of the never-rejoining sheet onto them.
import numpy as np, itertools, collections, json
from disk import disk

def _index(tris_xyz):
    idx={}; P=[]; T=[]; seen=set()
    for t in tris_xyz:
        ids=[]
        for p in t:
            k=tuple(np.round(np.array(p)*1e6).astype(np.int64))
            if k not in idx: idx[k]=len(P); P.append(np.array(p,float))
            ids.append(idx[k])
        key=tuple(sorted(ids))
        if key in seen or len(set(ids))<3: continue
        seen.add(key); T.append(ids)
    return np.array(P), T

def icosa(N=2):
    phi=(1+5**.5)/2; V=[]
    for s1 in (1,-1):
        for s2 in (1,-1): V += [(0,s1,s2*phi),(s1,s2*phi,0),(s2*phi,0,s1)]
    V=np.array(V)/2
    F=[f for f in itertools.combinations(range(12),3) if all(abs(np.linalg.norm(V[f[i]]-V[f[j]])-1)<1e-9 for i,j in ((0,1),(1,2),(0,2)))]
    tet=[np.array(t)/3**.5 for t in [(1,1,1),(1,-1,-1),(-1,1,-1),(-1,-1,1)]]
    cen=lambda f: V[list(f)].mean(0)
    rin=np.linalg.norm(cen(F[0])); roct=1/6**.5
    mouth=lambda s:[next(f for f in F if np.allclose(cen(f)/rin, s*t)) for t in tet]
    MA,MB=mouth(1),mouth(-1); d=[2*(rin+roct)*t for t in tet]; basis=[d[1]-d[0],d[2]-d[0],d[3]-d[0]]
    out=[]
    for a,b,c in itertools.product(range(-N,N+1),repeat=3):
        L=a*basis[0]+b*basis[1]+c*basis[2]
        for ce,M in ((L,MA),(L+d[0],MB)):
            for f in F:
                if f not in M: out.append(V[list(f)]+ce)
        for k,f in enumerate(MA):
            Pm=V[list(f)]+L; mid=L+d[k]/2; Qm=2*mid-Pm
            for x,y,z in ((0,1,2),(1,2,0),(2,0,1)): out.append([Pm[x],Pm[y],Qm[z]]); out.append([Qm[x],Qm[y],Pm[z]])
    return _index(out)

def lattice(which, N=3):
    d=json.load(open('fcc444_all.json')); pts=np.array(d['pts']); sol=d['sols'][1 if which=='plain' else 0]['tris']
    short=lambda v: ((v+2)%4)-2
    out=[]
    for t in sol:
        a,b,c=pts[t[0]],pts[t[1]],pts[t[2]]
        for k in itertools.product(range(-N,N+1),repeat=3):
            A=a+4*np.array(k); out.append(np.array([A,A+short(b-a),A+short(c-a)])/2**.5)
    return _index(out)

class Surface:
    def __init__(self,P,T):
        self.P=P; self.T=[list(t) for t in T]
        self.edge=collections.defaultdict(list)
        for ti,t in enumerate(self.T):
            for i in range(3): self.edge[frozenset((t[i],t[(i+1)%3]))].append(ti)
        assert max(len(v) for v in self.edge.values())<=2
        # orient consistently: neighbours traverse a shared edge in opposite directions
        done=[False]*len(self.T); 
        for s in range(len(self.T)):
            if done[s]: continue
            done[s]=True; st=[s]
            while st:
                ti=st.pop(); t=self.T[ti]
                for i in range(3):
                    a,b=t[i],t[(i+1)%3]
                    for tj in self.edge[frozenset((a,b))]:
                        if done[tj]: continue
                        u=self.T[tj]; k=u.index(a)
                        if u[(k+1)%3]==b: self.T[tj]=[u[0],u[2],u[1]]
                        done[tj]=True; st.append(tj)
        self.N=np.array([np.cross(P[t[1]]-P[t[0]],P[t[2]]-P[t[0]]) for t in self.T]); self.N/=np.linalg.norm(self.N,axis=1)[:,None]
        self.at=collections.defaultdict(list)
        for ti,t in enumerate(self.T):
            for v in t: self.at[v].append(ti)
        self.tri_of={frozenset(t):ti for ti,t in enumerate(self.T)}
    def full(self,v): return len(self.at[v])==7
    def ring(self,v):
        """neighbours of a full vertex in cyclic order, and the triangles between them"""
        t0=self.at[v][0]; t=self.T[t0]; k=t.index(v); a,b=t[(k+1)%3],t[(k+2)%3]
        ring=[a,b]; tris=[t0]; prev=a; cur=b; ti=t0
        while len(ring)<7:
            nxt=[tj for tj in self.edge[frozenset((v,cur))] if tj!=ti][0]
            w=[x for x in self.T[nxt] if x!=v and x!=cur][0]; ring.append(w); tris.append(nxt); ti=nxt; cur=w
        last=[tj for tj in self.edge[frozenset((v,cur))] if tj!=ti][0]; tris.append(last)
        assert set(self.T[last])=={v,cur,a}
        return ring,tris
    def other(self,ti,a,b):
        e=self.edge[frozenset((a,b))]; assert len(e)==2, 'ran off the block'
        return e[0] if e[1]==ti else e[1]

def develop(S,n,v0=None):
    """the n-layer never-rejoining sheet laid onto S: img[abstract vertex] = S vertex, timg[abstract triangle] = S triangle"""
    V,tris,ringno=disk(n)
    if v0 is None:
        c=S.P.mean(0); v0=min((v for v in range(len(S.P)) if S.full(v)), key=lambda v: np.linalg.norm(S.P[v]-c))
    ring,_=S.ring(v0)
    img={0:v0}; 
    for i in range(7): img[i+1]=ring[i]
    aedge=collections.defaultdict(list)
    for ti,t in enumerate(tris):
        for i in range(3): aedge[frozenset((t[i],t[(i+1)%3]))].append(ti)
    timg={}; queue=[]
    for ti,t in enumerate(tris):
        if all(v in img for v in t): timg[ti]=S.tri_of[frozenset(img[v] for v in t)]; queue.append(ti)
    while queue:
        ti=queue.pop(); t=tris[ti]
        for i in range(3):
            a,b=t[i],t[(i+1)%3]
            for tj in aedge[frozenset((a,b))]:
                if tj in timg: continue
                sj=S.other(timg[ti],img[a],img[b]); k=[x for x in tris[tj] if x!=a and x!=b][0]; w=[x for x in S.T[sj] if x!=img[a] and x!=img[b]][0]
                assert img.get(k,w)==w, 'the sheet does not develop consistently'
                img[k]=w; timg[tj]=sj; queue.append(tj)
    assert len(img)==V and len(timg)==len(tris)
    return V,tris,ringno,img,timg

if __name__=='__main__':
    for name,S in (('icosa',Surface(*icosa(2))),('plain',Surface(*lattice('plain'))),('mixed',Surface(*lattice('mixed')))):
        print(name,'surface:',len(S.P),'vertices',len(S.T),'triangles', 'full',sum(S.full(v) for v in range(len(S.P))))
        for n in range(1,7):
            try: V,tris,ringno,img,timg=develop(S,n)
            except AssertionError as e: print('  n',n,e); break
            vc=collections.Counter(img.values()); tc=collections.Counter(timg.values())
            print('  layers',n,'corners',V,'distinct points',len(vc),'most copies at a point',max(vc.values()),'| triangles',len(tris),'distinct',len(tc),'most copies',max(tc.values()), '| coincident corner pairs',sum(c*(c-1)//2 for c in vc.values()))
