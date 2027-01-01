"""Widen the region of each simultaneous refit on the two locked placements."""

import json
from pathlib import Path
import sys
import tempfile

import long_straight_locked303 as locked

from long_straight_growth145 import audit, five, tri
from long_straight_locked303 import sheets

DATA = json.loads(Path(__file__).with_suffix('.json').read_text())
GAINS = [{396, 464, 498, 516, 536, 537, 564, 611}, {462, 464, 498, 513, 564, 611}]


def refit(base, rows, target, *, reflected=()):
    """Apply one simultaneous refit and check every pair it can affect."""
    q, h = base
    p, g = q.copy(), h.copy()
    bridges = {k: (a, b) for a, b, k in h[847:1232]}
    tips = {t: {k for k, e in bridges.items() if t in e} for t in range(232, 617)}
    singles = {t: k for t, _, k in h[1232:1522]}
    doubles = {t for t, _, _ in h[1522:]}
    affected, rebuilt, added = set(), set(), set()
    if reflected:
        es = tri.edges(h[:847])
        for i in reflected:
            anchors = sorted({j for e in es if i in e for j in e}-{i})
            assert len(anchors) == 3 and set(reflected).isdisjoint(anchors)
            p = tri.reflected(p, i, anchors, es)

    # Evaluate every bridge before any fan. Both sides see the same tip.
    for kind, *r in rows:
        if kind == 'B':
            t, j, c, u, d, x = r
            assert bridges[u] == tuple(sorted((t, j))) and u not in affected
            assert tuple(sorted((t, j, c))) in h[:847]
            p[u] = five.point(p, t, j, c, d, x)
            affected.add(u)
    changed_tips = affected.copy()
    assert {u for u, e in bridges.items() if set(reflected).intersection(e)} <= changed_tips
    affected.update(reflected)
    for kind, *r in rows:
        if kind == 'B':
            continue
        t = r[0]
        assert t not in rebuilt and t not in added and r[-1] in (-1, 1)
        if kind == 'S':
            t, u, v, s = r
            assert tips[t] == {u, v}
            a = singles[t]
            assert (t, u, a) in h and (t, v, a) in h
            p[a] = five.roots(p, t, u, v)[s]
            affected.add(a)
            rebuilt.add(t)
        else:
            assert kind == 'D' and 379 <= t < 617
            t, u, j, v, d, x, s = r
            assert tips[t] == {u, v} and bridges[u] == tuple(sorted((t, j)))
            if t in doubles:
                # Keep the two original labels even when turning from the other side.
                a, = [k for i, l, k in h[1522:] if (i, l) == (t, u)]
                b, = [k for i, l, k in h[1522:] if (i, l) == (t, v)]
                assert (t, min(a, b), max(a, b)) in h
                rebuilt.add(t)
            else:
                a, b = len(p), len(p)+1
                p.extend([None, None])
                g.extend([(t, u, a), (t, a, b), (t, v, b)])
                added.add(t)
            p[a] = five.point(p, t, u, j, d, x)
            p[b] = five.roots(p, t, a, v)[s]
            affected.update((a, b))

    old_fans = set(singles) | doubles
    assert {t for t in old_fans if tips[t] & changed_tips} <= rebuilt
    assert added == target
    assert all(p[i] is q[i] for i in range(len(q)) if i not in affected)
    old_changes = {i for i in affected if i < len(q)}
    assert all(five.norm2(five.sub(p[i], q[i])).lo > 0 for i in old_changes)
    counts = tri.identify6(p, g)
    assert {i for i, n in counts.items() if n == 7} == set(range(232)) | old_fans | added
    print('added', sorted(added), 'moved existing labels', len(old_changes),
          'tips', len(changed_tips), 'singles', len(rebuilt & singles.keys()),
          'doubles', len(rebuilt & doubles))
    checked = tri.check_pairs(p, g, affected)
    return p, g, checked, old_changes


def grow(index, base, *, full=False, pair_only=False):
    target = {536, 537} if pair_only else GAINS[index]
    blocks = DATA['growth'][index]
    rows = [row for block in blocks if block[-1][1] in target for row in block]
    p, g, checked, old_changes = refit(base, rows, target)
    if pair_only:
        assert index == 0 and checked == (31896, 356) and len(old_changes) == 7
    else:
        assert checked == [(195030, 2264), (123543, 1467)][index]
        assert len(old_changes) == [53, 32][index]
    if full:
        assert audit(p, g) == [(32619, 48388, 58, 0), (31816, 47366, 58, 1)][index]
    return p, g


def exclude(index, base, bits, exe):
    p, g = base
    old_n = [1463, 1449][index]
    singles = {t: [[len(p) if i == old_n else i for i in row] for row in rows]
               for t, rows in locked.SINGLES[index].items()}
    locked.singles(p, g, singles)
    left = set(range(379, 617))-{t for t, _, _ in g[1522:]}
    counts = {}
    tips_only = {}
    for item in locked.DATA[index]:
        t = item[1][0]
        if t in GAINS[index]:
            continue
        left.remove(t)
        if t == 606:
            item = DATA['replacement'][index]
        mode, x, rows, _ = item
        assert t == x[0]
        option = '--tight' if index == 1 and t == 574 else '--paired'
        faces = g if mode == 2 else g[:1232]
        leaves, used = locked.fixed.visit(p, faces, x, rows, bits, exe, option)
        counts[t] = leaves, used
        if mode < 2:
            assert max(used) < 1002
            tips_only[t] = used
    assert not left
    total = sum(n for n, _ in counts.values())
    assert (len(counts), total) == [(72, 1755), (81, 1861)][index]
    print('excluded doubles, leaves', len(counts), total)
    print('required tip moves, required moves with fans',
          locked.fixed.packing(tips_only),
          locked.fixed.packing({t: used for t, (_, used) in counts.items()}))
    # Remove known complete fans, retaining their bridge tips.
    locked.fixed.controls(p, g, bits, exe, '--paired',
                          centers=(536, 537, 611) if not index else (462, 611))


def verify(bases, *, full=False, bits=40):
    grow(0, bases[0], pair_only=True)
    outputs = [grow(i, base, full=full) for i, base in zip(range(2), bases, strict=True)]
    with tempfile.TemporaryDirectory() as tmp:
        exe = Path(tmp)/'cover'
        tri.compile_cover(locked.fixed.HERE.with_suffix('.cpp'), exe, bits)
        for i, base in enumerate(outputs):
            exclude(i, base, bits, exe)
    return outputs


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    verify(sheets(), full='--audit' in sys.argv, bits=44 if '--fine' in sys.argv else 40)
