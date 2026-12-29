"""Feed a smaller mode-5 replay with the complement of r03 layers 1 and 2."""
import sys
from pathlib import Path

sys.path.insert(0,str(Path(__file__).resolve().parent.parent/'c-ee48d388188c9'))
from verify import inside,rows

data,plan,scope = sys.argv[1:]
q = list(rows(Path(data)/'tmp/corner12/r03',48))
early = set()
for line in Path(plan).read_text().splitlines():
    layer,*ids = map(int,line.split())
    if layer in (1,2):
        assert not early.intersection(ids) and all(not inside(q[i]) for i in ids)
        early.update(ids)
assert len(early)==1749
assert tuple(q[641][-j%7] for j in range(7)) == q[344]
assert q[344][1]==(375000000000,500000000000)
assert tuple(q[821][(3-j)%7] for j in range(7)) == q[344][:1]+((437500000000,500000000000),)+q[344][2:]
cases = [i for i,b in enumerate(q) if i not in early and not inside(b) and i not in (641,344,821)]
assert len(cases)==205
if scope=='half':
    cases = [344,821]
    q[344] = q[344][:1]+((375000000000,437500000000),)+q[344][2:]
else:
    assert scope=='rest'
print(len(cases))
for i in cases:
    print(i,4764940,*[x for pair in q[i] for x in pair])
