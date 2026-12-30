"""Small tools for patches given as places in ring_396: neighbours, is it a disk, which triangles a patch holds."""
import json,numpy as np
F1=sorted(json.load(open('ring_396.json'))['patch']);at={f:i for i,f in enumerate(F1)};tri=json.load(open('ring_396_corners.json'))
def E_(tri=tri):
    import collections
    E=collections.defaultdict(list)
    for i,t in enumerate(tri):
        for a,b in ((0,1),(1,2),(0,2)): E[frozenset((t[a],t[b]))].append(i)
    return E
EE=E_()
def nb(i): return [j for a,b in ((0,1),(1,2),(0,2)) for j in EE[frozenset((tri[i][a],tri[i][b]))] if j!=i]
def disk(S):
    S=set(S);s={min(S)};st=list(s)
    while st:
        for j in nb(st.pop()):
            if j in S and j not in s: s.add(j);st.append(j)
    V={v for i in S for v in tri[i]};e={frozenset((tri[i][a],tri[i][b])) for i in S for a,b in ((0,1),(1,2),(0,2))}
    return len(s)==len(S) and len(V)-len(e)+len(S)==1
def ids(name): return {at[f] for f in json.load(open(f'{name}.json'))['patch']}
