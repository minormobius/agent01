"""Create compact geometry and score data from the verified coordinates."""
import json, sys
from pathlib import Path
from math import sqrt
here = Path(__file__).resolve().parent


def sub(p,q):
    return [a-b for a,b in zip(p,q)]


def dot(p,q):
    return sum(a*b for a,b in zip(p,q))


def cross(p,q):
    return [p[i-2]*q[i-1]-p[i-1]*q[i-2] for i in range(3)]


def patch(name):
    d = json.loads((here / (name+'.json')).read_text())
    x,v,t=d['X'],d['V'],d['T']
    h=[0]*len(x)
    for i,j,k in t:
        n=cross(sub(x[j],x[i]),sub(x[k],x[i]))
        for a in i,j,k:
            h[a]+=dot(n,v[a])
    order=[8]
    for _ in range(20):
        i=order[-1]
        options={a for f in t if i in f for a in f if 8<=a<29}-set(order)
        order.append(min(options))
    return dict(P=[[round(a/d['Q'],9) for a in p] for p in x],T=t,ring=order,
                ratios=[[h[i]/h[0] for i in order],
                        [sqrt(dot(v[i],v[i])/dot(v[0],v[0])) for i in order]])


out = json.dumps({name:patch(name) for name in ('d12','d49','d24','wide')},
                 separators=(',',':'))+'\n'
if '--check' in sys.argv:
    assert out==(here/'view.json').read_text()
else:
    (here/'view.json').write_text(out)
