"""Exclude the only triple that can move the axis of 558."""

import json
from pathlib import Path
import sys
import tempfile

from long_straight_19 import circle
from long_straight_choices429 import R, FREE, tri
from long_straight_three429 import (NEG, POS, BAND, contacts, crossing, five,
                                    joint, send)
import long_straight_turns429 as turns
from check import I, Q, add, cross, dot, rat, scale, sub

HERE = Path(__file__)
DATA = {int(k): v for k, v in json.loads(HERE.with_suffix('.json').read_text()).items()}
UNIT = 10**6
MOVED = {337, 428, 558}
rect, other = joint.rectangles, joint.complement


def pose(q, point, sign):
    p = q[:617]
    p[337] = point
    p[558] = five.roots(p, 183, 337, 559)[sign]
    p[428] = five.roots(p, 184, 337, 336)[1]
    return p


def rebase(q):
    u, a, c = [sub(q[i], q[183]) for i in (184, 63, 337)]
    z0 = -dot(cross(u, a), c)*(rat(1)-dot(a, c)).inv()
    assert 1528*Q < 2048*z0.lo <= 2048*z0.hi < 1618*Q
    # Difference of the two signed half angles on the negative chart.
    for i in [1528, 1618]:
        z = rat(i, 2048)
        w = (z-z0)*(rat(1)+z*z0).inv()
        assert -23000*Q < UNIT*w.lo <= UNIT*w.hi < 4740*Q
    return u, c


def negative(q, frame, lo, hi):
    u, c = frame
    assert Q % UNIT == 0
    w = I(lo*(Q//UNIT), hi*(Q//UNIT))
    diff = add(scale(sub(u, scale(c, rat(2))), w), scale(cross(u, c), rat(2)))
    return pose(q, add(q[337], scale(diff, w*(rat(1)+w*w).inv())), -1)


def pieces(start, end, steps):
    at = start
    for stop, step in steps:
        assert at < stop and (stop-at) % step == 0
        for i in range(at, stop, step):
            yield i, i+step
        at = stop
    assert at == end


def positive(q, h, bits, fan):
    item, = [row for row in json.loads(FREE.HERE.with_suffix('.json').read_text())['common']
             if row[0][0] == 429]
    assert FREE.support(item) <= R
    x, rows, _ = item
    u, a = [sub(q[i], q[183]) for i in (184, 63)]
    assert Q % 2048 == 0
    visits = []
    for lo, hi in pieces(1438, 1618, [(1618, 5)]):
        z = I(lo*(Q//2048), hi*(Q//2048))
        p = pose(q, add(q[183], circle(u, a, -1, z, 1)), 1)
        counts = FREE.visit((p, h), x, rows, bits, fan)
        assert counts is not None
        visits.append(counts[0])
    print('positive root, free 429', len(visits), sum(visits))


def checked(core, t, rows):
    faces = joint.faces(t, 617)
    for group, fs in zip(rows, [faces[:1], faces[1:2], faces], strict=True):
        tri.tests(core+fs, group)
    return rows


def retained(q, h, bits, exe):
    core = [f for f in h[:847] if set(f) <= R]
    for t in (333, 334, 337):
        i, u, j, v = joint.AXES[t]
        assert {f for f in h[:847] if t in f} == {
            tuple(sorted(g)) for g in [(t, i, u), (t, u, v), (t, v, j)]}
        assert {i, u, j, v} <= R
    assert joint.AXES[333] == (429, 187, 523, 188)
    assert joint.AXES[334] == (560, 186, 429, 187)
    assert joint.AXES[337] == (428, 184, 558, 183)
    for t, rows in DATA.items():
        checked(core, t, rows)

    # These two calls use no position of the moving triple.
    fixed = [f for f in core if MOVED.isdisjoint(f)]
    x = joint.ARCS[333][0]
    print('333 projection', send(exe, bits, q, 333, 0,
          checked(fixed, 333, DATA[333])+[rect(other(x), other([]))]))
    a, b = joint.ARCS[334]
    f, g = joint.faces(333, 620), joint.faces(334, 617)
    first = checked(fixed, 333, contacts(fixed, 333, companion=True))
    main = checked(fixed, 334, contacts(fixed, 334, companion=True))
    inner = [crossing.shift(group, 3) for group in first]
    across = crossing.between(g, f)
    tri.tests(fixed+g+f, across)
    neg = rect([r for r in a if r[0] == -1], b)
    print('negative first at 334 against 333', send(exe, bits, q, 334, -1,
          main+inner+[across, x, other([]), neg]))

    bridges = []
    for side, j in enumerate([428, 558]):
        tip = [(337, j, 623)]
        own = contacts(core, 337, companion=True)[side]
        rows = [[623 if v == 617+side else v for v in r] for r in own]
        rows.extend(crossing.between(g, tip))
        tri.tests(core+g+tip, rows)
        bridges.append(rows)

    frame = rebase(q)
    base = negative(q, frame, 0, 0)
    mirror = tri.reflected(q, 558, [183, 337, 559], tri.edges(h[:847]))
    assert five.norm2(sub(base[558], q[558])).lo > 0
    for actual, target in [(base, mirror), (pose(q, q[337], 1), q)]:
        for i in MOVED:
            assert all(max(r.lo, s.lo) <= min(r.hi, s.hi)
                       for r, s in zip(actual[i], target[i]))
    proj = rect(other(a), other([]))+rect(a, other(b))
    pos = rect([r for r in a if r[0] == 1], b)
    main = contacts(core, 334, companion=True)
    totals = [0, 0]
    for lo, hi in pieces(-23000, 4740, [(4000, 500), (4740, 370)]):
        p = negative(q, frame, lo, hi)
        totals[0] += send(exe, bits, p, 334, 0, DATA[334]+[proj])[0]
        totals[1] += send(exe, bits, p, 334, 1, main+bridges+[NEG, BAND, pos])[0]
    print('334 projection and bridge tests', *totals)

    steps = [(-3000, 100), (1750, 50), (2000, 25), (4000, 20), (4740, 5)]
    totals = []
    for lo, hi in pieces(-23000, 4740, steps):
        p = negative(q, frame, lo, hi)
        totals.append(send(exe, bits, p, 337, 0,
                           DATA[337]+[rect(POS, other(BAND))], wing=True))
    print('337 remaining angles', len(totals), sum(r[0] for r in totals),
          'factored', sum(r[1] for r in totals))


def verify(bases, bits):
    q, h = bases[0]
    assert len(bases) == 2
    assert turns.AXES[337] == (183, 184, 63, 558, 559, 428, 336)
    with tempfile.TemporaryDirectory() as tmp:
        mesh, fan, triple = [Path(tmp)/n for n in ('mesh', 'fan', 'triple')]
        for src, out in [(turns.HERE, mesh), (FREE.HERE, fan), (joint.HERE, triple)]:
            tri.compile_cover(src.with_suffix('.cpp'), out, bits)
        for p, g in bases:
            assert h[:1232] == g[:1232]
            for i in R:
                assert all((a.lo, a.hi) == (b.lo, b.hi) for a, b in zip(q[i], p[i]))
            win = turns.windows((p, g), 337, bits, mesh)
            assert win == [[-1, -1, 1, 1528, 1618], [-1, 1, 1, 1438, 1618]]
            turns.control(p, 337, win)
        print('mesh and reference controls passed')
        positive(q, h, bits, fan)
        retained(q[:617], h, bits, triple)
    print('excluded 337,428,558')


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    verify(FREE.sheets(), 44 if '--fine' in sys.argv else 40)
