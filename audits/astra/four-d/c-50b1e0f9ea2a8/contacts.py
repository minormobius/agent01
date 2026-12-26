"""Lipschitz test of a continuous segment/triangle contact using ball minors."""

from math import isqrt
from covers import D, sign, norm, speed, minus, evaluate, R, load, work, build


def balls(path, ids):
    vel = {i: speed(path[i]) for i in ids}

    def get(k, m):
        return {
            i: (
                tuple(x * (D // R) // m**31 for x in evaluate(path[i], k, m)),
                (6 * 10**10 + 1 + vel[i] // m) * (D // R) + 2,
            )
            for i in ids
        }

    return get


def signs(points):
    return [f * sign(*(points[:i] + points[i + 1 :])) for i, f in enumerate([1, -1, -1, 1, -1])]


def piercing(paths, ids, radii):
    depth = tests = 0
    seen = set()
    for p in paths:
        get = balls(p, ids)
        stack = [(0, 1)]
        while stack:
            k, m = stack.pop()
            x = get(k, m)
            w = signs(
                [(x[i][0], x[i][1] + D * r // 10**6) for i, r in zip(ids, radii, strict=True)]
            )
            if 0 in w:
                assert m < 4096
                stack.extend([(2 * k + j, 2 * m) for j in (-1, 1)])
                continue
            assert len(set(w)) == 1
            tests += 1
            depth = max(depth, m)
            seen.add(w[0])
    print("piercings", tests, "maximum denominator", depth, "signs", sorted(seen))
    assert len(seen) == 1


def excludes(p, q, target, tol):
    c = minus(p, q)
    v = speed(c)
    stack = [(0, 1)]
    while stack:
        k, m = stack.pop()
        w = isqrt(norm(evaluate(c, k, m))) // m**31
        if abs(w - target) <= tol + 2 + v // m:
            if m >= 1024:
                return False
            stack.extend([(2 * k + j, 2 * m) for j in (-1, 1)])
    return True


if __name__ == "__main__":
    maps, *_ = build(False)
    base, fit = maps[324], maps[325]
    paths = [load(work, k) for k in range(1, 10)]
    assert base[534] == fit[534] and base[1409] != fit[1409]
    piercing(paths, [fit[534], base[1409], fit[105], fit[286], fit[468]], [0] * 5)
