"""Independent chain assembly. Only the coordinate data come from the drafts."""

from ast import literal_eval, parse, Assign
from collections import Counter
from fractions import Fraction as F
from itertools import combinations, product
from pathlib import Path
import numpy as np
from scipy.optimize import linprog


def read(path, key):
    for item in parse(Path(path).read_text()).body:
        if isinstance(item, Assign) and item.targets[0].id == key:
            return literal_eval(item.value)
    raise ValueError(key)


P = np.array(read("fourchain.py", "POINTS") + read("inner.py", "EXTRA"), dtype=object)
shift = np.array(read("fourchain.py", "SHIFT"), dtype=object)
scale = 10**15
cycle = [tuple((i + k) % 8 for k in range(3))[:: -1 if i % 2 else 1] for i in range(8)]
ann = cycle.copy()
inner = []
for i in range(4):
    a = 2 * i + 1
    ann.extend(
        [
            (a, 9 + 2 * i, (a + 2) % 8),
            (a, 9 + 2 * ((i - 1) % 4), 8 + 2 * i),
            (a, 8 + 2 * i, 9 + 2 * i),
        ]
    )
    inner.extend(
        [(a - 1, (a + 1) % 8, 19 + i), (a - 1, 19 + i, 23 + i), (a - 1, 23 + i, 19 + (i - 1) % 4)]
    )
span = [9, 10, 16, 17, 18, 27 + 14, 27 + 15]
bridge = [tuple(span[i : i + 3])[:: 1 if i % 2 else -1] for i in range(5)]


def point(i):
    return P[i % 27] + (i // 27) * shift


def edges(T):
    return {p for t in T for p in combinations(sorted(t), 2)}


def move(T, j):
    return [tuple(i + 27 * j for i in t) for t in T]


def inverse(E, V, cap):
    M = []
    for a, b in sorted(E):
        d = point(a) - point(b)
        assert F(abs(d @ d - scale**2), 2 * scale**2) < F(1, 10**13)
        M.append([v * ((a % 27 == i) - (b % 27 == i)) for i in V for v in d])
    M = np.array(M, dtype=object)
    k = 10**10
    Z = np.array(
        np.rint(np.linalg.pinv(M.astype(float) / scale) * k).astype("int64").tolist(), dtype=object
    )
    err = F(max(abs(M @ Z - scale * k * np.eye(len(E), dtype=object)).sum(axis=1)), k * scale)
    assert err < F(1, 10**5)
    bound = F(max(abs(Z).sum(axis=1)), k) / (1 - err)
    print(len(E), "rows, independent SVD right inverse norm <=", -(-bound // 1))
    assert bound <= cap


def supports(f, g):
    same = set(f) & set(g)
    for first, second in [(f, g), (g, f)]:
        for i, j in zip(first, first[1:] + first[:1]):
            if same - {i, j}:
                continue
            u, v, _ = point(j) - point(i)

            def det(x):
                a, b, _ = point(x) - point(i)
                return u * b - v * a

            if all(64 * det(k) < -(scale**2) for k in set(second) - same):
                return True
    return False


def extension(f, g):
    if len(set(f) & set(g)) == 2:
        i, j = set(f) ^ set(g)
        return max(abs(point(i) - point(j))) > 2 * 10**8
    M = np.array([point(i) - point(j) for i, j in product(f, g) if i != j], dtype=object)
    # Maximize a separating margin. Round and verify the resulting plane in integers.
    A = np.column_stack([-M.astype(float) / scale, np.ones(len(M))])
    res = linprog([0, 0, 0, -1], A, np.zeros(len(A)), bounds=[(-1, 1)] * 3 + [(0, None)])
    assert res.success
    h = np.array(np.rint(10**10 * res.x[:3]).astype("int64").tolist(), dtype=object)
    return min(M @ h) > 2 * 10**8 * sum(abs(h))


if __name__ == "__main__":
    A = edges(ann)
    G = {e for e in edges(bridge) if set(e) & {16, 17, 18}}
    fixed = {4, 5, 12}
    assert {e for e in A if set(e) <= fixed} == {(4, 5), (5, 12)}
    assert len(G) == 9 and len(A) == 36
    inverse(A | G, range(19), 50)
    inverse({e for e in A if not set(e) <= fixed}, sorted(set(range(16)) - fixed), 50)
    inverse(G, range(16, 19), 50)
    inverse(edges(inner) - A, range(19, 27), 30)
    for n in (1, 2, 3, 9):
        T = sum((move(ann + (bridge if i + 1 < n else []), i) for i in range(n)), [])
        half = {(a, b) for t in T for a, b in zip(t, t[1:] + t[:1])}
        assert len(half) == 3 * len(T)
        count = Counter(i for t in T for i in t)
        assert {i for i, k in count.items() if k == 7} == {
            27 * j + i for j in range(n) for i in (1, 3, 5, 7)
        }
        assert all(k == 7 or k <= 4 for k in count.values())
        assert len(count) - len(edges(T)) + len(T) == 1 - n
        if n == 3:
            assert all(supports(f, g) for f, g in combinations(T, 2))
    print(
        "1,2,3,9 annuli, directed incidence, closed vertices, Euler counts, 2415 projected pairs pass"
    )
    assert shift[1] > 4 * scale
    assert all(
        -scale + 10**8 < point(i)[1] < 4 * scale - 10**8 for t in ann + bridge + inner for i in t
    )
    test = list(combinations(inner, 2)) + list(product(inner, ann + bridge))
    for j in (-1, 1):
        test += list(product(inner, move(ann + bridge + inner, j)))
    assert len(test) == 1254 and all(extension(f, g) for f, g in test)
    print("1254 space pairs pass independent integer separation or common-edge tip test")
