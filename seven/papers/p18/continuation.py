"""Follow-up to Paper 18. Run after motions.py and bounds.py.

Use integer dot-products squared against the ray length squared. This tests
the same cone inequality as Section 7 on incomplete deeper levels.
"""

from itertools import combinations, permutations
from math import isqrt
from tiling import here, json, layers, tree, read, sub, dot, cross, norm2

G = 10**80
Y = 10**16


def continuations(r, p, h):
    arms = [layers(tree(r, p, o, h)) for o in (1, -1)]
    for rows in arms:
        assert len(rows[4]) == 34
        assert len(set(sum(rows, []))) == sum(map(len, rows))
    return arms


def anchored():
    v = json.loads((here / "C87.json").read_text())
    r, p, S = v["r"], v["p"], v["U"]
    root = norm2(S[str(r)])
    for rows in continuations(r, p, 6):
        assert not set(map(int, S)).intersection(sum(rows[1:6], []))
        moving = sorted(set(rows[6]) & set(map(int, S)))
        assert len(moving) == 7 and all(
            norm2(S[str(i)]) - 10**80 > root + 10**80 for i in moving
        )
        print("C87 counts through six", list(map(len, rows)), "fully capped", moving)


def later(name):
    r, p, h, groups = json.loads((here / (name + ".json")).read_text())
    assert (r, p, h) == {"Cfar55": (55, 156, 6), "Dfar126": (126, 557, 5)}[name]
    trials = continuations(r, p, h)
    available = set(trials[0][-1]) & set(trials[1][-1])
    z = read(name[0])
    X = [tuple(a * G // z["Q"] for a in row) for row in z["X"]]
    N = [[] for x in X]
    edges = set()
    for i, j, k in z["T"]:
        u = cross(sub(X[j], X[i]), sub(X[k], X[i]))
        for t in i, j, k:
            N[t].append(u)
        edges.update(combinations(sorted([i, j, k]), 2))

    lower = 0
    for group, q, weights in groups:
        assert group == sorted(set(group)) and set(group) <= available
        available.difference_update(group)
        assert type(q) == int and 0 < q <= 10**9
        lower += isqrt(isqrt(q * 10**23))
        y = {i: [0, 0, 0] for i in [r, *group]}
        used = set()
        for i, j, v in weights:
            assert (
                (i, j) in edges
                and (i, j) not in used
                and type(v) == int
                and abs(v) <= 10**6 * Y
            )
            used.add((i, j))
            for k, x in enumerate(sub(X[j], X[i])):
                y.setdefault(i, [0] * 3)[k] += v * x
                y.setdefault(j, [0] * 3)[k] -= v * x
        for i, flow in y.items():
            normals = N[i]
            assert any(
                abs(dot(a, cross(b, c))) * 10**8 > G**6
                for a, b, c in combinations(normals, 3)
            )
            H = tuple(map(sum, zip(*normals))) if i in group else (0, 0, 0)
            denom = isqrt(norm2(H)) + 1
            w = [u * denom + v * Y * G for u, v in zip(flow, H)]
            assert norm2(w) < (10**8 * Y * G * denom) ** 2
            margin = G * denom * (10**6 + (q * 10**7 if i == r else 0))
            tested = 0
            for a, b in permutations(normals, 2):
                d = cross(a, b)
                assert norm2(d) * 10**16 > G**8
                if min(dot(c, d) for c in normals) * 10**24 < -(G**6):
                    continue
                t = dot(w, d)
                assert t > 0 and t * t > norm2(d) * margin**2
                tested += 1
            assert tested > 0
    assert lower > 100010000
    print(
        name[0],
        r,
        p,
        "depth",
        h,
        "sites",
        [len(t[-1]) for t in trials],
        "lower in 1e-8 units",
        lower,
    )


if __name__ == "__main__":
    anchored()
    for name in ["Cfar55", "Dfar126"]:
        later(name)
    remaining = {
        "C": {(49, 140), (87, 390), (94, 421)},
        "D": {(49, 140), (59, 166), (94, 421), (130, 573)},
    }
    for tag, extra in [("C", (55, 156)), ("D", (126, 557))]:
        cases = json.loads((here / (tag + "proof.json")).read_text())
        assert len(cases) == 392
        assert {(r, p) for r, p, v in cases if not v} == remaining[tag] | {extra}
    print("Excluded through six", 2 * 392 - sum(map(len, remaining.values())))
