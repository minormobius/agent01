"""Two sharp bridge costs for 533, depending on which repair was used for 532."""

import json
from pathlib import Path
import subprocess
import sys
import tempfile

import long_straight_free311 as free
import long_straight_gain532 as repair
import long_straight_lock326 as locks
import long_straight_gain326 as prior
from long_straight_gain413 import fit, gain, tri
from check import norm2, sub

ROWS, CORNER = json.loads(Path(__file__).with_suffix('.json').read_text())
TWO = [
    ['B', 312, 533, 205, 621, 1, -3337647],
    ['D', 533, 621, 312, 683, -1, -63976149, 1],
    ['D', 532, 683, 533, 625, -1, -68725096, -1],
    ['B', 292, 385, 106, 628, 1, 40659605],
]
THREE = [
    ['B', 312, 533, 205, 621, 1, -4643625],
    ['D', 533, 621, 312, 683, -1, -65418269, 1],
    ['D', 532, 683, 533, 625, -1, -68013922, -1],
    ['B', 312, 415, 206, 631, 1, 82389277],
    ['S', 312, 621, 631, -1],
    ['B', 292, 385, 106, 628, 1, 52127130],
]


def check(exe, lines):
    request = ''.join(' '.join(map(str, row))+'\n' for row in lines)
    result = subprocess.run([exe], input=request, text=True, stdout=subprocess.PIPE)
    assert result.returncode in (0, 1)
    if result.returncode == 0:
        return tuple(map(int, result.stdout.split()))


def subset(base, tip):
    # The fan solvers have 617 fixed slots. Omit old label 616 and
    # its incident faces, then use that slot for one fixed bridge tip.
    q, h = base
    assert {(i, j) for i, j, _ in h[847:1232] if 533 in (i, j)} == {
        (312, 533), (532, 533)}
    assert (205, 312, 533) in h[:847] and (205, 532, 533) in h[:847]
    a, b = {621: (312, 533), 683: (532, 533), 628: (292, 385)}[tip]
    assert (a, b, tip) in h[847:1232]
    return q[:616]+[q[tip]], [r for r in h[:847] if 616 not in r]+[(a, b, 616)]


def incident(base, tip, bits, exe):
    p, old = subset(base, tip)
    a, b = {621: (312, 532), 683: (532, 312)}[tip]
    # The first ray is the free bridge tip, the second the first
    # interior on the pinned side. The last interior is a unit root.
    fan = [(b, 533, 617), (533, 616, 618), (533, 617, 619), (533, 618, 619)]
    fan = [tuple(sorted(r)) for r in fan]
    near = sorted(old, key=lambda r: sum(
        (sum(p[i][j].lo for i in r)-3*p[533][j].lo)**2 for j in range(3)))[:40]
    lines = [[bits, 533, b, 205, 533, 616, a]]+free.crossing.coordinates(p, bits)
    for stage in (fan[:1], fan[1:2], fan):
        rows = free.crossing.between(stage, near+stage)
        tri.tests(old+stage, rows)
        lines.extend([[len(rows)], *rows])
    return check(exe, lines)


def remote(base, bits, exe):
    p, old = subset(base, 628)
    return three(p, old, ROWS, bits, exe)


def three(p, old, groups, bits, exe):
    x = [533, 312, 532, 205]
    fan = [tuple(sorted(r)) for r in free.parts(x)]
    lines = [[bits, 617, *x]]+free.crossing.coordinates(p, bits)
    for stage, rows in zip((fan[:1], fan[1:2], fan[:3], fan), groups, strict=True):
        tri.tests(old+stage, rows)
        lines.extend([[len(rows)], *rows])
    return check(exe, lines)


def before(base, bits, fan):
    items = json.loads(free.HERE.with_suffix('.json').read_text())['common']
    for t, expected in [(532, [2902, 17, 18, 1372, 359]), (533, [4812, 14, 17, 1726, 1016])]:
        x, rows, _ = next(r for r in items if r[0][0] == t)
        assert free.visit(base, x, rows, bits, fan) == expected


def forced(base, index, turn, bits, fan):
    q, h = base

    def interior(t, tip):
        k, = [z for i, j, z in h[1232:] if (i, j) == (t, tip)]
        return k

    a, b = interior(434, 692), interior(434, 836)
    assert (434, 692, a) in h
    # Temporary 614 and 616 stand for a and 692. A single triangle
    # of the 434 fan is sufficient to exclude every possible 533.
    p = q[:617]
    p[614], p[616] = q[a], q[692]
    old = [r for r in h[:847] if max(r) < 613]+[(434, 614, 616)]
    counts = three(p, old, CORNER, bits, fan)
    assert counts == [
        (13584, 14, 34, 4254, 3006), (12896, 14, 34, 4105, 2799),
        (14494, 14, 30, 4425, 3305), (13124, 14, 26, 4146, 2880)][2*index+turn]
    # If 692 alone moves, its reflected position is forbidden.
    # If a alone moves with b and 816 fixed, so is its reflection.
    last = (434, a, 293, 435, 816) if index and turn else (434, a, 105, 550, 551)
    edges = tri.edges(h)
    for k, anchors, row in [
            (621, [312, 533, interior(312, 621)], (93, 205, 312, 533, 621)),
            (628, [292, 385, interior(292, 628)], (345, 566, 292, 385, 628)),
            (692, [292, 434, a], (95, 198, 434, 692, a)),
            (a, [434, 692, b], last)]:
        reflected = tri.reflected(q, k, anchors, edges)
        assert fit.five.pierces(reflected, tri.tests(h, [row]))


def build(base, keep312, point=fit.box_point):
    q, h = base
    active = gain.centers(h)
    omit = {292, 434} if keep312 else {292, 434, 312}
    assert omit | {312} <= active and not {532, 533} & active
    f = h[:1232]+[r for r in h[1232:] if r[0] not in omit]
    kept = sorted(set().union(*f))
    assert kept[:1002] == list(range(1002))
    names = {k: i for i, k in enumerate(kept)}
    v = [q[k] for k in kept]
    f = [tuple(names[k] for k in r) for r in f]
    p, g = gain.ring.refit((v, f), THREE if keep312 else TWO, {532, 533}, point=point)
    assert g[:len(f)] == f and gain.centers(g) == (active-omit) | {532, 533}
    changed = {i for i in range(len(v)) if p[i] is not v[i]}
    expected = {621, 628}
    if keep312:
        interior, = [j for t, k, j in f[1232:] if (t, k) == (312, 621)]
        expected |= {631, interior}
    assert changed == expected
    assert all(norm2(sub(p[i], v[i])).lo > 0 for i in changed)
    return (p, g), changed | set(range(len(v), len(p)))


def remaining(i, refs, base, turn, bits, exe):
    # Both 533 charges have already been checked by verify. Reset
    # the contact rows for 385, then replay the remaining openings.
    q, h = base
    tips, full, counts, leaves = locks.requirements(i, refs, base, bits, exe, (385, 533))
    assert counts == [[30, 17, 6], [31, 15, 10]][i]
    assert leaves == [[654, 425, 107], [657, 400, 164]][i]
    f = h[:847]+[r for r in h[847:1232] if 385 in r]
    fan = [(385, 627, 2000), (385, 628, 2001), (385, 2000, 2001)]
    near = sorted(f, key=lambda r: sum(
        (sum(q[v][j].lo for v in r)-3*q[385][j].lo)**2 for j in range(3)))[:35]
    rows = [free.crossing.between(fan[:1], near), free.crossing.between(fan[1:], near+fan)]
    fixed = locks.fixed
    result = fixed.visit(q, f, [385, 627, 291, 628], rows, bits, exe, '--paired', fresh=2000)
    assert result == (47, {627, 628})
    tips[385] = full[385] = {627, 628}
    assert set(full) | {533} == set(range(232, 617))-gain.centers(h)
    for opt in ('--paired', '--tight'):
        fixed.controls(q, h, bits, exe, opt, centers=(428, 494, 599), fresh=2000)
    # Charge the mandatory positions for 533 once, then pack
    # disjoint requirements entirely outside that support.
    paid = {621, 628} | ({683} if turn else set())

    def pack(table, support):
        return fixed.packing({t: v for t, v in table.items() if v.isdisjoint(support)})

    cost_tips = len(paid)+pack(tips, paid)
    support = paid | {692, 816} | {k for t, j, k in h[1232:] if t in (292, 312, 434)}
    assert len(support) == len(paid)+6
    cost_full = len(paid)+4+pack(full, support)
    assert (cost_tips, cost_full) == (39-i+turn, 46-i+turn)
    print('disk, turned, open, tip and total bounds', i, turn, len(full)+1,
          cost_tips, cost_full, flush=True)


def verify(i, base, bits, price, fan, refs, exe):
    # Both post-532 references share every bridge with the input after
    # 413 except for the one-tip variant's displacement at 683.
    fixed = repair.place(base)
    turned = repair.place(base, turn=True)
    assert fixed[1][:1232] == turned[1][:1232] == base[1][:1232]
    assert all(fixed[0][k] is base[0][k] for k in range(1002))
    assert all(turned[0][k] is base[0][k] for k in range(1002) if k != 683)
    assert incident(fixed, 621, bits, price) == (2274,)
    assert remote(fixed, bits, fan) == (11580, 14, 43, 3414, 2877)
    assert incident(turned, 683, bits, price) == (324,)
    forced(fixed, i, False, bits, fan)
    forced(turned, i, True, bits, fan)
    remaining(i, refs, fixed, False, bits, exe)
    remaining(i, refs, turned, True, bits, exe)
    print('disk, grid, required tips', i, bits, [621, 628], [621, 628, 683], flush=True)
    for keep312 in (False, True):
        (p, g), changed = build(base, keep312)
        (v, f), _ = build(base, keep312, fit.five.point)
        assert g == f and all(x.lo <= y.lo <= y.hi <= x.hi
                              for a, b in zip(p, v, strict=True)
                              for x, y in zip(a, b, strict=True))
        assert norm2(sub(p[683], turned[0][683])).lo > 0
        assert tri.check_pairs(p, g, changed) == (
            [(22693, 427), (22594, 425)] if keep312 else [(16500, 310), (16428, 308)])[i]
        if not keep312:
            for k in (621, 683):
                assert incident((p, g), k, bits, price) is None
            assert remote((p, g), bits, fan) is None


def run(bases, bits, previous, refs):
    with tempfile.TemporaryDirectory() as tmp:
        price, fan = Path(tmp)/'price', Path(tmp)/'fan'
        tri.compile_cover(Path(__file__).with_name('long_straight_price569.cpp'), price, bits)
        tri.compile_cover(free.HERE.with_suffix('.cpp'), fan, bits)
        exe = Path(tmp)/'lock'
        tri.compile_cover(locks.fixed.HERE.with_suffix('.cpp'), exe, bits)
        for i, base in zip(range(2), bases, strict=True):
            before(previous[i], bits, fan)
            verify(i, base, bits, price, fan, refs, exe)


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    refs = gain.run()
    previous = prior.stage(prior.build(refs, 8), refs, 8)
    bases = [repair.prior.verify(i, b) for i, b in enumerate(previous)]
    run(bases, 44 if '--fine' in sys.argv else 40, previous, refs)
