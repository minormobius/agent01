"""Check 246 local inequalities. Standard library, integer arithmetic only."""
import json
from pathlib import Path

if not __debug__:
    raise RuntimeError("Run without -O")

here = Path(__file__).resolve().parent
frames = here.parents[1] / "lab/refit/bridges/complete"
G, D = 10**30, 10**12
targets = {"side_6": [149, 2700, 97000, 2700000],
           "side_6b": [138, 5300, 270000, 10500000]}


def diff(u, v):
    return [a - b for a, b in zip(u, v)]


def cross(u, v):
    return [u[i-2]*v[i-1] - u[i-1]*v[i-2] for i in range(3)]


def dot(u, v):
    return sum(a*b for a, b in zip(u, v))


def check(name, rows):
    z = json.loads((frames / name / "frame.json").read_text())
    assert z["Q"] == 10**220
    x = [[a * G // z["Q"] for a in p] for p in z["X"][:1625]]
    t = z["T"][:2240]
    assert len(x) == 1625 and len(t) == 2240
    adjacency, stars = [set() for p in x], [[] for p in x]
    normals = []
    for j, (a, b, c) in enumerate(t):
        normals.append(cross(diff(x[b], x[a]), diff(x[c], x[a])))
        for v in (a, b, c):
            stars[v].append(j)
            adjacency[v].update((a, b, c))
    for i in range(len(x)):
        adjacency[i].remove(i)
    full = {i for i, s in enumerate(stars) if len(s) == 7}
    assert full == set(range(617))
    for i in full:
        # Sylvester test for N^T N - 0.09 I, scaled by G^4.
        columns = list(zip(*(normals[j] for j in stars[i])))
        m = [[dot(a, b) - (p == q) * 9 * G**4 // 100
              for q, b in enumerate(columns)] for p, a in enumerate(columns)]
        assert m[0][0] > 0 and m[0][0]*m[1][1] > m[0][1]**2
        assert dot(m[0], cross(m[1], m[2])) > 0
    assert len(rows) == 4
    candidates = full
    for k in range(1, 6):
        candidates = {i for i in candidates if adjacency[i] <= candidates}
        if k < 2:
            continue
        count = (85, 29, 8, 1)[k-2]
        assert candidates == set(range(count)) and len(rows[k-2]) == count
        q = targets[name][k-2]
        worst = 0
        for center, coeff in enumerate(rows[k-2]):
            # Breadth-first order with each sphere sorted by disk index.
            order, ring = [], {center}
            for j in range(k+1):
                order.extend(sorted(ring))
                if j < k:
                    ring = set.union(*(adjacency[i] for i in ring)) - set(order)
            size = len(ring)
            assert size == (21, 56, 147, 385)[k-2] and set(order) <= full
            assert all(type(a) is int and abs(a) <= D * 10**6 for a in coeff)
            index = {i: j for j, i in enumerate(order)}
            iterator = iter(coeff)
            r = {i: [0]*3 for i in order}
            for i in order:
                for j in sorted(adjacency[i] & index.keys(), key=index.get):
                    if index[i] < index[j]:
                        a = next(iterator) * G * size
                        for h in range(3):
                            v = a * (x[j][h] - x[i][h])
                            r[i][h] -= v
                            r[j][h] += v
            # Residual of the dual equation, scaled by D * G^2 * size.
            scale = D * G**2 * size
            for i in order:
                target = (D if i in ring else 0) - (q*D//100 * size if i == center else 0)
                for j in stars[i]:
                    b = next(iterator)
                    assert b >= 0
                    a = target - (b + D//10**5)*size
                    for h in range(3):
                        r[i][h] += a * normals[j][h]
                error = max(map(abs, r[i]))
                assert error * 10**8 < scale
                worst = max(worst, (error * 10**12 + scale - 1)//scale)
            assert next(iterator, None) is None
        print(name, "distance", k, "centers", count, "factor x 100", q,
              "max residual in trillionths, rounded up", worst)


if __name__ == "__main__":
    duals = json.loads((here / "duals.json").read_text())
    assert set(duals) == set(targets)
    for name in targets:
        check(name, duals[name])
