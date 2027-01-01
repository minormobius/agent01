"""Even a joint refit with 240 requires two further old changes."""

from pathlib import Path
import json
import tempfile

import long_straight_localfive as five
from long_straight_trade240 import DATA, PAIR, MOVED, crossing, identify6
from long_straight_hinge386 import compile_cover, run, filter_tip
from long_straight_threechanges import implies, reflected, edges, tests, retained
from long_straight_crossing import (SUPPORT, CERT, EXTRA, shift, between, filters,
                                    joint, trial, paired, project378, coordinates)

PINS = json.loads(Path(__file__).with_suffix('.json').read_text())
BASE = Path(__file__)
A = [(233, 386, 617), (233, 553, 618), (233, 617, 619), (233, 618, 619)]
B = [(235, 591, 620), (235, 588, 621), (235, 620, 622), (235, 621, 622)]
C = [(236, 589, 624), (236, 388, 625), (236, 624, 626), (236, 625, 626)]
D = [(378, 479, 623), (378, 387, 627), (378, 627, 628), (378, 623, 628)]


def fan_rows():
    _, _, _, l, r, extra = crossing.DATA['projections'][0]
    return l, r, shift(EXTRA['local233'], -3)+extra


def negative(w, core, bits, exe, early, late):
    # Project A, B, D and E using only unchanged old sites.
    f = [r for r in core if set(r) <= SUPPORT-PAIR]
    l, r, rows = fan_rows()
    assert [l[0], r[0]] == [[233, 386, 109], [233, 553, 110]]
    filters(w, f, l, r)
    assert r[2] == [[-1, -1, 0, 278], [-1, 1, 0, 149], [1, 1, 0, 47], [1, 1, 218, 649]]
    low = [[-1, -1, 0, 278], [-1, 1, 0, 25]]
    high = [[-1, 1, 25, 149]]+r[2][2:]
    d = project378(w, f)
    e, g = CERT['arcs235']
    x, y = EXTRA['arcs236']
    assert [e[0], g[0]] == [[235, 591, 115], [235, 588, 116]]
    assert [x[0], y[0]] == [[236, 589, 116], [236, 388, 117]]
    filter_tip(w, f, g)
    assert g[2] == [[-1, -1, 115, 422], [1, -1, 0, 16]]
    for left, right in [(e, g), (x, y)]:
        t, i, a = left[0]
        _, j, b = right[0]
        assert {u for u in f if t in u} == {
            tuple(sorted(u)) for u in [(t, i, a), (t, a, b), (t, b, j)]}

    # Only contacts on the indicated faces may enter each stage.
    # The 235 test without 233 is also used for the positive E chart.
    local = [v for v in CERT['other235'] if set(v).isdisjoint(range(617, 620))]
    rename = {620: 627, 621: 623, 622: 628}
    contacts = [[378, 628, 70, 111, 112]]
    contacts += [[rename.get(i, i) for i in row] for row in crossing.DATA['gate'][2]]
    groups = [early, late]
    for faces, group in [
            (A[:1], l[1]), (A[1:2], shift(r[1], 1)), (A, rows),
            (B[:1], shift(e[1], 3)), (B[1:2], shift(g[1], 4)),
            (B, shift(CERT['local235'], 3)+local),
            (C[:1], shift(x[1], 7)), (C[1:2], shift(y[1], 8)),
            (C, shift(EXTRA['local236']+CERT['extra236'], 7)),
            (A+D[:1], between(A, D[:1])), (A+B, between(A, B)),
            (C+B[1:2], between(C, B[1:2])), (C+A[1:2], between(C, A[1:2])),
            (A+D, contacts+between(A, D[1:]))]:
        tests(core+faces, group)
        assert all(i >= 617 or i in SUPPORT for v in group for i in v)
        groups.append(group)
    run([exe], [[bits]]+coordinates(w, bits),
        groups+[l[2], low, high, d, g[2][:1], g[2][1:], EXTRA['arcs378'][0][2]])


def joint_test(p, core, bits):
    # Reuse the old-only projection and positive-chart theorem with
    # all other old positions erased. No fixed outer coordinates.
    early = DATA['early']
    late = DATA['late']+[[125, 592, 160, 556, 557], [160, 556, 125, 239, 592]]
    assert all(592 not in v for v in early)
    assert all(max(v) < 617 for v in early+late)
    tests(core, early+late)
    assert {(125, 126, 240), (125, 239, 592), (125, 240, 593),
            (125, 592, 593), (126, 240, 600)} <= set(core)
    fan = [(240, 593, 617), (240, 600, 618), (240, 617, 619), (240, 618, 619)]
    assert all(i < 617 or 1500 <= i <= 1502 for row in DATA['240'] for i in row)
    rows = [[i-883 if i >= 1500 else i for i in row] for row in DATA['240']]
    assert all(592 not in v for v in rows)
    tests(core+fan, rows)
    frozen = SUPPORT | {125, 126, 239, 240, 600}
    frozen |= {i for v in early+late+rows for i in v if i < 617}
    frozen -= PAIR
    assert len(frozen) == 74 and not MOVED.intersection(frozen)
    w = [v if i in frozen else p[125] for i, v in enumerate(p)]
    with tempfile.TemporaryDirectory() as tmp:
        exe = Path(tmp)/'cover'
        compile_cover(BASE.with_name('long_straight_trade240.cpp'), exe, bits)
        run([exe], [[bits, 1]]+coordinates(w, bits), [early, late])
        run([exe], [[bits, 240]]+coordinates(w, bits), [rows])
        compile_cover(BASE.with_suffix('.cpp'), exe, bits)
        negative(w, core, bits, exe, early, late)
    return frozen


def second(p, core, frozen):
    es = edges(core)
    assert sorted(i for i, _ in PINS) == sorted(frozen-{479})
    mask = frozen.copy()
    for i, witness in PINS:
        mask |= implies(p, core, es, i, witness)
    assert len(mask) == 97 and not MOVED.intersection(mask)
    assert sum(len(v) == 4 for _, v in PINS) == 54
    # The remaining possible singleton is a reflection of 479. The
    # four 233 triangles alone cannot be added in that case.
    anchors = [112, 378, 478]
    assert set(anchors) <= frozen
    w = reflected(p, 479, anchors, es)
    f = [r for r in core if set(r) <= frozen]
    w = [v if i in frozen else p[125] for i, v in enumerate(w)]
    l, r, local = fan_rows()
    filters(w, f, l, r)
    mirrors = [u for u in f if 479 in u]
    assert set(mirrors) == {(112, 378, 479), (112, 478, 479)}
    rows = [v for v in local if PAIR.isdisjoint(v)]+between(A, mirrors)
    contact = trial(f, 233, 386, 553, 617, rows)
    print('479 reflection, 233 contact and empty leaves',
          joint(w, l, r, contact, test=paired, depth_limit=36))
    return mask


def verify(patch, bits, chain=False):
    if chain:
        five.verify(patch, bits, True)
    p, f = retained(*patch, [])
    mask = second(p, f, joint_test(p, f, bits))
    print('two changes required in', sorted(mask))
    old = five.MASK | set(five.DATA['extra'])
    assert len(old | mask) == 144
    gone = [v for v in five.DATA['remaining'] if len(mask.intersection(v)) < 2]
    assert gone == [sorted(MOVED), [376, 427, 480, 592, 593]]
    assert len(five.DATA['remaining']) == 68
    print('five-label supports left', 68-len(gone))
    # Controls for dropping 233 and dropping 240 respectively.
    counts = identify6(*patch)
    assert all(counts[i] == 7 for i in (232, 235, 236, 378, 239, 240))
    assert (232, 387) in {u[:2] for u in patch[1][847:1232]}
    q, g = five.small.place(patch)
    assert all(q[i] is p[i] for i in mask)
    assert (232, 387, 617) in g
    return mask


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    import sys
    q, g = crossing.together(*crossing.complete(*crossing.repair(*crossing.start())))
    verify(crossing.both(q, crossing.gains(*crossing.build(q, g))[-1]),
           44 if '--fine' in sys.argv else 40, '--chain' in sys.argv)
