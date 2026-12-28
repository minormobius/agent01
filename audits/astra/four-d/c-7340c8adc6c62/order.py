"""Finite sanity test for the two-sided interval claim. No owner code."""
from itertools import permutations
from math import factorial

def pieces(p):
    # Minimum number of disjoint strict monotone intervals by longest prefix.
    # A shorter first piece cannot save any suffix pieces (restrict a cover).
    out=[0]
    d=0
    for a,b in zip(p,p[1:]):
        sign=1 if b>a else -1
        if d==-sign:
            out.append(len(out))
            d=0
        else:
            out.append(out[-1])
            d=sign
    return out

def cuts(p,q):
    i,j=pieces(p),pieces(q)
    refined=[(i[a],j[b]) for a,b in enumerate(p)]
    runs=1
    lost=0
    for a,(b,c) in enumerate(zip(p,p[1:])):
        if abs(b-c)!=1:
            lost+=1
            assert refined[a]!=refined[a+1]
        runs+=refined[a]!=refined[a+1]
    assert runs==len(set(refined)) <= len(set(i))*len(set(j))
    return lost,len(set(i)),len(set(j)),runs

for n in (6,8,9):
    total=worst=0
    for p in permutations(range(n)):
        q=[0]*n
        for a,b in enumerate(p):
            q[b]=a
        lost,k,l,r=cuts(p,q)
        assert cuts(q,p)==(lost,l,k,r)
        if k<=2:
            worst=max(worst,lost)
        total+=1
    assert total==factorial(n) and worst==n-1
    print(n,total,'bijections pass. Maximum losses with <=2 source pieces',worst)
