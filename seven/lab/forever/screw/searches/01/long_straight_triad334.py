"""Two free-fan obstructions at 334 and an additional disjoint two-change cost."""

import json
from pathlib import Path
import tempfile

import long_straight_fiveattained as five
import long_straight_joint240 as joint240
from long_straight_return239 import crossing, fan, check_pairs, identify6, retained
from long_straight_threechanges import edges, tests, implies, reflected, norm2, sub
from long_straight_hinge386 import run, compile_cover, filter_tip, complement

HERE = Path(__file__)
DATA = json.loads(HERE.with_suffix('.json').read_text())
AXES = {326: (420, 219, 510, 220), 333: (429, 187, 523, 188),
        334: (560, 186, 429, 187), 337: (428, 184, 558, 183)}
ARCS = {
    326: ([[1, 1, 0, 60]], [[-1, -1, 0, 60], [-1, 1, 0, 10]]),
    333: ([[-1, -1, 8, 180]], [[-1, -1, 340, 721]]),
    334: ([[-1, -1, 0, 20], [-1, 1, 0, 393], [1, -1, 750, 875]], [[-1, -1, 8, 180]]),
    337: ([[-1, -1, 0, 10], [-1, 1, 0, 246], [1, 1, 680, 730]], [[-1, -1, 315, 678]]),
}


def faces(t, k):
    i, _, j, _ = AXES[t]
    return [(t, i, k), (t, j, k+1), (t, k, k+2), (t, k+1, k+2)]


def labels(centers, data=DATA):
    fixed = set(centers)
    for t in centers:
        fixed.update(AXES[t])
        fixed.update(i for rows in data[str(t)] for r in rows for i in r if i < 617)
    return fixed


def rectangles(a, b):
    return [(*x, *y) for x in a for y in b]


def joint(p, f, bits, exe, centers, *, data=DATA, arcs=ARCS, split326=False):
    fixed = labels(centers, data)
    print('centers', sorted(centers), 'fixed', len(fixed), flush=True)
    core = [r for r in f if set(r) <= fixed]
    w = [v if i in fixed else p[334] for i, v in enumerate(p)]

    def send(t, mode, groups, blocks):
        run([exe], [[bits, mode, t, *AXES[t]]]+crossing.coordinates(w, bits),
            groups+[blocks])

    assert {333, 334} < centers <= set(AXES)
    for t in sorted(centers):
        i, u, j, v = AXES[t]
        assert {r for r in f if t in r} == {
            tuple(sorted(r)) for r in [(t, i, u), (t, u, v), (t, v, j)]}
        a, b = arcs[t]
        rows = data[str(t)]
        first, second, local = rows
        g = faces(t, 617)
        tests(core+g[:1], first)
        tests(core+g[1:2], second)
        tests(core+g, local)
        if t == 337:
            # A negative first chart already provides the needed bridge.
            filter_tip(w, core, [[337, 428, 184], first, a])
            blocks = rectangles([x for x in a if x[0] == 1], complement(b))
        else:
            blocks = rectangles(complement(a), complement([]))+rectangles(a, complement(b))
        send(t, 0, rows, blocks)

    a, b = arcs[334]
    g = faces(334, 617)
    for t, mode in [(333, -1), (326, 2), (337, 1)]:
        if t not in centers:
            continue
        xs, ys = arcs[t]
        if split326 and t == 326:
            # Negative first chart at 326 will be checked against 333 below.
            xs = [x for x in xs if x[0] == 1]
        if t == 337:
            xs = [x for x in xs if x[0] == -1]
            groups = []
            for i in (428, 558):
                bridge = [(337, i, 623)]
                groups.append(crossing.between(g, bridge))
                tests(core+g+bridge, groups[-1])
        else:
            other = faces(t, 620)
            groups = [crossing.shift(rows, 3) for rows in data[str(t)]]
            groups.append(crossing.between(g, other))
            tests(core+g+other, groups[-1])
        blocks = rectangles([x for x in a if x[0] == (-1 if mode < 0 else 1)], b)
        send(334, mode, data['334']+groups+[xs, ys], blocks)

    if split326:
        assert centers == {326, 333, 334}
        a, b = arcs[326]
        blocks = rectangles([x for x in a if x[0] == -1], b)
        other = faces(333, 620)
        groups = [crossing.shift(rows, 3) for rows in data['333']]
        groups.append(crossing.between(faces(326, 617), other))
        tests(core+faces(326, 617)+other, groups[-1])
        send(326, -1, data['326']+groups+list(arcs[333]), blocks)


def add(p, f, t, d, x, e, y):
    i, u, j, v = AXES[t]
    fan(p, f, t, 1, [(i, u, d, x), (j, v, e, y)])


def controls(p, f, patch):
    for recipe, overlaps in [
            ([(333, -1, -13564944, -1, -51140276), (334, 1, -79782146, -1, -12903839)], 198),
            ([(334, -1, 19211738, -1, -6459300), (337, -1, 21802126, -1, -40399967)], 167),
            ([(333, -1, -16062140, -1, -55169559), (337, -1, 23484957, -1, -37697691)], 153)]:
        q, g = p.copy(), f.copy()
        for row in recipe:
            add(q, g, *row)
        c = identify6(q, g)
        assert {i for i, n in c.items() if n == 7} == set(range(232)) | {r[0] for r in recipe}
        assert check_pairs(q, g, set(range(617, 623))) == (6804, overlaps)
    q, g = p.copy(), f.copy()
    fan(q, g, 326, -1, [(420, 219, 1, 2866095), (510, 220, -1, -1716359)])
    add(q, g, 334, -1, 2539362, -1, -8596744)
    add(q, g, 337, -1, 14900768, -1, -47226432)
    c = identify6(q, g)
    assert {i for i, n in c.items() if n == 7} == set(range(232)) | {326, 334, 337}
    assert check_pairs(q, g, set(range(617, 626))) == (10230, 236)
    # Combine the mirror with the earlier five changes and five outer requirements.
    q, g = five.place(patch)
    assert len(q) == 630 and (232, 387, 617) in g
    q = reflected(q, 558, [183, 337, 559], edges(f))
    assert {i for r in f if 558 in r for i in r} == {183, 337, 558, 559}
    assert norm2(sub(q[558], p[558])).lo > 0
    add(q, g, 333, -1, -16737284, -1, -59528531)
    add(q, g, 334, 1, -86292612, -1, -15279997)
    add(q, g, 337, 1, 70500000, -1, 1000000)
    c = identify6(q, g)
    assert {i for i, n in c.items() if n == 7} == set(range(232)) | five.TARGETS | {333, 334, 337}
    assert check_pairs(q, g, {558} | set(range(630, 639))) == (12159, 394)
    assert {i for i in range(617) if p[i] is not q[i]} == five.MOVED | {558}
    print('six changes attained')


def verify(patch, bits, chain=False):
    if chain:
        joint240.verify(patch, bits, True)
    p, f = retained(*patch, [])
    es = edges(f)
    trio = {333, 334, 337}
    base = labels(trio)
    assert len(base) == 50
    mask = labels(set(AXES))
    assert sorted(i for i, v in DATA['pins']) == sorted(base-{420, 558})
    for i, witness in DATA['pins']:
        mask |= implies(p, f, es, i, witness)
    with tempfile.TemporaryDirectory() as tmp:
        exe = Path(tmp)/'cover'
        compile_cover(HERE.with_suffix('.cpp'), exe, bits)
        joint(p, f, bits, exe, set(AXES))
        # The ordinary covers with 326 omitted use only 'base'.
        # Mirror 420 leaves the 337 proof. Mirror 558 leaves the 326 proof.
        for i, anchors, neighbor in [(420, [219, 325, 326], 337), (558, [183, 337, 559], 326)]:
            print('reflected', i, flush=True)
            mask.update(anchors)
            q = reflected(p, i, anchors, es)
            joint(q, f, bits, exe, {333, 334, neighbor})
    # Reconstruct the other two masks, without importing coordinates from
    # any sixth-ring placement. Their lower bounds are replayed by --chain.
    other = {i for i, _ in joint240.PINS} | {479}
    for i, witness in joint240.PINS:
        other |= implies(p, f, es, i, witness)
    assert len(mask) == 64 and len(other) == len(five.MASK) == 97
    assert mask.isdisjoint(other | five.MASK) and five.MOVED <= five.MASK-other
    print('combined minima bounded below by 7 on the original disk and 4 after the five moves')
    print('two changes required in', sorted(mask))
    controls(p, f, patch)
    return mask


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    import sys
    q, g = crossing.together(*crossing.complete(*crossing.repair(*crossing.start())))
    verify(crossing.both(q, crossing.gains(*crossing.build(q, g))[-1]),
           44 if '--fine' in sys.argv else 40, '--chain' in sys.argv)
