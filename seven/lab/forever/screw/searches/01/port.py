"""Bounds on E from a force at Y and R. Angles use cotangent of half a turn angle."""
from phase import (R, Y, SITES, Forces, Jet, G, HERE, W, const,
                   cross, sub, scale, add, setup, json)

# (low q, high q, minimum cot(T/2), minimum cot(E/2)), units 1/1000.
BANDS = [(490, 533, 130, -170), (533, 574, 165, -223), (574, 625, 195, -250)]
EMAX = 700


def coeffs(t):
    return (t*t-const(1))/(t*t+const(1)), const(2)*t/(t*t+const(1))


class Port(Forces):
    def __init__(self, p, t, cot):
        super().__init__(p, t, SITES+[R, Y])
        self.width += 2
        self.cs, self.sn = coeffs(const(cot)/const(1000))

    def extra(self, r, y):
        d, f = scale(Jet(const(-1)), r), sub(y, r)
        # e = f/2 + cos(E)(d-f/2) - sin(E) f x d
        n = add(scale(Jet(self.cs), cross(f, d)),
                scale(Jet(self.sn), sub(d, scale(Jet(const(1)/const(2)), f))))
        return {(self.ids[i]+j, self.width-2+h): a.c
                for h, i in enumerate((R, Y)) for j, a in enumerate(n)}


def tasks():
    yield 490, 625, EMAX
    for lo, hi, _, cot in BANDS:
        yield lo, hi, cot


def replay():
    p, t, _ = setup()
    proofs = json.loads((HERE/'port.json').read_text())
    todo = iter(proofs)
    for lo, hi, cot in tasks():
        m = Port(p, t, cot)
        pos = lo*G//1000
        while pos < hi*G//1000:
            left, right, z = next(todo)
            assert left == pos < right <= hi*G//1000
            assert 50*m.error(m.coefficients(left, right, -1), z) < G*W
            pos = right
    assert next(todo, None) is None
    print('Outer edge forces', len(proofs))


if __name__ == '__main__':
    replay()
