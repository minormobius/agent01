"""Rim identities at the fast scale. Each internal rim edge has a free projection."""

from functools import cache
from itertools import product
from fractions import Fraction as F
from math import acos, cos, sin, pi


@cache
def fold(x, y, h):
    a, b = acos(x / h), acos(y / h)
    th = pi - a - b
    assert abs(x + y - 2 * h * sin(th / 2) * cos((a - b) / 2)) < 1e-12
    assert abs(x + y) >= h * (1 - cos(th)) - 1e-12
    assert abs(th) < 1e-12 if x + y == 0 else (x + y) * th > 0
    if not x or not y:
        assert abs(th) <= pi / 2 + 1e-12 and abs(x + y - h * sin(th)) < 1e-12
    return th


def assignments():
    counts = [0] * 8
    proper = two = single = 0
    for mask in range(1, 128):
        active = {i for i in range(7) if mask >> i & 1}
        edges = [i for i in active if (i + 1) % 7 in active]
        starts = sorted(i for i in active if (i - 1) % 7 not in active) or [0]
        runs = []
        for start in starts:
            run = [start]
            while len(run) < 7 and (run[-1] + 1) % 7 in active:
                run.append((run[-1] + 1) % 7)
            runs.append(run)
        assert sum(map(len, runs)) == len(active)
        for a in product(range(-2, 3), repeat=len(edges)):
            counts[len(active)] += 1
            x = dict.fromkeys(range(7), 0)
            x.update(zip(edges, a))
            y = [-x[(j - 1) % 7] for j in range(7)]
            h = [2 + j % 3 if j in active else 0 for j in range(7)]
            for run in runs:
                sign = [x[j] + y[j] for j in run]
                assert not any(sign) or min(sign) < 0 < max(sign)
                assert sum(sign) == 0
                th = [fold(x[j], y[j], h[j]) for j in run]
                if len(run) < 7:
                    proper += 1
                    assert max(abs(th[0]), abs(th[-1])) <= pi / 2 + 1e-12
                if len(run) == 1:
                    single += 1
                    assert abs(th[0]) < 1e-12
                if len(run) == 2:
                    two += 1
                    assert abs(sum(h[j] * sin(t) for j, t in zip(run, th))) < 1e-12
    print("127 nonempty fastest sets, assignments by size", counts[1:])
    print("proper runs, singletons, pairs", proper, single, two)


def loss():
    # K(0)=0 and K(infinity)=2. Directed factors on faster neighbours equal one.
    kp = 1 - F("1.4227") - F(".7082") * F(22, 7) - F("3.081")
    assert kp > F("-5.73")
    eps = F(".0010079")
    for k in range(8):
        low = F("2.2360679") - 7 + 2 * k + (7 - k) * kp
        simple = -45 + F("7.73") * k
        assert low > simple and (k < 6 or simple > eps)
        print(k, "H exceeds", float(simple), "loss coefficient", float(max(0, eps - simple)))


if __name__ == "__main__":
    assignments()
    loss()
