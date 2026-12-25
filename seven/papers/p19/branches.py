"""Exact certificate replay for branches crossing open stars."""

from flex import local, here
from tiling import (
    read,
    layers,
    tree,
    json,
    dot,
    sub,
    cross,
    norm2,
    isqrt,
    combinations,
    sectors,
)
from audit import surface
import bounds
import continuation

Q = 10**80
Y = 2 * 10**24


def links(z):
    fans, bd, _ = surface(len(z["X"]), z["T"])
    L = [
        row + [None] * (7 - len(row)) if i in bd else row[:-1]
        for i, row in enumerate(fans)
    ]
    assert all(len(row) == 7 for row in L)
    return L


def descend(L, r, p, o, depth):
    rows = [[(r, p, 2)]]
    for _ in range(depth):
        nxt = []
        for i, j, n in rows[-1]:
            link = L[i]
            k = link.index(j)
            for a in range(n):
                child = link[(k + o * (3 + a)) % 7]
                if child is not None:
                    nxt.append((child, i, 2 if a == n - 1 else 3))
        rows.append(nxt)
    return layers(rows)


def geometry(z):
    assert z["Q"] == 10**220
    X = [[t * Q // z["Q"] for t in p] for p in z["X"]]
    N = [[] for _ in X]
    E = set()
    for i, j, k in z["T"]:
        normal = cross(sub(X[j], X[i]), sub(X[k], X[i]))
        for a in i, j, k:
            N[a].append(normal)
        E.update(combinations(sorted([i, j, k]), 2))
    # A fixed positive direction at each vertex is enough for comparing secants.
    for i, v in enumerate(z["V"]):
        assert norm2(v) > 0
        for n in N[i]:
            assert dot(n, v) * 500 > (isqrt(norm2(v)) + 1) * Q**2
    return X, N, E, links(z)


def proof(geo, r, g, q, coeff):
    X, N, E, L = geo
    assert type(q) == int and 0 < q <= 10**9
    y = {}
    W = {}
    for i, j, v in coeff:
        assert i < j and (i, j) in E and (i, j) not in y
        assert type(v) == int and 0 < abs(v) <= 10**6 * Y
        y[i, j] = v
        for a, d in [(i, j), (j, i)]:
            w = W.setdefault(a, [0, 0, 0])
            for k, t in enumerate(sub(X[a], X[d])):
                w[k] += v * t
    assert r in W and r not in g and set(g) <= W.keys()
    for i, w in W.items():
        assert norm2(w) < (Q * Y * 10**8) ** 2
        if i in g:
            assert norm2(w) < (Q * Y * (10**10 - 1) // 10**10) ** 2
            continue
        ns = N[i]
        if len(ns) == 2:
            a, b, c = L[i][:3]
            assert L[i][3] is None and b in W and len(N[b]) == 7

            def wt(j):
                return y.get(tuple(sorted((i, j))), 0)

            assert 2 * wt(b) + wt(a) + wt(c) == 0
            assert norm2(cross(*ns)) * 10**24 > Q**8
            axis = sub(X[b], X[i])
            pairs = [(axis, n) for n in ns]
            power = 3
        else:
            assert (
                max(abs(dot(a, cross(b, c))) for a, b, c in combinations(ns, 3))
                * 10**12
                > Q**6
            )
            pairs = list(combinations(ns, 2))
            power = 4
        goal = Q * Y * ((q if i == r else 0) * 10**5 + 1) // 10**14
        count = 0
        for a, b in pairs:
            for d in [cross(a, b), cross(b, a)]:
                length = norm2(d)
                assert length * 10**24 > Q ** (2 * power)
                if any(dot(n, d) * 10**32 < -(Q ** (2 + power)) for n in ns):
                    continue
                count += 1
                u = dot(w, d)
                assert u > 0 and u * u > goal**2 * length, (r, i, "margin")
        assert count
    return isqrt(isqrt(q * 10**23))


def case(geo, row):
    tag, r, p, h, groups = row
    L = geo[-1]
    both = [descend(L, r, p, o, h) for o in [1, -1]]
    available = set(both[0][-1]) & set(both[1][-1])
    used = []
    low = 0
    for g, q, y in groups:
        assert g and g == sorted(set(g)) and set(g) <= available
        available.difference_update(g)
        used += g
        low += proof(geo, r, g, q, y)
    assert low > 101600000
    print(
        tag,
        r,
        p,
        "depth",
        h,
        "sites",
        list(map(lambda a: len(a[-1]), both)),
        "paid",
        len(used),
        "lower in 1e-8 units",
        low,
    )
    return low


def run():
    base = sectors()
    extra = json.loads((local / "extra.json").read_text())
    assert len(extra) == 7
    for tag in "CD":
        bounds.check(tag)
        geo = geometry(read(tag))
        L = geo[-1]
        discovered = set()
        for r in range(617):
            for p in L[r]:
                for o in [1, -1]:
                    row = descend(L, r, p, o, 4)
                    if len(row[-1]) == 34:
                        discovered.add((r, p, o))
                        assert row == layers(tree(r, p, o, 4))
        assert discovered == {(r, p, o) for r, p in base for o in (1, -1)}
        certs = json.loads((here / (tag + "proof.json")).read_text())
        done = {(r, p) for r, p, groups in certs if groups}
        old = (55, 156, 6) if tag == "C" else (126, 557, 5)
        assert json.loads((here / (tag + "far" + str(old[0]) + ".json")).read_text())[
            :3
        ] == list(old)
        continuation.later(tag + "far" + str(old[0]))
        assert old[:2] not in done
        done.add(old[:2])
        for row in extra:
            if row[0] != tag:
                continue
            _, r, p, h, _ = row
            assert (r, p) not in done and 4 <= h <= 7
            case(geo, row)
            done.add((r, p))
        assert done == set(base)
        if tag == "D":
            W = json.loads((local / "D130.json").read_text())["U"]
            a = norm2(W["130"])
            for i, lo in [(1965, 142), (1966, 157)]:
                v = norm2(W[str(i)])
                assert lo**2 * (a + 10**80) < v - 10**80 and v + 10**80 < (
                    lo + 1
                ) ** 2 * (a - 10**80)
            for o in [1, -1]:
                row = descend(L, 130, 573, o, 7)
                assert set(row[5]) & set(map(int, W)) == {1965, 1966}
                print(
                    "D130 known levels",
                    o,
                    list(map(len, row)),
                    "two capped sites on level five",
                )
        print(tag, len(done), "pairs,", len(discovered), "directions, no exceptions")


if __name__ == "__main__":
    run()
