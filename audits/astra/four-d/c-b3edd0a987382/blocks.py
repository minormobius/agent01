"""Test six positions at once, plus exit intervals and layer ceilings."""
from itertools import combinations
from pathlib import Path
from runpy import run_path
from fractions import Fraction as F

def between(x,y,z):
    return (x-y)*(z-y)<0

def compatible(p,q,i):
    for a,b,c in [(i,i+1,i+2),(i+1,i+2,i)]:
        # Inward endpoints alternating, or another crease traps an exit.
        if between(p[a],q[a],p[b])!=between(p[a],q[b],p[b]):return False
        if any(between(l[a],r[c],l[b]) for l in (p,q) for r in (p,q)):return False
    return True

def lists(n):
    for p in combinations(range(2*n),n):
        other=tuple(x for x in range(2*n) if x not in p)
        for q in (other,other[::-1]):
            if all(compatible(p,q,i) for i in range(n-2)):
                yield p,q

assert len(list(lists(3)))==6
words=list(lists(6))
survive=0
for p,q in words:
    signs=[a<b for a,b in zip(p,q)]
    assert signs[:4]==signs[2:]
    if signs[0]!=signs[1]:continue # uses the geometric six-face theorem
    survive+=1
    for i in range(6):
        for j in range(6):
            if abs(i-j)<=2:assert (p[i]<q[j])==signs[0]
print('Six-position shuffles passing local arc tests',len(words),'and geometric signs',survive)
# Any global three-chain total order has these two-chain restrictions.
for i in range(3):
    assert all(abs(a-(i+1))<=2 for a in (i,i+3))
    print('Ranks',i,i+3,'separated via middle chain rank',i+1)
# Two sides of a 2x2 array cannot both be separated by rows and by columns.
from itertools import permutations
for x in permutations(range(4)):
    def split(a,b,c,d):return max(a,b)<min(c,d) or max(c,d)<min(a,b)
    a,b,c,d=x
    assert not (split(a,b,c,d) and split(a,c,b,d))

counts=run_path(str(Path(__file__).resolve().parents[1]/'c-f72896c319ee8'/'bounds.py'))['counts']
def layers(k,index):
    return -(-counts(k)[index]//(512*k))
for delta in (250,100,50,25):
    cap=6*4*1024*32768*3000**2*16**2*14*(18000//(delta-16))
    print('delta',F(delta,1000),'ceiling',cap,
          'first radii using published/slope/incenter counts',
          [next(k for k in range(2,86) if layers(k,index)>cap) for index in (2,3,4)],
          'ppm upper at 85',-(-10**6*cap//layers(85,2)))
