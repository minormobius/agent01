"""Recover 239 with all bridges and exactly two earlier single fans disrupted."""

from pathlib import Path
import tempfile
import json

import long_straight_fivebridges as dense
from long_straight_trade240 import DATA, crossing, check_pairs, identify6
from long_straight_fiveattained import retained, fan, point, roots, norm2, sub, tests, edges
from long_straight_hinge386 import compile_cover, run

RECIPE = [
    (-1, [(239, 592, 125, 1, -58216255), (239, 391, 124, 1, 2942221)]),
    (1, [(241, 392, 127, 1, 38367522), (241, 601, 126, 1, -46115855)]),
    (1, [(348, 468, 173, 1, 130456), (348, 467, 172, 1, -1397250)]),
    (0, [(466, 467, 172, 1, 3165903)]),
]


def place(base):
    w, h = base
    tips, centers = dense.fans(w, h)
    assert len(centers) == 143 and 239 not in centers
    q, g = w.copy(), h[:1232]
    moved, done = set(), set()
    for s, arms in RECIPE:
        k = arms[0][0]
        pair = []
        for t, i, j, d, x in arms:
            assert k == t and tuple(sorted((t, i, j))) in h[:847]
            v = tips[t, i]
            assert v not in moved
            q[v] = point(q, t, i, j, d, x)
            moved.add(v)
            pair.append(v)
        if not s:
            assert k == 466 and len(pair) == 1
            continue
        assert k not in done and s in (-1, 1)
        done.add(k)
        assert len(pair) == 2 and set(pair) == {i for e, i in tips.items() if k in e}
        final = roots(q, k, *pair)[s]
        if k == 239:
            idx = len(q)
            q.append(final)
        else:
            idx, = {r[-1] for r in h[1232:] if r[0] == k}
            q[idx] = final
        moved.add(idx)
        g.extend((k, i, idx) for i in pair)
    assert done == {239, 241, 348}
    untouched = [r for r in h[1232:] if r[0] not in done]
    assert all(moved.isdisjoint(r) for r in untouched)
    g.extend(untouched)
    assert len(moved) == 10 and min(moved) >= 617
    assert all(norm2(sub(q[i], w[i])).lo > 0 for i in moved if i < len(w))
    assert (len(q), len(edges(g)), len(g)) == (1146, 2665, 1520)
    counts = identify6(q, g)
    assert {k for k, v in counts.items() if v == 7} == set(range(379))-{234, 240, 334}
    a, b = dense.fans(q, g)
    assert a == tips and set(b) == set(centers) | {239}
    assert check_pairs(q, g, moved) == (19669, 361)
    return q, g


def lower(base, bits):
    w, h = base
    fan239 = [(239, 592, 1500), (239, 391, 1501), (239, 1500, 1502), (239, 1501, 1502)]
    fan241 = [(241, 392, 1500), (241, 601, 1501), (241, 1500, 1502), (241, 1501, 1502)]
    assert {(124, 125, 239), (124, 239, 391), (125, 239, 592),
            (126, 127, 241), (127, 241, 392), (126, 241, 601)} <= set(h[:847])

    def send(mode, fixed, rows):
        tests(h[:847]+fixed+(fan241 if mode == 1 else fan239), rows)
        assert all(i < len(w) or 1500 <= i <= 1502 for v in rows for i in v)
        groups = [rows]
        if mode == 2:
            bridge = [(241, 392, 1503)]
            groups.append(crossing.between(fan239, bridge))
            tests(h[:847]+fan239+bridge, groups[-1])
        used = set().union(*(set(row) for group in groups for row in group))
        used |= {239, 592, 125, 391, 124, 241, 392, 127, 601, 126}
        # Move only the fixed exterior labels into unused old slots.
        old = used & set(range(617))
        ids = {j: j for j in old}
        spare = iter(sorted(set(range(617))-old))
        for j in sorted(i for i in used if 617 <= i < 1500):
            ids[j] = next(spare)
        p = [w[125]]*617
        for j, i in ids.items():
            p[i] = w[j]
        ids.update({1500+i: 617+i for i in range(4)})
        assert len(ids) == len(set(ids.values()))
        run([exe], [[bits, mode]]+crossing.coordinates(p, bits),
            [[[ids[i] for i in row] for row in group] for group in groups])

    with tempfile.TemporaryDirectory() as tmp:
        exe = Path(tmp)/'fan'
        compile_cover(Path(__file__).with_suffix('.cpp'), exe, bits)
        local = [r for r in DATA['239'] if 646 not in r]
        assert all(i < 617 or i >= 1500 for r in local for i in r)
        for keep in [{241}, {242, 348}]:
            fixed = [r for r in h[847:] if r[0] in keep]
            assert len(fixed) == 4*len(keep)
            print('retaining', sorted(keep), flush=True)
            send(0, fixed, local+crossing.between(fan239, fixed))
        fixed = [r for r in h[847:] if r[0] == 345]+[(466, 467, 781)]
        assert len(fixed) == 5 and all(v in h for v in fixed)
        assert all(781 not in r for r in h[1232:])
        extra = json.loads(Path(__file__).with_suffix('.json').read_text())
        print('project 241 with 345 and bridge 466--467', flush=True)
        send(1, fixed, list(map(list, crossing.between(fan241, fixed)))+extra)
        print('239 against the projected bridge', flush=True)
        send(2, [], local)

    # Without the 345 requirement the original 466--467 bridge
    # coexists with both requested stars.
    p, f = retained(w, h, [])
    p.append(w[781])
    f.append((466, 467, 617))
    fan(p, f, 239, -1, [(592, 125, -1, 73848765), (391, 124, 1, 50502658)])
    fan(p, f, 241, 1, [(392, 127, -1, -70298990), (601, 126, 1, -8246111)])
    c = identify6(p, f)
    assert {k for k, v in c.items() if v == 7} == set(range(232)) | {239, 241}
    assert check_pairs(p, f, set(range(617, 624))) == (7659, 207)
    print('239 and 241 with the original 466--467 bridge')

    # Deletion controls for the second requirement. Keep the full
    # indicated fan at its original coordinates and drop all other
    # outer faces before completing 239.
    for t, s, a, b in [(242, -1, (-1, 73848765), (1, 50502658)),
                       (348, 1, (-1, 53266136), (-1, 54094355))]:
        p, f = retained(w, h, [t])
        fan(p, f, 239, s, [(592, 125, *a), (391, 124, *b)])
        c = identify6(p, f)
        assert {k for k, v in c.items() if v == 7} == set(range(232)) | {t, 239}
        check_pairs(p, f, {620, 621, 622})
        print('239 with', t)


def verify(patch, bits, chain=False):
    base = dense.verify(patch, bits, chain)
    result = place(base)
    lower(base, bits)
    return result


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    import sys
    q, g = crossing.together(*crossing.complete(*crossing.repair(*crossing.start())))
    verify(crossing.both(q, crossing.gains(*crossing.build(q, g))[-1]),
           44 if '--fine' in sys.argv else 40, '--chain' in sys.argv)
