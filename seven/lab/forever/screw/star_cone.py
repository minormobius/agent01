"""Check the sharp local speed bounds and their attaining directions over rationals."""

from fractions import Fraction as F
from itertools import combinations_with_replacement, product
from pathlib import Path
from subprocess import run
from tempfile import TemporaryDirectory


def support2(x, y, c):
    if x < y:
        x, y = y, x
    if x <= 0:
        return F(0)
    if c == -1 or y + c * x <= 0:
        return x * x
    assert c < 1
    return x * x + (y + c * x) ** 2 / (1 - c * c)


def speed2(x, y, c):
    """Least squared speed at a feasible point."""
    assert x + c * y >= 0 and y + c * x >= 0 and x + y >= 0
    if abs(c) == 1:
        assert x == -c * y
        return x * x
    return (x * x + y * y + 2 * c * x * y) / (1 - c * c)


def check(x, y, angles):
    if x[0] < y[0] or (x[0] == y[0] and x[1] < y[1]):
        x, y = y, x
    h, k = angles
    u = max(F(0), x[0])
    w, v = sorted((x[1], y[1]))
    if v < 0 or (w < 0 and (k <= 0 or k * v < -w)):
        return 0
    if (k < 0 and w < -k * u) or (h == 1 and x[0] + y[0] > 0):
        return 0

    def witness(a, b, c):
        assert x[0] <= a <= x[1] and y[0] <= b <= y[1] and h <= c <= k
        return speed2(a, b, c)

    lower = support2(x[0], y[0], h)
    if w < 0:
        lower = max(lower, (w / k) ** 2)
    if w < 0 and -w > k * u:
        if x[1] == w:
            got = witness(w, -w / k, k)
        else:
            got = witness(-w / k, w, k)
    elif u == 0:
        got = witness(0, 0, h)
    elif y[0] >= -h * u:
        got = witness(x[0], y[0], h)
    else:
        c = max(h, -y[1] / u)
        got = witness(u, -c * u, c)
    assert got == lower

    if k < 1:
        upper = support2(v, w, k)
        if k < 0:
            upper = min(upper, (w / k) ** 2)
        if w >= -k * v:
            got = witness(x[1], y[1], k)
        elif x[1] == w:
            got = witness(w, -w / k, k)
        else:
            got = witness(-w / k, w, k)
        assert got == upper >= lower
    elif x[0] + y[0] <= 0:
        a = max(x[0], -y[1])
        witness(a, -a, k)
    else:
        assert h < 1 and v + w > 0
        c = max(h, -w / v, F(99, 100))
        assert c < 1
        assert witness(x[1], y[1], c) >= lower
    return 1


def main():
    if not __debug__:
        raise RuntimeError("Enable assertions")
    cells = list(combinations_with_replacement((F(i, 2) for i in range(-4, 5)), 2))
    angles = list(combinations_with_replacement((F(i, 4) for i in range(-4, 5)), 2))
    cases = sum(check(x, y, c) for x, y, c in product(cells, cells, angles))
    print(cases, "feasible boxes among", len(cells) ** 2 * len(angles), flush=True)
    with TemporaryDirectory() as folder:
        exe = str(Path(folder) / "bounds")
        run(
            [
                "g++",
                "-std=c++17",
                "-O3",
                "-Wall",
                "-Wextra",
                "-Werror",
                "-fsanitize=signed-integer-overflow",
                "-fno-sanitize-recover=all",
                str(Path(__file__).with_suffix(".cpp")),
                "-o",
                exe,
            ],
            check=True,
        )
        run([exe], check=True)


if __name__ == "__main__":
    main()
