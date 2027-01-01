"""Exclude the last two triples with the earlier 558 restored."""

from pathlib import Path
import sys
import tempfile

import long_straight_link334 as link
import long_straight_turns429 as turns
from long_straight_pair523 import (NEG, POS, BAND, ANY, R, axis, contacts, crossing,
                                    hinges, joint, other, rect, reflected_inputs,
                                    send, tri, union)
from long_straight_19 import circle
from check import Q, I, sub, add


def witnesses(core, t, omit):
    fixed = [f for f in core if omit.isdisjoint(f)]
    rows = union(axis.DATA[t], contacts(core, t, companion=True))
    return axis.checked(fixed, t, [[r for r in g if omit.isdisjoint(r)] for g in rows])


def without520(p, core, bits, exe):
    omit = {520, 521}
    fixed = [f for f in core if omit.isdisjoint(f)]
    data = link.omit.contacts()

    def erased(t):
        extra = [[r for r in g if set(r)-{617, 618, 619} <= R-omit] for g in data[str(t)]]
        return axis.checked(fixed, t, union(extra, witnesses(core, t, omit)))

    u = [[-1, -1, 0, 180], [-1, 1, 0, 100], [1, 1, 0, 25]]
    a = [[-1, -1, 0, 160], [-1, 1, 0, 410], [1, -1, 740, 880]]
    left, main = erased(333), erased(334)
    print('without pair, 333', send(exe, bits, p, 333, 0, left+[rect(other(u), ANY)]))
    proj = rect(other(a), ANY)+rect(a, other(u))
    print('without pair, 334', send(exe, bits, p, 334, 0, main+[proj]))
    g, f = joint.faces(334, 617), joint.faces(333, 620)
    across = crossing.between(g, f)
    tri.tests(fixed+g+f, across)
    inner = [crossing.shift(v, 3) for v in left]
    print('negative 334', send(exe, bits, p, 334, -1,
          main+inner+[across, u, ANY, rect(a[:2], u)]))

    # For the other chart restore 521 but keep every occurrence of 520 erased.
    fixed = [f for f in core if 520 not in f]
    wing = witnesses(core, 337, {520})
    main = union(witnesses(core, 334, {520}), main)
    bridges = []
    for j, i in enumerate((428, 558)):
        tip = [(337, i, 623)]
        rows = [[623 if z == 617+j else z for z in r] for r in wing[j]]
        rows.extend(crossing.between(g, tip))
        tri.tests(fixed+g+tip, rows)
        bridges.append(rows)
    assert turns.AXES[521] == (185, 336, 184, 520, 335, 0, 0)
    assert {(184, 185, 336), (185, 336, 521)} <= set(fixed)
    assert Q % 2048 == 0
    v, c = [sub(p[i], p[185]) for i in (336, 184)]
    for d, lo, hi, n in [(-1, -2048, -1671, 4), (1, 1664, 2048, 16)]:
        ends = [lo+(hi-lo)*j//n for j in range(n+1)]
        totals = [0, 0]
        for l, r in zip(ends, ends[1:]):
            assert l < r and l*r > 0
            z = I(min(abs(l), abs(r))*(Q//2048), max(abs(l), abs(r))*(Q//2048))
            q = p.copy()
            q[521] = add(p[185], circle(v, c, d, z, 1 if l > 0 else -1))
            totals[0] += send(exe, bits, q, 334, 1,
                              main+bridges+[NEG, BAND, rect(a[2:], u)])[0]
            totals[1] += send(exe, bits, q, 337, 0,
                              wing+[rect(POS, other(BAND))], wing=True)[0]
        print('521 chart, pieces, bridges, 337', d, n, *totals)
    print('excluded 520,521,558')


def without561(p, core, bits, exe, path):
    assert link.PAIR == {560, 561}
    fixed = [f for f in core if link.PAIR.isdisjoint(f)]
    rows = {t: witnesses(core, t, link.PAIR) for t in (333, 334, 337)}
    x = joint.ARCS[333][0]
    print('without pair, 333', send(exe, bits, p, 333, 0,
          rows[333]+[rect(other(x), ANY)]))
    print('without pair, 337', send(exe, bits, p, 337, 0,
          rows[337]+[rect(POS, other(BAND))], wing=True))

    # Place the new link at 334 from 429 first. Use the old 560 only in
    # the final closure test. No other group has access to its coordinates.
    first = [[617 if i == 618 else i for i in r] for r in rows[334][1]]
    first += [[334, 617, 188, 522, 523], [188, 523, 334, 429, 617]]
    joint.filter_tip(p, fixed, [[334, 429, 187], first, link.X])
    partial = [(334, 429, 617), (334, 617, 618)]
    whole = fixed+partial+[(186, 334, 560), (334, 560, 619), (334, 618, 619)]
    local, finish = [[r for r in link.DATA[k] if set(r)-{617, 618, 619, 560} <= R-link.PAIR]
                     for k in ('local', 'finish')]
    tri.tests(fixed+partial, local)
    tri.tests(whole, finish)
    groups = [first, local, finish]
    for j, i in enumerate((428, 558)):
        tip = [(337, i, 623)]
        checks = crossing.between(partial, tip)+crossing.shift(rows[337][j], 6-j)
        tri.tests(fixed+partial+tip, checks)
        groups.append(checks)
    fan = joint.faces(333, 620)
    across = crossing.between(partial, fan)
    for j, skip in enumerate(({621, 622}, {620, 622})):
        checks = [r for r in across if skip.isdisjoint(r)]+crossing.shift(rows[333][j], 3)
        tri.tests(fixed+partial+[fan[j]], checks)
        groups.append(checks)
    for checks in (crossing.shift(rows[333][2], 3), [r for r in across if 622 in r]):
        tri.tests(fixed+partial+fan, checks)
        groups.append(checks)

    # Reversing 186--334 reverses the sign of the half-angle parameter.
    assert turns.AXES[560][:3] == (186, 334, 187)
    assert link.TURN == [[-1, -1, 0, 180], [-1, 1, 0, 20]]
    assert 358000 <= 180*2048 and 20000 <= 20*2048
    groups += [link.TURN, NEG, BAND, x, ANY, rect(link.X, ANY)]
    joint.run([path], [[bits]]+crossing.coordinates(p, bits), groups)
    print('excluded 558,560,561')


def verify(bases, original, bits):
    p, h = reflected_inputs(bases, original)
    core = [f for f in h[:847] if set(f) <= R]
    assert joint.AXES[333] == (429, 187, 523, 188)
    assert joint.AXES[334] == (560, 186, 429, 187)
    assert joint.AXES[337] == (428, 184, 558, 183)
    for t in (333, 334, 337):
        a, u, b, v = joint.AXES[t]
        assert {f for f in h[:847] if t in f} == {f for f in core if t in f} == {
            tuple(sorted(g)) for g in [(t, a, u), (t, u, v), (t, v, b)]}
    with tempfile.TemporaryDirectory() as tmp:
        mesh, exe, path = [Path(tmp)/name for name in ('mesh', 'joint', 'link')]
        for src, out in [(turns.HERE, mesh), (joint.HERE, exe), (link.HERE, path)]:
            tri.compile_cover(src.with_suffix('.cpp'), out, bits)
        for base in bases:
            win = turns.windows(base, 521, bits, mesh)
            assert win == [[-1, -1, 0, -2048, -1671], [1, -1, 0, 1664, 2048]]
            turns.control(base[0], 521, win)
        without561(p, core, bits, exe, path)
        without520(p, core, bits, exe)


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    q, h = crossing.together(*crossing.complete(*crossing.repair(*crossing.start())))
    patch = crossing.both(q, crossing.gains(*crossing.build(q, h))[-1])
    verify(hinges.previous.growth.verify(patch), patch[0], 44 if '--fine' in sys.argv else 40)
