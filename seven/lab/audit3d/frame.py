# Independent check of the newest repeating frame (float64, own code): lengths, field, crossings, disk count, flux.
#   python3 frame.py <frame.json>     (seven/lab/refit/frame.json on claude/seven-frame-refit)
import json, sys, os, numpy as np, collections
sys.set_int_max_str_digits(0)
d=json.load(open(sys.argv[1])); Q=d['Q']; T=np.array(d['T'])
fl=lambda A: np.array([[float((c*10**25)//Q)/1e25 for c in r] for r in A]); X=fl(d['X']); V=fl(d['V'])
E=collections.Counter(); D={}
for t in T.tolist():
    for i in range(3): D[(t[i],t[(i+1)%3])]=t[(i+2)%3]; E[tuple(sorted((t[i],t[(i+1)%3])))]+=1
e=np.array(list(E)); assert len(D)==3*len(T) and max(E.values())==2
print('V E F',len(X),len(e),len(T),'euler',len(X)-len(e)+len(T),' worst edge error %.1e'%np.abs(np.linalg.norm(X[e[:,0]]-X[e[:,1]],axis=1)-1).max(),
      ' worst field error %.1e'%np.abs(((X[e[:,0]]-X[e[:,1]])*(V[e[:,0]]-V[e[:,1]])).sum(1)).max())
P=X[T]; N=np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]); print('least (normal . velocity) at a corner: %.2e'%np.einsum('ij,ikj->ik',N,V[T]).min())
# crossings: every edge against every triangle that shares no corner with it
lo,hi=P.min(1),P.max(1); bad=0; n=0; close=9
for a,b in e:
    p,q=X[a],X[b]; k=np.where((lo<=np.maximum(p,q)+1e-9).all(1)&(hi>=np.minimum(p,q)-1e-9).all(1)&(T!=a).all(1)&(T!=b).all(1))[0]
    if not len(k): continue
    A,B,C=P[k,0],P[k,1],P[k,2]; n+=len(k); nn=N[k]; s=((p-A)*nn).sum(1); t=((q-A)*nn).sum(1); u=q-p
    z=lambda F,G: np.sign((np.cross(F-p,G-p)@u)); g=np.c_[z(A,B),z(B,C),z(C,A)]
    bad+=int(((s*t<=0)&((g>=0).all(1)|(g<=0).all(1))).sum())
print('edge against triangle, no shared corner:',n,'near pairs, crossing:',bad)
# develop the canonical disk from corner 0: walk outward, face by face, counting which faces of rings 1-6 are present
deg=collections.Counter(T.ravel().tolist())
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); from disk import disk
Vn,F=disk(6)[:2]; F=[tuple(map(int,f)) for f in F]; by=collections.defaultdict(list)
for i,f in enumerate(F):
    for j in range(3): by[frozenset((f[j],f[(j+1)%3]))].append(i)
def develop(flip):
    r=[1]+[0]; f0=F[0]; m={}; nb=D[(0,1)]
    g=f0 if 0==f0[0] else f0[f0.index(0):]+f0[:f0.index(0)]
    img=(0,1,nb) if not flip else (0,nb,1); m=dict(zip(g,img)); got={0}; st=[0]
    while st:
        i=st.pop(); f=F[i]
        for j in range(3):
            a,b=f[j],f[(j+1)%3]
            for k in by[frozenset((a,b))]:
                if k in got: continue
                c=next(v for v in F[k] if v!=a and v!=b); w=[D.get((m[a],m[b])),D.get((m[b],m[a]))]; cur=m[f[(j+2)%3]]
                w=[z for z in w if z is not None and z!=cur]
                if not w: continue
                if c in m and m[c]!=w[0]: return None
                m[c]=w[0]; got.add(k); st.append(k)
    return m,got
m,got=develop(False); band=[7,28,112]; print('faces of the canonical six-ring disk present:',len(got),'of',len(F),' distinct corners:',len(set(m.values()))==len(m))
rings=[]; tot=0
for r in range(1,7):
    k=len(disk(r)[1]); rings.append(sum(1 for i in got if i<k)-tot); tot+=rings[-1]
print('  by ring:',rings,'of',[len(disk(r)[1])-(len(disk(r-1)[1]) if r>1 else 0) for r in range(1,7)])
# paper 2's scalar on this frame's own field: positive at every finished corner, cancelling along inner edges
p=19/12; f=lambda t: np.sign(t)*abs(t)**p; full=[v for v in deg if deg[v]==7 ]
U=N/np.linalg.norm(N,axis=1)[:,None]; at={}
for i,t in enumerate(T.tolist()):
    for j in range(3): at[(t[j],t[(j+1)%3])]=i
J={}
for (a,b),i in at.items():
    if (b,a) in at:
        ax=X[b]-X[a]; M,Nn=U[at[(b,a)]],U[i]; th=np.arctan2(np.cross(M,Nn)@ax,M@Nn); J[(a,b)]=-th*f(ax@V[a])
print('worst |J(a,b)+J(b,a)|: %.1e'%max(abs(J[k]+J[k[::-1]]) for k in J if k[::-1] in J))
out=collections.defaultdict(list)
for (a,b),v in J.items(): out[a].append(v)
r=[sum(out[v])/np.linalg.norm(V[v])**p for v in full if len(out[v])==7]; print('finished corners:',len(r),' least outflow / |velocity|^p: %.4f (paper 2 says >= 0.007)'%min(r))
fs=set(full); print('total made at finished corners %.4f = total leaving to unfinished corners %.4f'%(sum(sum(out[v]) for v in full), sum(v for (a,b),v in J.items() if a in fs and b not in fs)))
