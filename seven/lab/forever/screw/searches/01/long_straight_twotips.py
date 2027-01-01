"""Both tips at 236 must move in the interval containing the five-star control."""

import json
import subprocess
import tempfile
from pathlib import Path

from long_straight_arc427 import (DATA, FREE, together, complete, repair, start, gains,
                                  build, both, retained, limits, angle, control, filters,
                                  trial, joint, paired, band, tests)
from long_straight_turn569 import coordinates
from long_straight_paths import ray, add, pierces, Q, complement, blocked

EXTRA = json.loads(Path(__file__).with_suffix('.json').read_text())


def independent378(p, f, endpoint=930):
    assert 888 < endpoint <= 1000
    # Recheck the earlier projection without either of the 236 tips.
    l, r = EXTRA['arcs378']
    assert [l[0], r[0]] == [[378, 387, 111], [378, 479, 112]]
    assert r[2] == [[-1, -1, 0, 147], [-1, 1, 0, 1000], [1, -1, 119, 1000]]
    filters(p, f, l, r)
    # Relabel only the proposed 378 fan. The earlier contacts use
    # none of the three positions 617..619 that belonged to 236.
    cases = DATA['gate'][2]
    assert all({617, 618, 619}.isdisjoint(row) for row in cases)
    relabeled = [[i-3 if i >= 620 else i for i in row] for row in cases]
    rows = trial(f, 378, 387, 479, 617, relabeled)
    short = r[:2]+[[r[2][0], [-1, 1, 0, 888]]]
    print('independent 378', joint(p, l, short, rows, test=paired, depth_limit=42))
    free = [[-1, 1, 888, 1000], [1, -1, 119, 1000]]

    # If the bridge on 232--387 is required, restrict the first arc
    # further. Its tip remains a free variable throughout this check.
    edge, contacts, keep = EXTRA['bridge']
    assert edge == [232, 387, 111] and (111, 232, 387) in f
    assert keep == [[-1, 1, 550, 573]] and Q % 1000 == 0
    tests(f+[(232, 387, 617)], contacts)
    print('bridge 232--387', blocked(p, edge, contacts, complement(keep), tip=617))
    crossing = tests(f+[(232, 387, 620), (378, 617, 619)], [[232, 620, 378, 617, 619]])
    tips = {}

    def covered(w, lo, hi, depth=0):
        if (lo, hi) not in tips:
            tips[lo, hi] = add(p[232], ray(p, edge, (-1, 1, lo, hi)))
        if pierces(w+[tips[lo, hi]], crossing):
            return True
        if depth == 5:
            return False
        mid = (lo+hi)//2
        return covered(w, lo, mid, depth+1) and covered(w, mid, hi, depth+1)

    def collision(w, local):
        return paired(w, local) or covered(w, 550*(Q//1000), 573*(Q//1000))

    middle = r[:2]+[[[-1, 1, 888, endpoint]]]
    print('378 with bridge', joint(p, l, middle, rows, test=collision, depth_limit=32))
    return free, [[-1, 1, endpoint, 1000], free[1]]


def verify(patch, fine=False):
    # This also checks the old circle and both 233 filters, including
    # exclusion through 0.612 with no other sixth-ring positions.
    limits(patch)
    p, all_faces = retained(*patch, [])
    f = [u for u in all_faces if FREE.isdisjoint(u)]
    free, bridge = independent378(p, f)
    l, r = EXTRA['arcs236']
    assert [l[0], r[0]] == [[236, 589, 116], [236, 388, 117]]
    filters(p, f, l, r)
    a = [(233, 386, 620), (233, 553, 621), (233, 620, 622), (233, 621, 622)]
    b = [(236, 589, 617), (236, 388, 618), (236, 617, 619), (236, 618, 619)]
    cross = [[378, 623, 233, 621, 622]]
    groups = [EXTRA['local233'], EXTRA['local236'], EXTRA['joint'], cross]
    for rows, extra in zip(groups, [a, b, a+b, a+[(378, 479, 623)]], strict=True):
        tests(f+extra, rows)
    _, low, _, left, right, _ = DATA['projections'][0]
    assert low == 612 and len(right[2]) == 4
    w, h = retained(*patch, [236])
    assert h[847:849] == b[:2]
    bits = 44 if fine else 40
    with tempfile.TemporaryDirectory() as tmp:
        exe = Path(tmp)/'check'
        options = ['-DSEVEN_FINE_GRID', '-ftrapv'] if fine else []
        subprocess.run(['g++', '-std=c++20', '-O3', *options,
                        Path(__file__).with_suffix('.cpp'), '-o', exe], check=True)
        for keep, idx, other, upper, end, arcs in [
                (589, 617, r, 770, 393000, free),
                (388, 618, l, 777, 404000, free),
                (589, 617, r, 778, 406250, bridge),
                (388, 618, l, 778, 406250, bridge)]:
            cuts = DATA['cuts'] if upper == 778 else EXTRA['cuts'+str(upper)]
            assert (cuts[0], cuts[-1]) == (105000, end)
            band(p, all_faces, left, upper, cuts)
            assert (236, keep, idx) in h
            lines = [[bits, keep]]+coordinates(p+[w[idx]], bits)
            for group in groups:
                lines.extend([[len(group)], *group])
            lines.extend([*arcs, [len(other[2])], *other[2]])
            for y in right[2]:
                lines.extend([[-1, -1, low, upper], y])
            request = ''.join(' '.join(map(str, row))+'\n' for row in lines)
            subprocess.run([exe], input=request, text=True, check=True)
    # This control changes both tips and lies inside both new ranges.
    local = control(patch, *DATA['controls'][-1], {233, 236, 375, 376, 378})
    angle(local[0], 391300, 391900)


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run without -O')
    import sys
    q, g = together(*complete(*repair(*start())))
    verify(both(q, gains(*build(q, g))[-1]), fine='--fine' in sys.argv)
