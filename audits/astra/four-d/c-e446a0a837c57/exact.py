"""Rebuild C1 and C2 from just the quotient faces and the integer data. No owner imports."""
import json
import sys
from collections import Counter, defaultdict
from fractions import Fraction
from itertools import combinations, permutations, product
from math import gcd, sqrt
from pathlib import Path
import numpy as np


def add(a,b): return tuple(x+y for x,y in zip(a,b))
def sub(a,b): return tuple(x-y for x,y in zip(a,b))
def neg(a): return tuple(-x for x in a)
def dot(a,b): return sum(x*y for x,y in zip(a,b))
def cross(a,b):
    return (a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0])
def sides(t): return zip(t,t[1:]+t[:1])
def edge(a,b): return (a,b) if a<b else (b,a)
def det(a,b,c): return dot(a,cross(b,c))


def topology(lab):
    # Project the plain FCC faces to the 24 classes, independently of any spatial lift.
    src=json.loads((lab/'fcc444_all.json').read_text())
    raw=src['sols'][1]['tris']
    labels=sorted({x for f in raw for x in f},key=lambda i:src['pts'][i])
    faces=sorted(tuple(sorted(labels.index(i) for i in t)) for t in raw)
    assert len(set(faces))==len(faces)==56 and len(labels)==24
    adj=defaultdict(set)
    opp=defaultdict(list)
    for t in faces:
        for i,j in sides(t):
            adj[i].add(j)
            adj[j].add(i)
            opp[edge(i,j)].append(sum(t)-i-j)
    assert len(opp)==84 and all(len(o)==2 for o in opp.values())
    # Choose orientations by propagating across each edge. Each link must be one 7-cycle.
    oriented={faces[0]:faces[0]}
    queue=[faces[0]]
    for t in queue:
        for a,b in sides(oriented[t]):
            c,=set(opp[edge(a,b)])-set(t)
            key=tuple(sorted((a,b,c)))
            if key not in oriented:
                oriented[key]=(b,a,c)
                queue.append(key)
            assert (b,a) in sides(oriented[key])
    assert len(oriented)==56
    links=[{} for _ in labels]
    for t in oriented.values():
        for i,j in sides(t):
            links[i][j]=sum(t)-i-j
    for link in links:
        z=min(link)
        ring=[]
        while z not in ring:
            ring.append(z)
            z=link[z]
        assert len(ring)==len(link)==7 and z==ring[0]
    return faces,sorted(opp),links


def base(lab,edges):
    with np.load(lab/'sheets/base_d4.npz',allow_pickle=False) as z:
        assert str(z['surface'])=='plain' and all(z[a].dtype.kind=='i' for a in ('q','p'))
        q=list(map(tuple,z['q'].tolist()))
        p=list(map(tuple,z['p'].tolist()))
    assert len(q)==24 and p==[(-2,-2,-2,0),(-2,2,-2,0),(2,-2,-2,0)]
    assert all(sum(x)%2==0 for x in q)
    # The period subgroup is 4Z^3 union ((2,2,2)+4Z^3), last coordinate zero.
    def period(x):
        return x[3]==0 and x[0]%4 in [0,2] and x[0]%4==x[1]%4==x[2]%4
    assert all(not period(sub(x,y)[:3]+(0,)) for x,y in combinations(q,2))
    roots=set(t for i,j in product((-1,1),repeat=2) for t in permutations((0,0,i,j)))
    vec={}
    for a,b in edges:
        d,=[r for r in roots if period(sub(add(q[a],r),q[b]))]
        vec[a,b]=d
        vec[b,a]=neg(d)
    # Check that the periods of the lifted component span the stated lattice.
    ref={0:q[0]}
    queue=[0]
    for i in queue:
        for (a,b),d in vec.items():
            if a==i and b not in ref:
                ref[b]=add(ref[a],d)
                queue.append(b)
    assert len(ref)==24
    loops={sub(add(ref[a],v),ref[b])[:3] for (a,b),v in vec.items()}
    assert gcd(*(abs(det(*tr)) for tr in combinations(loops,3)))==abs(det(*(v[:3] for v in p)))==32
    return q,vec


def grow(links,root,n):
    # Develop a marked link, then fill each exterior fan in cyclic order.
    lab=[root]
    v=min(links[root])
    for _ in range(7):
        lab.append(v)
        v=links[root][v]
    rim=list(range(1,8))
    parents=[0]+[1]*7
    faces=[(0,i,i%7+1) for i in rim]
    for _ in range(1,n):
        outer=[]
        for i,a in enumerate(rim):
            L=links[lab[a]]
            b=rim[(i+1)%len(rim)]
            u=lab[rim[i-1]]
            sector=[]
            for j in range(4-parents[a]):
                u=L[u]
                sector.append(len(lab))
                lab.append(u)
                parents.append(2 if j==0 else 1)
            assert L[L[u]]==lab[b]
            outer.append(sector)
        for i,a in enumerate(rim):
            b=(i+1)%len(rim)
            seq=[rim[i-1]]+outer[i]+[outer[b][0]]
            faces.extend((a,j,k) for j,k in zip(seq,seq[1:]))
        rim=sum(outer,[])
    assert all(links[lab[a]][lab[b]]==lab[c] for a,b,c in faces)
    return lab,faces


def matrix(lab):
    with np.load(lab/'sheets/sos_d4_2.npz',allow_pickle=False) as z:
        assert int(z['bits'])==40 and int(z['d'])==2 and str(z['base'])=='base_d4.npz'
        assert z['L'].shape==(24,63,63) and z['L'].dtype.kind=='i'
        L=z['L'].astype(object)
        assert not np.triu(L,1).any()
    return (L@L.transpose(0,2,1)).tolist()


def certificate(lab,edges,links,vec):
    gram=matrix(lab)
    den=4**40
    diag=[]; off=[]; absrow=[]; stencils=set(); counts=[]; nterms=0
    names={}
    for root in range(24):
        # All contributing centers are within 2 of the first endpoint.
        # Every vertex and induced edge of their windows belongs to this 4-ball.
        tag,tri=grow(links,root,4)
        adj=[set() for _ in tag]
        for t in tri:
            for i,j in sides(t):
                adj[i].add(j)
                adj[j].add(i)
                assert (tag[i],tag[j]) in vec
        local={(i,j):vec[tag[i],tag[j]] for i,A in enumerate(adj) for j in A}
        out={b:defaultdict(int) for a,b in edges if a==root}
        tally=Counter()
        assert len(tag)==232 and len(tri)==315
        for center in range(29):
            # Enumerate ALL paths through length two, then choose the
            # lexicographically first among shortest. No quotient merging.
            paths=defaultdict(list)
            paths[center].append(())
            for u in adj[center]:
                assert len(adj[center])==len(adj[u])==7
                paths[u].append((local[center,u],))
                for v in adj[u]:
                    paths[v].append((local[center,u],local[u,v]))
            first={k:min(w,key=lambda x:(len(x),x)) for k,w in paths.items()}
            ordered=sorted((edge(first[i],first[j]),(i,j)) for i in paths for j in adj[i] if i<j and j in paths)
            key=tuple(e for e,f in ordered)
            assert len(first)==29 and len(set(key))==len(ordered)==63
            assert names.setdefault(tag[center],key)==key
            for k,(_,e) in enumerate(ordered):
                if e[0]!=0 or tag[e[1]] not in out: continue
                b=tag[e[1]]
                tally[b]+=1
                for (_,f),z in zip(ordered,gram[tag[center]][k]):
                    out[b][f]+=z
                    nterms+=1
        for b,row in out.items():
            counts.append(tally[b])
            u,=[i for i in adj[0] if tag[i]==b]
            e=(0,u)
            absrow.append(sum(map(abs,row.values())))
            # Assemble RR* independently by summing forces at both endpoints.
            for i,j in ((0,u),(u,0)):
                for k in adj[i]:
                    row[edge(i,k)]-=den*dot(local[i,j],local[i,k])
            diag.append(-row.pop(e))
            off.append(sum(map(abs,row.values())))
            stencils.add(len(row)+1)
    assert len(names)==24 and len(diag)==84 and set(counts)=={18}
    lower=Fraction(min(diag)-max(off),2*den)
    assert lower>Fraction(2491,10**6) and lower>Fraction(4991,10**5)**2
    return dict(rows=len(diag),terms=nterms,per_edge=sorted(set(counts)),columns=sorted(stencils),
                denominator=den,min_diag=min(diag),max_diag=max(diag),max_off_sum=max(off),
                lattice_off=float(max(off)/den),max_abs_sum_T=max(absrow)/den,
                unit_bound=str(lower),unit_rr=float(lower),unit_sigma=sqrt(lower))


def shadow(faces,q,vec):
    # No inverse, cutoff on period coefficients, or floating point.
    tris=[]
    for a,b,c in faces:
        assert add(vec[a,b],vec[b,c])==vec[a,c]
        t=[q[a][:3],add(q[a],vec[a,b])[:3],add(q[a],vec[a,c])[:3]]
        assert any(cross(sub(t[1],t[0]),sub(t[2],t[0])))
        tris.append(tuple(t))
    span=[max(z)-min(z) for z in zip(*(v for t in tris for v in t))]
    shifts=[h for h in product(*(range(-m-2,m+3) for m in span))
            if h[0]%4 in (0,2) and h[0]%4==h[1]%4==h[2]%4]
    # Each axis gives a lower bound, even for a skew or coplanar pair.
    # After cancelling common barycentric mass, positive and negative parts
    # have disjoint support. Check every assignment of the shared vertices.
    axes=sorted((a for a in product(range(-3,4),repeat=3) if gcd(*a)==1),key=lambda a:dot(a,a))
    count=Counter()
    tests=0
    witness=None
    for shift in shifts:
        for j,t in enumerate(tris):
            B=tuple(add(x,shift) for x in t)
            bounds=[(min(u),max(u)) for u in zip(*B)]
            for i,A in enumerate(tris):
                same=i==j and not any(shift)
                common=sorted(set(A)&set(B))
                if not same: count[len(common)]+=1
                if not common and any(max(z)<l or min(z)>h for z,(l,h) in zip(zip(*A),bounds)): continue
                for k in range(1<<len(common)):
                    left=set(A);right=set(B)
                    for m,v in enumerate(common):
                        (left if k>>m&1 else right).remove(v)
                    if not left or not right: continue
                    tests+=1
                    for u in axes:
                        g=min(dot(x,u) for x in left)-max(dot(x,u) for x in right)
                        if g>0 and 3*g*g>=dot(u,u): break
                    else: raise ValueError(('no separating projection',i,j,shift,left,right))
                    if witness is None and not common and 3*g*g==dot(u,u):
                        # Look for a pair of small-denominator convex combinations
                        # attaining squared distance 1/3. Store integer numerators.
                        def lattice6(vertices):
                            a,b,c=vertices
                            for i0 in range(7):
                                for i1 in range(7-i0):
                                    w=(i0,i1,6-i0-i1)
                                    yield tuple(dot(w,y) for y in zip(a,b,c)),w
                        R=dict(lattice6(B))
                        for x,wa in lattice6(A):
                            y=tuple(a-6*g*b//dot(u,u) for a,b in zip(x,u))
                            if y in R and dot(sub(x,y),sub(x,y))==12:
                                witness=dict(A=A,B=B,weights_over_six=[wa,R[y]],six_times_points=[x,y])
                                break
    assert witness and count=={0:435008,1:672,2:168}
    return dict(span=span,translates=len(shifts),by_intersection=dict(sorted(count.items())),
                support_tests=tests,squared_gap_in_unit_edges='1/6',witness=witness)


if __name__=='__main__':
    assert __debug__
    lab=Path(sys.argv[1])
    faces,edges,links=topology(lab)
    q,vec=base(lab,edges)
    print(json.dumps(dict(certificate=certificate(lab,edges,links,vec),shadow=shadow(faces,q,vec)),indent=2))
