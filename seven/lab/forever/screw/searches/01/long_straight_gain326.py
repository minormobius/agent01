"""The same repair at 547 works before, during and after the old refit."""

import long_straight_gain325 as prior
from long_straight_gain325 import fit, gain, prev, tri
from check import sub

ROWS = [
    ['B', 265, 547, 150, 792, 1, 38882968],
    ['B', 546, 547, 150, 793, 1, 79595087],
    ['B', 265, 401, 151, 791, 1, 83946276],
    ['B', 264, 546, 150, 856, -1, -18023987],
    ['B', 266, 401, 151, 634, 1, -805357],
    ['B', 266, 452, 229, 743, 1, 65002569],
    ['D', 547, 792, 265, 793, -1, 79691657, -1],
    ['S', 265, 791, 792, -1],
    ['D', 546, 793, 547, 856, -1, 96223136, 1],
    ['D', 401, 634, 266, 791, -1, -80836022, 1],
    ['S', 266, 634, 743, -1],
    ['S', 264, 856, 857, 1],
    ['D', 452, 743, 266, 745, 1, 50590904, -1],
]


def close(base):
    q, h = base
    p, f = gain.ring.refit(base, ROWS, {547}, point=fit.box_point)
    v, g = gain.ring.refit(base, ROWS, {547})
    assert f == g and all(a.lo <= b.lo <= b.hi <= a.hi
                          for x, y in zip(p, v, strict=True)
                          for a, b in zip(x, y, strict=True))
    changed = {j for j in range(len(q)) if p[j] is not q[j]}
    assert len(changed) == 15 and min(changed) >= 617
    assert all(fit.five.norm2(sub(p[j], q[j])).lo > 0 for j in changed)
    assert f[:-3] == h and gain.centers(f) == gain.centers(h) | {547}
    return p, f


def stage(pair, refs, cost):
    assert cost in (0, 6, 8)
    second = prior.transfer(pair, {506, 529})
    out = []
    for i, base in enumerate((pair[0], second)):
        q, h = refs[i]
        p, f = close(base)
        expected = gain.centers(h) | {547} | ({506, 529} if i else set())
        if cost:
            expected |= {568, 569}
            if cost == 6:
                expected.remove(470)
            else:
                expected.add(583)
        assert gain.centers(f) == expected
        changes = {j for j in range(617) if p[j] is not q[j]}
        assert len(changes) == cost and changes <= fit.MOVED
        print('old changes, disk, complete boundary', cost, i, len(expected), flush=True)
        print('audit', gain.ring.patch.local.audit(p, f), flush=True)
        out.append((p, f))
    return out


def build(refs, cost):
    if cost == 0:
        return refs
    if cost == 6:
        return [prev.place(b, False) for b in refs]
    assert cost == 8
    return [gain.ring.refit(prev.place(b, True), prior.ROWS, {583}, point=fit.box_point)
            for b in refs]


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    refs = gain.run()
    for cost in (0, 6, 8):
        stage(build(refs, cost), refs, cost)
