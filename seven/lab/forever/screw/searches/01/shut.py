"""When W=B and order propagates, the projected hinges must cross."""
import json

from phase import (G, W, HERE, Y, R, SITES, Jet, Forces, const, setup, scale,
                   cross, sub)


class Hinge(Forces):
    def __init__(self, p, t):
        super().__init__(p, t, SITES+[R, Y])
        self.width += 3

    def extra(self, r, y):
        d, f = scale(Jet(const(-1)), r), sub(y, r)
        n = cross(f, d)
        m = sub(scale(Jet(const(1)/const(2)), f), d)
        return {(self.ids[i]+j, self.width-3+h): a.c
                for h, (i, col) in enumerate(((R, n), (Y, n), (Y, m)))
                for j, a in enumerate(col)}


def replay():
    p, t, _ = setup()
    matrix = Hinge(p, t)
    proofs = json.loads((HERE/'shut.json').read_text())
    pos = 490*G//1000
    for left, right, z in proofs:
        assert left == pos < right <= 625*G//1000
        assert 50*matrix.error(matrix.coefficients(left, right, -1), z) < G*W
        pos = right
    assert pos == 625*G//1000
    print('Opposite transverse motions', len(proofs))


if __name__ == '__main__':
    replay()
