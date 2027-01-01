"""No two further changes complete 291,292,345 after either repair keeping 292."""

from itertools import product
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory

from long_straight_eight import (together, complete, repair, start, read, scope,
                                 tests, trial, complement, coordinates, native,
                                 narrow_pair, single_filters)
from long_straight_gap567 import pair
from long_straight_optimal import build, point, roots, identify6, check_pairs, fan


def controls(w, h):
    # Two exact placements of 291, one on each branch. Do not assume
    # either retains any previously constructed sixth-layer faces.
    for z, a, b in [(-710, -46577819, -45372525), (120, -42000000, -46000000)]:
        print('control', z)
        p, f = w[:617], h[:847]
        p[566] = point(p, 175, 345, 566, 1, z*10**5)
        p[567] = roots(p, 175, 346, 566)[1 if z > 0 else -1]
        fan(p, f, 291, -1, [(551, 105, -1, a), (385, 106, -1, b)])
        counts = identify6(p, f)
        assert {t for t, n in counts.items() if n == 7} == set(range(232)) | {291}
        check_pairs(p, f, {566, 567, 617, 618, 619})


def join(x, y):
    return x + [row for row in y if row not in x]


def exclude345(p, f, binary, base, skip):
    a, b = read('keep292')[1], read('eight')[0]
    assert a[0][0] == b[0][0] == [345, 566, 175]
    assert a[1][0] == b[1][0] == [345, 569, 176]
    one, two = [join(x, y) for x, y in zip(single_filters(f, b),
                                            single_filters(f, a), strict=True)]
    joint = join(b[2], a[2])
    more = [[345, 619, 175, 566, 567], [566, 567, 345, 617, 619],
            [618, 619, 345, 566, 617], [566, 567, 345, 618, 619],
            [617, 619, 105, 291, 551], [305, 413, 345, 618, 619],
            [618, 619, 198, 305, 413]]
    assert skip.isdisjoint(scope([a[0], a[1], joint+more+one+two]))
    trial(f, 345, 566, 569, 617, joint+more)
    right = [[-1, 1, 5, 140], [1, 1, 0, 17]]
    dummy = [[1, 1, 0, 1]]

    # Far branch, negative root. Leave the entire left circle free.
    turns = [[1, -1, 510, 715]]
    left = [[s, t, 0, 1000] for s in (1, -1) for t in (1, -1)]
    native(binary, base, 9, list(product(turns, dummy, complement(right))), two)
    native(binary, base, 8, list(product(turns, left, right)), two+one, joint)

    # Near branch, positive root, beyond the short turns handled below.
    turns = [[1, 1, 74, 143]]
    left = [[-1, 1, 0, 1000], [1, -1, 600, 1000], [1, 1, 0, 160]]
    native(binary, base, 7, list(product(turns, complement(left), dummy)), one)
    native(binary, base, 7, list(product(turns, dummy, complement(right))), two)
    native(binary, base, 5, list(product(turns, left, right)), two+one, joint+more)


def prove(q, g, fine=True):
    w, h = build(q, g, 6, alternate=True)
    controls(w, h)
    p, f = w[:617], h[:847]
    # The four-change and six-change builds differ only at 552 and 553
    # among the old labels. Omit both throughout the obstruction.
    skip = {552, 553}
    angle, contacts, _, _ = read('gap567')
    pair(p, f, angle, contacts, skip | {566, 567})
    base = coordinates(p, 44 if fine else 40)
    with TemporaryDirectory() as tmp:
        binary = Path(tmp)/'cover'
        source = Path(__file__).with_name('long_straight_free531.cpp')
        flags = ['-DSEVEN_FINE_GRID', '-ftrapv'] if fine else []
        subprocess.run(['g++', '-O3', '-std=c++20', *flags, source, '-o', binary], check=True)
        exclude345(p, f, binary, base, skip)

        # Only the positive root on [-11,74] is left. The simultaneous
        # projection is valid on the larger range [-11,101].
        a, b = read('short291'), read('eight')[0]
        assert skip.isdisjoint(scope(a) | scope(b))
        assert a[1][0] == [291, 385, 106] and b[1][0] == [345, 569, 176]
        narrow_pair(p, f, a, b, binary, fine)

        # Test the remaining 291-385 arc directly at the repaired 532
        # and 533. The older argument for varying 532 does not apply.
        one, two = single_filters(f, a)
        early = one + two + [[385, 618, 205, 532, 533]]
        joint = join(a[2], read('keep292')[0][2])
        assert skip.isdisjoint(scope([a[0], a[1], joint+early]))
        trial(f, 291, 551, 385, 617, joint)
        tests(f+[(291, 551, 617), (291, 385, 618)], early)
        turns = [[1, -1, 0, 11], [1, 1, 0, 74]]
        jobs = list(product(turns, a[0][2], [[-1, -1, 443, 520]]))
        counts = native(binary, base, 4, jobs, early, joint)
        assert counts == (10, 3620, 0, 472, 1343)
    print('566 and 567 excluded for 291 and 345')


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run without -O')
    prove(*together(*complete(*repair(*start()))))
