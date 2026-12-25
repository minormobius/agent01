"""Rounded data for Figure 1, in cyclic order on each of the three rings."""
from pathlib import Path
import json
import sys

here = Path(__file__).resolve().parent

def sub(a,b):
    return [u-v for u,v in zip(a,b)]

def cross(a,b):
    return [a[i-2]*b[i-1]-a[i-1]*b[i-2] for i in range(3)]

def dot(a,b):
    return sum(i*j for i,j in zip(a,b))

def build(name):
    z=json.loads((here/name).read_text())
    x,t,q=z['X'],z['T'],z['Q']
    def cycle(lo,hi):
        order=[lo]
        for _ in range(hi-lo-1):
            options={a for f in t if order[-1] in f for a in f if lo<=a<hi}
            order.append(min(options-set(order)))
        assert sorted(order)==list(range(lo,hi))
        assert any(lo in f and order[-1] in f for f in t)
        return order
    def basis(i):
        h=[0,0,0]
        for a,b,c in t:
            if i in (a,b,c):
                d=cross(sub(x[b],x[a]),sub(x[c],x[a]))
                h=[m+n for m,n in zip(h,d)]
        v=z['V'][i]
        w=z['W'][i] if 'W' in z else [0,0,0]
        if 'W' not in z and i in z['slow']:
            v,w=w,v
        return [[dot(h,u)/q**3]+[b/q for b in u] for u in (v,w)]
    return dict(P=[[round(v/q,9) for v in row] for row in x],T=t,
                rings=[cycle(1,8),cycle(8,29),cycle(29,85),cycle(85,232)],
                basis=[basis(i) for i in range(232)],slow=z['slow'])

views=[build('family.json'), build('disk4.json')]
rays=json.loads((here/'rays.json').read_text())
views[0]['rays']={j:row[0] for j,row in rays.items()}
views[1]['rays']={}
out=json.dumps(views,separators=(',',':'))+'\n'
if '--check' in sys.argv:
    if out!=(here/'view.json').read_text():
        raise ValueError("Stale figure")
else:
    (here/'view.json').write_text(out)
