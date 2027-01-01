"""No simultaneous 233, 235, 236, 378 and bridge 232--387 on the reference branch."""

from itertools import combinations
from pathlib import Path
import json
import subprocess
import tempfile

from long_straight_twotips import (together, complete, repair, start, gains, build, both,
    retained, limits, FREE, independent378, filters, trial, joint, paired, tests, DATA,
    EXTRA, coordinates, band, control, angle)

from long_straight_pivot375 import point, roots, check_pairs, identify6, norm2, sub
from long_straight_optimal import fan
from long_straight_paths import pierces, blocked

CERT = json.loads(Path(__file__).with_suffix('.json').read_text())


def between(f, g):
    return sorted(set((*e, *r) for l, m in ((f, g), (g, f))
                      for t in l for e in combinations(t, 2) for r in m
                      if len(set(e+r)) == 5))


def narrow235(p, f):
    l, r = CERT['arcs235']
    assert [l[0], r[0]] == [[235, 591, 115], [235, 588, 116]]
    filters(p, f, l, r)
    assert r[2] == [[-1, -1, 115, 422], [1, -1, 0, 16]]
    rows = trial(f, 235, 591, 588, 617, CERT['local235'])
    print('235 second chart', joint(p, l, r[:2]+[r[2][1:]], rows,
                                    test=paired, depth_limit=36))
    return r[2][:1]


def native(p, f, ranges235, ranges378, bits):
    l, r = EXTRA['arcs236']
    assert [l[0], r[0]] == [[236, 589, 116], [236, 388, 117]]
    filters(p, f, l, r)
    # No row can depend on a coordinate left over from another test.
    a = [(233, 386, 620), (233, 553, 621), (233, 620, 622), (233, 621, 622)]
    b = [(236, 589, 617), (236, 388, 618), (236, 617, 619), (236, 618, 619)]
    u = [(235, 588, 624)]
    v = [(378, 479, 623)]
    assert len(p) == 617 and bits in (40, 44)
    lines = [[bits]]+coordinates(p, bits)
    for rows, extra in [(EXTRA['local236']+CERT['extra236'], b),
                        (between(b, [a[1]]), b+[a[1]]),
                        (between(b, u), b+u),
                        (EXTRA['local233'], a),
                        (between(a, v), a+v)]:
        tests(f+extra, rows)
        lines.extend([[len(rows)], *rows])

    # The first two projection steps in limits and band give exactly
    # the following superset of turns at 233. Split the second tip.
    _, z, _, left, right, _ = DATA['projections'][0]
    assert z == 612 and left[0] == [233, 386, 109] and right[0] == [233, 553, 110]
    assert right[2] == [[-1, -1, 0, 278], [-1, 1, 0, 149], [1, 1, 0, 47], [1, 1, 218, 649]]
    low = []
    for s, cuts in [(-1, [0, 35, 70, 100, 150, 210, 278]), (1, [0, 25, 40, 48, 53])]:
        low += [[-1, s, i, j] for i, j in zip(cuts, cuts[1:])]
    high = [[-1, 1, 53, 149]]+right[2][2:]
    for ranges in [ranges235, ranges378, l[2], r[2], low, [[-1, -1, z, 778]], high]:
        lines.extend([[len(ranges)], *ranges])
    request = ''.join(' '.join(map(str, row))+'\n' for row in lines)
    with tempfile.TemporaryDirectory() as tmp:
        exe = Path(tmp)/'check'
        opts = ['-DSEVEN_FINE_GRID', '-ftrapv'] if bits == 44 else []
        subprocess.run(['g++', '-std=c++20', '-O3', *opts,
                        Path(__file__).with_suffix('.cpp'), '-o', exe], check=True)
        subprocess.run([exe], input=request, text=True, check=True)


def positive_b(p, f):
    # B on its positive chart fails for both possible charts of 427.
    _, z, _, l, r, _ = DATA['projections'][0]
    assert z == 612 and l[2][0] == [-1, -1, 605, 907]
    assert r[2][2:] == [[1, 1, 0, 47], [1, 1, 218, 649]]
    contacts = [[i-3 if i >= 620 else i for i in row] for row in EXTRA['local233']]
    rows = trial(f, 233, 386, 553, 617, contacts)
    print('positive B, both old charts', joint(
        p, l[:2]+[[[-1, -1, z, 907]]], r[:2]+[r[2][2:]], rows,
        test=paired, depth_limit=25))


def alternate(patch, ranges378):
    # Two different triples on exactly the same positive-chart disk.
    p, f = retained(*patch, [])
    assert {u for u in f if FREE.intersection(u)} == {
        (114, 375, 427), (114, 376, 427), (114, 118, 375),
        (118, 375, 579), (118, 578, 579)}
    p[427] = point(p, 114, 376, 113, 1, -5000000)
    p[375] = roots(p, 114, 118, 427)[1]
    p[579] = roots(p, 118, 375, 578)[-1]
    assert all(norm2(sub(p[i], patch[0][i])).lo > 0 for i in FREE)

    def place(order):
        w, h = p.copy(), f.copy()
        for k in order:
            s, arms = CERT['positive'][k]
            if k == 0:
                assert not s and len(arms) == 1 and arms[0][:3] == [232, 387, 111]
                assert (111, 232, 387) in h
                h.append((232, 387, len(w)))
                w.append(point(w, *arms[0]))
            else:
                t = arms[0][0]
                assert s in (-1, 1) and len(arms) == 2 and all(a[0] == t for a in arms)
                fan(w, h, t, s, [a[1:] for a in arms])
        return w, h

    for i, j, t in [(2, 3, 235), (4, 5, 378)]:
        w, h = place([0, 1, i, j])
        counts = identify6(w, h)
        assert {a for a, n in counts.items() if n == 7} == set(range(232)) | {233, 236, t}
        check_pairs(w, h, FREE | set(range(617, len(w))))
        print('positive control', t)
    # The ranges for 235 and 378 use only faces avoiding FREE.
    # They remain valid for this other old disk, including the
    # assumption that a bridge on 232--387 is required.
    w, h = place([2])
    rows = between(h[847:], [(378, 479, 620)])
    tests(h+[(378, 479, 620)], rows)
    print('first 233 excludes 378 with bridge',
          blocked(w, [378, 479, 112], rows, ranges378, tip=620))
    w, h = place([4])
    l, r = CERT['arcs235']
    rows = trial(h, 235, 591, 588, 620, CERT['other235'])
    print('second 233 excludes 235',
          joint(w, l, r[:2]+[r[2][:1]], rows, test=paired, depth_limit=36))

    # Swapping the two 233 fans gives actual crossings with the other wing.
    for a, b, row in [(2, 5, [233, 619, 378, 479, 621]),
                      (4, 3, [233, 619, 235, 591, 621])]:
        w, h = place([a, b])
        assert pierces(w, tests(h, [row]))


def verify(patch, bits):
    limits(patch)
    p, all_faces = retained(*patch, [])
    f = [r for r in all_faces if FREE.isdisjoint(r)]
    _, z, _, left, _, _ = DATA['projections'][0]
    assert z == 612 and (DATA['cuts'][0], DATA['cuts'][-1]) == (105000, 406250)
    band(p, all_faces, left, 778, DATA['cuts'])
    positive_b(p, f)
    ranges235 = narrow235(p, f)
    _, ranges378 = independent378(p, f, endpoint=970)
    native(p, f, ranges235, ranges378, bits)
    local = control(patch, *DATA['controls'][-1], {233, 236, 375, 376, 378})
    angle(local[0], 391300, 391900)
    alternate(patch, ranges378)


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run without -O')
    import sys
    q, g = together(*complete(*repair(*start())))
    verify(both(q, gains(*build(q, g))[-1]), 44 if '--fine' in sys.argv else 40)
