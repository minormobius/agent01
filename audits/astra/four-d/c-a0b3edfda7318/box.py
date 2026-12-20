"""B7. Rebuild the box constraints, enumerate, compute ranks over Q and test congruence."""
from itertools import permutations
from collections import Counter
from pathlib import Path
import sys,json,subprocess
import numpy as np
from sympy.polys.matrices import DomainMatrix
from sympy import ZZ
from lifts import edges,faces,P,step,lab
from exact import base

# Choice of lifts is part of the box. Transcribed from the output of
# d4base.structure('plain'), verified against the quotient and root steps.
reps=np.array([[0,0,0],[0,0,2],[0,1,1],[0,1,-1],[0,2,2],[0,3,3],[1,0,1],[1,1,0],
               [1,2,1],[1,2,-1],[1,-1,0],[1,3,2],[2,4,0],[2,1,1],[2,2,0],[2,2,2],
               [2,3,1],[2,3,3],[3,4,1],[-1,0,-1],[3,1,0],[-1,1,2],[-1,2,3],[3,3,2]])
assert (reps%4==P).all() and faces[0]==(0,2,6)
flat=np.column_stack([np.vstack([reps,4*np.eye(3,dtype=int)]),np.zeros(27,int)])
shift=np.array([(reps[a]+step[a,b]-reps[b])//4 for a,b in edges])
data='\n'.join(' '.join(map(str,row)) for row in [*flat,*np.column_stack((edges,shift))])
out=subprocess.run([sys.argv[2]],input=data,text=True,capture_output=True,check=True).stdout
solutions=np.fromstring(out,dtype=int,sep=' ').reshape(-1,27,4)
assert len(set(map(bytes,solutions)))==len(solutions)


def rank(V):
    # Fixed periods. Use fraction-free elimination over the integers.
    R=np.zeros((84,96),int)
    for (a,b),r,e in zip(edges,R,V):
        r[4*a:4*a+4]=-e
        r[4*b:4*b+4]=e
    return DomainMatrix.from_list(R.tolist(),ZZ).to_sparse().rank()


def all_maps():
    # Enumerate all quotient triangle automorphisms via the image of
    # one flag. Propagation across edges forces every subsequent label.
    dual={}
    for t in faces:
        for a,b,c in permutations(t): dual.setdefault((a,b),set()).add(c)
    for t in faces:
        for seed in permutations(t):
            p=dict(zip(faces[0],seed))
            todo=[faces[0]]
            for face in todo:
                for a,b,c in permutations(face):
                    u,=dual[a,b]-{c}
                    choices=dual.get((p[a],p[b]),set())-{p[c]}
                    if len(choices)!=1: break
                    v,=choices
                    if u in p and p[u]!=v: break
                    if u not in p:
                        p[u]=v
                        todo.append((a,b,u))
                else: continue
                break
            else:
                if len(set(p.values()))==len(p)==24: yield [p[i] for i in range(24)]


maps=list(all_maps())
ranks=Counter()
full=[]
for z in solutions:
    assert np.all(abs(z-flat)<=[1,1,1,2]) and np.all((z.sum(1)%2)==0)
    assert (z[[0,2,6]]==flat[[0,2,6]]).all()
    V=np.array([z[b]-z[a] for a,b in edges])+shift@z[24:]
    assert np.all((V*V).sum(1)==2)
    D={(a,b):v for (a,b),v in zip(edges,V)}
    D.update({(b,a):-v for (a,b),v in zip(edges,V)})
    assert all(len(set(tuple(v) for (a,b),v in D.items() if a==i))==7 for i in range(24))
    r=rank(V)
    ranks[r]+=1
    if r==84:
        # Same edge Gram matrix up to induced signed permutation
        # implies an orthogonal map of all developed positions.
        if not full: ref=V@V.T
        witness=None
        for p in maps:
            Y=np.array([D[p[a],p[b]] for a,b in edges])
            if np.array_equal(Y@Y.T,ref):
                witness=p
                break
        full.append(dict(q=z[:24].tolist(),p=z[24:].tolist(),map_from_first=witness))
_,saved=base(lab,edges)
saved_map=None
for p in maps:
    Y=np.array([saved[p[a],p[b]] for a,b in edges])
    if np.array_equal(Y@Y.T,ref):
        saved_map=p
        break
assert saved_map
print(json.dumps(dict(map_to_saved=saved_map,total=len(solutions),ranks=dict(sorted(ranks.items())),automorphisms=len(maps),
                      congruent_to_first=sum(x['map_from_first'] is not None for x in full),full=full),indent=2))
