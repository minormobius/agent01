"""Post-paper variant. Reuse the exact parameter-zero derivative of Theorem 4."""
from pathlib import Path
import json
from family import derivative, jump, live
from verify4 import disk, edges, rank, fans, clearance, cross, dot, sub

if not __debug__:
    raise RuntimeError('Enable assertions')

here = Path(__file__).resolve().parent
z = json.loads((here/'rim32.json').read_text())
Q,x,v,t = z['Q'],z['X'],z['V'],z['T']
n,triangles,r = disk(4)
assert n == 232 and list(map(list,triangles)) == t
assert [r[i] for i in range(n)] == [0]+[1]*7+[2]*21+[3]*56+[4]*147
assert Q == 10**220
for rows,limit in ((x,10),(v,10**8)):
    assert len(rows) == n
    assert all(len(p)==3 and all(type(u) is int and abs(u)<limit*Q for u in p) for p in rows)
slow = set(z['slow'])
assert 0 not in slow and all(type(i) is int and 0<=i<n for i in slow)
assert all(dot(v[i],v[i]) < 10**8*Q**2 for i in slow)

E = edges(t)
rank(z,E,derivative,'rim32-gram.json')
for a,b in E:
    e = sub(x[b],x[a])
    assert abs(dot(e,e)-Q*Q)*10**180 < Q*Q
    assert abs(dot(e,jump(v,live(a,b,slow))))*10**180 < Q*Q
print(len(x),'vertices',len(E),'edges',len(t),'triangles. Both residuals below 10^-180')
fans(z,x,v,v,t,slow)
clearance(z,t,8900,8900,initial=len(t))

h = [0]*n
for i,j,k in t:
    normal = cross(sub(x[j],x[i]),sub(x[k],x[i]))
    for a in (i,j,k):
        h[a] += dot(v[a],normal)
assert h[0]*100 > Q**3 and dot(v[0],v[0])*100 > Q**2
for ring,count in enumerate([3,8,15,32],1):
    fast = [i for i in range(n) if r[i]==ring and i not in slow]
    assert len(fast) == count
    for i in fast:
        assert dot(v[i],v[i])-dot(v[0],v[0]) > Q**2//100
        if ring<=3:
            assert h[i]-h[0] > Q**3//100
    print('ring',ring,'limit',count,'both metrics' if ring<=3 else 'Euclidean only',fast)
