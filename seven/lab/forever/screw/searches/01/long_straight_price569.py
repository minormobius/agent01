"""Classify the seven lost stars individually on the four-move rectangle."""

import json
from pathlib import Path
import subprocess
import sys
import tempfile

from long_straight_fit569 import LOST, REGION, five, gain, old, tri
from long_straight_solo569 import free
import long_straight_left569 as left

BLOCKED, FITS = json.loads(Path(__file__).with_suffix('.json').read_text())


def arms(h, t):
    return {k: {i, j} for i, j, k in h[847:1232] if t in (i, j)}


def exclude(p, h, job, bits, exe, *, band=False):
    x, *rows = job
    t, j, c, u, k, d = x
    assert t == u and j != k and len(rows) == 3
    assert {t, j} in arms(h, t).values() and {t, k} in arms(h, t).values()
    assert {r for r in h[:847] if t in r} == {
        tuple(sorted(r)) for r in [(t, j, c), (t, c, d), (t, d, k)]}
    fan = [tuple(sorted(r)) for r in [(t, j, 617), (t, k, 618),
                                      (t, 617, 619), (t, 618, 619)]]
    labels = set(x)
    lines = [[bits, *x]]+free.crossing.coordinates(p[:617], bits)
    for group, stage in zip(rows, [fan[:1], fan[1:2], fan], strict=True):
        tri.tests(h[:847]+stage, group)
        labels.update(set().union(*group))
        lines.extend([[len(group)], *group])
    assert labels <= REGION | {617, 618, 619}
    data = ''.join(' '.join(map(str, line))+'\n' for line in lines)
    if band:
        # The C++ reconstruction omits 405 on the 345 test.
        assert t == 291 or 405 not in labels
        assert {171, 175, 176, 345, 347} <= REGION
    command = [exe, '--band'] if band else [exe]
    result = subprocess.run(command, input=data, text=True, stdout=subprocess.PIPE)
    assert result.returncode in (0, 1)
    if result.returncode:
        return None
    if band:
        return tuple(map(int, result.stdout.split()))
    return int(result.stdout), len(labels & REGION)


def isolated(p, h, job):
    v, f = p.copy(), h[:847]
    t = job[-1][1]
    tips = arms(h, t)
    ids = {}
    for kind, i, j, c, k, d, z in job[:2]:
        assert kind == 'B' and tips[k] == {i, j} and tuple(sorted((i, j, c))) in f[:847]
        ids[k] = len(v)
        f.append((min(i, j), max(i, j), len(v)))
        v.append(five.point(v, i, j, c, d, z))
    assert len(job) == 3 and ids.keys() == tips.keys()
    if t < 379:
        kind, i, a, b, sign = job[-1]
        assert kind == 'S' and t == i and {a, b} == tips.keys()
        v.append(five.roots(v, t, ids[a], ids[b])[sign])
        f.extend([(t, ids[a], 619), (t, ids[b], 619)])
    else:
        kind, i, a, j, b, d, z, sign = job[-1]
        assert kind == 'D' and t == i and {a, b} == tips.keys() and {t, j} == tips[a]
        v.append(five.point(v, t, ids[a], j, d, z))
        v.append(five.roots(v, t, 619, ids[b])[sign])
        f.extend([(t, ids[a], 619), (t, 619, 620), (t, ids[b], 620)])
    assert {i for i, n in tri.identify6(v, f).items() if n == 7} == set(range(232)) | {t}
    return tri.check_pairs(v, f, set(range(617, len(v))))


def verify(bases, bits):
    assert {j[0][0] for j in BLOCKED} == {291, 345}
    assert {j[-1][1] for j in FITS} == LOST-{291, 345}
    with tempfile.TemporaryDirectory() as tmp:
        exe = Path(tmp)/'price'
        tri.compile_cover(Path(__file__).with_suffix('.cpp'), exe, bits)
        a, b = bases
        assert a[1][:1232] == b[1][:1232]
        for i in REGION:
            assert all((u.lo, u.hi) == (v.lo, v.hi)
                       for u, v in zip(a[0][i], b[0][i], strict=True))
        for job in BLOCKED:
            result = exclude(*a, job, bits, exe, band=True)
            assert result is not None
            print('band', job[0][0], 'leaves and visits', result)

        # Use the strict x bound from left569. A box touching the
        # upper endpoint at i=9 is included in full.
        ends = Path(tmp)/'ends'
        tri.compile_cover(Path(left.__file__).with_suffix('.cpp'), ends, bits)
        cells = left.project(a, bits, ends)
        near = [(i, d, j, m) for _, i, d, j, m in cells if -8 <= i < 10]
        low = [(i, j, m) for i, d, j, m in near if d == 1 and j < 17]
        assert all(j < 7 and m == 1 for i, j, m in low)
        assert all(-8 <= i <= -6 for i, j, m in low if j < 0)
        assert len(near) == 1156 and len(low) == 67 and sum(j < 0 for _, j, _ in low) == 26
        left.far(a, cells, bits, ends, branch='negative')
        middle = [(i, j, m) for i, d, j, m in near if d == 1 and 17 <= j < 64]
        assert len(middle) == 252 and all(m == 1 for i, j, m in middle)
        assert sum(i >= 5 and j < 40 for i, j, m in middle) == 63
        left.far(a, cells, bits, ends, branch='intermediate')
        high = [m for i, d, j, m in near if d == -1 or j >= 64]
        assert len(high) == 837 and [high.count(m) for m in (1, 2, 3)] == [225, 582, 30]
        for index, base in enumerate(bases):
            q, h = base
            p = old(base, 1000)
            assert LOST <= gain.centers(h)
            for job in BLOCKED:
                t = job[0][0]
                assert exclude(q, h, job, bits, exe) is None
                counts = exclude(p, h, job, bits, exe)
                assert counts is not None
                print(index, 'excluded', t, 'visits, old labels', counts)
            for job in FITS:
                print(index, 'isolated', job[-1][1], isolated(p, h, job))


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    verify(gain.run(), 44 if '--fine' in sys.argv else 40)
