"""The A fan and every deletion at D. Run python3 -BS fan.py."""

from itertools import combinations, product

import series
from fourstars import ADD, OLD, WBOX, disk, link, speeds
from neighbor import R, SCALE, cross, mul, plus, q, split, unit
from shrink import form

# Rows at (x,y) = (0,0), (1,0), (0,1), (1,1). Divide by 100000.
GUIDES = (
    (-15574, 30852, 24813, 40709, 6364, -7763, -40709, 33337, 2000,
     52490, 30000, 2000, -19091, -100000, 8602, -321, 2002),
    (-11177, 28173, 22617, 39694, 8313, -10139, -39694, 30045, 2000,
     55428, 30000, 2000, 7644, -100000, 9101, -321, 13513),
    (-26947, 52609, 40254, 70820, 11661, -15192, -70818, 52683, 2000,
     86411, 30000, 2000, -3991, -100000, 14610, -80, 15325),
    (-24742, 56518, 40967, 75435, 15592, -21365, -75406, 58427, 2000,
     100000, 30000, 2000, 9833, -100000, 16920, -11448, 18399),
)

LEFT = ['DEX', 'DXY', 'DYW']
RIGHT = ['DwI', 'Dyw', 'Dxy']
TIPS = dict(X='B', Y='C', W='B', w='C', y='P', x='C')
LABEL = series.LABEL | str.maketrans(TIPS)


def four_stars(xb, yb):
    x, y = form(xb, 1), form(yb, 2)
    r = -form(q(2, 5)) + form(q(7, 200)) * x
    w = form(q(83, 100)) + (form(q(3, 200)) + form(q(7, 600)) * x) * y
    u = form(q(19, 50)) - form(q(49, 1000)) * x
    t = [
        form(q(1, 100000)) * (a + (b - a) * x + (c - a) * y + (a - b - c + d) * x * y)
        for a, b, c, d in zip(*GUIDES, strict=True)
    ]
    X, Y = series.motion(r, w, u, t)
    data = link(X, 'AOUBGRTJ', (form(q(9, 20)), form(q(-47, 10)), -1))
    speeds(Y, data, t[15], t[16])
    return X, Y


def extend(X, Y):
    # Two separate paths at D, with different labels even at equal limit tips.
    N = mul(cross(X['B'], X['C']), form(q(1, 4)))
    H = mul(cross(X['C'], X['P']), form(q(1, 4)))
    X.update({j: X[i] for j, i in TIPS.items()})
    for target, source, delta in (
        ('X', 'B', N), ('Y', 'E', N), ('W', 'X', N),
        ('w', 'C', H), ('y', 'I', H), ('x', 'w', H),
    ):
        Y[target] = plus(Y[source], delta)


def cover(build, limit, x, y, todo, level=0):
    try:
        X, Y = build(x, y)
        extend(X, Y)
    except AssertionError:
        rem = todo
    else:
        rem = [item for item in todo if not series.separates(X, Y, *item, limit=limit)]
    if not rem:
        return 1
    assert level < 24, (x.lo / SCALE, y.lo / SCALE, rem[:4])
    if x.hi - x.lo >= y.hi - y.lo:
        return sum(cover(build, limit, t, y, rem, level + 1) for t in split(x))
    return sum(cover(build, limit, x, t, rem, level + 1) for t in split(y))


def verify(base, build, x, y):
    row = 'DEX DXY DYW DWI'.split()
    for i in range(4):
        # Take i steps from E and 3-i from I, stopping at the missing face.
        selected = LEFT[:i] + RIGHT[:3-i]
        assert list(map(str.upper, selected)) == row[:i] + row[i+1:][::-1]
        tips = set(''.join(selected)) & TIPS.keys()
        assert sorted(j.upper() for j in tips) == list('WXY')
    tris = base + LEFT + RIGHT
    limit = {f: f.translate(LABEL) for f in tris}
    assert all(len(set(f)) == 3 for f in limit.values())
    pairs = [(f, g, False) for f, g in combinations(tris, 2)]
    pairs += [(f, g, True) for f, g in product(tris, repeat=2)]
    print(len(tris), 'faces,', len(pairs), 'checks over',
          cover(build, limit, x, y, pairs), 'cells', flush=True)


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Enable assertions')
    disk(OLD + ADD, 'UABC')
    verify(series.TRIS, series.build, R, WBOX)
    verify(OLD + ADD, four_stars, unit, unit)
