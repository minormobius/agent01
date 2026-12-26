"""Direct rational subarcs, Cramer's rule and components of the signed inequalities."""

from collections import Counter, defaultdict
from math import isqrt
from itertools import combinations, product
from functools import lru_cache
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "c-3f07296400705"))
from annuli import grids, B, adj, sub, dot, cross, norm, data, faces, rings, parents  # noqa: E402

G = 10**26
Y, present, _ = grids(True)
fixed = set(range(617))
rim = present - fixed
tris = {frozenset(t) for t in faces}
bars = {frozenset(e) for t in faces for e in combinations(t, 2)}
assert len(rim) == 804
doc = data("fans")
support = {int(i): set(g) for i, g in doc["sets"].items()}
assert len(support) == 71 and all(g <= rim for g in support.values())
repair = data("repair")
double = data("double")
counts = Counter()


def grid(y):
    return {i: tuple(u * G // B for u in y[i]) for i in present}


def crossing(a, b, c, d, e):
    # a+t(b-a)=c+u(d-c)+v(e-c). All five barycentric numerators
    # must be strictly of one sign, and that sign must persist.
    edge, m, n, r = sub(b, a), sub(c, d), sub(c, e), sub(c, a)
    h = cross(m, n)
    delta = dot(edge, h)
    t = dot(r, h)
    if t * (delta - t) <= 0:
        return 0
    u = dot(edge, cross(r, n))
    v = dot(edge, cross(m, r))
    parts = t, delta - t, u, v, delta - u - v
    if min(parts) * 10**12 > G**3:
        return 1
    if max(parts) * 10**12 < -(G**3):
        return -1
    return 0


def find(x, i, allowed):
    # Enumerate only simplices with known labels. A segment needs its
    # endpoints, independently of any other vertex of an incident triangle.
    k = allowed | {i}
    A = [tuple(t) for t in tris if i in t and t <= k]
    E = [tuple(e) for e in bars if i in e and e <= k]

    def hit(e, t):
        if not set(e).isdisjoint(t):
            return False
        a, b, c, d, f = (x[v] for v in (*e, *t))
        for j in range(3):
            if max(a[j], b[j]) < min(c[j], d[j], f[j]) or min(a[j], b[j]) > max(c[j], d[j], f[j]):
                return False
        return crossing(a, b, c, d, f)

    for e in E:
        for t in tris:
            if i not in t and t <= allowed and hit(e, tuple(t)):
                return
    for t in A:
        for e in bars:
            if i not in e and e <= allowed and hit(tuple(e), t):
                return
    raise ValueError((i, sorted(allowed - fixed)))


def single():
    used = set()
    impossible = set()
    for i in rings[5]:
        missing = adj[i] - present
        if len(missing) != 1:
            continue
        (j,) = missing
        g = support[i]
        a, b = sorted(adj[i] & rim)
        assert {a, b} <= g and used.isdisjoint(g)
        used.update(g)
        for y in Y:
            p, q = sub(y[a], y[i]), sub(y[b], y[i])
            h = B * B + dot(p, q)
            if 100 * h < 49 * B * B:
                impossible.add(i)
                counts["no solution"] += 1
                continue
            n = cross(p, q)
            assert 100 * h > 51 * B * B and 100 * norm(n) > B**4
            # Compute both offsets with an extra 60 decimal places.
            L = 10**60
            r = isqrt((2 * h - B * B) * B**4 * L**2 // (2 * h * norm(n)))
            x = grid(y)
            for sign in [-1, 1]:
                x[j] = tuple(
                    x[i][d] + G * B * (p[d] + q[d]) // (2 * h) + sign * G * r * n[d] // (L * B**2)
                    for d in range(3)
                )
                assert all(abs(norm(sub(x[j], x[v])) - G**2) * 10**20 < G**2 for v in (i, a, b))
                find(x, j, g | fixed)
                counts["single crossing"] += 1
    assert impossible == {233, 254, 312, 313} and len(used) == 49
    assert counts["no solution"] == 16 and counts["single crossing"] == 144


def reflect():
    for i, s, C, w in repair["rules"]:
        k = fixed | set(s)
        assert i in rim and i not in k and set(s) <= rim and len(s) == len(set(s))
        assert set(C) <= k & adj[i] and len(C) == len(set(C))
        for y in Y:
            a, b, c, *rest = [y[j] for j in C]
            n = cross(sub(b, a), sub(c, a))
            if rest:
                assert len(rest) == 1 and abs(dot(n, sub(rest[0], a))) * 10**5 > B**3
                counts["four centers"] += 1
            else:
                h = norm(n)
                assert h * 10**6 > B**4
                r = dot(n, sub(y[i], a))
                x = grid(y)
                x[i] = tuple((u * h - 2 * r * v) * G // (h * B) for u, v in zip(y[i], n))
                find(x, i, k)
                counts["reflected crossing"] += 1
    assert counts["four centers"] + counts["reflected crossing"] == 108


def arc(y, i, a):
    (other,) = parents[a] - {i}
    assert {i, other, a} in tris
    origin = [u + v for u, v in zip(y[i], y[a])]
    rad = [2 * u - v for u, v in zip(y[other], origin)]
    axis = cross(sub(y[a], y[i]), rad)

    @lru_cache(None)
    def controls(quarter, h, m):
        # Polar form of (1+t^2,1-t^2,2t) on [h/m,(h+1)/m].
        result = []
        for t, u in [(h, h), (h, h + 1), (h + 1, h + 1)]:
            w, p, q = m * m + t * u, m * m - t * u, (t + u) * m
            for _ in range(quarter):
                p, q = -q, p
            assert max(abs(p), abs(q)) <= w
            v = tuple(
                G * ((w * x + p * r) * B + q * n) // (2 * w * B * B)
                for x, r, n in zip(origin, rad, axis)
            )
            result.append(v)
        return result

    return controls


def pairs():
    for key, trees in double["fans"].items():
        i = int(key)
        a, b = sorted(adj[i] & set(range(617, 1002)))
        holes = adj[i] - present
        (j,) = adj[a] & holes
        (k,) = adj[b] & holes
        assert len(holes) == 2 and holes == {j, k}
        assert all(set(t) in tris for t in ((i, j, k), (i, a, j), (i, b, k)))
        g = {a, b}
        for y, ts in zip(Y, trees, strict=True):
            x = grid(y)
            left, right = arc(y, i, a), arc(y, i, b)

            def visit(u, v, h, offset, m, t):
                if isinstance(t, list) and len(t) == 4:
                    counts["split"] += 1
                    for child, (r, s) in zip(t, product(range(2), repeat=2)):
                        visit(u, v, 2 * h + r, 2 * offset + s, 2 * m, child)
                    return
                A, C = left(u, h, m), right(v, offset, m)
                if t == 0:
                    vals = [2 * dot(sub(p, x[i]), sub(q, x[i])) - G * G for p, q in product(A, C)]
                    assert min(vals) * 10**12 > G * G or max(vals) * 10**12 < -(G * G)
                    counts["middle"] += 1
                else:
                    assert (
                        len(t) == len(set(t)) == 5 and set(t) <= present | holes and set(t) & holes
                    )
                    assert set(t[:2]) in bars and set(t[2:]) in tris
                    g.update(set(t) & rim)
                    signs = set()
                    for p, q in product(A, C):
                        x[j], x[k] = p, q
                        signs.add(crossing(*(x[label] for label in t)))
                    assert len(signs) == 1 and 0 not in signs
                    counts["double crossing"] += 1

            for t, (u, v) in zip(ts, product(range(4), repeat=2), strict=True):
                visit(u, v, 0, 0, 1, t)
        assert g == support[i]
    assert len(double["fans"]) == 49
    assert [counts[k] for k in ("split", "middle", "double crossing")] == [5612, 11545, 8427]


def certify():
    load = Counter()
    for i, w in double["weights"].items():
        assert type(w) is int and w > 0
        for j in support[int(i)]:
            load[j] += w
    assert sum(double["weights"].values()) == 83 and max(load.values()) == 2
    sol = set(repair["solution"])
    assert len(sol) == 52 and sol <= rim and all(sol & g for g in support.values())
    load = Counter()
    graph = defaultdict(set)
    rhs = Counter()

    def connect(group):
        for i in group:
            graph[i].update(group)

    assert len(repair["weights"]) == 44 and len(repair["rules"]) == 27
    for i, w in repair["weights"].items():
        assert type(w) is int and w > 0
        g = support[int(i)]
        connect(g)
        rhs[min(g)] += w
        for j in g:
            load[j] += w
    for i, s, C, w in repair["rules"]:
        assert type(w) is int and w > 0
        assert i not in sol or set(s) & sol
        connect(set(s) | {i})
        for j in s:
            load[j] += w
        load[i] -= w
    assert max(load.values()) == 6
    remaining = set(graph)
    totals = []
    while remaining:
        todo = [min(remaining)]
        part = set()
        while todo:
            a = todo.pop()
            if a in part:
                continue
            part.add(a)
            todo.extend(graph[a] - part)
        remaining -= part
        totals.append(sum(rhs[i] for i in part))
    assert sum(totals) == 302 and sum((v + 5) // 6 for v in totals) == 52
    print(
        "components",
        len(totals),
        "rhs",
        sorted(totals),
        "net zero",
        sum(load[i] == 0 for i in graph),
    )
    print("integer bounds 42 and 52. Witness meets 71+27 constraints.")


if __name__ == "__main__":
    single()
    reflect()
    pairs()
    print(counts)
    certify()
