"""Finite long-chord tests and all possible incident marked-edge sets."""

from itertools import combinations, combinations_with_replacement, permutations, product
from pathlib import Path
import json
from long_straight_types import (
    V,
    edge,
    rim,
    chords,
    window,
    orbit,
    rep,
    base,
    star,
    test_star,
    name,
)

T = list(combinations(V, 3))


def tr(a, b, c):
    t = (a, b, c)
    return (T.index(tuple(sorted(t))) + 1) * (-1) ** sum(
        i > j for i, j in combinations(t, 2)
    )


def forbid(L):
    far = rim | set(L)

    def near(i, j):
        return edge(i, j) not in L

    yield from comparison_rows(L)
    for a, b in far:
        Z = [t for t in V if t not in (a, b) and near(t, a) and near(t, b)]
        for c, d in combinations(Z, 2):
            if edge(c, d) in far:
                yield ("lens", a, b, c, d), (tr(a, b, c), tr(a, b, d))
    for a, b, d, e in permutations(V, 4):
        if (
            a < e
            and edge(a, b) in rim
            and edge(d, e) in rim
            and near(a, d)
            and near(b, d)
            and near(b, e)
        ):
            yield ("arm", a, b, d, e), (tr(b, d, a), tr(b, d, e))
    for z in combinations(V, 4):
        v = tuple(tr(*(i for i in z if i != u)) * (-1) ** k for k, u in enumerate(z))
        for t in V:
            if all(near(t, i) for i in z):
                yield ("hemi", t, *z), v
            for k, u in enumerate(z):
                if edge(t, u) in far and all(near(t, i) for i in z if i != u):
                    yield ("cap", t, u, *[i for i in z if i != u]), tuple(
                        x * (-1 if j == k else 1) for j, x in enumerate(v)
                    )
        for j in range(1, 4):
            a, b = z[0], z[j]
            c, d = [i for i in z if i not in (a, b)]
            if edge(a, b) in rim and edge(c, d) in rim:
                yield ("cross", a, b, c, d), tuple(
                    x * (-1 if i in (a, b) else 1) for x, i in zip(v, z)
                )


def comparison_rows(L):
    far = rim | set(L)
    for a, b in combinations(V, 2):

        def compare(i):
            if i == a:
                return 2
            if i == b:
                return -2
            x, y = edge(a, i), edge(b, i)
            if x in rim and y in rim:
                return 0
            if x not in L and y in far:
                return 2 if y in L else 1
            if x in far and y not in L:
                return -2 if x in L else -1
            return None

        v = [compare(i) for i in V]
        for z in combinations([i for i in V if v[i] is not None], 4):
            if sum(abs(v[i]) < 2 for i in z) > 1:
                continue
            for w in ([-1, 1] if any(v[i] == 0 for i in z) else [1]):
                yield ("dual", a, b), tuple(
                    tr(*(i for i in z if i != u))
                    * (-1) ** k
                    * (w if v[u] == 0 else 1 if v[u] > 0 else -1)
                    for k, u in enumerate(z)
                )


def sat(rows):
    # Each clause must have both signs. Distinct absolute indices within
    # each clause let us encode the unassigned variables by a bit mask.
    assert all(len({abs(v) for v in row}) == len(row) for _, row in rows)
    F = [
        (
            sum(1 << (j - 1) for j in row if j > 0),
            sum(1 << (-j - 1) for j in row if j < 0),
        )
        for _, row in rows
    ]

    def solve(p, n):
        while True:
            changed = False
            pick = 0
            best = 5
            for a, b in F:
                u = p & a or n & b
                v = n & a or p & b
                if u and v:
                    continue
                z = (a | b) & ~(p | n)
                if not z:
                    return False
                if z & (z - 1):
                    if z.bit_count() < best:
                        pick = z & -z
                        best = z.bit_count()
                elif (v and (a & z)) or (u and (b & z)):
                    p |= z
                    changed = True
                else:
                    n |= z
                    changed = True
            if not changed:
                break
        if not pick:
            return True
        return solve(p | pick, n) or solve(p, n | pick)

    return solve(0, 0)


def catalogue():
    seen = set()
    rules = orbit(window)
    for n in range(6, 15):
        for L in combinations(sorted(chords), n):
            if L in seen:
                continue
            seen.update(orbit(L))
            if not base(set(L)):
                continue
            if any(not set(L).intersection(z) for z in rules):
                continue
            if sat(list(forbid(L))):
                yield L


def marks(L):
    return tuple(i for i in V if edge((i - 1) % 7, (i + 1) % 7) in L)


def flanks(L):
    C = list(forbid(L))
    ref = tr(0, 1, 6)
    for a, b in product([1, -1], repeat=2):
        # Relative sides of vertices 2 and 5 at the two common faces.
        if sat(C + [("A", (ref, -a * tr(0, 1, 2))), ("B", (ref, b * tr(0, 6, 5)))]):
            yield tuple(
                None if e in L else side for e, side in zip(((0, 2), (0, 5)), (a, b))
            )


def hinge_pairs(allowed):
    P = sorted({x for L in allowed if len(L) == 6 for x in orbit(L) if (1, 6) in x})
    assert len(P) == 14

    def reverse(i):
        return P.index(tuple(sorted(edge(-a % 7, -b % 7) for a, b in P[i])))

    choices = [list(flanks(L)) for L in P]
    for k, L in enumerate(P):
        print(k, name(L), choices[k])
    pairs = set(combinations_with_replacement(range(len(P)), 2))

    def test(i, j):
        return any(
            all(x is None or y is None or x != y for x, y in zip(a, b))
            for a in choices[i]
            for b in choices[j]
        )

    def reduce(Q):
        R = set()
        for i, j in Q:
            rev = edge(reverse(i), reverse(j))
            assert rev in Q
            R.add(min((i, j), rev))
        return R

    open_pairs = {(i, j) for i, j in pairs if test(i, j)}
    print(
        "pairs",
        len(pairs),
        len(open_pairs),
        "modulo reversal",
        len(reduce(pairs)),
        len(reduce(open_pairs)),
    )
    print("remaining", sorted(reduce(open_pairs)))
    assert len(open_pairs) == 67
    assert (len(reduce(pairs)), len(reduce(open_pairs))) == (56, 37)


def run():
    allowed = set(catalogue())
    guides = json.loads(Path(__file__).with_suffix(".json").read_text())
    hits = {rep(test_star(star(g, branch))) for branch, g in guides}
    assert len(hits) == len(guides) == 86 and hits <= allowed and len(allowed) == 115
    for n in range(6, 15):
        print(n, *(sum(len(L) == n for L in group) for group in (hits, allowed - hits)))
    for L in sorted(allowed - hits, key=lambda x: (len(x), x)):
        print("open", len(L), name(L))
    labels = {marks(x) for L in hits for x in orbit(L)}
    target = {
        z
        for k in range(8)
        for z in combinations(V, k)
        if any((a - b) % 7 in (1, 3) for a, b in product(z, repeat=2))
    }
    assert labels == target and len(target) == 113
    print("realized marked subsets", len(labels))
    hinge_pairs(allowed)


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    run()
