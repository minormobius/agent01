"""No repair with 522, 523 and the reflected 558 on either sheet."""

import json
from pathlib import Path
import sys
import tempfile

import long_straight_axis337 as axis
import long_straight_cancel429 as cancel
from long_straight_three429 import (NEG, POS, BAND, contacts, crossing, five,
                                    hinges, joint, send, tri)
from long_straight_choices429 import FREE, R

rect, other = joint.rectangles, joint.complement
ANY = other([])
SHARED = [[-1, -1, 8, 200]]


def union(a, b):
    return [g+[row for row in h if row not in g] for g, h in zip(a, b, strict=True)]


def reflected_inputs(bases, original):
    q, h = bases[0]
    assert len(bases) == 2
    for p, f in bases:
        assert f[:1232] == h[:1232]
        for i in R | {62}:
            assert all((a.lo, a.hi) == (b.lo, b.hi) for a, b in zip(p[i], q[i]))
        assert all(p[i] is original[i] for i in (183, 337, 559))
        tri.reflected(p, 558, [183, 337, 559], tri.edges(f[:847]))
        assert five.norm2(five.sub(p[558], original[558])).lo > 0
    items = json.loads(FREE.HERE.with_suffix('.json').read_text())['common']
    for t in (383, 484):
        item, = [row for row in items if row[0][0] == t]
        assert FREE.support(item).isdisjoint(R | {62})
    p = q[:617]
    p[558] = original[558]
    return p, h


def upper(p, h, bits, exe):
    items = json.loads(FREE.HERE.with_suffix('.json').read_text())['common']
    (x, groups, _), = [row for row in items if row[0][0] == 429]
    y, more = json.loads(cancel.HERE.with_suffix('.json').read_text())
    assert x == y == [429, 334, 333, 187]
    rows = union(groups, more)
    assert FREE.support([x, rows, None]) <= R | {62}
    assert {(188, 332, 522), (188, 522, 523)} <= set(h[:847])
    total = 0
    for lo, hi in axis.pieces(964, 1115, [(1030, 66), (1090, 60), (1115, 25)]):
        u = hinges.turn(p, 523, -1, lo, hi, scale=2048)
        u[522] = five.roots(u, 188, 523, 332)[-1]
        counts = FREE.visit((u, h), x, rows, bits, exe)
        assert counts is not None, (lo, hi)
        print('upper 429', lo, hi, counts[0])
        total += counts[0]
    print('upper total', total)


def lower(p, h, bits, exe):
    # No old witness or axis in this part uses 522.
    core = [f for f in h[:847] if set(f) <= R]
    fixed = [f for f in core if 522 not in f]

    def witnesses(t):
        a, u, b, v = joint.AXES[t]
        assert {a, u, b, v, t} <= R-{522}
        assert {f for f in h[:847] if t in f} == {
            tuple(sorted(g)) for g in [(t, a, u), (t, u, v), (t, v, b)]}
        rows = union(axis.DATA[t], contacts(core, t, companion=True))
        return axis.checked(fixed, t, [[r for r in group if 522 not in r] for group in rows])

    assert joint.AXES[333] == (429, 187, 523, 188)
    assert joint.AXES[334] == (560, 186, 429, 187)
    assert joint.AXES[337] == (428, 184, 558, 183)
    left, main, wing = [witnesses(t) for t in (333, 334, 337)]
    g, f = joint.faces(334, 617), joint.faces(333, 620)
    a = joint.ARCS[334][0]
    pos = rect([r for r in a if r[0] == 1], SHARED)
    neg = rect([r for r in a if r[0] == -1], SHARED)
    bridges = []
    for side, j in enumerate([428, 558]):
        tip = [(337, j, 623)]
        rows = [[623 if v == 617+side else v for v in r] for r in wing[side]]
        rows.extend(crossing.between(g, tip))
        tri.tests(fixed+g+tip, rows)
        bridges.append(rows)
    across = crossing.between(g, f)
    tri.tests(fixed+g+f, across)
    inner = [crossing.shift(group, 3) for group in left]

    def test(t, mode, groups, step):
        results = []
        for lo, hi in axis.pieces(38, 348, [(348, step)]):
            u = hinges.turn(p, 523, -1, lo, hi, scale=2048)
            results.append(send(exe, bits, u, t, mode, groups, wing=t == 337))
        print('lower', t, mode, len(results), *map(sum, zip(*results)))

    test(334, 0, main+[rect(other(a), ANY)+rect(a, other(SHARED))], 310)
    test(334, 1, main+bridges+[NEG, BAND, pos], 310)
    test(337, 0, wing+[rect(POS, other(BAND))], 62)
    test(333, 0, left+[rect(other(SHARED), ANY)], 10)
    test(334, -1, main+inner+[across, SHARED, ANY, neg], 10)


def verify(bases, original, bits):
    p, h = reflected_inputs(bases, original)
    assert hinges.HINGES[523] == (188, 333, 187, 522, 332)
    assert {(187, 188, 333), (188, 333, 523)} <= set(h[:847])
    with tempfile.TemporaryDirectory() as tmp:
        fan, triple = [Path(tmp)/n for n in ('fan', 'triple')]
        tri.compile_cover(FREE.HERE.with_suffix('.cpp'), fan, bits)
        tri.compile_cover(joint.HERE.with_suffix('.cpp'), triple, bits)
        upper(p, h, bits, fan)
        lower(p, h, bits, triple)
    print('excluded 522,523,558')


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    q, h = crossing.together(*crossing.complete(*crossing.repair(*crossing.start())))
    patch = crossing.both(q, crossing.gains(*crossing.build(q, h))[-1])
    verify(hinges.previous.growth.verify(patch), patch[0], 44 if '--fine' in sys.argv else 40)
