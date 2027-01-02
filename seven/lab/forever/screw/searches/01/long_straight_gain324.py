"""Restore 313 by changing two turns. Sharp six-position gain and eight-position full gain."""

import long_straight_other323 as other
from long_straight_restore344 import far, fit, gain, tri
from check import I, Q, add, rat, sub

# On the second 323 branch keep the entire 569 prescription fixed.
NEW = {632: -74500000, 833: 15800000}
DROP = {340, 341, 470, 471}
OUTER = {691, 897, 940}
ROOT = ['S', 313, 696, 833, 1]


def widened(p, t, j, k, d, value):
    if (t, j, k) not in {(568, 344, 176), (313, 534, 207)}:
        return fit.box_point(p, t, j, k, d, value)
    assert d == -1 and value in NEW.values()
    z = I(rat(abs(value)-50000, 10**8).lo, rat(abs(value)+50000, 10**8).hi)
    u = far.trade.six.circle(sub(p[j], p[t]), sub(p[k], p[t]), d, z, -1 if value < 0 else 1)
    return add(p[t], u)


def rows(eight):
    out = []
    for r in other.ROWS:
        if r[0] == 'B':
            if not eight and r[4] in OUTER:
                continue
            if r[4] in NEW:
                r = r[:-1]+[NEW[r[4]]]
        elif not eight and r[1] in DROP:
            continue
        out.append(r)
    assert ['B', 568, 344, 176, 632, -1, NEW[632]] in out
    assert ['B', 313, 534, 207, 833, -1, NEW[833]] in out
    return out+[ROOT]


def place(sheet, eight, point=widened):
    q, h = sheet
    assert fit.REBUILT | {344, 426} <= gain.centers(h)
    assert gain.centers(h).isdisjoint(fit.ADD)
    w = fit.shift(sheet, point)
    moved, tips = fit.MOVED, fit.TIPS
    if not eight:
        # Restore the three original faces at the 470,471 pair and
        # all their bridges. Delete just the three fan faces at 470.
        w[470], w[471] = q[470], q[471]
        moved = moved-{470, 471}
        tips = tips-OUTER
        h = h[:1232]+[r for r in h[1232:] if r[0] != 470]
    kept = sorted(set().union(*h))
    assert kept[:1002] == list(range(1002)) and len(kept) == len(q)-(0 if eight else 2)
    names = {t: i for i, t in enumerate(kept)}
    f = [tuple(names[t] for t in r) for r in h]
    v = w+[q[i] for i in kept[617:]]
    p, g = gain.ring.refit((v, f), rows(eight), fit.ADD, point=point)
    assert g[:1232] == sheet[1][:1232]
    assert {i for i in range(1002) if p[i] is not q[i]} == moved | tips
    assert len(moved) == (8 if eight else 6) and moved <= fit.REGION
    assert gain.centers(g) == (gain.centers(sheet[1]) | fit.ADD)-(set() if eight else {470})
    return p, g


def compare(sheet, p, g):
    q, h = other.place(sheet)

    def names(f):
        ids = {(j,): j for j in range(1002)}
        for t, tip, w in f[1232:]:
            if tip < 1002:
                key = (t, tip if t >= 379 else 0)
                assert ids.setdefault(key, w) == w
        assert set(ids.values()) == set(range(len(ids)))
        return ids

    a, b = names(g), names(h)
    assert b.keys() < a.keys() and a.keys()-b.keys() == {(313, 0)}
    changed = {(632,), (833,), (344, 0), (534, 833), (534, 834), (568, 630), (568, 632)}
    for key in b:
        x, y = p[a[key]], q[b[key]]
        if key in changed:
            assert fit.five.norm2(sub(x, y)).lo > 0
        else:
            # Other positions have identical formulas with coupled parameters.
            assert all((r.lo, r.hi) == (s.lo, s.hi) for r, s in zip(x, y, strict=True))
    assert changed <= b.keys()
    print('restored 313, changed among previous positions', sorted(changed), flush=True)


def verify(i, sheet, eight):
    p, g = place(sheet, eight)
    v, f = place(sheet, eight, fit.five.point)
    assert f == g and all(a.lo <= b.lo <= b.hi <= a.hi
                          for x, y in zip(p, v, strict=True)
                          for a, b in zip(x, y, strict=True))
    if eight:
        compare(sheet, p, g)
        counts = [(1505, 3563, 2059, 324), (1495, 3538, 2044, 319)]
        audit = [(33705, 49795, 58, 0), (33070, 49040, 58, 1)]
    else:
        counts = [(1503, 3558, 2056, 323), (1493, 3533, 2041, 318)]
        audit = [(33634, 49699, 58, 0), (32999, 48944, 58, 1)]
    assert (len(p), len(tri.edges(g)), len(g), len(gain.centers(g))) == counts[i]
    assert gain.ring.patch.local.audit(p, g) == audit[i]
    return p, g


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    for index, sheet in enumerate(gain.run()):
        for eight in (False, True):
            verify(index, sheet, eight)
