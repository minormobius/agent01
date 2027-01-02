"""One-angle covers of double openings on both extended 145-single sheets."""

from pathlib import Path
import json
import subprocess
import tempfile

import long_straight_growth145 as growth
from long_straight_growth145 import crossing, tri

HERE = Path(__file__)
DATA = json.loads(HERE.with_suffix('.json').read_text())
UNRESOLVED = {395, 479, 487, 525, 574}


def visit(q, h, x, rows, bits, exe, *options, fresh=1500):
    t, a, c, b = x
    assert len(set(x)) == 4 and len(q) <= fresh
    assert tuple(sorted((t, c)))+(a,) in h[847:1232]
    assert {k for i, j, k in h[847:1232] if t in (i, j)} == {a, b}
    assert len(rows) == 2
    fan = [(t, a, fresh), (t, fresh, fresh+1), (t, b, fresh+1)]
    tri.tests(h+fan[:1], rows[0])
    tri.tests(h+fan, rows[1])
    fixed = sorted(set(x) | {i for g in rows for r in g for i in r if i < fresh})
    assert len(fixed) <= 617 and max(fixed) < len(q)
    index = {v: j for j, v in enumerate(fixed)}
    index.update({fresh: 617, fresh+1: 618})
    lines = [[bits, len(fixed), *(index[i] for i in x)]]
    lines += crossing.coordinates([q[j] for j in fixed], bits)
    for group in rows:
        lines.extend([[len(group)], *([index[j] for j in r] for r in group)])
    request = ''.join(' '.join(map(str, line))+'\n' for line in lines)
    result = subprocess.run([exe, *options], input=request, text=True, stdout=subprocess.PIPE)
    assert result.returncode in (0, 1)
    if result.returncode:
        return None
    return int(result.stdout), {i for i in fixed if i >= 617}


def packing(cells):
    # Any disjoint subcollection is a lower bound. No optimality needed.
    remaining = cells.copy()
    chosen, used = [], set()
    while remaining:
        k = min(remaining, key=lambda t: (
            sum(not row.isdisjoint(remaining[t]) for row in remaining.values()), t))
        assert remaining[k] and used.isdisjoint(remaining[k])
        chosen.append(k)
        used |= remaining[k]
        remaining = {j: r for j, r in remaining.items() if r.isdisjoint(remaining[k])}
    return len(chosen)


def verify(base, data, bits, exe):
    q, h = base
    left = set(range(379, 617))-{t for t, _, _ in h[1522:]}
    cells = [{}, {}, {}]
    leaves = [0, 0, 0]
    for mode, x, rows, expected in data:
        t, a, c, b = x
        left.remove(t)
        if mode == 0:
            faces = h[:847]+[r for r in h[847:1232] if t in r]
        elif mode == 1:
            faces = h[:1232]
        else:
            assert mode == 2
            faces = h
        count, needed = visit(q, faces, x, rows, bits, exe)
        assert {a, b} <= needed and (mode or needed == {a, b})
        if mode < 2:
            assert max(needed) < 1002
        assert count == expected
        leaves[mode] += count
        for k in range(mode, 3):
            cells[k][t] = needed
    assert left == UNRESOLVED
    print('cumulative exclusions', [len(g) for g in cells], 'additional leaves', leaves)
    print('disjoint requirements', [packing(g) for g in cells])
    assert [packing(g) for g in cells] == ([36, 47, 53] if len(data) == 75 else [37, 47, 53])

    controls(q, h, bits, exe)


def controls(q, h, bits, exe, *options, centers=(409, 463), fresh=1500):
    # Keep both bridge tips but remove a successfully filled double.
    # No full cover may pass here. Probe against nearby old triangles.
    for t in centers:
        assert sum(i == t for i, _, _ in h[1522:]) == 3
        (a, c), (b, _) = sorted((k, i+j-t) for i, j, k in h[847:1232] if t in (i, j))
        fan = [(t, a, fresh), (t, fresh, fresh+1), (t, b, fresh+1)]
        old = h[:847]+[r for r in h[847:1232] if t in r]
        near = sorted(old, key=lambda r: sum(
            (sum(q[i][j].lo for i in r)-3*q[t][j].lo)**2 for j in range(3)))[:50]
        rows = [crossing.between(fan[:1], near), crossing.between(fan[1:], near+fan)]
        assert visit(q, old, [t, a, c, b], rows, bits, exe, *options, fresh=fresh) is None
        print('known completion retained', t)


def replay(bases, bits):
    with tempfile.TemporaryDirectory() as tmp:
        exe = Path(tmp)/'cover'
        tri.compile_cover(HERE.with_suffix('.cpp'), exe, bits)
        for base, data in zip(bases, DATA, strict=True):
            verify(base, data, bits, exe)


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    import sys
    q, g = crossing.together(*crossing.complete(*crossing.repair(*crossing.start())))
    patch = crossing.both(q, crossing.gains(*crossing.build(q, g))[-1])
    replay(growth.verify(patch), 44 if '--fine' in sys.argv else 40)
