"""Rebuild the large joint placement on the nine-change fifth disk."""

import json
from pathlib import Path

from long_straight_137joint import gain
from long_straight_nine import (SOLUTIONS, together, complete, repair, start, rim,
                                attach, point, roots, identify6, check_pairs)


def fans(p, f):
    """Index the last point of each completed single by its center."""
    tips = {(a, b): k for a, b, k in f[847:] if b < 617}
    assert len(tips) == 385
    last = {}
    for t, i, k in f[847:]:
        if i >= 617:
            assert i in {j for e, j in tips.items() if t in e}
            assert last.setdefault(t, k) == k
    for t, k in last.items():
        assert {i for a, i, j in f[847:] if a == t and j == k} == {
            j for e, j in tips.items() if t in e}
    return tips, {t: p[i] for t, i in last.items()}


def transfer(q, old, nine):
    w, h = old
    z, g = nine
    assert h[:847] == g[:847]
    assert all(w[i] is q[i] for i in range(617))
    changed = {245, 311, 393, 498, 531, 532, 533, 552, 553}
    assert all(z[i] is q[i] for i in set(range(617))-changed)
    idx, prev = fans(w, h)
    new, main = fans(z, g)
    assert set(idx) == set(new)
    assert set(idx.values()) == set(range(617, 1002))
    assert set(main) == {235, 236, 291, 292, 311, 344, 345}
    data = json.loads(Path(__file__).with_suffix('.json').read_text())
    holes = set(data['missing'])
    assert holes == {233, 234, 241, 305, 334, 354, 375, 378}
    copy = {tuple(e) for e in data['copy']}
    assert copy <= idx.keys()
    f = h[:1232]
    assert f[847:] == [(a, b, i) for (a, b), i in idx.items()]
    p = z[:617]+w[617:1002]
    for e in copy:
        p[idx[e]] = z[new[e]]

    # Generate fresh tips in the signed circle charts, then the final
    # roots. Rows with sign zero change a bridge only.
    fresh, used = {}, set()
    for sign, arms in data['turns']:
        tips = []
        assert len(arms) == (2 if sign else 1)
        for a, b, c, d, x in arms:
            e = a, b
            assert e not in used | copy and tuple(sorted((a, b, c))) in f[:847]
            used.add(e)
            k = idx[e]
            tips.append(k)
            p[k] = point(p, a, b, c, d, x)
        if sign:
            assert a == arms[0][0] and a not in fresh
            assert set(tips) == {j for e, j in idx.items() if a in e}
            fresh[a] = roots(p, a, *tips)[sign]
    assert all(e in copy | used for e in idx if changed.intersection(e))

    # A copied final point is used only with its own original three anchors.
    assert main.keys().isdisjoint(fresh)
    assert not holes.intersection(main.keys() | fresh.keys())
    for t in sorted(set(range(232, 379))-holes):
        edges = [e for e in idx if t in e]
        assert len(edges) == 2
        if t in main:
            assert set(edges) <= copy
            v = main[t]
        elif t in fresh:
            v = fresh[t]
        else:
            assert t not in changed and set(edges).isdisjoint(copy | used)
            v = prev[t]
        k = len(p)
        p.append(v)
        f.extend((t, idx[e], k) for e in edges)

    counts = identify6(p, f)
    assert {t for t, n in counts.items() if n == 7} == set(range(379))-holes
    check_pairs(p, f, changed | set(range(617, len(p))))
    print('missing singles', sorted(holes), 'copied tips', len(copy),
          'new tips', len(used), 'new roots', len(fresh))
    return p, f


def build(q, g):
    return transfer(q, gain(q, g), attach(q, *rim(q, g, 6, alternate=True), 6, SOLUTIONS[0]))


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run without -O')
    build(*together(*complete(*repair(*start()))))
