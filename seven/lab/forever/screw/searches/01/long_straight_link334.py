"""Exclude the 560 turn by starting the 334 link at the opposite edge."""

import json
from pathlib import Path
import tempfile

import long_straight_omit520 as omit
from long_straight_omit520 import tri, last, five, crossing, edges, compile_cover

HERE = Path(__file__)
DATA = json.loads(HERE.with_suffix('.json').read_text())
TURN = [[-1, -1, 0, 180], [-1, 1, 0, 20]]
X = [[-1, -1, 8, 180], [-1, 1, 15, 80], [1, 1, 0, 20]]
PAIR = {560, 561}


def project(w, core, k, rows, bits, exe):
    i, u, j, v = tri.AXES[k]
    g = tri.faces(k, 617)
    assert {tuple(sorted(r)) for r in [(k, i, u), (k, u, v), (k, v, j)]} <= set(core)
    for add, group in zip([g[:1], g[1:2], g], rows):
        tri.tests(core+add, group)
    a, b = tri.ARCS[k]
    if k == 337:
        tri.filter_tip(w, core, [[k, i, u], rows[0], a])
        blocks = tri.rectangles([x for x in a if x[0] == 1], tri.complement(b))
    else:
        assert k == 333
        blocks = tri.rectangles(tri.complement(a), tri.complement([]))
        blocks += tri.rectangles(a, tri.complement(b))
    tri.run([exe], [[bits, 0, k, i, u, j, v]]+crossing.coordinates(w, bits), rows+[blocks])


def cover(p, f, mask, bits):
    # Also used with 420 reflected. In each case the caller must establish TURN.
    key, _, _, bands = last.DATA["turns"][2]
    assert key == [560, 561, 334, 335, 186, 187]
    assert [r[:4] for r in bands if r[0] == -1] == TURN
    assert len(mask) == 91 and PAIR <= mask and mask.isdisjoint(five.MOVED)
    core = [r for r in f if set(r) <= mask-PAIR]
    w = [v if i in mask-PAIR else p[334] for i, v in enumerate(p)]
    assert {r for r in f if 334 in r} == {(186, 334, 560), (186, 187, 334), (187, 334, 429)}
    assert {(186, 187, 334), (187, 334, 429)} <= set(core)
    rows = {k: [[r for r in group if PAIR.isdisjoint(r)] for group in tri.DATA[str(k)]]
            for k in (333, 334, 337)}
    first = [[617 if i == 618 else i for i in r] for r in rows[334][1]]
    first += [[334, 617, 188, 522, 523], [188, 523, 334, 429, 617]]
    tri.filter_tip(w, core, [[334, 429, 187], first, X])
    partial = [(334, 429, 617), (334, 617, 618)]
    whole = core+partial+[(186, 334, 560), (334, 560, 619), (334, 618, 619)]
    tri.tests(core+partial, DATA['local'])
    tri.tests(whole, DATA['finish'])
    groups = [first, DATA['local'], DATA['finish']]
    for j, i in enumerate((428, 558)):
        bridge = [(337, i, 623)]
        check = crossing.between(partial, bridge)+crossing.shift(rows[337][j], 6-j)
        tri.tests(core+partial+bridge, check)
        groups.append(check)
    fan = tri.faces(333, 620)
    cross = crossing.between(partial, fan)
    for j, skip in enumerate(({621, 622}, {620, 622})):
        check = [r for r in cross if skip.isdisjoint(r)]+crossing.shift(rows[333][j], 3)
        tri.tests(core+partial+[fan[j]], check)
        groups.append(check)
    for check in (crossing.shift(rows[333][2], 3), [r for r in cross if 622 in r]):
        tri.tests(core+partial+fan, check)
        groups.append(check)
    a, b = tri.ARCS[337]
    groups += [TURN, [x for x in a if x[0] == -1], b, *tri.ARCS[333]]
    groups.append(tri.rectangles(X, tri.complement([])))
    with tempfile.TemporaryDirectory() as tmp:
        exe = Path(tmp)/'cover'
        compile_cover(tri.HERE.with_suffix('.cpp'), exe, bits)
        for k in (333, 337):
            project(w, core, k, rows[k], bits, exe)
        compile_cover(HERE.with_suffix('.cpp'), exe, bits)
        tri.run([exe], [[bits]]+crossing.coordinates(w, bits), groups)


def verify(patch, bits, chain=False):
    if chain:
        omit.verify(patch, bits, True)
    p, f = tri.retained(*patch, [])
    mask = last.candidates(p, f, edges(f))
    cover(p, f, mask, bits)

    # The old disk alone can realize a point of this band.
    q = p.copy()
    q[560] = five.point(p, 334, 186, 187, -1, -8000000)
    q[561] = five.roots(q, 186, 335, 560)[1]
    assert {r for r in f if PAIR.intersection(r)} == {
        (186, 334, 560), (186, 335, 561), (186, 560, 561)}
    assert all(five.norm2(five.sub(p[i], q[i])).lo > 0 for i in PAIR)
    assert tri.check_pairs(q, f, PAIR) == (2535, 76)
    assert omit.LEFT-{tuple(sorted(PAIR))} == {(522, 523)}
    print('only pair left at two changes in the 91', (522, 523))
    return mask


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    import sys
    q, g = crossing.together(*crossing.complete(*crossing.repair(*crossing.start())))
    verify(crossing.both(q, crossing.gains(*crossing.build(q, g))[-1]),
           44 if '--fine' in sys.argv else 40, '--chain' in sys.argv)
