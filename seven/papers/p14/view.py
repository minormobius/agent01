"""Build the small, rounded rendering data from the integer certificate."""
import json
from pathlib import Path
import sys
here=Path(__file__).resolve().parent
z=json.loads((here/'disk5.json').read_text())
x,t=z['X'],z['T']

def sub(a,b):
    return [u-v for u,v in zip(a,b)]

def cross(a,b):
    return [a[i-2]*b[i-1]-a[i-1]*b[i-2] for i in range(3)]

def dot(a,b):
    return sum(i*j for i,j in zip(a,b))

order=[8]
for _ in range(20):
    options={a for f in t if order[-1] in f for a in f if 8<=a<29}
    order.append(min(options-set(order)))
assert sorted(order)==list(range(8,29))
q=z['Q']
def basis(i):
    h=[0,0,0]
    for a,b,c in t:
        if i in (a,b,c):
            d=cross(sub(x[b],x[a]),sub(x[c],x[a]))
            h=[m+n for m,n in zip(h,d)]
    return [[dot(h,z[k][i])/q**3]+[v/q for v in z[k][i]] for k in ['V','W']]
view=dict(P=[[round(v/q,9) for v in row] for row in x],T=t,ring=order,
          basis=[basis(i) for i in [0]+order],slow=z['slow'])
out=json.dumps(view,separators=(',',':'))+'\n'
if '--check' in sys.argv:
    if out!=(here/'view.json').read_text():
        raise ValueError("Stale figure")
else:
    (here/'view.json').write_text(out)
