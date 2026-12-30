"""Limit geometry of the triple sector."""
from collections import Counter
from itertools import combinations

import fold
from fold import I, G, HEIGHT, HALF, ONE, OFFSET, Z, D, TAU, start, pair, dot, cross, negative
from phase import R, Y, W, HERE, Forces, SITES, Jet, const, scale, sub, setup, json


class Across(Forces):
    def __init__(self, p, t):
        super().__init__(p, t, SITES+[R, Y])
        self.width += 1

    def extra(self, r, y):
        d, f = scale(Jet(const(-1)), r), sub(y, r)
        m = sub(scale(Jet(HALF), f), d)
        return {(self.ids[Y]+j, self.width-1): a.c for j, a in enumerate(m)}


def replay():
    p, t, _ = setup()
    matrix = Across(p, t)
    proofs = json.loads((HERE/'stack.json').read_text())
    pos = 490*G//1000
    for left, right, z in proofs:
        assert left == pos < right <= 625*G//1000
        assert 50*matrix.error(matrix.coefficients(left, right, -1), z) < G*W
        pos = right
    assert pos == 625*G//1000
    print('Y transverse to RY', len(proofs))


def classify(t, angle):
    b, _ = start(t)
    tau = I(*angle)
    f = HEIGHT*tau, -HEIGHT*(ONE-tau*tau).root(), HALF
    v = D, (HEIGHT, Z, OFFSET), (f[0], f[1], OFFSET*tau)
    n = cross(D, f)
    for y in pair(f, b):
        if not negative(cross(y, b), v) and dot(n, y).hi >= 0:
            return None
    return 'negative'


def cover():
    stack = [[(130*G//1000, 900*G//1000), TAU]]
    counts = Counter()
    while stack:
        boxes = stack.pop()
        try:
            why = classify(*boxes)
        except ZeroDivisionError:
            why = None
        if why:
            counts[why] += 1
            continue
        j = max(range(2), key=lambda i: boxes[i][1]-boxes[i][0])
        a, z = boxes[j]
        assert z-a > G//10**6, boxes
        m = (a+z)//2
        for piece in ((a, m), (m, z)):
            stack.append(boxes[:j]+[piece]+boxes[j+1:])
    print('Side of V', dict(counts))


def order():
    """Read the six sheets from low to high. 1 is the upper copy."""
    comparable = []
    possible = []
    for upper in combinations(range(6), 3):
        lower = [j for j in range(6) if j not in upper]
        if any(i > j for i, j in zip(lower, upper)):
            continue
        comparable.append(upper)
        # The upper star points are all on the positive side of the lower
        # disk. The lower points are all on the negative side of the upper.
        if any(sum(i < j for i in lower)%2 != 1 for j in upper):
            continue
        if any(sum(j < i for j in upper)%2 != 0 for i in lower):
            continue
        possible.append(upper)
    assert len(comparable) == 5 and possible == [(3, 4, 5)]
    print('Comparable orders', len(comparable), 'separated orders', len(possible))


if __name__ == '__main__':
    fold.replay()
    replay()
    cover()
    order()
