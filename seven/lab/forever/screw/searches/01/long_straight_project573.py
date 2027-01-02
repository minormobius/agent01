"""Joint old-angle restrictions for the six-change alternatives moving 573."""

from pathlib import Path
import json
import subprocess
import sys
import tempfile

import long_straight_sixcore569 as prior
from long_straight_sixcore569 import G, R, free, gain, keep, six, tri
from long_straight_six426 import bands, turn

HERE = Path(__file__)
CASES = list(map(set, json.loads(Path(prior.__file__).with_suffix('.json').read_text())))
DATA = json.loads(HERE.with_suffix('.json').read_text())
# Kind 1 rotates from the old position itself about two unchanged
# anchors. Kind 2 uses a different site. Kind 3 takes both sphere roots.
CENTRAL = [(2, 573, 202, 309, 203), (3, 572, 202, 573, 308)]
RIGHT = [(1, 534, 207, 313, 534), (3, 535, 207, 534, 314)]
OPS = {
    18: RIGHT+[(1, 308, 202, 201, 308), (3, 414, 201, 308, 307)]+CENTRAL,
    84: CENTRAL+[(1, 313, 206, 207, 313), (3, 415, 206, 313, 312),
                 (1, 535, 207, 314, 535), (3, 534, 207, 535, 313)],
    128: CENTRAL+[(1, 314, 208, 207, 314), (3, 536, 208, 314, 537)]+RIGHT,
    282: CENTRAL+RIGHT,
}
# A union of products. An entry specifies (turn, chart, lo, hi) in
# units of 1/2048, or (root, sign, 0, 0).
BOUNDS = {
    18: [[(534, 1, -192, 896)], [(534, -1, -1180, -1109), (535, -1, 0, 0)]],
    84: [[(313, 1, -96, 160), (535, 1, -320, 1120), (534, 1, 0, 0)]],
    128: [[(534, 1, -192, 480)]],
    282: [[(534, 1, -96, 384), (535, 1, 0, 0)],
          [(534, 1, -96, 32), (535, -1, 0, 0)]],
}
GROUP = {282, 284, 286, 287}


def project(base, index, bits, exe, *, control=False):
    q, h = base
    old = h[:847]
    ops = OPS[index]
    changed = {v[1] for v in ops}
    affected = CASES[index] if index != 282 else set.union(*(CASES[i] for i in GROUP))
    assert len(ops) == len(changed)
    assert all(changed <= CASES[i] for i in (GROUP if index == 282 else {index}))
    assert changed == CASES[index] or index == 282
    used = R-affected
    edges = tri.edges(old)
    bounds = [] if control else BOUNDS[index]
    lines = [[bits, 48, len(ops), len(bounds), int(index == 18)]]
    lines.extend(free.crossing.coordinates(q[:617], bits))
    contacts = DATA[str(index)]
    assert all(0 <= stage < len(ops) for stage, *_ in contacts)
    for stage, op in enumerate(ops):
        kind, i, a, b, c = op
        assert i not in used and {a, b} <= used
        if kind == 1:
            assert c == i and {a, b} <= R-affected
        else:
            assert c in used
        needed = [(a, b), (a, i), (b, i)]
        if kind == 3:
            needed += [(a, c), (c, i)]
        elif kind == 2:
            assert i != c
            needed += [(a, c), (b, c)]
        assert all(tuple(sorted(e)) in edges for e in needed)
        used.add(i)
        rows = [r for k, *r in contacts if k == stage]
        assert all(set(r) <= used and len(r) == 5 for r in rows)
        tri.tests(old, rows)
        lines.extend([[*op, len(rows)], *rows])
    if index == 18:
        assert ops[-1][1] == 572 and {201, 202, 203, 308, 309, 572, 573} <= used
        assert {(201, 202, 308), (202, 203, 309), (202, 308, 572),
                (202, 309, 573)} <= set(old)
    roots = {r[1] for r in ops if r[0] == 3}
    for target in bounds:
        assert all(i in changed and ((i in roots) == (l == r == 0))
                   for i, _, l, r in target)
        lines.append([len(target), *(v for row in target for v in row)])
    request = ''.join(' '.join(map(str, r))+'\n' for r in lines)
    res = subprocess.run([exe], input=request, text=True, capture_output=True)
    if control:
        assert index == 18 and res.returncode == 1 and 'unresolved' in res.stderr
        print('row 18 retained without bounds')
        return
    assert res.returncode == 0, (index, res.stderr)
    nodes, hits, metric, allowed, ordered = map(int, res.stdout.split())
    assert allowed and (ordered > 0) == (index == 18)
    print('projection', index, nodes, hits, metric, allowed, ordered, flush=True)


def extra_fan(base, t, drop, bits, fan):
    x, original, _ = keep.ITEMS[t]
    rows = [list(group) for group in original]
    for i, *r in DATA[str(t)]:
        rows[i].append(r)
    assert free.support((x, rows, None)) <= R-drop
    counts = free.visit(base, x, rows, bits, fan)
    assert counts, (t, drop)
    return counts[0]


def complete(base, bits, fan):
    # Row 18, T+. The original fan applies through 480.
    drop = CASES[18]-{534}
    assert free.support(keep.ITEMS[569]) <= G-drop
    total = 0
    for l, r in [(480, 640), *bands(640, 896, 24)]:
        total += extra_fan(keep.turn(base, keep.P, l, r), 569, drop, bits, fan)
    print('18, positive chart, added visits', total, flush=True)
    # Row 84, extend the proof with 313 and the positive 534 root.
    drop = CASES[84]-{313, 534}
    assert free.support(keep.ITEMS[569]) <= G-drop
    y, x = keep.TWO[3]
    total = 0
    for i in range(-3, 5):
        p = keep.turn(base, y, i*32, (i+1)*32)
        for j in range(-10, -4):
            b = turn(p, x, j*32, (j+1)*32, 1)
            total += keep.visit(b, 569, drop, bits, fan)
    print('84, added visits', total, flush=True)
    assert free.support(keep.ITEMS[569]) <= G-(CASES[128]-{534})
    # Three cases still have 568 and 569 fixed.
    drop = set.union(*(CASES[j] for j in GROUP-{287}))-{534, 535}
    total = 0
    for s, hi in ((1, 384), (-1, 32)):
        for l, r in bands(-96, hi, 8):
            p = turn(base, keep.P, l, r, s)
            total += extra_fan(p, 568, drop, bits, fan)
    print('282,284,286, fan visits', total, flush=True)


def double(base, bits, old, fan):
    assert CASES[287] == {534, 535, 568, 569, 572, 573}
    drop = CASES[287]-{568, 569}
    six.project(base, keep.F, G-drop, bits, old)
    assert six.RANGES[569] == [(-52, 2), None]
    assert free.support(keep.ITEMS[569]) <= G-(drop-{534})
    # The same 534 origin works for both signs of 535.
    total = 0
    for l, r in [(-96, 0), (0, 103), (103, 232), (232, 360), (360, 384)]:
        p = keep.turn(base, keep.P, l, r)
        for i in range(-52, 2):
            b = turn(p, keep.F, i, i+1, 1)
            total += keep.visit(b, 569, drop-{534}, bits, fan)
    print('287, joint visits', total, flush=True)


def short(base, bits, chain, two, fan):
    from long_straight_front426 import five
    from long_straight_sixcore569 import sets

    assert CASES[2] == {307, 308, 414, 534, 572, 573}
    assert CASES[13] == {308, 314, 534, 536, 572, 573}
    p = sets.gate.relay.reflect(base)
    fixed = R-CASES[2]
    assert {207, 313, 535} <= fixed
    b = keep.reflect(p, 307, [200, 201, 545], fixed)
    assert sets.chain(b, fixed | {307, 534}, 3, bits, chain) == (1250, 633)

    fixed = R-CASES[13]
    assert {207, 313, 535} <= fixed
    b = keep.reflect(p, 308, [201, 202, 414], fixed)
    q, h = keep.reflect(b, 314, [207, 208, 535], fixed)
    row = (202, 308, 207, 208, 314)
    assert set(row) <= fixed | {308, 314}
    assert five.pierces(q, tri.tests(h[:847], [row]))

    anchors = [207, 208, 536]
    group = {i for i, e in enumerate(CASES) if {314, 535} <= e and
             (e-{314, 535}).isdisjoint(set(anchors) | {534} | free.support(keep.ITEMS[568]))}
    assert group == {7, 14, 121, 140}
    drop = set.union(*(CASES[i] for i in group))-{314, 535}
    q, h = keep.reflect(base, 314, anchors, G-drop-{314, 535})
    assert all(e in tri.edges(h[:847]) for e in [(207, 314), (207, 534),
               (207, 535), (314, 535), (534, 535)])
    roots = five.roots(q, 207, 314, 534)
    assert set(roots) == {-1, 1}
    for s in (1, -1):
        q[535] = roots[s]
        print('314 reflected, 535 sign, 568 visits', s, keep.visit((q, h), 568, drop, bits, fan))

    near = {109, 131, 133, 135}
    omit = {405, 537, 544, 603}
    patch = {534, 535, 572, 573}
    assert CASES[11] == patch | {308, 314}
    assert CASES[61] == patch | {313, 314}
    assert all(patch | {314} <= CASES[j] for j in near)
    assert set.union(*(CASES[j] for j in near)) == patch | {314} | omit
    for i, stats in [(11, [0, 0, 0]), (61, [15, 195, 0]), (109, [15, 2595, 135])]:
        gone = omit if i == 109 else set()
        fixed = G-gone-CASES[i]
        sheet = keep.reflect(base, 314, anchors, fixed)
        if i == 11:
            sheet = keep.reflect(sheet, 308, [201, 202, 414], fixed)
        if i == 61:
            sheet = keep.reflect(sheet, 313, [206, 207, 415], fixed)
            assert (206, 207, 313) in h[:847]
            sheet[0][534] = sheet[0][206]
        cells, totals = keep.pair_cells(sheet, *keep.TWO[25], bits, two, G-gone)
        assert totals == stats
        assert all(d == 1 and -3 <= j < 6 for d, j, *_ in cells)
        print('combined old projection', i, totals)
    assert free.support(keep.ITEMS[569]) <= G-((patch | {314} | omit)-{534})
    return {2, 11, 13, 61} | group | near


def endpoint(base, bits, exe):
    assert CASES[262] == keep.CASES[15] | {572, 573}
    assert {572, 573}.isdisjoint(prior.ANCHORS[15] | free.support(keep.ITEMS[568]))
    prior.endpoints(base, 15, {572, 573}, bits, exe)


def wall(sheet):
    """Force the old 470 triangle to change throughout the negative arc."""
    from check import I, Q, add, sub
    from long_straight_front426 import five, seven
    q, h = sheet
    w, = [k for t, j, k in h[1232:] if (t, j) == (470, 691)]
    test = tri.tests(h, [(314, 535, 470, 691, w)])
    assert CASES[18].isdisjoint({207, 313, 314, 470}) and {207, 313, 314, 470} <= R
    assert Q % 2048 == 0
    stack = [(-1180, -1109)]
    pieces = 0
    while stack:
        l, r = stack.pop()
        z = I(-r*(Q//2048), -l*(Q//2048))
        p = q.copy()
        p[534] = add(q[207], six.circle(sub(q[313], q[207]), sub(q[534], q[207]), -1, z, -1))
        p[535] = five.roots(p, 207, 534, 314)[-1]
        for _ in range(3):
            p[535] = seven.refine(p[535], p[207], p[534], p[314])
        if five.pierces(p, test):
            pieces += 1
        else:
            assert r-l > 1
            m = (l+r)//2
            stack.extend([(l, m), (m, r)])
    assert pieces == 6
    print('pierced old face', 470, 691, w, 'bands', pieces)


def remaining(removed):
    assert len(CASES) == 288
    assert removed == ({i for i, e in enumerate(CASES) if 573 in e} - {18}) | {7, 14}
    live = [e for i, e in enumerate(CASES) if i not in removed]
    assert len(live) == 269
    assert [e for e in live if 573 in e] == [{308, 414, 534, 535, 572, 573}]
    print('remaining outside the exchange family', len(live))
    return live


def verify(bases, bits):
    from long_straight_sixcore569 import ends, sets
    base, other = bases
    assert base[1][:1232] == other[1][:1232]
    assert all((x.lo, x.hi) == (y.lo, y.hi) for i in R
               for x, y in zip(base[0][i], other[0][i], strict=True))
    for sheet in bases:
        wall(sheet)
    with tempfile.TemporaryDirectory() as tmp:
        def compile_one(source):
            path = Path(source.__file__)
            exe = Path(tmp)/path.stem
            tri.compile_cover(path.with_suffix('.cpp'), exe, bits)
            return exe

        exe = compile_one(sys.modules[__name__])
        for i in OPS:
            project(base, i, bits, exe)
        project(base, 18, bits, exe, control=True)
        fan = compile_one(free)
        removed = short(base, bits, compile_one(sets), compile_one(keep), fan)
        endpoint(base, bits, compile_one(ends))
        complete(base, bits, fan)
        double(base, bits, compile_one(six), fan)
    return remaining(removed | {84, 128, 262} | GROUP)


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    verify(gain.run(), 44 if '--fine' in sys.argv else 40)
