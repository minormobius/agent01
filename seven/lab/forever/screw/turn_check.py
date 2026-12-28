"""Cross-check turn.md via Collar, the opposite link order and a separate unary counter.
Requires python-sat. All tested blocks have free exteriors.
"""

from placement import Collar
from pysat.solvers import Solver

C = Collar("110111101", "110110110", last_ring=8)
points = sorted(
    [v for v, p in C.projection.items() if 7 <= p <= 51 and v[0] <= 8],
    key=lambda q: (C.projection[q], q[0], q[1]),
    reverse=True,
)
ids = {q: i + 1 for i, q in enumerate(points)}
rows = []


def need(if_live, unless):
    if any(q not in ids and q not in C.on for q in if_live):
        return
    if any(q in C.on or (q[0] != 1 and q not in ids) for q in unless):
        return
    rows.append(
        sorted({-ids[q] for q in if_live if q in ids} | {ids[q] for q in unless if q in ids})
    )


def link(v):
    d, i = v
    return C.parents[v] + [(d, i + 1)] + C.children[v][::-1] + [(d, i - 1)]


def s(i):
    return (2, i)


def family(i):
    return C.children[2, i]


def low(hits, quiet):
    need(list(map(s, hits)), [s(t) if isinstance(t, int) else t for t in quiet])


for q in points:
    a = link(q)
    assert len(a) == 7
    # Every allowed live set has cardinality >=3 and includes consecutive neighbors.
    for i in range(7):
        need([q], [a[(j + i) % 7] for j in (0, 1, 2, 3, 4)])
        need([q], [a[(j + i) % 7] for j in (0, 2, 4, 5)])
for i, j in [(10, 13), (20, 23), (25, 28), (35, 38), (43, 50)]:
    low([], range(i, j + 1))

# Transfer equatorial arcs and flat fans at repeated stars.
for d, base, n, period in [(1, 1, 22, 6), (2, 7, 45, 15)]:
    for i in range(base, base + n):
        v = d, i
        for k in range(base, base + n):
            u = d, k
            if v == u or (i - k) % period:
                continue
            if d == 2:
                a, b = link(v) * 2, link(u) * 2
                for j in range(7):
                    for r in range(j, j + 3):
                        for t in (j - 1, j + 4):
                            need([v, u], a[j : j + 4] + [b[t], b[r], b[r + 1]])
            f, g = C.children[v], C.children[u]
            mid = g[1]
            if len(f) == 4:
                need([v, mid], f + C.children[mid] + C.children[g[2]])
            else:
                for side in [-1, 1]:
                    edge = g[1 + side]
                    need(
                        [v, mid],
                        f
                        + [(d, i + side)]
                        + C.children[mid]
                        + C.children[edge]
                        + [(d + 1, edge[1] + side)],
                    )

# Overlap rules, then the tests using the shared child of an E end.
for row in [
    [20, 21, 22, 37, 38],
    [26, 27, 28, 10, 11],
    [35, 36, 37, 22, 23],
    [11, 12, 13, 25, 26],
]:
    low([], row)
for start, stop, tip, previous in [
    (20, 22, 38, 23),
    (35, 37, 23, 38),
    (26, 28, 10, 25),
    (11, 13, 25, 10),
]:
    tri = list(range(start, stop + 1))
    for x in [tip, previous]:
        low([], tri + [x])
        low(
            [],
            tri
            + (
                {
                    10: [9, (3, 26), (3, 27)],
                    25: [24, (3, 65), (3, 66)],
                    23: [24, (3, 61), (3, 62)],
                    38: [39, (3, 100), (3, 101)],
                }[x]
            ),
        )
    low([previous], [tip, tip + (1 if tip in [10, 25] else -1)] + family(previous))

# Two visits to each end, then modes -9 and -11 with three center choices.
for middle, first, end, a, b in [(49, 20, 35, 43, 45), (44, 13, 28, 48, 50)]:
    step = 1 if middle == 44 else -1
    arms = [first, end]
    outer = list(range(a, b + 1))
    ks = [[i - j * step for j in [1, 2, 3]] for i in arms]
    centers = [[15, 16, 17, 18], [30, 31, 32, 33], [45, 46, 47, 48]]
    for j, x in enumerate(arms):
        y = x + step
        z = y + step
        pair = family(x) + family(y)
        low([x, y], ks[j] + [middle] + pair)
        for e in [family(middle)[0], family(middle)[-1]]:
            low(
                [x, y, z, middle],
                ks[j] + pair + family(z) + [z + step, middle - 1, middle + 1, e],
            )
        for center in centers:
            for k in range(2):
                low([], outer + center + [x, y, z, arms[k]])
                low(
                    [x, y, z],
                    outer
                    + (center[:-1] if step < 0 else center[1:])
                    + pair
                    + family(z)
                    + ks[k]
                    + [x - step, z + step],
                )
print("rows", len(rows), "vertices", len(points))


# Unary balanced adder, only forward implications needed to reject excess.
def verify(limit):
    top = len(points)
    with Solver(name="cadical195", bootstrap_with=rows) as solver:

        def total(lo, hi):
            nonlocal top
            if hi == lo + 1:
                return [hi]
            mid = (lo + hi) // 2
            a, b = total(lo, mid), total(mid, hi)
            n = min(limit + 1, hi - lo)
            targets = list(range(top + 1, top + n + 1))
            top += n
            for i, x in enumerate(a):
                solver.add_clause([-x, targets[i]])
                for j, y in enumerate(b):
                    if i + j + 2 > n:
                        break
                    solver.add_clause([-x, -y, targets[i + j + 1]])
            for i, x in enumerate(b):
                solver.add_clause([-x, targets[i]])
            return targets

        out = total(0, len(points))
        solver.add_clause([-out[-1]])
        print("variables", top, "clauses", solver.nof_clauses())
        assert not solver.solve()
        print("No support of size at most", limit)


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    verify(29)
