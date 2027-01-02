"""Exclude a full 426 for all four-site variants using the reflection at 534."""

import json
from pathlib import Path
import subprocess
import sys
import tempfile

import long_straight_free311 as free
import long_straight_relay568 as relay
from long_straight_relay568 import five, gain, tri, MOVED
from check import I, add, cross, rat, scale, sub

HERE = Path(__file__)
FAN = json.loads(HERE.with_suffix('.json').read_text())
REGION = {92, 93, 96, 198, 199, 200, 201, 202, 203, 204, 205, 206, 207, 305, 306,
          308, 309, 310, 311, 313, 414, 426, 530, 531, 534, 535, 542, 572, 573}
BRIDGE = [(199, 305, 310, 426, 617), (204, 530, 310, 426, 617),
          (206, 313, 310, 426, 617), (310, 617, 202, 203, 309),
          (310, 617, 203, 309, 426), (426, 617, 93, 203, 204),
          (426, 617, 203, 204, 310), (426, 617, 204, 310, 530),
          (530, 531, 310, 426, 617)]


def project(base, bits, exe):
    p, h = base
    old = [r for r in h[:847] if set(r) <= REGION]
    prior = [r for r in old if {426, 309, 573}.isdisjoint(r)]
    assert (203, 204, 310) in prior and (202, 203, 309) in old
    assert (202, 572, 573) in old
    groups = []
    for new in [[(203, 310, 426)],
                [(202, 203, 309), (203, 309, 426)],
                [(202, 309, 573), (202, 572, 573)]]:
        assert set(new) <= set(old)
        prior.extend(new)
        rows = free.crossing.between(new, prior)
        tri.tests(prior, rows)
        groups.append(rows)
    assert set(prior) == set(old)
    assert all(set(row) <= (REGION-{573}) | {617} for row in BRIDGE)
    tri.tests(old+[(310, 426, 617)], BRIDGE)
    groups.append(BRIDGE)
    lines = [[bits]]+free.crossing.coordinates(p[:617], bits)
    for group in groups:
        lines.extend([[len(group)], *group])
    request = ''.join(' '.join(map(str, line))+'\n' for line in lines)
    res = subprocess.run([exe], input=request, text=True, stdout=subprocess.PIPE, check=True)
    *cells, stats = [list(map(int, row.split())) for row in res.stdout.splitlines()]
    assert cells == [[1, i, 1] for i in range(-5, 0)]
    assert stats == [120, 5, 8, 1953]
    print('old leaves discarded, cells kept, bridge exclusions, bridge tests', *stats)


def verify(base, bits, old, fan):
    assert MOVED <= REGION and len(REGION-MOVED) == 25
    assert {207, 313, 535} <= REGION-MOVED
    p, h = relay.reflect(base)
    project((p, h), bits, old)
    # Express the whole surviving band as a displacement from 204.
    # The free fan program recomputes the same turn at its own precision.
    z = rat(-5, 4096)
    z = I(z.lo, 0)
    u, v = sub(p[310], p[203]), sub(p[204], p[203])
    d = add(scale(sub(u, scale(v, rat(2))), z), scale(cross(u, v), rat(2)))
    p[426] = add(p[204], scale(d, z*(rat(1)+z*z).inv()))
    p[309] = five.roots(p, 203, 426, 202)[1]
    assert free.support([*FAN, None]) <= REGION-{573}
    cnt = free.visit((p, h), *FAN, bits, fan, turn426=True)
    assert cnt == [412, 15, 19, 103, 127], cnt
    print('426 product visits', cnt[0])
    # The original 426 really is completed. The same contact list
    # without the forced old turn must leave a possibility.
    assert 426 in gain.centers(h)
    assert free.visit(base, *FAN, bits, fan) is None
    print('original 426 retained')


def run(bases, bits):
    with tempfile.TemporaryDirectory() as tmp:
        old, fan = [Path(tmp)/s for s in ('old', 'fan')]
        tri.compile_cover(HERE.with_suffix('.cpp'), old, bits)
        tri.compile_cover(free.HERE.with_suffix('.cpp'), fan, bits)
        for i, base in zip(range(2), bases, strict=True):
            print('sheet', i, 'bits', bits)
            verify(base, bits, old, fan)


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    sheets = gain.run()
    for i, base in enumerate(sheets):
        relay.verify(i, base)
    run(sheets, 44 if '--fine' in sys.argv else 40)
