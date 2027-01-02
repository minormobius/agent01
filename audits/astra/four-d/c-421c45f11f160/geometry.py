"""Recover the two derivative systems, support inequalities and folded disks."""
from collections import Counter, defaultdict
from math import gcd
from patch import *


def disk(mp, boundary):
    """Collapse labels and orient the resulting simplicial complex from its boundary."""
    fs={''.join(sorted(mp.get(v,v) for v in f)) for f in faces}
    count=Counter(e for f in fs for e in edges_of([f]))
    assert all(w in (1,2) for w in count.values())
    cycle=[boundary[i-1]+v for i,v in enumerate(boundary)]
    assert sorted(e for e,w in count.items() if w==1)==sorted(''.join(sorted(e)) for e in cycle)
    vertices=set(''.join(fs))
    assert len(vertices)-len(count)+len(fs)==1
    for v in vertices:
        edges=[f.replace(v,'') for f in fs if v in f]
        seen=set(edges[0])
        for _ in edges:
            for e in edges:
                if seen.intersection(e):
                    seen.update(e)
        assert seen==set(''.join(edges))
    todo=cycle[:1]
    out=[]
    while todo:
        a,b=todo.pop()
        for f in tuple(fs):
            if a in f and b in f:
                c,=set(f)-{a,b}
                out.append(a+b+c)
                fs.remove(f)
                todo.extend([c+b,a+c])
                break
    assert not fs
    directed=Counter(r[:2] for f in out for r in rot(f))
    assert directed-(Counter(e[::-1] for e in directed))==Counter(cycle)
    assert all(n==1 for n in directed.values())
    return out,cycle


def projection(x,dt,mp,boundary,tilt,orientation):
    fs,cycle=disk(mp,boundary)
    p={v:x[v][1:] for v in names}
    q={v:add(dt[v][1:],mul(x[v][0],tilt)) for v in names}
    def edge(a,b):
        return sub(p[b],p[a]),sub(q[b],q[a])
    linear=[]
    for a,b,c in fs:
        u,du=edge(a,b)
        v,dv=edge(a,c)
        d=area(u,v)
        assert (sign(d) or sign(area(u,dv)+area(du,v)))==orientation
        if not d:
            linear.append(a+b+c)
    for j,(a,b) in enumerate(cycle):
        c=cycle[(j+1)%len(cycle)][1]
        u,du=edge(b,a)
        v,dv=edge(b,c)
        u=u if any(u) else du
        v=v if any(v) else dv
        assert area(u,v) or sign(dot(u,v))<0
    normals=sorted((vec(i,j) for i,j in product(range(-24,25),repeat=2) if gcd(i,j)==1),
                   key=lambda r:float(value(dot(r,r))))
    n=0
    for e,f in combinations(cycle,2):
        if set(e).isdisjoint(f):
            rays=[p0 if any(p0) else p1 for p0,p1 in (edge(*ab) for ab in product(e,f))]
            assert any(all(sign(dot(r,d))>0 for d in rays) for r in normals),(e,f)
            n+=1
    print('disk faces, linear areas, boundary rays, separated nonneighbors:',len(fs),len(linear),len(cycle),n)


for x,g,labels,t,s in [
    (back,return_metric,'XUyzAIZVNM',[0,0,-1,Q(-3,2),-2,-2,-1,-12,0,0],[1,1]+[0]*8),
    (slide,slide_metric,'XUyNzAZIVj',[-3,-2]+[0]*8,[0]*5+[Q(1,9)]*5)]:
    dt,ds=[fixed_rates(x,g,dict(zip(labels,h,strict=True))) for h in [t,s]]
    dist=size2(sub(x['j'],x['x']),g)
    print('32 unit bars, two full rank solves. Squared back gap',K.to_sympy(dist))
    if x is back:
        assert dist==Q(5329,1947)
        for group in ('AyYU','VzB','ICX'):
            for a,b in combinations(group,2):
                w,=leading(dt,ds,a,b)
                assert not any(w[:2]) and sign(w[2])==1
        args=(dict(X='C',U='Y'),'ZWYxNyzMjVI',vec(-1,Q(-1,4)),1)
    else:
        assert dist==Q(1)
        for a,b in retract.items():
            assert dt[a]==dt[b] and sub(ds[a],ds[b])==offset
        for v,r in flat_t.items():
            assert dt[v]==vec(0,0,r)
        args=(retract,'zWYXUxNM',vec(0,1),-1)
    stats=Counter(separate(x,f,h,lambda a,b:leading(dt,ds,a,b)) for f,h in combinations(faces,2))
    assert sum(stats.values())==136
    print('all 136 supports by number of matching corners',sorted(stats.items()))
    projection(x,dt,*args)
