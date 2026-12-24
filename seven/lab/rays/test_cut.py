"""Exact regressions and a finite-table comparison to complete enumeration."""
import io
import runpy
from contextlib import redirect_stdout
from fractions import Fraction as F
from pathlib import Path
from random import Random
from cut import score, separate, ray_key, column, face_keys

assert __debug__
root = Path(__file__).resolve().parents[2]
with redirect_stdout(io.StringIO()):
    p9 = runpy.run_path(str(root / 'papers/p9/check.py'))

# The three cyclic records of a face give each sector its two outward rays.
def key(e):
    t,x,y,_,_ = e
    return ray_key(3*t*t/4, x, y)


def sectors(a,q):
    _,edges = p9['data']((0,-1,a),q)
    for i in range(3):
        yield (key(edges[i]),key(p9['reverse'](edges[i-1])),1)


a,b,c,u,H = (p9[k] for k in ('a','b','c','u','H'))
# The transformations preserve keys up to permutation and corner reversal.
rows = 8*list(sectors(a,(u,H,c))) + 4*list(sectors(F(1),(H,H,b)))
value,marked = separate(rows)
assert value == 32
print('Paper 9 at s = 0, maximum W', value//2, sorted(marked))

rng = Random(7908)
for trial in range(200):
    keys = list(range(trial%8))
    pool = keys+[None]
    rows = [(rng.choice(pool),rng.choice(pool),F(rng.randrange(11),rng.randrange(1,6)))
            for _ in range(rng.randrange(30))]
    best = max(score(rows,{k for k in keys if mask>>k & 1})
               for mask in range(1<<len(keys)))
    assert separate(iter(rows))[0] == best
print('200 rational tables agree with exhaustive optimization')

for mask in range(128):
    keys = [j if mask>>j & 1 else None for j in range(7)]
    rows = [(keys[i-1],keys[i],1) for i in range(7)]
    assert separate(rows)[0] == (14 if mask==127 else 0)
print('128 cyclic patterns pass')

pairs = face_keys([F(0), F(1,4), F(-1,4)], [1,1,1])
assert column(pairs, {('slower','low')}) == [1,1,1]
assert face_keys([0,0,0], [0,0,0]) == [(None,None)]*3
assert column([(None,'a'),('a','a'),(None,None)], {'a'}) == [F(-5,2),1,0]
print('Face interface and zero-speed convention pass')
