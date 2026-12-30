"""Renumber a built sheet the way seven/lab/disk.py does, by walking both from the centre; fails if they are not the same sheet.   relabel.py IN OUT"""
import sys,json,collections
sys.path.insert(0,__import__('os').environ['SEVEN_LAB'])
from disk import disk
d=json.load(open(sys.argv[1]));T=[tuple(t) for t in d['T']];n=next(k for k in range(1,12) if disk(k)[0]>=len(d['P']));V,D=disk(n)[:2];assert V==len(d['P']) and len(D)==len(T)
def nxt(tr):
    m={}
    for t in tr:
        for i in range(3): e=(t[i],t[(i+1)%3]);assert e not in m;m[e]=t[(i+2)%3]
    return m
def orient(tr):   # make neighbours agree
    by=collections.defaultdict(list);out=[None]*len(tr)
    for k,t in enumerate(tr):
        for i in range(3): by[frozenset((t[i],t[(i+1)%3]))].append(k)
    out[0]=tuple(tr[0]);q=[0]
    for k in q:
        t=out[k]
        for i in range(3):
            a,b=t[i],t[(i+1)%3]
            for j in by[frozenset((a,b))]:
                if out[j] is None: c=next(v for v in tr[j] if v not in (a,b));out[j]=(b,a,c);q.append(j)
    return out
A,B=nxt(orient(D)),nxt(orient(T));a=next(e for e in A if e[0]==0);b=next(e for e in B if e[0]==0)
f={0:0,a[1]:b[1]};q=[(a,b)];seen={a}
for (x,y),(p,r) in q:
    z,s=A.get((x,y)),B.get((p,r));assert (z is None)==(s is None)
    nb=[((y,x),(r,p))]
    if z is not None: assert f.setdefault(z,s)==s;nb+=[((y,z),(r,s)),((z,x),(s,p))]
    for e,g in nb:
        if e not in seen: seen.add(e);q.append((e,g))
assert len(f)==V==len(set(f.values())) and {frozenset(f[v] for v in t) for t in D}=={frozenset(t) for t in T}
json.dump({'P':[d['P'][f[v]] for v in range(V)],'T':[list(t) for t in D]},open(sys.argv[2],'w'));print(sys.argv[1],'is the',n,'layer disk')
