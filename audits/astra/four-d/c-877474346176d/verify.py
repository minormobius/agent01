"""Run from the owner's screw directory. --tight also replays the full cover."""
from pathlib import Path
import sys
from fractions import Fraction
sys.path.insert(0, str(Path(__file__).resolve().parents[1]/'c-5338e0c560500'))
from geometry import D, place, pierce, recipe, check, json
import pulse as pc
from crossing import sign

data=json.loads(Path('pulse.json').read_text())
F,X,h,move=check(data)
_,P=recipe(data)
deps={(74,0)}
while True:
    more={(i,j+k) for i,parents in enumerate(P) for v,j in parents
          for w,k in deps if v==w}
    if more<=deps: break
    deps|=more
events={(i,j+k) for i,f in enumerate(F) for v,j in f for w,k in deps if v==w}
assert deps=={(i,0) for i in (74,102,103,104)}
assert events=={(i,0) for i in (95,138,139,140,141,142)}
m,n=len(events),len(F)-len(events)
pairs=m*n+m*(m-1)//2+1443*(2*m*n+m*m)
assert pairs==2477043
print('moving vertices',sorted(deps),'face occurrences',sorted(events),'pairs',pairs)

base,_,B,shift,h0=pc.realize(data)
w=pc.twist(h0)
assert F==B
def direction(t):
    Y=pc.pose(data,t,10**10)
    p,q,r=(Y[i] for i in (48,103,104))
    normal=pc.cross(pc.sub(q,p),pc.sub(r,p))
    J=pc.dot(normal,(-w*p[1],w*p[0],pc.one))
    assert J.hi<0 or J.lo>0
    return J.lo>0
l,r=6670000000,6680000000
assert direction(l) and not direction(r)
while r-l>1:
    mid=(l+r)//2
    if direction(mid): l=mid
    else: r=mid
print('corner reversal in',l/1e10,r/1e10)
for t in (242106,242107):
    _,Y,_,_=place(data,D(t)/10**6)
    a,b,c=(Y[i] for i in (48,104,75))
    f,*weights=pierce(a,b,c,move(X[104],3),move(X[48],3))
    assert min(weights)>0 and f<1 and (f>0)==(t==242107)
    print(t,'/ 10^6, edge fraction and weights',float(f),*[float(x) for x in weights])
assert B[142]==((48,0),(104,0),(75,0))
Z=pc.pose(data,242107,10**6)
a,b,c=(Z[i] for i in (48,104,75))
p,q=shift(base[104],3),shift(base[48],3)
sgn=[sign(a,b,c,p),sign(a,b,c,q),sign(p,q,a,b),sign(p,q,b,c),sign(p,q,c,a)]
assert sgn==[-1,1,1,1,1]
print('strict interval signs',sgn)
if '--tight' in sys.argv:
    # Only the forbidden-rectangle inequality depends on this constant.
    pc.DROP=Fraction(242106,1000)
    pc.solve()
