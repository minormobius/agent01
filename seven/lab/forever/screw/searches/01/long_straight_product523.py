"""No two changes suffice in the 91-site set near 334."""

import json
from pathlib import Path
import tempfile

import long_straight_link334 as link
from long_straight_link334 import omit, last, tri, five, crossing, compile_cover, edges
from long_straight_paths import I, Q, ray, add

HERE = Path(__file__)
DATA = json.loads(HERE.with_suffix('.json').read_text())
PAIR = {522, 523}
# Signed endpoints in ten-thousandths, with the sphere sign of 522.
CUTS = {
    1: [-5600, -5500, -5400, -5300, -5200, -5100, -5050, -4950, -4850, -4750, -4650, -4600],
    -1: [-1800, -1400, -1000, -850, -700, -550, -400, -250, -150, -50, 50, 200, 500, 950],
}


def hull(points):
    return tuple(I(min(v.lo for v in row), max(v.hi for v in row)) for row in zip(*points))


def envelopes(w, sign, cuts=None):
    # Subdivide before taking a hull, keeping the correct sphere sign.
    # Both input positions are erased before this routine is called.
    if cuts is None:
        cuts = CUTS[sign]
    assert cuts == sorted(set(cuts)) and Q % 10000 == 0
    step = Q//10000
    out = []
    for l, h in zip(cuts, cuts[1:]):
        left, right = [], []
        q = w.copy()
        for n in range(l, h):
            arc = [-1, 1, n*step, (n+1)*step]
            q[523] = add(w[333], ray(w, [333, 188, 187], arc))
            left.append(q[523])
            right.append(five.roots(q, 188, 332, 523)[sign])
        q[523], q[522] = hull(left), hull(right)
        out.append(q)
    full = w.copy()
    for i in PAIR:
        full[i] = hull([q[i] for q in out])
    return full, out


def sweep(w, core, sign, bits, project, product):
    cuts = CUTS[sign]
    full, boxes = envelopes(w, sign)
    shared = [[-1, -1, 0, 600 if sign == 1 else 300], [-1, 1, 0, 100], [1, 1, 0, 25]]
    arcs = {
        326: tri.ARCS[326],
        333: (shared, tri.complement([])),
        334: ([[-1, -1, 0, 160], [-1, 1, 0, 410], [1, -1, 740, 880]], shared),
    }
    contacts = omit.contacts()
    print('band', sign, cuts[0], cuts[-1], flush=True)
    for k, (a, b) in arcs.items():
        i, u, j, v = tri.AXES[k]
        assert {tuple(sorted(r)) for r in [(k, i, u), (k, u, v), (k, v, j)]} <= set(core)
        g = tri.faces(k, 617)
        rows = contacts[str(k)]
        for faces, group in zip((g[:1], g[1:2], g), rows):
            tri.tests(core+faces, group)
        blocks = tri.rectangles(tri.complement(a), tri.complement([]))
        blocks += tri.rectangles(a, tri.complement(b))
        tri.run([project], [[bits, 0, k, i, u, j, v]]+crossing.coordinates(full, bits),
                rows+[blocks])

    # For a positive first chart at 334 use the entire old turn at once.
    a, b = arcs[334]
    pos = tri.rectangles([x for x in a if x[0] == 1], b)
    neg = tri.rectangles([x for x in a if x[0] == -1], b)
    left = tri.faces(334, 617)
    right = tri.faces(326, 620)
    cross = crossing.between(left, right)
    tri.tests(core+left+right, cross)
    groups = contacts['334']+[crossing.shift(g, 3) for g in contacts['326']]
    tri.run([project], [[bits, 2, 334, *tri.AXES[334]]]+crossing.coordinates(full, bits),
            groups+[cross, *arcs[326], pos])

    # Negative first chart. Cache single-fan tests within each turn box.
    groups = []
    for k, offset in ((334, 0), (333, 3)):
        faces = tri.faces(k, 617+offset)
        for f, rows, more in zip((faces[:1], faces[1:2], faces), contacts[str(k)], DATA[str(k)]):
            g = crossing.shift(rows+more, offset)
            tri.tests(core+f, g)
            groups.append(g)
    right = tri.faces(333, 620)
    cross = crossing.between(left, right)
    tri.tests(core+left+right, cross)
    for l, h, q in zip(cuts[:-1], cuts[1:], boxes, strict=True):
        print(l, h, end=' ', flush=True)
        tri.run([product], [[bits]]+crossing.coordinates(q, bits),
                groups+[cross, *arcs[333], neg])


def verify(patch, bits, chain=False):
    if chain:
        link.verify(patch, bits, True)
    p, f = tri.retained(*patch, [])
    mask = last.candidates(p, f, edges(f))
    assert len(mask) == 91 and PAIR <= mask and mask.isdisjoint(five.MOVED)
    assert omit.LEFT-{tuple(sorted(link.PAIR))} == {tuple(sorted(PAIR))}
    key, _, _, bands = last.DATA['turns'][1]
    assert key == [523, 522, 333, 332, 188, 187]
    assert bands == [[-1, -1, 0, 180, -1], [-1, 1, 0, 95, -1], [-1, -1, 460, 560, 1]]
    assert [(cuts[0], cuts[-1]) for cuts in (CUTS[1], CUTS[-1])] == [(-5600, -4600), (-1800, 950)]
    core = [r for r in f if set(r) <= mask]
    assert {r for r in f if PAIR.intersection(r)} == {
        (188, 332, 522), (188, 333, 523), (188, 522, 523)}
    assert (187, 188, 333) in core
    w = [v if i in mask-PAIR else p[334] for i, v in enumerate(p)]
    with tempfile.TemporaryDirectory() as tmp:
        project, product = Path(tmp)/'project', Path(tmp)/'product'
        compile_cover(tri.HERE.with_suffix('.cpp'), project, bits)
        compile_cover(HERE.with_suffix('.cpp'), product, bits)
        for s in (1, -1):
            sweep(w, core, s, bits, project, product)
    for s, x, overlaps in [(1, -52000000, 89), (-1, -11000000, 92)]:
        q = p.copy()
        q[523] = five.point(p, 333, 188, 187, -1, x)
        q[522] = five.roots(q, 188, 332, 523)[s]
        assert all(five.norm2(five.sub(p[i], q[i])).lo > 0 for i in PAIR)
        assert tri.check_pairs(q, f, PAIR) == (2535, overlaps)
    print('three changes required in the 91, hence eight and six respectively')
    return mask


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    import sys
    q, g = crossing.together(*crossing.complete(*crossing.repair(*crossing.start())))
    verify(crossing.both(q, crossing.gains(*crossing.build(q, g))[-1]),
           44 if '--fine' in sys.argv else 40, '--chain' in sys.argv)
