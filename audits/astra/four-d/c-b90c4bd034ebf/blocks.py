"""Audit witnesses as static implications, then check the mixed jets."""

from itertools import combinations
from math import isqrt
from pathlib import Path
from contextlib import redirect_stdout
from io import StringIO
import sys
from paths import J, triples
from four import S, H, E, allpts, core, D, bars, dot, sub, data, gap, rank, restrict
from geometry import cross

sys.modules.pop("geometry", None)
sys.path.append(str(Path(sys.argv[1]).resolve() / "seven/papers/p22"))
from minimum import blocks as witnesses  # noqa: E402
from inverse import inverse  # noqa: E402

cases = witnesses(E, S, H, [])
assert len(set(cases)) == len(cases) == 549
clauses = set()
tests = []
for a, b in cases:
    free, quiet = set(a), set(b)
    assert free and free <= allpts - H and quiet <= allpts - S - free
    clauses.add((frozenset(free - S), frozenset(quiet - H)))
    links = [e for e in E if free.intersection(e) and set(e) <= free | quiet]
    assert len(links) >= 3 * len(free)
    tests.append((free, links))
assert sum(bool(a & S) for a, b in tests) == 203
assert all(a & core for a, b in tests if a & S)
trip = []
for i in allpts - H - S:
    for t in combinations(sorted(set().union(*(set(e) for e in E if i in e)) - {i} - S), 3):
        clauses.add((frozenset({i}), frozenset(set(t) - H)))
        trip.append((i, t))
assert len(trip) == 250


def mask(t):
    return sum(1 << i for i in t)


rules = sorted(
    [(mask(u), mask(v)) for u, v in clauses], key=lambda t: (t[1].bit_count(), -t[0], t[1])
)
todo = [0]
seen = set()
ok = set()
while todo:
    x = todo.pop()
    if x in seen:
        continue
    seen.add(x)
    for u, v in rules:
        if x & u == u and not x & v:
            if x.bit_count() < 14:
                while v:
                    todo.append(x | (v & -v))
                    v &= v - 1
            break
    else:
        ok.add(x)
assert ok == {mask(J | set(t)) for t in triples}
print("static rules, visits, survivors", len(rules), len(seen), len(ok))


def kernel(M, d, live):
    # Reuse a numerical solver as a source of candidates. Test a distinct RHS
    # and certify the vector directly against unrounded integer rows.
    h = 10**43
    col = [3 * i + k for i in sorted(live) for k in range(3)]
    A = [{col.index(j): v * h // d for j, v in row.items()} for row in M]
    mat = inverse(A, len(col))
    v = [((k * k + 23 * k) % 131 - 65) * h // 65 for k in col]
    rhs = [sum(v[i] * x for i, x in a.items()) // h for a in A]
    y = {k: u - sum(x * t for x, t in zip(r, rhs)) // h for k, u, r in zip(col, v, mat)}
    assert sum(t * t for t in y.values()) < 100**2 * h * h
    assert sum(sum(v * y[k] for k, v in r.items()) ** 2 for r in M) * 10**30 < (h * d) ** 2
    return min(isqrt(sum(y[3 * i + j] ** 2 for j in range(3))) for i in S) * 10**10 // h


for name, n in [("third", 0), ("four", 30), ("nine", 200)]:
    X, V, W, U = [data(name)[k] for k in "xvwu"]
    assert all(not any(f[i]) for i in allpts - S for f in (V, W, U))
    if not n:
        det = min(
            abs(dot(a, cross(b, c))) for i, t in trip for a, b, c in [[sub(X[j], X[i]) for j in t]]
        )
        assert det * 10**5 > 4 * D**3
        print("min determinant floor x1e9", det * 10**9 // D**3)
    d = D * (n or 1) ** 3
    marks = []
    speeds = []
    for m in [-3, -1, 1, 3] if n else [0]:
        Y = (
            [
                [n**3 * x + m * (n * n * v + m * (n * w + m * u)) for x, v, w, u in zip(*a)]
                for a in zip(X, V, W, U)
            ]
            if n
            else X
        )
        for free, F in tests:
            A = [bars(e, (Y, free, 0, 1)) for e in F]
            den = d
            if not n and free & S:
                c = max(
                    (3 * i + j for i in free & core for j in range(3)),
                    key=lambda k: abs(V[k // 3][k % 3]),
                )
                assert abs(V[c // 3][c % 3]) * 100 > D
                for k, (i, j) in enumerate(F):
                    a, b, h = [sub(p[i], p[j]) for p in (V, W, U)]
                    A[k] = {k0: 2 * D * x for k0, x in A[k].items()}
                    A[k][c] = 2 * dot(a, h) + dot(b, b)
                den *= 2 * D
            assert rank(A, den // 1000, 2, True) == 3 * len(free)
        if n == 200:
            with redirect_stdout(StringIO()):
                gap(Y, d, 15000)
            restrict(Y, d)
            marks.append(Y)
        else:
            for t in triples:
                live = S | J | set(t)
                M = [bars(e, (Y, live, 0, 1)) for e in E if live.intersection(e)]
                assert len(M) == rank(M, d, 500) == 156
                if n:
                    speeds.append(kernel(M, d, live))
        print(name, m, "549 passed", flush=True)
    if speeds:
        print("tangents", len(speeds), "min S speed floor x1e10", min(speeds))
        assert min(speeds) > 100
    if marks:
        for a, b in combinations(marks, 2):
            assert {i for i in allpts if a[i] != b[i]} == S
            assert min(dot(u, u) for i in S for u in [sub(a[i], b[i])]) * 10**8 > d * d
        print(
            "A-D floors x1e9",
            *[
                isqrt(dot(v, v) * 10**18) // d
                for i in (0, 39)
                for v in [sub(marks[0][i], marks[-1][i])]
            ],
        )
