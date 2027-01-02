"""Screen four changes for 568 and 569 with star 426 required too."""

from pathlib import Path
import json
import subprocess
import sys
import tempfile

import long_straight_choices568 as choices
import long_straight_gate426 as gate
from long_straight_choices568 import six, seven, gain, free
from long_straight_six413 import tri, five, prev, circle
from long_straight_gate426 import REGION, MOVED
from check import I, Q, add, sub

W = choices.J | choices.EXTRA | {305}
CASES = [set(t) for t in choices.DATA['remaining']]
ITEMS = {r[0][0]: r for r in json.loads(free.HERE.with_suffix('.json').read_text())['common']}
P = six.PAIRS[0]
F = six.PAIRS[1]
G = (176, 344, 568, 569, 345)


def reflect(base, i, anchors, fixed):
    q, h = base
    assert set(anchors) <= fixed
    p = tri.reflected(q, i, anchors, tri.edges(h[:847]))
    for _ in range(3):
        p[i] = seven.refine(p[i], *(p[j] for j in anchors))
    return p, h


def joined(*ids):
    return set().union(*(CASES[i] for i in ids))


def visit(base, t, omit, bits, fan):
    job = prev.trim(ITEMS[t], omit)
    assert free.support(job) <= W-omit
    result = free.visit(base, *job[:2], bits, fan)
    assert result is not None
    return result[0]


def short(base, bits, old, fan, wings):
    # Numbers are zero-based indices in choices568.json, key remaining.
    assert CASES[0] == {308, 414, 534, 572}
    p = reflect(base, 534, [207, 313, 535], W-CASES[0])
    six.project(p, (202, 201, 308, 572, 573), W-{414}, bits, old, empty=True)

    # Invoke the separate 25-anchor theorem for 426.
    assert CASES[1] == MOVED and REGION <= W

    assert CASES[2] == {313, 314, 534, 535}
    p = reflect(base, 313, [206, 207, 415], W-CASES[2])
    q, h = reflect(p, 314, [207, 208, 536], W-CASES[2])
    # The reference 534 is no longer an angular origin when 313 moves.
    assert (206, 207, 313) in h[:847]
    q[534] = q[206]
    six.project((q, h), P, W, bits, old, empty=True)

    changed = joined(4, 6)
    assert changed == {314, 535, 530, 531, 566, 567}
    q, h = reflect(base, 314, [207, 208, 536], W-changed)
    es = tri.edges(h[:847])
    assert all(e in es for e in [(207, 314), (207, 534), (207, 535),
                                 (314, 535), (534, 535)])
    roots = five.roots(q, 207, 314, 534)
    assert set(roots) == {1, -1}
    q[535] = roots[-1]
    row = (202, 572, 207, 314, 535)
    assert set(row) <= W-(changed-{314, 535})
    assert five.pierces(q, tri.tests(h[:847], [row]))
    q[535] = roots[1]
    print('reflected 314, positive root', visit((q, h), 568, changed-{314, 535}, bits, fan))

    assert joined(7, 8) == {342, 408, 530, 531, 566, 567}
    q, h = reflect(base, 342, [178, 179, 464], W-joined(7, 8))
    assert all(e in es for e in [(179, 341), (179, 342), (179, 408),
                                 (341, 408), (342, 408)])
    assert five.roots(q, 179, 341, 342) == {}

    for group, t in [((9, 16, 18), 568), ((10,), 569)]:
        print('trimmed', group, t, visit(base, t, joined(*group), bits, fan))

    for index, (edge, t, lo, hi, step) in zip((11, 13), seven.TURNS[1:], strict=True):
        assert CASES[index] == {535, edge[2], edge[3], edge[5]}
        p = reflect(base, 535, [207, 314, 534], W-CASES[index])
        seven.project(p, edge, W, lo, hi, bits, wings)
        seven.cover(p, edge, ITEMS[t], W, lo, hi, step, bits, fan)


def turn(base, edge, u, v, sign=None, *, chart=1):
    q, h = base
    o, j, a, b, k = edge
    assert chart in (1, -1) and u < v and u*v >= 0 and Q % 2048 == 0
    z = I(min(abs(u), abs(v))*(Q//2048), max(abs(u), abs(v))*(Q//2048))
    p = q[:617]
    p[a] = add(q[o], circle(sub(q[j], q[o]), sub(q[a], q[o]), chart, z, 1 if u >= 0 else -1))
    if sign is not None:
        p[b] = five.roots(p, o, a, k)[sign]
    return p, h


def bands(base, edge, ranges, step, t, omit, bits, old, fan):
    six.project(base, edge, W-omit, bits, old, ranges={edge[2]: ranges})
    count = visits = 0
    for sign, span in zip((1, -1), ranges, strict=True):
        if not span:
            continue
        lo, hi = span
        cuts = list(range(lo, 0, step))+list(range(0, hi, step))+[hi]
        for u, v in zip(cuts, cuts[1:]):
            p = turn(base, edge, u, v, sign)
            visits += visit(p, t, omit, bits, fan)
            count += 1
    print('turn, fan, bands, product visits', edge[2], t, count, visits)


def long_cases(base, bits, old, fan):
    assert CASES[14] == {345, 566, 567, 569}
    bands(base, (176, 175, 345, 569, 568), [None, (-96, 6)], 16, 568, {566, 567},
          bits, old, fan)
    assert CASES[17] == {464, 465, 534, 535}
    span = {534: [(-124, 103), (-124, 5)]}
    six.project(base, P, W-{464, 465}, bits, old, ranges=span)
    assert free.support(ITEMS[569]) <= W-{464, 465, 535}
    six.fan_cover(base, P, ITEMS[569], bits, fan, ranges=span)

    omit = {530, 531, 532, 533, 566, 567}
    assert joined(19, 21, 23) == omit | {534, 535}
    bands(base, P, six.RANGES[534], 8, 568, omit, bits, old, fan)
    assert joined(20, 22, 26) == omit | {568, 569}
    bands(base, G, [(-6, 140), None], 2, 568, omit, bits, old, fan)

    assert CASES[24] == {534, 535, 568, 569}
    six.project(base, P, W-{568, 569}, bits, old)
    six.project(base, F, W-{534, 535}, bits, old)
    assert free.support(ITEMS[569]) <= W-{535}
    assert six.RANGES[534] == [(-77, 103), (-77, 5)]
    for lo, hi in [(-77, 0), (0, 103)]:
        six.fan_cover(turn(base, P, lo, hi), F, ITEMS[569], bits, fan)


def verify(bases, bits):
    assert len(W) == 136 and len(CASES) == 27
    with tempfile.TemporaryDirectory() as tmp:
        old, fan, wings = [Path(tmp)/s for s in ('old', 'fan', 'wings')]
        for module, exe in [(six, old), (free, fan), (seven, wings)]:
            tri.compile_cover(Path(module.__file__).with_suffix('.cpp'), exe, bits)
        two = Path(tmp)/'two'
        tri.compile_cover(Path(__file__).with_suffix('.cpp'), two, bits)
        # All proofs here use the same old intervals and old incidence
        # data across the two sheets. The earlier screens run separately.
        base, other = bases
        assert len(LARGER) == 137 and base[1][:1232] == other[1][:1232]
        for j in LARGER:
            assert all((u.lo, u.hi) == (v.lo, v.hi)
                       for u, v in zip(base[0][j], other[0][j], strict=True))
        short(base, bits, old, fan, wings)
        long_cases(base, bits, old, fan)
        paired(base, bits, two, fan)
    done = {0, 1, 2, 4, 6, 7, 8, 9, 10, 11, 13}
    done |= {14, 16, 17, 18, 19, 20, 21, 22, 23, 24, 26}
    done |= set(TWO)
    left = [sorted(c) for i, c in enumerate(CASES) if i not in done]
    assert len(done) == 25 and left == [[344, 407, 568, 569], [345, 566, 568, 569]]
    print('remaining with 426', left)


# A pair of two-site turns. Each consists of a rotation about oj followed
# by either sphere choice with anchors o,a,k. In the second pair k may be
# the first rotated point of the first pair.
TWO = {
    3: ((206, 207, 313, 415, 312), (207, 314, 535, 534, 313)),
    5: ((208, 207, 314, 536, 537), P),
    25: ((202, 309, 573, 572, 308), P),
}
LARGER = W | {582}


def pair_cells(base, y, x, bits, exe, allowed, *, refine=False):
    # The special case a=b means that the first turn has no attached
    # site. Only the central face of this turn is ever used.
    q, h = base
    o, j, a, b, k = y
    v, w, c, d, l = x
    changed = {a, b, c, d}
    assert len(set(y)) == (3 if a == b else 5) and len(set(x)) == 5
    assert len(changed) == (3 if a == b else 4) and changed <= allowed
    assert a != b or k == o
    assert (set(y)-{a, b}) <= allowed-changed
    assert (set(x)-{c, d}) <= (allowed-changed) | {a}
    if a == 573:
        assert (o, j) == (202, 309) and (202, 203, 309) in h[:847]
        assert 203 in allowed-changed
    core = [t for t in h[:847] if set(t) <= allowed-changed]

    def faces(pair):
        o, j, a, b, k = pair
        return [tuple(sorted(t)) for t in [(o, j, a), (o, a, b), (o, k, b)]]

    left, right = faces(y), faces(x)
    if a == b:
        left = left[:1]
    assert set(left+right) == {t for t in h[:847] if set(t) <= allowed and not changed.isdisjoint(t)}
    lines = [[bits, *y, *x]]+free.crossing.coordinates(q[:617], bits)
    for new, others in [(left[:1], core), (left, core+left), (right[:1], core),
                        (right, core+right), (left, right)]:
        rows = free.crossing.between(new, others)
        tri.tests(new+others, rows)
        assert set().union(*rows) <= allowed
        lines.extend([[len(rows)], *rows])
    request = ''.join(' '.join(map(str, line))+'\n' for line in lines)
    cmd = [exe, '--refine'] if refine else [exe]
    result = subprocess.run(cmd, input=request, text=True, stdout=subprocess.PIPE, check=True)
    *cells, totals = [list(map(int, row.split())) for row in result.stdout.splitlines()]
    assert len(cells) == totals[-1]
    return cells, totals


def project_two(base, n, bits, exe, *, allowed=LARGER, expected=None):
    y, x = TWO[n]
    assert {y[2], y[3], x[2], x[3]} == CASES[n]
    cells, totals = pair_cells(base, y, x, bits, exe, allowed)
    if expected is None:
        expected = {3: [19, 1425, 312], 5: [21, 2226, 199], 25: [29, 5017, 178]}[n]
    assert totals == expected and len(cells) == totals[-1]
    print('case, first bands, products, retained', n, *totals)
    for dx, u, dy, z, mask in cells:
        assert dx == dy == 1 and mask in (1, 2, 3)
        if n == 3:
            assert -4 <= u < 35 and -3 <= z < 5 and mask == 1
        else:
            assert -6 <= u < 15


def paired(base, bits, exe, fan):
    for n in TWO:
        project_two(base, n, bits, exe)
    # Cases 5 and 25 only need the position of 534.
    omit = joined(5, 25)-{534}
    total = 0
    for lo, hi in [(-6, 0), (0, 8), (8, 15)]:
        p = turn(base, P, lo*32, hi*32)
        total += visit(p, 569, omit, bits, fan)
    print('534 alone, 569 fan visits', total)
    # Case 3 uses 313 and 534. The second sphere sign in the old
    # projection fixes which of the two roots can be used for 534.
    y, x = TWO[3]
    total = 0
    for i in range(-3, 5):
        p = turn(base, y, i*32, (i+1)*32)
        for j in range(-4, 35):
            r = turn(p, x, j*32, (j+1)*32, 1)
            total += visit(r, 569, {415, 535}, bits, fan)
    print('313 and 534, 569 fan visits', total)
    assert total == 761116


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    precision = 44 if '--fine' in sys.argv else 40
    sheets = gain.run()
    if '--chain' in sys.argv:
        six.verify(sheets, precision)
        seven.verify(sheets, precision)
        for sheet in sheets:
            choices.classify(sheet)
        gate.run(sheets, precision)
    verify(sheets, precision)
