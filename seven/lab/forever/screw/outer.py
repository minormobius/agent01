"""Check the estimates and payment multiplicities in outer.md."""

from fractions import Fraction as F
from itertools import product

from strip import build, shifted


def projection():
    eps = F(1, 1000)
    delta = 145 * eps
    h2 = F(3, 4)
    assert F(1, 7) + eps < delta
    assert (F(17321, 10000)) ** 2 > 3
    assert 1 - (F(17341, 10000)) ** 2 / 2 > -504 * eps
    assert 1 - (1218 * eps) ** 2 / 2 < 259 * eps
    assert 1 - 2 * 259 * eps > 480 * eps * (1 + 2 * eps)
    width = 260 * eps
    assert (F(3, 2) * delta) ** 2 < width**2 * h2 * (1 - delta**2)
    assert (2 * width) ** 2 * h2 < (480 * eps) ** 2
    assert F(1, 4) + h2 * (2 * width**2 - 1) <= 0
    assert max(504 * eps, 259 * eps + F(1, 4)) == 509 * eps
    proj = F(1, 4) + (509 * eps) ** 2 / h2
    assert proj < (773 * eps) ** 2
    assert 1 - proj > (635 * eps) ** 2
    assert 2 * 635 * eps > 1 + 2 * eps
    assert 1 - (2 * delta) ** 2 > (957 * eps) ** 2
    assert (635 * 957 - 773 * 290) * eps**2 > 380 * eps
    assert 380 * eps - 3 * eps > F(3, 8)
    assert F(3, 8) / 7 == F(3, 56)
    print("Spoke and projection bounds pass. Two steps retain more than 3/56.")


def normal():
    # c = (-1 + 2 sqrt(3))/3. Test x + y sqrt(3) by coefficient pairs.
    a, b = -F(1, 3), F(2, 3)
    p, q = a * a + 3 * b * b, 2 * a * b
    assert (9 * p + 6 * a - 11, 9 * q + 6 * b) == (0, 0)
    assert (3 * (1 - p) / 4, -3 * q / 4) == (a, b / 2)
    assert (1 + 3 * F(4939, 10000) ** 2) ** 2 < 3
    print("A returning flap retains at least sqrt((sqrt(3)-1)/3) in the limit.")


def counts():
    # A quiet vertex has a sign + or -. At any edge between two quiet
    # vertices the signs must be opposite. Zero means not quiet.
    accepted = 0
    for window in product((-1, 0, 1), repeat=5):
        if any(
            a and a == b for i, a in enumerate(window) for b in window[i + 1 : i + 3]
        ):
            continue
        if window[2]:
            assert 0 in window[:2] and 0 in window[3:]
            accepted += 1

    block, _ = build(2)
    for t, expected in ((1, 2), (2, 1)):
        fan = [shifted(face, -j) for face in block for tag, j in face if tag == t]
        centers = {j for tri in fan for tag, j in tri if tag == 0}
        assert len(centers) == expected
        for j in centers:
            incident = [
                shifted(face, j - k) for face in block for tag, k in face if tag == 0
            ]
            neighbors = {k for tri in incident for tag, k in tri if tag == 0 and k != j}
            assert neighbors == {j - 2, j - 1, j + 1, j + 2}

    # Position 0 and possibly position 2 pay directly to W. A payer
    # cannot relay a half payment from another payer. A full pair
    # costs at most 2^(3/4) before halving at the quarter power.
    q = F(16818, 10000)
    assert q**4 > 8 and q < 2
    for payers in ((0,), (2,), (0, 2)):
        total = 0
        for j in payers:
            for step in (-1, 1):
                slots = {j + step, j + 2 * step} - set(payers)
                total += (0, 1, q)[len(slots)]
        assert total / 2 <= 1 + q
    a, b = F(16266, 10000), F(20786, 10000)
    assert a**4 > 7 and b**4 > F(56, 3)
    assert 1 / (1 + 2 * a + (1 + q) * b) > F(1017, 10000)
    print(accepted, "signed windows with a quiet center. At most 2 direct payers.")
    print("At s=1/4 the limiting off-line mass fraction exceeds 10.17%.")


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    projection()
    normal()
    counts()
