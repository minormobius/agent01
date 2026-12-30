"""Outward interval checks for order.md. Run python3 -BS order.py."""
from itertools import combinations
from neighbor import (R, SCALE, a, b, common, cross, dot, frame, h, half,
                      minus, mul, plus, point, q, zero)
from fourstars import WBOX, normal, sectors, turn


def check(r, w):
    c, e, n, _ = frame(r)
    y = (w-q(1, 4))*h.reciprocal()
    o = (half, y, (q(3, 4)-y*y).sqrt())
    assert dot(cross(o, a), n).hi < 0
    X = dict(U=zero, O=o, A=a, B=b, C=c)

    # The five reduced arcs lie on five distinct great circles.
    for p in common(c, o):
        X['P'] = p
        normals = [normal(X, f) for f in ('UOA', 'UAB', 'UBC', 'UCP', 'UPO')]
        for x, z in combinations(normals, 2):
            assert any(t.lo > 0 or t.hi < 0 for t in cross(x, z))

    # The eight-face example uses just the U star from fifth.py.
    X['P'] = minus(mul(o, half), cross(o, a))
    X['S'] = turn(c, b, point(-20))
    X['Z'] = common(X['S'], X['P'])[0]
    v = plus(e, mul(n, q(3, 10)))
    faces = 'UOA UAB UBC UCS USZ UZP UPO'.split()
    for f in faces:
        assert dot(normal(X, f), v).lo > SCALE//10
    for f, g in combinations(faces, 2):
        if len(set(f) & set(g)) == 1:
            assert sectors(X, v, 'U', f, g)


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    check(R, WBOX)
    print('Five great circles and projected seven-star verified on the whole rectangle')
