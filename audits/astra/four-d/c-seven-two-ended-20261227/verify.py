"""Regenerate the template. Search for ordered separating covectors
by exact vertex enumeration in the unit cube, without numerical LP."""
import json
from pathlib import Path
from collections import Counter,defaultdict
from itertools import combinations,permutations,product

def sub(x,y): return tuple(a-b for a,b in zip(x,y))
def dot(x,y): return sum(a*b for a,b in zip(x,y))
def cross(a,b):
    x,y,z=a
    u,v,w=b
    return y*w-z*v,z*u-x*w,x*v-y*u
def norm(x): return sum(map(abs,x))
def mul(x,s): return tuple(a*s for a in x)
def gram(a,b): return sub(mul(a,dot(b,b)),mul(b,dot(a,b)))
def ceiling(a,b): return (a+b-1)//b

data=json.loads(Path('template.json').read_text())
p,u=data['points'],data['rates']
Q=10**15
assert len(p)==len(u)==24 and all(len(x)==3 and all(type(a)==int for a in x) for x in p+u)
assert p[0]==[0]*3 and p[1]==[Q,0,0] and p[2][2]==0<p[2][1]
assert all(x==y==0<z for x,y,z in u[:3]) and max(abs(z) for x in u for z in x)<=2*Q
# Each item is a type and a signed offset.
V,W,E,A,B,X,Y,Z=[(i,0) for i in range(8)]
trips=[(V,(0,1),(0,2)),(V,(0,2),W),(V,W,E),(V,E,(1,-2)),
       (E,(1,-2),A),(E,A,X),(E,X,Y),(E,Y,B),(E,B,W),(W,B,Z),(W,Z,(3,2))]
F=set()
offsets=defaultdict(set)
for t in trips:
    for i in range(3):
        f=tuple(3*v+(i+j)%3 for v,j in t)
        F.add(tuple(sorted(f)))
        if t!=trips[0]:
            for a,b in permutations(range(3),2):
                offsets[f[a],f[b]].add(t[b][1]-t[a][1])
assert max(map(len,offsets.values()))==1
edges={e for f in F for e in combinations(f,2)}
assert len(F)==31 and len(edges)==54
for t in range(8):
    neighbors=defaultdict(list)
    for tri in trips:
        for a,j in tri:
            if a==t:
                x,y=[(b,k-j) for b,k in tri if (b,k)!=(a,j)]
                neighbors[x].append(y)
                neighbors[y].append(x)
    d=sorted(map(len,neighbors.values()))
    length=[7,7,7,3,3,2,2,2][t]
    assert d==([2]*7 if t<3 else [1,1]+[2]*(length-1))
    seen=set()
    todo=[min(neighbors)]
    while todo:
        x=todo.pop()
        seen.add(x)
        todo.extend(set(neighbors[x])-seen)
    assert len(seen)==len(neighbors)

bounds=[0]
Emax=Lmax=0
for i in range(1,24):
    before=sorted(j for j,k in edges if k==i)
    rows=[sub(p[i],p[j]) for j in before]
    rhs=[Q+norm(x)*bounds[j] for j,x in zip(before,rows)]
    for j,x in zip(before,rows):
        Emax=max(Emax,abs(dot(x,x)-Q**2))
        Lmax=max(Lmax,abs(dot(x,sub(u[i],u[j]))))
    if len(rows)==1:
        assert i==1
        cols,d=rows,dot(rows[0],rows[0])
    elif len(rows)==2:
        a,b=rows
        cols=[gram(a,b),gram(b,a)]
        d=dot(a,cols[0])
        assert 5*d>Q**4
    else:
        a,b,c=rows
        cols=[cross(b,c),cross(c,a),cross(a,b)]
        d=abs(dot(a,cols[0]))
        assert 5*d>Q**3
    bounds.append(ceiling(max(sum(abs(x)*w for x,w in zip(col,rhs)) for col in zip(*cols)),d))
print('inverse, length^2 and rate numerators',max(bounds),Emax,Lmax)
assert max(bounds)==634 and Emax*10**14<5*Q*Q and Lmax*10**10<Q*Q
assert max(bounds)*(Emax+12*(Q//10**10)**2)<2*Q*(Q//10**10)

def normal(f):
    a,b,c=f
    return cross(sub(p[b],p[a]),sub(p[c],p[a]))
def disjoint(f,g):
    def bars(t): return [sub(p[i],p[j]) for i,j in combinations(t,2)]
    for n in [normal(f),normal(g)]+[cross(a,b) for a,b in product(bars(f),bars(g))]:
        D=[dot(n,sub(p[i],p[j])) for i,j in product(f,g)]
        if max(min(D),-max(D))>2*(Q//10**10)*norm(n): return True
    return False

def vertex(f,g,common):
    o=common[0]
    rows=[sub(p[o],p[i]) for i in f if i not in g]+[sub(p[i],p[o]) for i in g if i not in f]
    rows.extend(u[i] for i in common)
    eq=[(sub(p[o],p[common[1]]),0)] if len(common)>1 else []
    constraints=[(r,101*Q//10000) for r in rows]
    constraints+=[(tuple(s if h==i else 0 for h in range(3)),-1) for i in range(3) for s in (-1,1)]
    for active in combinations(constraints,3-len(eq)):
        (a,x),(b,y),(c,z)=eq+list(active)
        det=dot(a,cross(b,c))
        if not det: continue
        n=tuple((i*x+j*y+k*z)*(1 if det>0 else -1)
                for i,j,k in zip(cross(b,c),cross(c,a),cross(a,b)))
        if all(dot(n,v)>=abs(det)*t for v,t in constraints):
            assert all(dot(n,v)==0 for v,t in eq)
            assert max(map(abs,n))<=abs(det)
            assert min(dot(n,r)*100 for r in rows)>Q*abs(det)
            return True
    return False

pairs=Counter()
for f in F:
    speeds=[dot(normal(f),u[i]) for i in f]
    assert max(min(speeds),-max(speeds))*25>Q**3
for f,g in permutations(F,2):
    common=sorted(set(f)&set(g))
    pairs[len(common)]+=1
    assert (vertex(f,g,common) if common else disjoint(f,g)),(f,g)
assert pairs=={0:642,1:210,2:78}
print('ordered pairs',dict(sorted(pairs.items())),'common-label margin >= 0.0101')
