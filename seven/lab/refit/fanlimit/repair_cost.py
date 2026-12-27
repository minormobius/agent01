"""Lower bounds on the number of displaced sites at the last gap.

Every test below is one-sided. A failed enclosure or exhausted depth
budget is inconclusive. Only a successful exclusion is used as proof.
"""

from functools import lru_cache
from itertools import combinations, product

from fans import D, arcs, circle, halves, length, links, sub, third_balls
from last17 import cuts, labels

P, A, Q, T = 565, 918, 1491, 1490
CORE = {
    P,
    A,
    Q,
    128,
    212,
    347,
    346,
    919,
    7,
    13,
    27,
    28,
    48,
    47,
    77,
    1489,
    1492,
    920,
    566,
    1495,
    1496,
    567,
}
SUPPORT = (CORE | set.union(*(links[v] for v in CORE))) - {T}

# An edge followed by the vertices of a disjoint triangle.
WITNESSES = (
    (1490, 1491, 128, 212, 347),
    (918, 1490, 7, 13, 27),
    (128, 212, 565, 918, 1490),
    (13, 27, 565, 918, 1490),
    (565, 1490, 27, 28, 48),
    (565, 1491, 27, 28, 48),
    (1490, 1491, 347, 920, 1492),
    (919, 1491, 7, 13, 27),
    (919, 1491, 128, 212, 347),
    (565, 1490, 128, 212, 347),
    (918, 1490, 77, 128, 212),
    (7, 28, 565, 919, 1491),
    (919, 1491, 128, 347, 565),
    (128, 212, 565, 1490, 1491),
    (919, 1491, 128, 346, 565),
    (918, 1490, 565, 919, 1491),
    (918, 1490, 128, 346, 565),
    (565, 1490, 13, 27, 47),
    (1490, 1491, 13, 27, 47),
    (1490, 1491, 347, 565, 919),
    (28, 48, 346, 565, 918),
    (565, 1491, 347, 920, 1492),
    (565, 919, 212, 347, 566),
    (347, 566, 565, 1490, 1491),
    (565, 918, 128, 212, 347),
    (565, 918, 212, 566, 567),
    (565, 918, 27, 28, 48),
    (128, 212, 346, 565, 918),
    (212, 347, 346, 565, 918),
    (565, 918, 212, 347, 566),
    (1495, 1496, 346, 565, 918),
    (567, 1496, 346, 565, 918),
    (212, 566, 565, 918, 1490),
    (27, 28, 565, 918, 1490),
    (7, 28, 565, 918, 1490),
    (27, 28, 565, 919, 1491),
    (346, 918, 565, 919, 1491),
    (77, 212, 565, 918, 1490),
    (212, 347, 565, 919, 1491),
    (347, 919, 565, 1490, 1491),
    (347, 919, 565, 918, 1490),
    (347, 919, 13, 27, 47),
    (918, 1490, 347, 566, 920),
    (565, 1490, 212, 347, 566),
    (128, 346, 565, 1490, 1491),
    (1490, 1491, 128, 346, 565),
    (1495, 1496, 565, 918, 1490),
    (918, 1490, 212, 566, 567),
    (1490, 1491, 347, 919, 1492),
    (919, 1491, 565, 918, 1490),
    (919, 1491, 346, 565, 918),
    (918, 1490, 128, 212, 347),
    (565, 919, 7, 13, 27),
    (918, 1490, 347, 565, 919),
    (128, 347, 565, 1490, 1491),
    (27, 47, 565, 919, 1491),
    (128, 346, 565, 918, 1490),
    (13, 27, 565, 1490, 1491),
    (347, 566, 565, 919, 1491),
    (918, 1490, 13, 47, 80),
    (347, 919, 47, 81, 135),
    (212, 566, 347, 565, 919),
    (918, 1490, 346, 564, 917),
    (565, 919, 128, 212, 347),
    (918, 1490, 346, 917, 1489),
    (919, 1491, 212, 213, 348),
    (128, 212, 347, 565, 919),
    (919, 1491, 347, 566, 920),
    (919, 1491, 77, 128, 212),
)


def pierced(b):
    for w in WITNESSES:
        if set(w) <= b.keys() and cuts(b, w):
            return True
    return False


def blocked(b, u=A, v=Q, w=T):
    """Place w at unit distance from P,u,v. Require both branches to fail."""
    assert {u, v} <= links[P] and {P, u, v} <= links[w]
    if pierced(b):
        return True
    try:
        roots = third_balls(b[P], [b[u]], [b[v]])
    except AssertionError:
        return False
    return roots is None or all(pierced(b | {w: p}) for p in roots)


def hinge(b, u, a, c):
    # u rotates freely about P--a. The reference triangle P,a,c
    # determines the frame, even if u is far from the old position.
    assert a in links[P] and {c, u} <= links[P] & links[a]
    control = circle(b[P], b[a], b[c])

    @lru_cache(None)
    def enclose(arc):
        pts = [control(z)[0] for z in arc]
        m = pts[1][0]
        return m, max(length(sub(p, m)) + r for p, r in pts)

    return enclose


def sweep(b, u):
    a, c = (919, 347) if u == Q else (346, 128)
    if a not in b or c not in b:
        return False
    point = hinge(b, u, a, c)

    def visit(arc, d):
        if d >= 2 and blocked(b | {u: point(arc)}):
            return True
        return d < 12 and all(visit(s, d + 1) for s in halves(arc))

    return all(visit(arc, 0) for arc in arcs)


def double_sweep(b, u, v, w, a, c, e, f):
    left, right = hinge(b, u, a, c), hinge(b, v, e, f)

    def visit(x, y, d):
        if d >= 4 and blocked(b | {u: left(x), v: right(y)}, u, v, w):
            return True
        if d == 24:
            return False
        if d % 2:
            return all(visit(x, z, d + 1) for z in halves(y))
        return all(visit(z, y, d + 1) for z in halves(x))

    return all(visit(x, y, 0) for x, y in product(arcs, repeat=2))


def recover(v, b):
    # Pick one triangle of sphere centers with the tightest available
    # enclosures. Prune only roots incompatible with a known unit bar.
    near = links[v] & b.keys()
    choices = []
    for k in sorted(near):
        for a, c in combinations(sorted(near & links[k]), 2):
            try:
                roots = third_balls(b[k], [b[a]], [b[c]])
            except AssertionError:
                continue
            if roots is None:
                return []
            possible = [
                (m, r)
                for m, r in roots
                if all(
                    abs(length(sub(b[t][0], m)) - D) <= b[t][1] + r + 1 for t in near
                )
            ]
            if not possible:
                return []
            choices.append(possible)
    return min(choices, key=lambda ps: (len(ps), max(r for m, r in ps)), default=None)


def exclude(b, free):
    need = {P, A, Q} - b.keys()
    if not need and blocked(b):
        return True
    if len(need) == 1 and P not in need and sweep(b, next(iter(need))):
        return True
    plans = []
    for v in free & CORE:
        roots = recover(v, b)
        if roots is not None:
            if not roots:
                return True
            plans.append(
                (len(roots), v not in need, max(r for _, r in roots), v, roots)
            )
    for _, _, _, v, roots in sorted(plans)[:2]:
        if all(exclude(b | {v: x}, free - {v}) for x in roots):
            return True
    if {P, 346, 128, 919, 347} <= b.keys() and {A, Q} <= free:
        return double_sweep(b, A, Q, T, 346, 128, 919, 347)
    if {P, 347, 128, A, 346} <= b.keys() and {919, Q} <= free:
        return double_sweep(b, 919, T, Q, 347, 128, A, 346)
    return False


def batch(args):
    balls, rows = args
    for row in rows:
        free = set(row)
        assert exclude({v: p for v, p in balls.items() if v not in free}, free), row
    return len(rows)


def check(enclose, small):
    from concurrent.futures import ProcessPoolExecutor

    assert len(SUPPORT) == 53 and small <= SUPPORT and len(small) == 9
    for w in WITNESSES:
        assert labels(w) <= SUPPORT | {T}
    with ProcessPoolExecutor(3) as pool:
        for n, eps, total in [(2, 100, 432), (3, 25, 10182)]:
            balls = enclose(SUPPORT, eps)
            rows = [
                r for r in combinations(sorted(SUPPORT), n) if small.intersection(r)
            ]
            jobs = [(balls, rows[k::24]) for k in range(24)]
            count = sum(pool.map(batch, jobs))
            assert len(rows) == count == total
            print(
                count,
                "cases. At least",
                n + 1,
                "sites must move more than",
                eps,
                "millionths.",
                flush=True,
            )
