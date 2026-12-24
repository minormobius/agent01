"""A3, A5. Exact integer geometry of finite decimal coordinates. Python 3.11+, standard library."""
from decimal import Decimal as D, getcontext
from itertools import combinations
from fractions import Fraction
from collections import Counter
from pathlib import Path
from hashlib import sha256
import json, re, sys
getcontext().prec = 95


def disk(n):
    rim = list(range(1, 8))
    parents = [0] + [1]*7
    faces = [(0, v, rim[(j+1)%7]) for j,v in enumerate(rim)]
    for _ in range(1, n):
        children = list(range(len(parents), len(parents)+len(rim)))
        parents.extend([2]*len(rim))
        nxt = []
        for j,v in enumerate(rim):
            faces.append((v, rim[(j+1)%len(rim)], children[j]))
            fan = [children[j-1]]
            for k in range(3-parents[v]):
                fan.append(len(parents))
                parents.append(1)
            fan.append(children[j])
            faces.extend((v, a, b) for a,b in zip(fan,fan[1:]))
            nxt.extend(fan[:-1])
        rim = nxt
    return len(parents), len(rim), sorted(tuple(sorted(f)) for f in faces)


def packing():
    F = [0,1]
    for _ in range(90):
        F.append(sum(F[-2:]))
    def V(n): return 7*F[2*n+1]-6
    counts = []
    for n in range(1,9):
        v, boundary, faces = disk(n)
        assert v == V(n) and boundary == 7*F[2*n] and len(faces) == v+V(n-1)-2
        counts.append([n,v,len(faces)])
    caps = {}
    for q in [2,10,100,500]:
        n = 1
        while V(n) <= (2*q*n+1)**3:
            n += 1
        caps[str(1/q)] = n-1
    return dict(layers_vertices_faces=counts,last_allowed=caps)


def sub(a,b): return (a[0]-b[0],a[1]-b[1],a[2]-b[2])
def dot(a,b): return a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
def cross(a,b): return (a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0])
def det(a,b,c): return dot(a,cross(b,c))
def sq(a): return dot(a,a)


def coords(P, binary=False):
    if binary:
        parts = [[float(x).as_integer_ratio() for x in p] for p in P]
        S = max(v for p in parts for u,v in p)
        return [tuple(u*(S//v) for u,v in p) for p in parts], S
    S = 10**max(0, max(-x.as_tuple().exponent for p in P for x in p))
    return [tuple(int(x*S) for x in p) for p in P], S


def lengths(X,S,E):
    vals = [(sq(sub(X[i],X[j])),i,j) for i,j in E]
    lo,hi = min(vals),max(vals)
    def err(t): return float(D(t[0]).sqrt()/S-1)
    return dict(min_signed=err(lo),min_edge=lo[1:],max_signed=err(hi),max_edge=hi[1:])


def measure(P,T,n,E,binary=False):
    X,S = coords(P,binary)
    def vec(a,b): return sub(X[b],X[a])
    def radius(sumv,count):
        value,idx = max((sq(sub(tuple(count*x for x in p),sumv)),i) for i,p in enumerate(X))
        return dict(distance=float(D(value).sqrt()/(S*count)),vertex=idx)
    def boxes(F):
        return [tuple(z for v in zip(*(X[i] for i in f)) for z in (min(v),max(v))) for f in F]
    # Sweep ordered x intervals. On the other axes reject only by exact integer gaps.
    def pairs(A,B,margin,same=False):
        events = sorted([(a[0],0,k) for k,a in enumerate(A)]+
                        ([] if same else [(b[0],1,k) for k,b in enumerate(B)]))
        active = [{},{}]
        for x,side,k in events:
            cur = (B if side else A)[k]
            candidates = active[0 if same else 1-side]
            expired = []
            for i,b in candidates.items():
                if b[1]+margin<x:
                    expired.append(i)
                elif (cur[2]<=b[3]+margin and b[2]<=cur[3]+margin and
                      cur[4]<=b[5]+margin and b[4]<=cur[5]+margin):
                    yield (k,i) if side==0 else (i,k)
            for i in expired: del candidates[i]
            active[side][k]=cur

    V = [(i,) for i in range(len(X))]
    vb,eb,tb = map(boxes,[V,E,T])
    sides = [[vec(a,b),vec(b,c),vec(c,a)] for a,b,c in T]
    normal = [cross(u,v) for u,v,_ in sides]
    incidence = [set() for _ in X]
    for i,f in enumerate(T):
        for k in f: incidence[k].add(i)
    def separate(u,A,B):
        p,q = [dot(u,X[x]) for x in A],[dot(u,X[x]) for x in B]
        return min(p)>max(q) or min(q)>max(p)

    counts = [len(T)*(len(T)-1)//2,0,0]
    close_boxes = 0
    for i,j in pairs(tb,tb,0,True):
        A,B = T[i],T[j]
        K = set(A)&set(B)
        if K:
            counts[0]-=1
            counts[len(K)]+=1
        if len(K)==2:
            assert dot(normal[i],vec(A[0],next(iter(set(B)-K))))!=0, ('coplanar hinge',i,j)
        elif K:
            z, = K
            a,b = [vec(z,k) for k in A if k!=z]
            c,d = [vec(k,z) for k in B if k!=z]
            # Kernel of the four signed rays. Intersection needs nonnegative coefficients.
            ker = [det(b,c,d),-det(a,c,d),det(a,b,d),-det(a,b,c)]
            assert min(ker)<0<max(ker), ('uncertified cones',i,j)
        else:
            close_boxes+=1
            assert (separate(normal[i],A,B) or separate(normal[j],A,B) or
                    any(separate(cross(u,v),A,B) for u in sides[i] for v in sides[j])), ('no separation',i,j)
    assert counts[2] == sum(1 for v in E if len(incidence[v[0]] & incidence[v[1]])==2)
    assert sum(len(c)*(len(c)-1)//2 for c in incidence) == counts[1]+2*counts[2]

    best = {}
    m = S*2//5 if n==6 else S//8
    def consider(tag,num,den,left,right):
        if num>=m*m*den: return
        q = Fraction(num,den*S*S)
        if tag not in best or q<best[tag][0]:
            best[tag] = (q,left,right)

    for i,j in pairs(vb,vb,m,True):
        consider('vv',sq(vec(i,j)),1,V[i],V[j])
    for i,j in pairs(vb,eb,m):
        if i in E[j]: continue
        a,b = E[j]
        w,u = vec(a,i),vec(a,b)
        if 0<dot(w,u)<sq(u):
            consider('ve',sq(cross(w,u)),sq(u),V[i],E[j])
    for i,j in pairs(vb,tb,m):
        if i in T[j]: continue
        normal_j=normal[j]
        if all(dot(cross(u,vec(a,i)),normal_j)>0 for a,u in zip(T[j],sides[j])):
            consider('vf',dot(vec(T[j][0],i),normal_j)**2,sq(normal_j),V[i],T[j])
    for i,j in pairs(eb,eb,m,True):
        a,b=E[i]
        c,d=E[j]
        if a in E[j] or b in E[j]:continue
        u,v,w=vec(a,b),vec(c,d),vec(a,c)
        h=cross(u,v)
        z=sq(h)
        if 0<dot(cross(w,v),h)<z and 0<dot(cross(w,u),h)<z:
            consider('ee',dot(w,h)**2,z,E[i],E[j])
    def distance(q):return float((D(q.numerator)/q.denominator).sqrt())
    def containing(feature):return set.intersection(*(incidence[i] for i in feature))
    q,l,r=min(best.values())
    witness=min((i,j) for i in containing(l) for j in containing(r) if not set(T[i])&set(T[j]))
    assert 'vv' in best and tuple(sorted(best['vv'][1]+best['vv'][2])) not in set(E)
    return dict(edges=lengths(X,S,E),central=radius(X[0],1),
                centroid=radius(tuple(map(sum,zip(*X))),len(X)),pairs_by_common_vertices=counts,
                disjoint_overlapping_boxes=close_boxes,improper=0,
                gap=distance(q),gap_faces=witness,gap_features=[l,r],
                gap_squared=str(q),nearest_unjoined=distance(best['vv'][0]),
                nearest_vertices=[*best['vv'][1],*best['vv'][2]])


def audit(n,lab,page):
    raw = Path(lab).read_bytes()
    data = json.loads(raw,parse_int=D,parse_float=D)
    P = data['P']
    T = [tuple(map(int,f)) for f in data['T']]
    count,rim,expected = disk(n)
    assert len(P)==count and sorted(tuple(sorted(f)) for f in T)==expected
    E = sorted({tuple(sorted(e)) for f in T for e in combinations(f,2)})
    degree = Counter(v for f in T for v in f)
    assert degree.most_common(1)[0][1]==7 and count-len(E)+len(T)==1
    out = dict(sha256=sha256(raw).hexdigest(),vertices=count,faces=len(T),edge_count=len(E),
               rim=rim,full=sum(v==7 for v in degree.values()),Euler=count-len(E)+len(T),
               lab=measure(P,T,n,E),binary64=measure(P,T,n,E,True))
    assert out["full"]==count-rim
    for mode in ("lab","binary64"):
        d=out[mode]
        gap,nearest=(0.3121,0.3162) if n==6 else (0.0832,0.0853)
        assert abs(d["gap"]-gap)<0.001 and abs(d["nearest_unjoined"]-nearest)<0.001
        err=max(-d["edges"]["min_signed"],d["edges"]["max_signed"])
        d["edge_tolerance_met"]=err<=(1.4e-12 if n==6 else 9e-16)
        d["central_tolerance_met"]=abs(d["central"]["distance"]-(5.82 if n==6 else 6.68))<=0.001
    if page:
        js=Path(page).read_bytes()
        flat=list(map(D,re.search(r"const flat = '([^']+)'",js.decode())[1].split(',')))
        page_P=list(zip(*[iter(flat)]*3))
        assert len(page_P)==count and len(flat)==3*count
        deviation=max(sum((x-y+c)**2 for x,y,c in zip(p,t,P[0])).sqrt() for p,t in zip(page_P,P))
        assert deviation < D('9e-10')
        out.update(page=measure(page_P,T,n,E),page_sha256=sha256(js).hexdigest(),page_shifted_error=float(deviation))
    return out


if __name__ == '__main__':
    assert __debug__, 'run without -O'
    n = int(sys.argv[1])
    print(json.dumps(dict(packing=packing(),sheet=audit(n,sys.argv[2],sys.argv[3] if len(sys.argv)>3 else None)),indent=2))
