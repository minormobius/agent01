"""Rebuild the reach witness independently. Run from the pinned reach/ directory.

Write integer positions and face indices to stdout for cover.cpp.
"""
import hashlib
import json
import struct
import sys
from decimal import Decimal
from pathlib import Path

def report(*args):
    print(*args, file=sys.stderr, flush=True)

def seed():
    data = json.loads(Path("../sheets/hinged_8.json").read_bytes(), parse_float=Decimal)
    points, recorded = data["P"], [tuple(t) for t in data["T"]]
    shell = list(range(1, 8))
    F = [(0, i, i % 7 + 1) for i in shell]
    d = [7] + [2]*7
    for band in range(2, 9):
        m = len(shell)
        tips = list(range(len(d), len(d)+m))
        d.extend([1]*m)
        F.extend((v, tips[i], shell[(i+1)%m]) for i, v in enumerate(shell))
        keep = set(shell) if band < 8 else {t[0] for t in recorded[len(F):]}
        fans, rim = [], []
        for i,v in enumerate(shell):
            if v not in keep:
                continue
            a, b = tips[i-1], tips[i]
            path = [a] + list(range(len(d), len(d)+4-d[v])) + [b]
            d[a] += 1
            d[b] += 1
            d.extend([2]*(len(path)-2))
            fans.extend((v,x,y) for x,y in zip(path,path[1:]))
            rim.extend(path[:-1])
        F.extend(fans if band < 8 else sorted(fans,key=lambda f:f[0]))
        shell = rim
    assert F == recorded and len(d) == len(points)
    return points, F, 8526

def rebuild():
    P,F,start = seed()
    d = bytearray(len(P))
    for t in F:
        for v in t:
            d[v] += 1
    data = Path("reach.bin").read_bytes()
    assert hashlib.sha256(data).hexdigest() == "fc26c1315dccaba18ff4bb93794f3d079460fcf84afeb004fb9fa3862fcd3502"
    assert data[:8] == b"REACH001"
    cur = 8
    for ring in range(9,44):
        def unpack(fmt):
            nonlocal cur
            vals = struct.unpack_from("<"+fmt, data, cur)
            cur += struct.calcsize("<"+fmt)
            return vals
        r, count, good, *fails = unpack("6I")
        assert r == ring and count == good + sum(fails)
        chosen = unpack(f"{good}I")
        assert sorted(set(chosen)) == list(chosen)
        n, = unpack("I")
        now = len(P)
        P.extend(unpack("3d") for _ in range(n))
        arcs = [(x,y) for _,x,y in F[start:]]
        pred = {y:x for x,y in arcs}
        succ = dict(arcs)
        assert len(pred) == len(succ) == len(arcs)
        legal = pred.keys() & succ.keys()
        assert len(legal)==count and legal.issuperset(chosen)
        assert all(2<=d[v]<=3 for v in legal)
        edges = sorted(set(chosen) | {pred[v] for v in chosen})
        apex = {v:i for i,v in enumerate(edges,now)}
        F.extend((v,apex[v],succ[v]) for v in edges)
        start = len(F)
        k = now + len(edges)
        for v in chosen:
            path = [apex[pred[v]]] + list(range(k,k+4-d[v])) + [apex[v]]
            k += 4-d[v]
            F.extend((v,x,y) for x,y in zip(path,path[1:]))
        assert k==len(P)
        d.extend(bytes(n))
        for t in F[start-len(edges):]:
            for v in t:
                d[v]+=1
        assert all(d[v]==7 for v in chosen)
    assert cur==len(data)
    report("reconstructed",len(P),len(F),d.count(7))
    return P,F

def dot(a,b):
    return sum(x*y for x,y in zip(a,b))

def sub(a,b):
    return [x-y for x,y in zip(a,b)]

def cross(a,b):
    x,y,z=a
    r,s,t=b
    return (y*t-z*s,z*r-x*t,x*s-y*r)

def dual(rows):
    # Gram inverse for the two-row problem.
    a=rows[0]
    if len(rows)==1:
        return [a],dot(a,a)
    b=rows[1]
    if len(rows)==2:
        aa,ab,bb=dot(a,a),dot(a,b),dot(b,b)
        return [[bb*x-ab*y for x,y in zip(a,b)],
                [aa*y-ab*x for x,y in zip(a,b)]],aa*bb-ab*ab
    assert len(rows)==3
    c=rows[2]
    z=cross(a,b)
    return [cross(b,c),cross(c,a),z],dot(c,z)

def lift(P,F):
    # A different precision, rounding rule and stopping condition than patch_exact.
    H=10**105
    G=10**15
    prev=[set() for _ in P]
    for a,b,c in F:
        i,j,k=sorted((a,b,c))
        prev[k].update((i,j))
        prev[j].add(i)
    assert sum(map(len,prev))==1856545
    B=[0]*len(P)
    E=0
    print(len(P),len(F))
    for i,point in enumerate(P):
        x=[(n*H+d//2)//d for n,d in (u.as_integer_ratio() for u in point)]
        if i:
            js=sorted(prev[i])
            for step in range(9):
                rows=[sub(x,P[j]) for j in js]
                err=[H*H-dot(r,r) for r in rows]
                cols,det=dual(rows)
                assert det
                if max(map(abs,err))<=10**108:
                    break
                x=[v+(dot(col,err)+det)//(2*det) for v,col in zip(x,zip(*cols))]
            else:
                raise ArithmeticError(i)
            E=max(E,*map(abs,err))
            rhs=[H+B[j]*sum(map(abs,r)) for j,r in zip(js,rows)]
            largest=max(dot(map(abs,col),rhs) for col in zip(*cols))
            B[i]=-(-largest//abs(det))
        P[i]=x
        print(*(u//(H//G) for u in x))
    b=max(B)
    for exponent in [50,53]:
        r=H//10**exponent
        assert b*(E+12*r*r)<2*H*r and 12*b*r<H
    report("bound",b,"max squared residual",E,"/ 10^210")
    report("self-map and contraction at radii 1e-50 and 1e-53")
    for f in F:
        print(*f)

if __name__=="__main__":
    if not __debug__:
        raise RuntimeError("enable assertions")
    lift(*rebuild())
