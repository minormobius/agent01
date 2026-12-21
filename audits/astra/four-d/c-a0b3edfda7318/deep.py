"""Exact barycentric signs for the exceptional pairs left by the large-disk filter."""
import sys,json,subprocess
import numpy as np
from fractions import Fraction


def determinant(m):
    if len(m)==1: return m[0][0]
    return sum((-1)**i*x*determinant([r[:i]+r[i+1:] for r in m[1:]]) for i,x in enumerate(m[0]))


def crossing(A,B):
    X=[[float(x).as_integer_ratio() for x in row] for row in [*A,*B]]
    den=max(b for row in X for a,b in row)
    X=[[a*(den//b) for a,b in row] for row in X]
    m=[[b-a,c-a,d-e,d-f] for a,b,c,d,e,f in zip(*X)]
    rhs=[d-a for a,d in zip(X[0],X[3])]
    s=determinant(m)
    if s==0: raise ValueError("parallel affine spans")
    w=[determinant([r[:j]+[v]+r[j+1:] for r,v in zip(m,rhs)]) for j in range(4)]
    return [float(Fraction(x,s)) for x in [s-w[0]-w[1],*w[:2],s-w[2]-w[3],*w[2:]]]


def incident_ok(vertices):
    x=[[Fraction(float(v)) for v in row] for row in vertices]
    w=[[a-b for a,b in zip(row,x[0])] for row in x[1:]]
    return determinant([[sum(a*b for a,b in zip(r,s)) for r in w] for s in w])>0


def run(scan,filename,cut):
    from pathlib import Path
    src=json.loads(Path(filename).read_text())
    x,t=np.array(src['P']),np.array(src['T'])
    assert x.shape==(76616,4)
    assert len(t)==105875
    data=f"{len(x)} {len(t)} {cut}\n"+'\n'.join(' '.join(map(str,r)) for r in src['P']+src['T'])
    out=subprocess.run([scan],input=data,text=True,check=True,capture_output=True).stdout
    hits=[]
    incident=0
    pairs=0
    for line in out.splitlines():
        tag,a,b=line.split()
        a,b=int(a),int(b)
        if tag=='incident':
            incident+=1
            assert incident_ok(x[np.unique(t[[a,b]])])
        elif tag=='pair':
            pairs+=1
            w=crossing(x[t[a]],x[t[b]])
            if min(w)>=0: hits.append(dict(faces=[a,b],weights=w))
        else:
            assert tag=='counts'
            print(json.dumps(dict(file=Path(filename).name,vertices=len(x),triangles=len(t),cut=cut,
                     checked=a,incident=b,exact_incident=incident,exact_disjoint=pairs,
                     crossings=hits)))
            return
    raise ValueError("incomplete sweep")


if __name__=='__main__': run(sys.argv[1],sys.argv[2],float(sys.argv[3]))
