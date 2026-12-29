"""Independent closed quarter-cell enumeration. Only reads the public plan files."""

from collections import Counter, defaultdict
from itertools import product
from pathlib import Path
import sys

from mpmath import iv

iv.dps = 50
S = 10**26
pi = int((iv.pi * S).a)
assert int((iv.pi * S).b) == pi
Q = range(8)


def arc(a, b):
    # Height coordinates in eighths. Concave J^2 maximized at the origin
    # or a corner or a perpendicular projection on an edge in this metric.
    x = (2 * a - 8, 2 * a - 6)
    y = (2 * b - 8, 2 * b - 6)

    def extrema(k):
        pts = list(product(x, y))
        pts += [(u, u * k // 2) for u in x if 2 * y[0] <= u * k <= 2 * y[1]]
        pts += [(v * k // 2, v) for v in y if 2 * x[0] <= v * k <= 2 * x[1]]
        if x[0] <= 0 <= x[1] and y[0] <= 0 <= y[1]:
            pts.append((0, 0))
        return pts

    def disc(u, v):
        return 48 - u * u - v * v + u * v

    if max(disc(*p) for p in extrema(1)) < 0:
        return None
    if 0 in (a, b) or 7 in (a, b):
        return 0, pi + 1
    angles = []
    # Differentiate the clipped cosine on each edge. Extrema at v=2u
    # or u=2v or at a vertex. Use interval acos via the half-angle formula.
    for u, v in extrema(4):
        if disc(u, v) <= 0:
            angles.append((0, 0) if u * v < 32 else (pi, pi + 1))
        else:
            c = (32 - u * v) / iv.sqrt((64 - u * u) * (64 - v * v))
            w = 2 * S * iv.atan2(iv.sqrt(1 - c), iv.sqrt(1 + c))
            assert int(w.b) - int(w.a) <= 1
            angles.append((int(w.a), int(w.b) + 1))
    return min(a for a, b in angles), max(b for a, b in angles)


def images(w):
    for v in w, w[::-1]:
        for j in range(7):
            yield v[j:] + v[:j]


def orbit(w):
    return max(max(images(w)), max(images(tuple(7 - a for a in w))))


def grid(starters=None):
    arcs = {(a, b): arc(a, b) for a, b in product(Q, repeat=2)}

    def valid(w):
        lo = hi = 0
        for i, a in enumerate(w):
            z = arcs[w[i - 1], a]
            if z is None:
                return False
            lo += z[0]
            hi += z[1]
        return lo <= 2 * pi + 2 and hi >= 2 * pi

    central = list(product(range(2, 6), repeat=7))
    middle = [w for w in central if valid(w)]
    print(
        "middle total / passing / orbits total / passing",
        len(central),
        len(middle),
        len(set(map(orbit, central))),
        len(set(map(orbit, middle))),
    )
    counts = Counter()
    for w in product(range(4, 8), Q, Q, Q, Q, Q, Q):
        if w[6] <= w[1] + 1 and max(max(w), 7 - min(w)) <= w[0] + 1 and valid(w):
            counts[orbit(w)] += 1
            if starters is not None:
                starters.append(w)
    assert len(counts) == 25629 and sum(counts.values()) == 132665
    return sorted(counts), counts


def plan(root, name):
    return [
        tuple(map(int, r.split())) for r in (root / f"star_{name}.plan").read_text().splitlines()
    ]


def ids(root, name):
    rows = [i for k, *lst in plan(root, name) for i in lst]
    assert len(rows) == len(set(rows))
    return set(rows)


def fmt(w):
    return "".join(map(str, w))


def check(root, words, counts):
    allids = set(range(len(words)))

    def wt(indices):
        return sum(counts[words[i]] for i in indices)

    a, b = (ids(root, n) for n in ["orbits", "strip"])
    assert a | b <= allids
    opened = allids - (a | b)
    print(root.name[:9], len(a), len(b), len(a & b), len(a | b), wt(a | b), len(opened), wt(opened))
    return opened


def overview(root, words, counts, opened):
    for q in range(1, 5):
        if q < 4:

            def test(v):
                return max(v) >= 4 + q and min(v) <= 3 - q
        else:

            def test(v):
                return any(
                    a in (0, 7) and ((a < 4) != (v[(i + k) % 7] < 4))
                    for i, a in enumerate(v)
                    for k in (-1, 1)
                )

        subset = {i for i, w in enumerate(words) if test(w)}
        print(
            "sign",
            q if q < 4 else "incident",
            len(subset),
            sum(counts[words[i]] for i in subset),
            "still open",
            sorted(subset & opened),
        )
        assert subset.isdisjoint(opened)
    print("residual list, multiplicity")
    print(" ".join(f"{i}={fmt(words[i])}*{counts[words[i]]}" for i in sorted(opened)))
    free = {w for i in opened for w in images(words[i])}
    counts = Counter()
    for w in free:
        assert min(w) >= 3 and w.count(7) in (2, 3)
        for j, d in enumerate(w):
            if d == 7:
                assert 4 <= min(w[j - 1], w[(j + 1) % 7]) and max(w[j - 1], w[(j + 1) % 7]) <= 6
                assert 7 in (w[j - 2], w[(j + 2) % 7])
            if d < 7 and w[:j] + (d + 1,) + w[j + 1 :] in free:
                counts[d] += 1
    print("adjacent unassigned pairs by lower digit", sorted(counts.items()))
    marks = defaultdict(set)
    fixed = ids(root, "arch") - {12716, 12844, 15612, 22890}
    assert len(fixed) == 50 and opened <= fixed
    print("fixed 50", sorted(Counter(words[i].count(7) for i in fixed).items()))
    for i in fixed:
        w = words[i]
        for j, d in enumerate(w):
            if d == 7 and {w[j - 1], w[(j + 1) % 7]} <= {5, 6}:
                v = w[j:] + w[:j]
                for u in (v, v[:1] + v[:0:-1]):
                    if u[2:6] <= u[2:6][::-1]:
                        marks[int(fmt(u[2:6]))].add((i, j, fmt(u)))
    print("polar words / slots", len(marks), len({(i, j) for c in marks.values() for i, j, w in c}))
    print("4357", sorted(marks[4357]))
    assert {w for i, j, w in marks[4357]} == {"7543575", "7643575"}
    assert set(marks) == {i for lv, i, *codes in plan(root, "range") if lv == 999}
    return fixed


if __name__ == "__main__":
    paths = list(map(Path, sys.argv[1:]))
    words, counts = grid()
    print("revision orbit strip overlap union weights open weights")
    for directory in paths:
        left = check(directory, words, counts)
    overview(paths[-1], words, counts, left)
