"""Passages through the base of the hidden spike, in cyclic boundary order."""
from itertools import permutations

def noncrossing(word):
    for i in set(word):
        a,b=[k for k,x in enumerate(word) if x==i]
        if any(word[a+1:b].count(j)==1 for j in set(word)): return False
    return True

for ccw in ('DXA','DAX'):
    cases=[]
    for x in permutations('123'):
        if x[1]=='3': continue  # the two strands joined at x must be adjacent
        for a in ('23','32'):
            rows=dict(D='1',X=''.join(x),A=a)
            word=''.join(rows[i] for i in ccw)
            if noncrossing(word): cases.append((rows['X'],rows['A']))
    print(ccw,cases)
    assert cases==([('123','32')] if ccw=='DXA' else [('321','23')])
