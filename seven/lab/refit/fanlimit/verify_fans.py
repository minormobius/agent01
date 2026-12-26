"""Cover all nine refitted motions and all choices on ring six."""

import gzip, json
from collections import Counter
from fractions import Fraction
from fans import cover, D, here, level
from carry import R, bound, speed, sample, evaluate, make, polynomial, read, verify
from rim import patch


def reference():
    Y, Z, normals, plan, active, _, _ = patch()
    nine = read("nine")
    assert len(nine["paths"]) == 9
    for k, row in enumerate(nine["paths"]):
        p = polynomial(nine, row, (set(range(85)) & active) | set(row["moves"]))
        c = make(p, Z, plan, normals)
        err = verify(c, Y, Z, normals, plan, speed_limit=70, error_limit=2 * 10**13)
        print("Motion", k + 1, "error units 1e-18", err, flush=True)
        yield c[:617]


def enclose(paths, filename, rows):
    assert len(paths) == 9 and D % R == 0
    g = D // R
    base = paths[0]
    assert all(len(p) == 617 for p in paths)

    def radius(i, whole):
        def deltas(row):
            return [
                [v[0] - a[0]] + v[1:]
                if whole
                else [x - y for x, y in zip(v, a, strict=True)]
                for v, a in zip(row[i], base[i], strict=True)
            ]

        return max(bound(deltas(row)) for row in paths) + 2 * 10**13

    centers = [tuple(v[0] * g for v in c) for c in base]
    full = [radius(i, True) * g for i in range(617)]
    drift = [radius(i, False) * g for i in range(617)]
    speeds = [speed(c) * g for c in base]
    doc = json.loads(gzip.decompress((here / filename).read_bytes()))
    groups = {}
    display = []
    for i, delta in rows:
        eps, items = doc[str(i)]
        assert eps == delta
        pad = D * eps // 10**6
        stats = Counter()
        left = -1
        group = set()

        def data(k, m):
            if m == 0:
                assert k == 0
                return {j: (centers[j], full[j] + pad) for j in range(617)}
            basis = sample(k, m)
            den = m ** (len(basis) - 1)
            return {
                j: (
                    tuple(x * g // den for x in evaluate(c, basis)),
                    drift[j] + (speeds[j] + m - 1) // m + pad + 2,
                )
                for j, c in enumerate(base)
            }

        for k, m, tree in items:
            assert m >= 0
            q = m or 1
            assert Fraction(k - 1, q) == left
            left = Fraction(k + 1, q)
            group.update(cover(i, data(k, m), tree, stats))
        assert left == 1 and len(group) > 0
        display.append([i, eps, sorted(group)])
        groups[i] = group
        print(
            i,
            eps,
            "millionths",
            len(items),
            "time intervals",
            dict(stats),
            "sites",
            sorted(group),
            flush=True,
        )
    return groups, display


def check(paths):
    groups, display = enclose(
        paths,
        "angles.json.gz",
        [(352, 4250), (327, 3250), (276, 750), (346, 200), (287, 150), (303, 100)],
    )
    assert groups[327].isdisjoint(groups[352])
    rim = {k: {i for i in g if level[i] == 5} for k, g in groups.items()}
    print("Ring five", rim)
    assert sum(map(len, rim.values())) == len(set.union(*rim.values()))
    assert all(rim.values())
    file = here.parents[2] / "explore/limits.json"
    if file.exists():
        assert json.loads(file.read_text()) == display
    return groups


if __name__ == "__main__":
    check(list(reference()))
