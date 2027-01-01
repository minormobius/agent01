"""291 and 345 cannot coexist with 56 old positions fixed. Leave 311 and 533 free."""

from itertools import combinations, product
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory

from long_straight_turn566 import (together, complete, repair, start, read, scope,
                                   tests, complement, coordinates, native, narrow_pair,
                                   single_filters, pair, join)
from long_straight_pair6 import Q
from long_straight_optimal import check_pairs, identify6, point, roots, fan
from long_straight_paths import pierces

FREE = {311, 531, 532, 533, 552, 553}


def control(q, g):
    # The two contacts are genuinely coupled. Give both stars the
    # same old coordinates, checking their completions separately.
    p, f = q[:617], g[:847]
    for t, u, j, z in [(311, 204, 205, 4000000), (533, 205, 312, -1600000),
                       (566, 175, 345, 6600000)]:
        p[t] = point(p, u, j, t, 1, z)
    p[531] = roots(p, 204, 311, 530)[1]
    p[532] = roots(p, 205, 311, 533)[1]
    p[567] = roots(p, 175, 346, 566)[1]
    changed = {311, 531, 532, 533, 566, 567, 617, 618, 619}
    arms = [(566, 175, 1, -75011257), (569, 176, -1, 54010)]
    for t, sign, tips in [(345, 1, arms),
                          (291, -1, [(551, 105, -1, -44836744), (385, 106, -1, -48795716)])]:
        w, h = p.copy(), f.copy()
        fan(w, h, t, sign, tips)
        counts = identify6(w, h)
        assert {i for i, n in counts.items() if n == 7} == set(range(232)) | {t}
        check_pairs(w, h, changed)
    fan(w, h, 345, 1, arms)
    assert pierces(w, tests(h, [[621, 622, 291, 551, 617]]))
    print('edge 621--622 pierces face 291,551,617')


def records():
    a, b = read('short291'), read('eight')[0]
    x, y = read('keep292')
    a[2] = join(a[2], x[2])

    def omit(rows):
        return [r for r in rows if FREE.isdisjoint(r)]

    for i in (0, 1):
        assert b[i][0] == y[i][0]
        b[i][1] = omit(join(b[i][1], y[i][1]))
    b[2] = omit(join(b[2], y[2]))
    b[2] += [[345, 619, 175, 566, 567], [566, 567, 345, 617, 619],
             [618, 619, 345, 566, 617], [566, 567, 345, 618, 619],
             [617, 619, 105, 291, 551], [305, 413, 345, 618, 619],
             [618, 619, 198, 305, 413]]
    return a, b


def against(f):
    other = (291, 551, 620)
    fan = [(345, 566, 617), (345, 569, 618), (345, 617, 619), (345, 618, 619)]
    rows = [(*e, *v) for face in fan for u, v in ((other, face), (face, other))
            for e in combinations(u, 2)]
    tests(f+[other]+fan, rows)
    return rows


def cover(p, f, a, b, binary, fine):
    # Parameter h for 566 about 175--345. Positive 567 root unless
    # explicitly on the far branch, in anchor order (175,346,566).
    base = coordinates(p, 44 if fine else 40)
    a1, a2 = single_filters(f, a)
    b1, b2 = single_filters(f, b)
    A, X = a[0][2], a[1][2]
    R = b[1][2]
    assert [a[0][0], a[1][0]] == [[291, 551, 105], [291, 385, 106]]
    assert [b[0][0], b[1][0]] == [[345, 566, 175], [345, 569, 176]]
    assert A[0] == [-1, -1, 0, 471] and X == [[-1, -1, 444, 520], [1, -1, 0, 49]]
    circle = [[s, t, 0, 1000] for s in (1, -1) for t in (1, -1)]
    dummy = [[1, 1, 0, 1]]

    # Negative 567 root. Any left bridge at 345 is allowed.
    far = [[1, -1, 510, 715]]
    native(binary, base, 9, list(product(far, dummy, complement(R))), b2)
    native(binary, base, 8, list(product(far, circle, R)), b2+b1, b[2])

    # Positive root. For [-11,101] use the correlated projections.
    # For [101,143] recheck the tip filters and remove the + chart.
    # narrow_pair overwrites the right domain in a, so save X first.
    narrow_pair(p, f, a, b, binary, fine)
    end = [[1, 1, 101, 143]]
    native(binary, base, 6, list(product(end, complement(A), dummy)), a1)
    native(binary, base, 6, list(product(end, dummy, complement(X))), a2)
    native(binary, base, 4, list(product(end, A, X[1:])), a1+a2, a[2])
    native(binary, base, 7, list(product(end, dummy, complement(R))), b2)

    # On the full remaining X arc force h > 23 and just one chart at A.
    extra = [[-1, -1, 443, 520]]
    small = [[1, -1, 0, 11], [1, 1, 0, 23]]
    native(binary, base, 4, list(product(small, A, extra)), a1+a2, a[2])
    turns = [[1, 1, 23, 143]]
    native(binary, base, 4, list(product(turns, A[1:], extra)), a1+a2, a[2])
    # Each root at 345 must fail locally or hit the 291--551 triangle
    # throughout its remaining arc. No restriction on the left tip at 345.
    native(binary, base, 10, list(product(turns, circle, R)), b2+b1, b[2],
           crossings=against(f), prior=A[0])


def force(q, g, *, fine=True):
    p, f = q[:617], g[:847]
    assert len(p) == 617 and len(f) == 847 and Q % 1000 == 0
    angle, contacts, _, _ = read('gap567')
    assert angle[0] == [175, 345, 566]
    pair(p, f, angle, contacts, FREE | {566, 567})
    a, b = records()
    fixed = scope(a) | scope(b) | {175, 345, 346}.union(*angle[1], *contacts)
    fixed -= {566, 567, 617}
    assert fixed.isdisjoint(FREE) and len(fixed) == 56 and fixed <= set(range(617))
    with TemporaryDirectory() as tmp:
        binary = Path(tmp)/'cover'
        source = Path(__file__).with_name('long_straight_free531.cpp')
        flags = ['-DSEVEN_FINE_GRID', '-ftrapv'] if fine else []
        subprocess.run(['g++', '-O3', '-std=c++20', *flags, source, '-o', binary], check=True)
        cover(p, f, a, b, binary, fine)
    print("291 and 345 need a change among", len(fixed), sorted(fixed))
    return fixed


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run without -O')
    q, g = together(*complete(*repair(*start())))
    control(q, g)
    assert force(q, g, fine=False) == force(q, g)
