"""Necessary bridge turns and disjoint costs for repairing the two missing singles."""

import json
from pathlib import Path
import subprocess
import sys
import tempfile

from long_straight_19 import circle
import long_straight_dense429 as sheet
from long_straight_pair523 import ANY, crossing, five, hinges, joint, rect, tri
from long_straight_paths import pierces
from check import Q, I, add, sub

ROWS = dict(zip((332, 342, 341), json.loads(Path(__file__).with_suffix('.json').read_text()),
                strict=True))
AXES = {332: (522, 188, 525, 189), 342: (408, 179, 464, 178), 341: (408, 179, 471, 180)}


def setup(y, g, t, slots, exe, bits):
    # Replace unused old labels by fixed extra points in the 617-slot input.
    # Drop every old face touching a replaced label before checking contacts.
    a, u, b, v = AXES[t]
    rep = {k: i for i, k in enumerate(slots)}
    assert len(rep) == len(slots) and all(617 <= j < len(y) for j in slots)
    assert {r for r in g[:847] if t in r} == {
        tuple(sorted(r)) for r in [(t, a, u), (t, u, v), (t, v, b)]}
    assert {i+j-t for i, j, _ in g[847:1232] if t in (i, j)} == {a, b}
    core = [tuple(sorted(rep.get(i, i) for i in r)) for r in g
            if all(len(rep) <= i < 617 or i in rep for i in r)]
    fan = [(t, a, 617), (t, b, 618), (t, 617, 619), (t, 618, 619)]
    tail = []
    for group, part in zip(ROWS[t], [fan[:1], fan[1:2], fan], strict=True):
        tri.tests(core+part, group)
        tail.extend([[len(group)], *group])
    p = [y[i] for i in slots]+y[len(rep):617]
    assert len(p) == 617

    def cover(blocks, tip=None):
        if tip is not None:
            assert t == 332
            p[rep[656]] = tip
        lines = ([[bits, 0, t, a, u, b, v]]+crossing.coordinates(p, bits)
                 +tail+[[len(blocks)], *blocks])
        request = ''.join(' '.join(map(str, line))+'\n' for line in lines)
        result = subprocess.run([exe], input=request, text=True, stdout=subprocess.PIPE)
        if result.returncode == 1:
            return None
        result.check_returncode()
        words = result.stdout.split()
        assert words[:5] == ['fan', str(t), 'mode', '0', 'leaves']
        return int(words[5])

    return cover


def tip656(y, d, lo, hi):
    assert (lo < hi <= 0 or 0 <= lo < hi) and Q % 1000 == 0
    a, b = sorted((abs(lo), abs(hi)))
    z = I(a*(Q//1000), b*(Q//1000))
    return add(y[408], circle(sub(y[342], y[408]), sub(y[179], y[408]),
                              d, z, -1 if lo < 0 else 1))


def project(y, g, exe, bits):
    assert (179, 342, 408) in g[:847] and (342, 408, 656) in g[847:1232]
    assert (342, 464, 768) in g[847:1232]
    # The first axis at 342 has the opposite orientation to tip656.
    right = setup(y, g, 342, [], exe, bits)
    blocks = rect([[-1, -1, 140, 1000], [1, -1, 0, 728], [1, 1, 0, 1000]], ANY)
    n = right(blocks)
    assert n
    print('342 leaves', n)
    a, b = len(y)-2, len(y)-1
    assert set(r for r in g[1232:] if r[0] == 429) == {
        (429, 617, a), (429, a, b), (429, 652, b)}
    left = setup(y, g, 332, [617, 652, 656, a, b], exe, bits)

    def visit(d, lo, hi):
        n = left(rect(ANY, ANY), tip656(y, d, lo, hi))
        if n:
            return [n]
        assert hi-lo > 1, (d, lo, hi)
        mid = (lo+hi)//2
        return visit(d, lo, mid)+visit(d, mid, hi)

    for d, lo, hi in [(-1, -1000, -101), (1, 728, 1000)]:
        counts = visit(d, lo, hi)
        print('332 chart, intervals, leaves', d, len(counts), sum(counts))
    # Direct control at the saved position, independent of 342 completion.
    n = left(rect(ANY, ANY), y[656])
    assert n
    print('332 saved bridge', n)


def block341(y, g, exe, bits):
    a, = {j for t, _, j in g[1232:] if t == 339}
    assert {(339, 670, a), (339, 999, a), (338, 559, 736)} <= set(g)
    w = tri.reflected(y, a, [339, 670, 999], tri.edges(g))
    assert pierces(w, tri.tests(g, [[338, 409, 339, 999, a]]))
    cover = setup(y, g, 341, [670, 736, 999, a], exe, bits)
    n = cover(rect(ANY, ANY))
    assert n
    print('341 leaves', n)
    return {670, 736, 999}


def charge(y, g, index):
    a, b = [next(j for i, u, j in g[1232:] if i == t and u == 656) for t in (342, 408)]
    assert (342, 768, a) in g
    sets = [{656}, {a}, {b}]
    if index == 0:
        assert (534, 1321, 1322) in g and (465, 835, 1242) in g
        sets += [{1321, 1322}, {768, 835, 1242}]
        hit534 = tri.tests(g, [[534, 1322, 342, 408, 656], [342, 656, 534, 1321, 1322]])
        hit342 = tri.tests(g, [[342, a, 464, 465, 835], [342, 656, 178, 343, 465],
                               [342, a, 178, 464, 465], [178, 465, 342, 656, a],
                               [465, 1242, 342, 768, a]])
    w = y.copy()
    for lo in range(-101, 140):
        w[656] = tip656(y, -1, lo, lo+1)
        assert five.norm2(sub(w[656], y[656])).lo > 0
        for j in (a, b):
            dist = five.norm2(sub(w[656], y[j]))
            assert dist.hi < Q or Q < dist.lo
        if index == 0:
            assert pierces(w, hit534)
            roots = five.roots(w, 342, 656, 768)
            assert roots is not None
            for point in roots.values():
                w[a] = point
                assert pierces(w, hit342)
    return sets


def verify(bases, original, bits):
    with tempfile.TemporaryDirectory() as tmp:
        exe = Path(tmp)/'joint'
        tri.compile_cover(joint.HERE.with_suffix('.cpp'), exe, bits)
        for i, base in enumerate(bases):
            start = sheet.dense.grow(i, sheet.dense.relay.grow(i, base))
            y, g = sheet.rebuild(start, original, sheet.local.ROWS+sheet.DATA[i])
            project(y, g, exe, bits)
            sets = charge(y, g, i)+[block341(y, g, exe, bits)]
            assert len(set.union(*sets)) == sum(map(len, sets)) and len(sets) == [6, 4][i]
            print('disjoint changes', [sorted(s) for s in sets])


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    q, h = crossing.together(*crossing.complete(*crossing.repair(*crossing.start())))
    patch = crossing.both(q, crossing.gains(*crossing.build(q, h))[-1])
    verify(hinges.previous.growth.verify(patch), patch[0], 44 if '--fine' in sys.argv else 40)
