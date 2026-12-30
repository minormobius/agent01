"""Independent FCC disk search. Root cycles, disk and LP all built here."""

from itertools import combinations, permutations, product
from fractions import Fraction
from collections import defaultdict
from math import lcm
from scipy.optimize import linprog
from scipy.sparse import coo_matrix

zero = (0, 0, 0)


def plus(a, b):
    return tuple(x + y for x, y in zip(a, b))


def minus(a, b):
    return tuple(x - y for x, y in zip(a, b))


def cross(a, b):
    return tuple(a[k - 2] * b[k - 1] - a[k - 1] * b[k - 2] for k in range(3))


def dot(a, b):
    return sum(i * j for i, j in zip(a, b))


def rotations(w):
    for seq in (w, w[::-1]):
        for i in range(7):
            yield seq[i:] + seq[:i]


D = sorted(set(p for a, b in product((-1, 1), repeat=2) for p in permutations((0, a, b))))
graph = {a: {b for b in D if minus(a, b) in D} for a in D}


def cycles(path):
    if len(path) == 7:
        if path[-1] in graph[path[0]] and path[1] < path[-1]:
            yield path
        return
    for b in graph[path[-1]]:
        if b > path[0] and b not in path:
            yield from cycles(path + (b,))


stars = sorted(w for v in D for w in cycles((v,)))
assert len(stars) == 120


def orbit(w):
    for perm in permutations(range(3)):
        for signs in product((-1, 1), repeat=3):
            yield min(rotations(tuple(tuple(v[j] * s for j, s in zip(perm, signs)) for v in w)))


reps = [w for w in stars if min(orbit(w)) == w]
assert len(reps) == 4 and set().union(*(set(orbit(w)) for w in reps)) == set(stars)
print("stars", len(stars), "orbit sizes", [len(set(orbit(w))) for w in reps])
# A physical edge sector gives a bit mask of possible unoriented stars.
mask = defaultdict(int)
suffix = defaultdict(list)
for k, w in enumerate(stars):
    for z in rotations(w):
        mask[z[:2]] |= 1 << k
        for j in range(2, 8):
            suffix[z[:j]].append(z[j:])
# Unit normal matrix certificate for recovering the root from any three independent rows.
for w in stars:
    norms = [cross(a, b) for a, b in zip(w, w[1:] + w[:1])]
    assert all(dot(n, n) == 3 for n in norms)
    assert any(dot(x, cross(y, z)) for x, y, z in combinations(norms, 3))


def admit(P, faces, prior):
    stars_left = prior.copy()
    for a, b, c in faces:
        for i, j, k in [(a, b, c), (b, c, a), (c, a, b)]:
            p = P[i]
            stars_left[p] = stars_left.get(p, -1) & mask[minus(P[j], p), minus(P[k], p)]
            if not stars_left[p]:
                return None
    return stars_left


def extend(v, P, T, prior):
    link = []
    for face in T:
        if v in face:
            i = face.index(v)
            link.append((face[i - 2], face[i - 1]))
    nxt = dict(link)
    assert len(nxt) == len(link) == len(set(nxt.values()))
    (start,) = set(nxt) - set(nxt.values())
    ids = [start]
    while ids[-1] in nxt:
        ids.append(nxt[ids[-1]])
    assert len(ids) == len(link) + 1 <= 7 and len(set(ids)) == len(ids)
    arc = tuple(minus(P[i], P[v]) for i in ids)
    rim = ids + list(range(len(P), len(P) + 7 - len(ids))) + [start]
    new = tuple((v, rim[i], rim[i + 1]) for i in range(len(link), 7))
    for extra in sorted(suffix[arc]):
        Q = P + tuple(plus(P[v], d) for d in extra)
        left = admit(Q, new, prior)
        if left is not None:
            yield Q, T + new, left


def certify(P, T):
    # Use signed edge multipliers and nonnegative face corner weights.
    # Keep exact coefficients in separate sparse blocks for final integer verification.
    cols = []
    root = [0, 0, 0]
    for a, b, c in T:
        N = cross(minus(P[b], P[a]), minus(P[c], P[a]))
        assert dot(N, N) == 3
        for v in (a, b, c):
            cols.append(((v, N),))
            if v == 0:
                root = minus(root, N)
    n = len(cols)
    edges = sorted(set(tuple(sorted(pair)) for t in T for pair in combinations(t, 2)))
    for i, j in edges:
        cols.append(((i, minus(P[i], P[j])), (j, minus(P[j], P[i]))))
    row, col, data = zip(
        *((3 * i + k, j, x) for j, C in enumerate(cols) for i, v in C for k, x in enumerate(v) if x)
    )
    A = coo_matrix((data, (row, col)), shape=(3 * len(P), len(cols))).tocsc()
    z = linprog(
        [1] * n + [0] * len(edges),
        A_eq=A,
        b_eq=list(root) + [0] * (A.shape[0] - 3),
        bounds=[(0, None)] * n + [(None, None)] * len(edges),
        method="highs",
    )
    if z.status == 2:
        return False  # grow the disk even on a false negative
    assert z.success
    for lim in (200, 20000, 1000000, None):
        use = {
            j: Fraction(float(y)).limit_denominator(lim or 1000000)
            for j, y in enumerate(z.x)
            if abs(y) > 1e-10
        }
        if lim is None:
            from sympy import Matrix

            support = list(use)
            M = Matrix(A[:, support].toarray().tolist())
            target = Matrix(list(root) + [0] * (M.rows - 3))
            sol, params = M.gauss_jordan_solve(target)
            use = {j: Fraction(x.subs(dict.fromkeys(params, 0))) for j, x in zip(support, sol)}
        L = lcm(*(x.denominator for x in use.values()))
        balance = [[0] * 3 for _ in P]
        for j, x in use.items():
            if j < n:
                assert x >= 0
            for i, v in cols[j]:
                for k in range(3):
                    balance[i][k] += v[k] * int(L * x)
        if balance[0] == [L * x for x in root] and not any(any(b) for b in balance[1:]):
            # Gap error in integer lattice coordinates for two epsilon perturbations.
            # Each edge costs <6, each normal costs <60 (unit normal error <5).
            B = 420 + sum(abs(x) * (60 if j < n else 6) for j, x in use.items())
            assert B <= 10**6, B
            return True
    raise AssertionError("No rational witness")


def visit(P, T, left, done):
    half = {(a, b) for t in T for a, b in zip(t, t[1:] + t[:1])}
    assert len(half) == 3 * len(T)
    # Domain IDs stay distinct even when lattice positions coincide.
    near = set(range(1, 8))
    second = {j for i, j in half if i in near} - {0} - near
    todo = sorted(near - done) or sorted(second - done)
    assert todo, "surviving branch"
    best = None
    for v in todo:
        choices = list(extend(v, P, T, left))
        if best is None or len(choices) < len(best[1]):
            best = (v, choices)
        if len(choices) < 2:
            break
    v, choices = best
    counts[0] += 1
    counts[3] = max(counts[3], len(done))
    if not choices:
        counts[2] += 1
    for Q, U, b in choices:
        if certify(Q, U):
            counts[1] += 1
        else:
            visit(Q, U, b, done | {v})


total = 0
for i, w in enumerate(reps):
    P = (zero,) + w
    T = tuple((0, 1 + j, 1 + (j + 1) % 7) for j in range(7))
    counts = [0] * 4
    visit(P, T, admit(P, T, {}), {0})
    print("root", i, "expanded, certified, impossible, depth", counts, flush=True)
    total += counts[1]
assert total == 7646
print("integer balances", total, "all residual budgets <= 1000000")
