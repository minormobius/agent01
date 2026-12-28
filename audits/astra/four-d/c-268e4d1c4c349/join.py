"""Geometric indexing checks. Run from the pinned screw/ with python-sat."""
from pathlib import Path
from collections import Counter
import sys
sys.path.insert(0,str(Path(__file__).resolve().parent.parent/'c-dd6aede499b92'))
from collar import Chart

c=Chart(7,51,9)
def live(v,S):return v in S or c.fixed.get(v,False)
def below(v):return [c.col[q] for q in c.kids(v)]
print('children of (2,50)',c.kids((2,50)))
assert (3,135) not in c.kids((2,50))
assert c.col[3,47]==17 and below((3,48))==[17,18,18,18]
print('47 and children of 48',c.col[3,47],below((3,48)))
assert len(c.kids((2,49)))==4 and [q[1] for q in c.kids((2,49))]==list(range(127,131))
assert {k for k in range(7,52)}=={c.col[v] for v in c.id if v[0]==9}
pop=Counter(c.col[v] for v in c.id if v[0]==9)
print('column lengths on nine',min(pop.values()),max(pop.values()))
assert min(pop.values())>=128
for v in c.id:
    if v[0]>2:
        assert max(abs(c.col[v]-c.col[q]) for q in c.link(v))<=1
print('projection is nonexpansive through outer links')
text=Path('wheel_check.py').read_text().split('COVER = """')[1].split('"""')[0]
counts=Counter()
for line in text.strip().splitlines():
    S=set()
    for d,f in enumerate(line.split(),2):
        for piece in f.split(','):
            ends=piece.split('-')
            S.update((d,i) for i in range(int(ends[0]),int(ends[-1])+1))
    assert all(9<=c.col[q]<=51 for q in S)
    counts[len(S)]+=1
    if len(S)!=32:continue
    for v in [(3,135),(2,51)]:
        if v not in S or sum(live(q,S) for q in c.link(v))>=3:continue
        choices={q for q in c.link(v) if q[0]>1 and c.col[q]>51}
        assert choices and choices<={(2,52),(3,136)}
        for q in choices:
            assert sum(live(p,S) for p in c.link(q))<=2
            assert all(p[0]==1 or 7<=c.col[p]<=53 for p in c.link(q))
        print('exit',v,'helpers',sorted(choices))
        break
    else:raise AssertionError(S)
assert counts=={32:4,33:8}
print('interior cover sizes',dict(counts))
