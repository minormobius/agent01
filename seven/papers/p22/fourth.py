"""The fourth-ring quiet-neighbor test, in exact arithmetic."""

import json
import sys
from itertools import combinations
from math import isqrt

from verify22 import D, disk, edges, example, here, norm2, prev, read, sub, wing


def cross(a, b):
    return tuple(a[k - 2] * b[k - 1] - a[k - 1] * b[k - 2] for k in range(3))


def geometry():
    _, _, E, _, S = disk()
    count, T, h = prev.disk(4)
    U = set(example(4)[0])
    assert count == 232 and len(U) == 84 and U & set(range(85)) == S
    F = edges(T)
    assert E == [e for e in F if max(e) < 85]
    ring = sorted(i for i in S if h[i] == 3)
    assert set(ring) == S - set(range(29)) and len(set(ring) - wing) == 14
    groups = {}
    singles = []
    for i in ring:
        fixed = {v for e in F if i in e for v in e} - U
        child = fixed - set(range(85))
        assert child and all(h[k] == 4 for k in child)
        if len(fixed) == 1:
            singles.append(i)
        else:
            assert len(fixed) == 2 and tuple(sorted(fixed)) in F
        assert all(child.isdisjoint(other) for other in groups.values())
        groups[i] = child
    assert len(groups) == 22 and singles == [33, 57] and set(singles) <= wing
    assert [i for i, g in groups.items() if len(g) == 2] == [52, 73]
    print(
        "22 disjoint groups of quiet children on ring four, 20 adjacent anchor pairs and 2 single anchors"
    )
    return (
        ring,
        set(singles),
        {i: sorted({v for e in F if i in e for v in e} - U) for i in ring},
    )


def mismatch(p, q, delta, k):
    # p contains three grid positions. Each may move delta/q in Euclidean norm.
    a, b, c = p
    l, r = sub(b, a), sub(c, a)
    x, y, z = [isqrt(norm2(d)) for d in (l, r, sub(b, c))]
    lo, hi = 1, 1
    for u in (x, y, z):
        assert u > 2 * delta
        lo *= u - 2 * delta
        hi *= u + 1 + 2 * delta
    # Area error from expanding the two perturbed vectors.
    j = isqrt(norm2(cross(l, r)))
    err = 2 * delta * (x + y + 2 + 2 * delta)
    assert j > err
    larger = lo**2 > k * q**2 * (j + 1 + err) ** 2
    smaller = hi**2 < k * q**2 * (j - err) ** 2
    assert larger or (k == 3 and smaller)
    # The site displays the radius at grid positions truncated to six decimals.
    return isqrt(
        norm2(l)
        * norm2(r)
        * norm2(sub(b, c))
        * 10**12
        // (4 * norm2(cross(l, r)) * q**2)
    )


def finite(name, n, units, ring, singles):
    data = read(name)
    basis = [data[t] for t in "xvwu" if t in data]
    power = len(basis) - 1
    q = D * n**power
    delta = (units + 1) * (q // 10**8)
    assert q % 10**8 == 0
    knots = (-3, -1, 1, 3) if power == 3 else (-1, 0, 1)
    tests = 0
    results = {}
    for i in ring:
        if i in singles and power == 2:
            continue
        coords = [
            [
                sum(h**j * n ** (power - j) * X[i][k] for j, X in enumerate(basis))
                for k in range(3)
            ]
            for h in knots
        ]
        results[i] = []
        for p in combinations(coords, 3):
            results[i].append(mismatch(p, q, delta, 4 if i in singles else 3))
            tests += 1
    print(
        name,
        tests,
        "circumradius exclusions, perturbation units of 1e-8 per point",
        units,
    )
    return results


def limits(name, ring, singles):
    data = read(name)
    for i in ring:
        if i in singles and name != "third":
            continue
        v, w = data["v"][i], data["w"][i]
        assert norm2(v) > 0
        r = norm2(v) ** 3
        c = norm2(cross(v, w)) * D**2
        if i in singles:
            assert (r - 4 * c) * 10**20 > D**6
        else:
            assert abs(r - 3 * c) * 10**20 > D**6
    print(
        name,
        "second-order tests",
        len(ring) if name == "third" else len(ring) - len(singles),
    )


if __name__ == "__main__":
    ring, singles, neighbors = geometry()
    data = {
        "neighbors": neighbors,
        "four": finite("four", 30, 700, ring, singles),
        "nine": finite("nine", 200, 80, ring, singles),
        "triple": finite("triple", 10, 120, ring, singles),
    }
    source = json.dumps(data, separators=(",", ":")) + "\n"
    if "--write" in sys.argv:
        (here / "radii.json").write_text(source)
    else:
        assert (here / "radii.json").read_text() == source
    for name in ("third", "second", "secondB"):
        limits(name, ring, singles)
