"""Do triangles that a symmetry of the order carries into each other ("same state", patches/states_396.json) turn the same way in the real sheet?   alike.py NAME ...

For each triangle: the rotation from its folded to its real position. The symmetries only shift the folded picture, so two such rotations can be compared directly.
Control: shuffle the states among triangles with the same folded facing. "as low" is the share of shuffles whose median is at least as small as the true one."""
import sys,itertools,random
import json,numpy as np
at={f:i for i,f in enumerate(sorted(json.load(open('patches/ring_396.json'))['patch']))};tri=json.load(open('patches/ring_396_corners.json'))
ids=lambda n:{at[f] for f in json.load(open(f'patches/{n}.json'))['patch']}
S=json.load(open('patches/states_396.json'))
def turn(n):
    D=json.load(open(f'sheets/{n}.json'));P=np.array(D['P']);F=np.array(D['fold']);ix={v:k for k,v in enumerate(D['ids'])};R={}
    for i in ids(n):
        v=[ix[x] for x in tri[i]]
        def fr(X): e=X[v[1]]-X[v[0]];m=np.cross(e,X[v[2]]-X[v[0]]);m/=np.linalg.norm(m);e=e/np.linalg.norm(e);return np.c_[e,np.cross(m,e),m]
        R[i]=fr(P)@fr(F).T
    return R
ang=lambda A,B:np.degrees(np.arccos(np.clip((np.trace(A.T@B)-1)/2,-1,1)))
for n in sys.argv[1:]:
    R=turn(n);I=sorted(R);a0=[ang(np.eye(3),R[i]) for i in I];sm=[ang(R[i],R[j]) for i,j in itertools.combinations(I,2) if S[i]==S[j]];al=[ang(R[i],R[j]) for i,j in itertools.combinations(I,2) if S[i]!=S[j]];m=np.median(sm)
    rd=random.Random(1);ps=[]
    for _ in range(400):      # shuffle the states over the triangles
        s=[S[i] for i in I];rd.shuffle(s);ps.append(np.median([ang(R[I[x]],R[I[y]]) for x,y in itertools.combinations(range(len(I)),2) if s[x]==s[y]]))
    D=json.load(open(f'sheets/{n}.json'));F=np.array(D['fold']);ix={v:k for k,v in enumerate(D['ids'])}
    def nrm(i): p=F[[ix[x] for x in tri[i]]];m=np.cross(p[1]-p[0],p[2]-p[0]);return tuple(np.round(m,2)+0.)
    NN={i:nrm(i) for i in I};ct=[ang(R[i],R[j]) for i,j in itertools.combinations(I,2) if S[i]!=S[j] and NN[i]==NN[j]]
    ps2=[];by={}
    for i in I: by.setdefault(NN[i],[]).append(i)
    M={(i,j):ang(R[i],R[j]) for i,j in itertools.combinations(I,2) if NN[i]==NN[j]}
    for _ in range(1000):
        s={}
        for L in by.values():
            z=[S[i] for i in L];rd.shuffle(z);s.update(zip(L,z))
        ps2.append(np.median([v for (i,j),v in M.items() if s[i]==s[j]]))
    print('same facing shuffle: as low %.3f, median of shuffles %.1f'%(np.mean([p<=m for p in ps2]),np.median(ps2)),'same-state pairs facing differently',sum(S[i]==S[j] and NN[i]!=NN[j] for i,j in itertools.combinations(I,2)))
    print(n,len(I),'turn from the fold: median %.1f, max %.1f deg'%(np.median(a0),max(a0)),'| between same-state triangles %.1f (%d pairs), same folded facing but other state %.1f, all others %.1f | shuffled as low: %.3f'%(m,len(sm),np.median(ct),np.median(al),np.mean([p<=m for p in ps])))
