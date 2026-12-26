"""Redo the 324-star marked frontier using both roots and the Astra static tests."""

from collections import Counter
from itertools import combinations
from covers import build, B, adj, sub, cross, norm, dot, faces
from motions import read
from closure import proof, gap, minimize, G, crossing, fixed, roots, rings


def exclusion(x, j, old):
    # Search for one strict crossing, in either edge-face direction.
    for f in [t for t in faces if j in t]:
        for t in old:
            if any(
                max(x[i][k] for i in f) < min(x[i][k] for i in t)
                or min(x[i][k] for i in f) > max(x[i][k] for i in t)
                for k in range(3)
            ):
                continue
            for src, dest in ((f, t), (t, f)):
                for edge in combinations(src, 2):
                    if set(edge).isdisjoint(dest) and crossing(*(x[v] for v in edge + dest)):
                        return set(edge + dest) - {j} - fixed
    return None


def check(maps, Y):
    base = maps[324]
    present = set(base)
    old = [t for t in faces if set(t) <= present]
    trees = read("pairs")
    for m, y0 in enumerate(Y):
        y = {i: y0[a] for i, a in base.items()}
        x = {i: tuple(v * G // B for v in p) for i, p in y.items()}
        stats = Counter()
        rows = set()
        for i in rings[5]:
            holes = adj[i] - present
            if not holes:
                continue
            if len(holes) == 2:
                needed = set()
                proof(i, y, trees[str(i)][m], needed, present)
                stats["pair"] += 1
            else:
                (j,) = holes
                a, b = sorted(adj[j] - {i})
                assert {a, b} <= present
                needed = {a, b}
                p, q = sub(x[a], x[i]), sub(x[b], x[i])
                h = G**2 + dot(p, q)
                if 2 * h < G**2 - G**2 // 10**12:
                    stats["length"] += 1
                else:
                    assert 2 * h > G**2 + G**2 // 10**12 and norm(cross(p, q)) * 10**6 > G**4
                    ok = False
                    for pt in roots(x, i, a, b, frontier=True):
                        x[j] = pt
                        hit = exclusion(x, j, old)
                        if hit is None:
                            assert (m, i, j) == (3, 330, 1421) and not ok
                            print(
                                "D",
                                j,
                                "x 1e-26",
                                pt,
                                "tests",
                                gap(x, present | {j}, G // 2500 + 10**11),
                            )
                            ok = True
                        else:
                            needed.update(hit)
                    if ok:
                        stats["fit"] += 1
                        continue
                    stats["contact"] += 1
            rows.add((frozenset(), frozenset(needed)))
        print(m, stats)
        assert stats == Counter(length=12, contact=47 - (m == 3), fit=int(m == 3), pair=2)
        assert minimize(rows, present - fixed) == 47


if __name__ == "__main__":
    maps, Y, *_ = build(False)
    for i in [352, 327, 276, 346, 287, 303]:
        assert adj[i] <= maps[324].keys()
    assert maps[324][1409] != maps[325][1409] and maps[324][534] == maps[325][534]
    check(maps, Y)
