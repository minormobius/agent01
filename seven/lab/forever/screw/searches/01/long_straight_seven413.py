"""Rule out all seven right triples, with the left triple free."""

import json
import subprocess
from pathlib import Path
import sys
import tempfile

import long_straight_six413 as six
from long_straight_six413 import tri, free, gain
from long_straight_fiveofsix import refine
from long_straight_19 import circle
from check import I, Q, add, sub


REGION = six.LARGE | {470}
OMITTED = {559, 603}
MIRRORS = [
    ((313, 534, 535), 313, (206, 207, 415), (207, 314, 535, 534, 313)),
    ((534, 572, 573), 534, (207, 313, 535), (202, 308, 572, 573, 309)),
]


def simple(base, bits, old, fan, items, allowed):
    q, h = base
    es = tri.edges(h[:847])
    cuts = set()
    for case, i, anchors, edge in MIRRORS:
        assert list(case) in six.DATA["B"] and set(case) == {i, edge[2], edge[3]}
        assert set(anchors) <= allowed-set(case)
        p = tri.reflected(q, i, anchors, es)
        for _ in range(3):
            p[i] = refine(p[i], *(p[j] for j in anchors))
        six.project((p, h), edge, allowed, bits, old, empty=True)
        cuts.add(case)

    # Reverse 314, then cover 534 with 535 as its second root. The
    # fan test is independent of the latter position.
    anchors = [207, 208, 536]
    assert set(anchors) <= allowed-{314, 534, 535}
    p = tri.reflected(q, 314, anchors, es)
    for _ in range(3):
        p[314] = refine(p[314], *(p[j] for j in anchors))
    edge = (207, 313, 534, 535, 314)
    spans = {534: [(-77, 170), (-77, 170)]}
    six.project((p, h), edge, allowed, bits, old, ranges=spans)
    assert free.support(items[569]) <= allowed-{314, 535}
    six.fan_cover((p, h), edge, items[569], bits, fan, ranges=spans)
    cuts.add((314, 534, 535))

    # Free all of 343,407,465 and use 568 alone.
    cut = (343, 407, 465)
    job = six.prev.trim(items[568], set(cut))
    assert free.support(job) <= allowed-set(cut)
    counts = free.visit(base, *job[:2], bits, fan)
    assert counts is not None
    print('shorter 568 visits', counts[0])
    cuts.add(cut)
    return cuts


# Axis o,j and site a. Wings b from o,a,k and c from j,a,l.
TURNS = [
    ((206, 207, 313, 415, 312, 534, 535), 569, -76, 131, 16),
    ((177, 176, 344, 407, 343, 568, 569), 569, -5, 23, 4),
    ((175, 176, 345, 566, 567, 569, 568), 568, -6, 97, 16),
]


def project(base, edge, allowed, lo, hi, bits, exe, *, both=False, positive=False, empty=False):
    o, j, a, b, k, c, l = edge
    assert len(set(edge)) == 7 and set(edge) <= allowed
    q, h = base
    old = h[:847]
    core = [f for f in old if set(f) <= allowed-{a, b, c}]
    center = [tuple(sorted((o, j, a)))]
    first = [tuple(sorted(face)) for face in [(o, a, b), (o, k, b)]]
    second = [tuple(sorted(face)) for face in [(j, a, c), (j, l, c)]]
    assert set(center+first+second) == {f for f in old if not {a, b, c}.isdisjoint(f)}
    lines = [[bits, *edge]]+free.crossing.coordinates(q[:617], bits)
    for new, others in [(center, core), (first, core+center+first),
                        (second, core+center+first+second)]:
        group = free.crossing.between(new, others)
        tri.tests(old, group)
        assert set().union(*group) <= allowed
        lines.extend([[len(group)], *group])
    request = ''.join(' '.join(map(str, line))+'\n' for line in lines)
    result = subprocess.run([exe], input=request, text=True, stdout=subprocess.PIPE, check=True)
    *pieces, totals = result.stdout.splitlines()
    discarded, count = map(int, totals.split())
    if empty:
        assert count == len(pieces) == 0 and discarded > 0
        print('empty two-wing projection', a, discarded)
        return
    assert count == len(pieces) and count > 0
    masks = (1, 2, 3) if both else ((1,) if positive else (2,))
    for piece in pieces:
        chart, u, mask = map(int, piece.split())
        assert chart == 1 and lo <= u < hi and mask in masks, (edge, piece)
    print('old turn, discarded leaves, retained intervals', a, discarded, count)


def cover(base, edge, item, allowed, lo, hi, step, bits, fan):
    o, j, a, b, k, c, l = edge
    q, h = base
    job = six.prev.trim(item, {b})
    assert free.support(job) <= allowed-{b}
    assert Q % 2048 == 0 and lo < 0 < hi and step > 0
    cuts = list(range(lo, 0, step))+list(range(0, hi, step))+[hi]
    visits = 0
    for u, v in zip(cuts, cuts[1:]):
        z = I(min(abs(u), abs(v))*(Q//2048), max(abs(u), abs(v))*(Q//2048))
        p = q[:617]
        p[a] = add(p[o], circle(sub(q[j], q[o]), sub(q[a], q[o]),
                                1, z, 1 if u >= 0 else -1))
        roots = six.five.roots(p, j, a, l)
        assert roots and -1 in roots
        p[c] = roots[-1]
        counts = free.visit((p, h), *job[:2], bits, fan)
        assert counts is not None, (edge, u, v)
        visits += counts[0]
    print('turn, free fan, intervals, product visits', a, job[0][0], len(cuts)-1, visits)


def verify(bases, bits):
    left, right = six.DATA['A'], six.DATA['B']
    allowed = REGION-set().union(*left)
    assert len(REGION) == 113 and len(allowed) == 103
    assert len(left) == 5 and len(right) == 7 and 470 not in six.LARGE
    # The two sites need not be fixed in any of the geometric tests.
    # This allows the same seven exclusions to handle a fourth change there.
    assert OMITTED <= allowed and all(OMITTED.isdisjoint(t) for t in right)
    allowed -= OMITTED
    items = {r[0][0]: r for r in json.loads(free.HERE.with_suffix('.json').read_text())['common']}
    with tempfile.TemporaryDirectory() as tmp:
        old, fan, wings = [Path(tmp)/s for s in ('old', 'fan', 'wings')]
        tri.compile_cover(Path(six.__file__).with_suffix('.cpp'), old, bits)
        tri.compile_cover(free.HERE.with_suffix('.cpp'), fan, bits)
        tri.compile_cover(Path(__file__).with_suffix('.cpp'), wings, bits)
        for index, base in zip(range(2), bases, strict=True):
            print('sheet', index, 'bits', bits)
            cuts = simple(base, bits, old, fan, items, allowed)
            for edge, t, lo, hi, step in TURNS:
                project(base, edge, allowed, lo, hi, bits, wings)
                cover(base, edge, items[t], allowed, lo, hi, step, bits, fan)
                cuts.add(tuple(sorted(edge[i] for i in (2, 3, 5))))
            assert cuts == set(map(tuple, right))
            print('right triples excluded', len(cuts), 'pairs excluded', len(cuts)*len(left))


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    precision = 44 if '--fine' in sys.argv else 40
    sheets = gain.run()
    six.verify(sheets, precision)
    verify(sheets, precision)
