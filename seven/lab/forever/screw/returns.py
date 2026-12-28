"""Order and packing arithmetic for returns.md. Python 3.10+, no dependencies."""

from fractions import Fraction
from itertools import combinations, product

from stack import stacks


def words():
    # Positive order in the first chain fixes the vertical reflection.
    for slots in combinations(range(6), 3):
        for direction in (1, -1):
            p, q = iter(range(3)), iter(range(3)[::direction])
            yield tuple(
                ("P", next(p)) if i in slots else ("Q", next(q)) for i in range(6)
            )


def allowed(word):
    for i in (0, 1):
        # At this edge, faces i and i+1 turn back and 2-2*i escapes.
        a, b = sorted(word.index(("P", j)) for j in (i, i + 1))
        c, d = sorted(word.index(("Q", j)) for j in (i, i + 1))
        if a < c < b < d or c < a < d < b:
            return False
        if a < word.index(("Q", 2 - 2 * i)) < b or c < word.index(("P", 2 - 2 * i)) < d:
            return False
    return True


def check_orders():
    cases = list(words())
    assert len(cases) == 40
    accepted = [w for w in cases if allowed(w)]
    assert len(accepted) == 6
    for w in accepted:
        signs = [w.index(("P", i)) < w.index(("Q", i)) for i in range(3)]
        s = "".join(p for p, i in w)
        assert signs[0] == signs[2]
        assert (signs[0] == signs[1]) == (s in ("PPPQQQ", "QQQPPP"))
        print(
            " ".join(p + str(i) for p, i in w),
            "".join("+" if x else "-" for x in signs),
        )
    for s in product((False, True), repeat=6):
        if all(s[k] == s[k + 2] for k in range(4)):
            assert len(set(s)) == 1 or all(s[k] != s[k + 1] for k in range(5))


def check_constants():
    f = Fraction
    eta = f(1, 1000)
    # Unit vector error between the two base directions is at most 2 eta.
    # h = sqrt(3)/2.  The band endpoint on the radius-1/4 circle differs
    # from h times its unit direction by the error proved in the paper.
    h = f(867, 1000)
    assert h * h > f(3, 4)
    assert 1 + (2 + 4) * h + h * (6 * eta) ** 2 / eta < 8
    # For a chain crease, sin(alpha/2) <= eta/h. For any beta
    # giving a tip distance below 1.22, cos beta > 1/150.
    assert 1 - f(122, 100) ** 2 / f(3, 2) > f(1, 150)
    assert 2 * eta < f(866, 1000)
    assert 2 * f(99, 100) * f(866, 1000) / eta > 150
    # cos(1.5) > sin(.07) > 1/16, using pi > 3.14.
    assert f(7, 100) - f(7, 100) ** 3 / 6 > f(1, 16)
    assert h**2 * f(15, 8) < (f(122, 100) - 9 * eta) ** 2
    assert 2 * h * (2 * f(22, 7) - 3) < 6
    # Box errors, including spin and displacement of the disk center.
    assert (
        f(1, 2000) + f(1, 256 * 1024) + f(1, 16384) + f(22, 7 * 32768) + f(1, 4000)
        < eta
    )
    assert f(2, 6000**2) < f(1, 4000**2)


def count():
    # 16 vertices with at most 14 flags per vertex image.
    choices = 6 * 4 * 1024 * 32768 * 3000**2
    conflicts = 16 * 16 * 14
    for delta in [250, 100, 50, 25]:
        disjoint = 18000 // (delta - 16)
        cap = choices * conflicts * disjoint
        first = None
        for k, _, _, n in stacks(85):
            need = -(-n // (512 * k))
            if need > cap and first is None:
                first = k
        ppm = -(-(cap * 10**6) // need)
        print(
            delta,
            "thousandths",
            disjoint,
            cap,
            "first radius",
            first,
            "ppm at 85 <=",
            ppm,
        )
        assert (disjoint, first, ppm) == {
            250: (76, 75, 67),
            100: (214, 76, 189),
            50: (529, 77, 466),
            25: (2000, 79, 1761),
        }[delta]


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    check_orders()
    check_constants()
    count()
