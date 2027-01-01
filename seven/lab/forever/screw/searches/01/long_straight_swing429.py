"""Exclude simultaneous changes of 334, 429, 558 and 560 on either fifth disk."""

from pathlib import Path
import sys
import tempfile

import long_straight_turns429 as turns
from long_straight_four429 import (NEG, POS, BAND, ANY, R, axis, crossing, hinges,
                                    joint, other, rect, reflected_inputs, send,
                                    tri, witnesses)
from long_straight_three429 import five
from check import I, Q, rat, add, sub, scale, dot, cross

UNIT = 10**6


def position(p, lo, hi):
    # T+ at 429. Use the offset from 188 directly, including at zero.
    assert -22500 <= lo < hi <= 0 and Q % UNIT == 0
    y = p[:617]
    t = I(lo*(Q//UNIT), hi*(Q//UNIT))
    v, a, b = [sub(p[i], p[187]) for i in (333, 188, 186)]
    off = add(scale(sub(v, scale(a, rat(2))), t), scale(cross(v, a), rat(2)))
    y[429] = add(p[188], scale(off, t*(rat(1)+t*t).inv()))
    y[334] = five.roots(y, 187, 429, 186)[-1]

    # w-v is orthogonal to the ray u and to w+v. The coefficient
    # along their cross product follows from the edge to 186.
    u, w = [sub(y[i], p[187]) for i in (429, 334)]
    for _ in range(3):
        n = cross(u, add(v, w))
        d = dot(b, n)
        assert d.lo > 0 or d.hi < 0
        k = (rat(1, 2)-dot(b, v))*(d.inv() if d.lo > 0 else -(-d).inv())
        w = add(v, scale(n, k))
    y[334] = [I(max(x.lo, z.lo), min(x.hi, z.hi))
              for x, z in zip(add(p[187], w), y[334], strict=True)]
    assert all(x.lo <= x.hi for x in y[334])
    y[560] = five.roots(y, 186, 334, 561)[1]
    return y


def cover(p, h, bits, exe):
    core = [f for f in h[:847] if set(f) <= R]
    assert joint.AXES[333] == (429, 187, 523, 188)
    assert joint.AXES[334] == (560, 186, 429, 187)
    assert joint.AXES[337] == (428, 184, 558, 183)
    for t in (333, 334, 337):
        i, u, j, v = joint.AXES[t]
        assert {f for f in h[:847] if t in f} == {f for f in core if t in f} == {
            tuple(sorted(g)) for g in [(t, i, u), (t, u, v), (t, v, j)]}
    left, main, wing = [witnesses(core, t, set()) for t in (333, 334, 337)]
    a = joint.ARCS[334][0]
    x = [[-1, -1, 0, 200]]
    g, f = joint.faces(334, 617), joint.faces(333, 620)
    across = crossing.between(g, f)
    tri.tests(core+g+f, across)
    inner = [crossing.shift(group, 3) for group in left]
    bridges = []
    for side, j in enumerate((428, 558)):
        tip = [(337, j, 623)]
        rows = [[623 if v == 617+side else v for v in r] for r in wing[side]]
        rows.extend(crossing.between(g, tip))
        tri.tests(core+g+tip, rows)
        bridges.append(rows)
    tests = [
        (333, 0, left+[rect(other(x), ANY)]),
        (334, 0, main+[rect(other(a), ANY)+rect(a, other(x))]),
        (337, 0, wing+[rect(POS, other(BAND))]),
        (334, 1, main+bridges+[NEG, BAND, rect([r for r in a if r[0] == 1], x)]),
        (334, -1, main+inner+[across, x, ANY, rect([r for r in a if r[0] == -1], x)])]
    steps = [(-4500, 1500), (-1500, 500), (-300, 200), (0, 100)]
    totals = {k: [] for k in range(len(tests))}
    for lo, hi in axis.pieces(-22500, 0, steps):
        y = position(p, lo, hi)
        z = [(lo << bits)//UNIT, -((-hi << bits)//UNIT)]
        for k, (t, mode, groups) in enumerate(tests):
            totals[k].append(send(exe, bits, y, t, mode, groups, wing=t == 337, turn429=z))
        print('covered', lo, hi)
    for k, (t, mode, _) in enumerate(tests):
        print(t, mode, len(totals[k]), *map(sum, zip(*totals[k])))


def verify(bases, original, bits):
    p, h = reflected_inputs(bases, original)
    assert turns.AXES[429] == (187, 333, 188, 334, 186, 560, 561)
    assert {183, 337, 559}.isdisjoint({334, 429, 560})
    assert 92*UNIT <= 22500*4096
    with tempfile.TemporaryDirectory() as tmp:
        mesh, exe = [Path(tmp)/n for n in ('mesh', 'joint')]
        tri.compile_cover(turns.HERE.with_suffix('.cpp'), mesh, bits)
        tri.compile_cover(joint.HERE.with_suffix('.cpp'), exe, bits)
        win = turns.windows((p, h), 429, bits, mesh)
        print('restored 558, old turn', win)
        assert win == [[1, -1, 1, -92, 0]]
        turns.control(p, 429, win)
        cover(p, h, bits, exe)
    print('excluded 334,429,558,560')


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    q, h = crossing.together(*crossing.complete(*crossing.repair(*crossing.start())))
    patch = crossing.both(q, crossing.gains(*crossing.build(q, h))[-1])
    verify(hinges.previous.growth.verify(patch), patch[0], 44 if '--fine' in sys.argv else 40)
