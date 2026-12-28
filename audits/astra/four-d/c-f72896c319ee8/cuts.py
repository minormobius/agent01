"""From the screw directory, python3 -BS /path/to/cuts.py"""
import json, sys
from pathlib import Path
sys.path.insert(0,str(Path.cwd()))
from check import I,Q,rat,one,two,add,sub,dot,scale,cross,reconstruct
from gates import template

def directed_link(B,t):
    edges={}
    for f in B:
        for i,(v,h) in enumerate(f):
            if v==t:
                a,b=[(w,k-h) for w,k in (f[(i+1)%3],f[i-1])]
                assert a not in edges
                edges[a]=b
    starts=set(edges)-set(edges.values())
    first=next(iter(starts or edges))
    chain=[first]
    while chain[-1] in edges:
        chain.append(edges.pop(chain[-1]))
    assert not edges and len(chain)==len(set(chain))+(chain[-1]==first)
    return chain

def meet(a,b):
    return I(max(a.lo,b.lo),min(a.hi,b.hi))

def roots(C,P,T):
    # Unit spokes. Intersect two enclosures of cos(angle).
    u,v=sub(P,C),sub(T,C)
    d=sub(P,T)
    c=meet(dot(u,v),one-dot(d,d)*rat(1,2))
    assert (one+two*c).lo>0 and c.hi<Q
    k=(two*(one+two*c)*(one-c).inv()).root()
    l=(two*(one+c)).inv()
    m=add(C,scale(add(u,v),l))
    h=scale(cross(u,v),l*k)
    return add(m,h),sub(m,h)

def minor(P):
    # Expand around each possible base point and intersect.
    def around(a,b,c,d):
        return dot(sub(b,a),cross(sub(c,a),sub(d,a)))
    v=around(*P)
    for i in range(1,4):
        v=meet(v,rat((-1)**i)*around(*(P[i:]+P[:i])))
    return v

def piercing(points):
    # Radon partition of five 3D points. First two are the segment.
    cofs=[minor(points[:i]+points[i+1:])*rat((-1)**i) for i in range(5)]
    if cofs[0].hi<0: cofs=[-x for x in cofs]
    return min([x.lo for x in cofs[:2]]+[-x.hi for x in cofs[2:]])

def main():
    data=json.loads(Path('gates.json').read_text())
    X,D,B,move,h=reconstruct(data,*template(data))
    assert len(X)==128 and len(B)==167 and data['rise']==[1,520]
    links={i:directed_link(B,i) for i in range(21,55)}
    gaps={i for i,l in links.items() if len(l)==6}
    assert len(gaps)==16 and all(len(links[i])==8 for i in links.keys()-gaps)
    for level,count in [(500,10),(2000,9),(5000,6)]:
        cuts={int(i):r for i,r in data['cuts'][str(level)].items()}
        assert set(cuts)<=gaps
        if level==500: assert set(cuts)==gaps
        independent=set(data['independent']) if level==500 else set(cuts)
        assert independent<=cuts.keys() and len(independent)==count
        occupied=[]
        reach=0
        margins=[]
        radius=level*Q//10**6
        def box(p):
            a,j=p
            return tuple(I(x.lo-radius,x.hi+radius) for x in move(X[a],j))
        for i,pair in cuts.items():
            assert len(pair)==2
            support={(i,0),links[i][-1],links[i][0]}
            anchors=list(map(box,[(i,0),links[i][-1],links[i][0]]))
            for W,(side,u,j,n) in zip(roots(*anchors),pair):
                face=[anchors[0],anchors[1+side],W]
                old=[(a,b+j) for a,b in B[n]]
                if u<3:
                    edge=[old[u],old[(u+1)%3]]
                    support.update(edge)
                    test=list(map(box,edge))+face
                else:
                    support.update(old)
                    test=[face[u-3],W]+list(map(box,old))
                margin=piercing(test)
                assert margin>0,(level,i,u,margin/Q)
                margins.append(margin)
            if i in independent:
                occupied.extend(a for a,j in support)
            reach=max(reach,max(abs(j) for a,j in support))
        assert len(occupied)==len(set(occupied)) and reach<=600
        print(level,'roots',len(margins),'min cofactor (1e-9 units, floor)',min(margins)*10**9//Q,
              'independent',count,'types',len(occupied),'reach',reach)
if __name__=='__main__':
    main()
