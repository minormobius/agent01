"""Independent marked disks and path witnesses for the Seven follow-ups. Arguments in README."""

import json
import sys
from pathlib import Path
from math import isqrt
from itertools import combinations
from functools import lru_cache

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "c-3f07296400705"))
from annuli import construct, B, norm, dot, sub, cross, adj, faces, active, rings
from interval import R, audit, mag, speed, minus, load
from gaps import pairs, midpoint
from geometry import separate
from paths import predictor, z

pack = Path(sys.argv[1]).resolve() / "seven"
work = Path(sys.argv[2]).resolve()


def read(name):
    folder = (
        "closure" if name in ("qadd", "last", "blocks", "more", "joint", "cost") else "fanlimit"
    )
    return json.loads((pack / "lab/refit" / folder / (name + ".json")).read_bytes())


def build(common):
    Y, Z, N, plan, _ = construct(True)
    depth = dict.fromkeys(range(85), 0)
    for i, b in plan:
        depth[i] = 1 + max(depth[j] for j in b)
    if not common:
        Y = [y[:617] for y in Y]
        Z = [p[:617] for p in Z]
        plan[:] = [(v, b) for v, b in plan if v < 617]
        depth = {i: d for i, d in depth.items() if i < 617}
    live = {v: v for v in depth}
    changing = set(live) & active
    maps = {272: live}
    stages = (
        [("qadd", 289)]
        if common
        else [("escape", 324), ("pair286", 325), ("ripple", 338), ("lever", 339), ("twins", 341)]
    )
    for name, n in stages:
        if name != "qadd" and not (pack / "lab/refit/fanlimit" / (name + ".json")).exists():
            break
        raw = read(name)
        labels = [i for i, b in raw["order"]]
        assert min(labels) >= 85 and len(labels) == len(set(labels))
        new = {i: a for i, a in live.items() if i not in labels}
        for (i, b), points in zip(raw["order"], zip(*raw["marks"], strict=True), strict=True):
            assert set(b) == adj[i] & new.keys() and 2 <= len(set(b)) == len(b) <= 3
            a = i if common else len(Y[0])
            assert a not in depth
            prior = [new[j] for j in b]
            depth[a] = 1 + max(depth[j] for j in prior)
            plan.append((a, prior))
            new[i] = a
            for y, p in zip(Y, points, strict=True):
                assert len(p) == 3 and all(type(v) is int and abs(v) < 7 * B for v in p)
                if common:
                    y[a] = p
                else:
                    y.append(p)
            for row, w in zip(
                Z, [(-1, 9, 9, -1), (1, -27, 27, -1), (9, -9, -9, 9), (-9, 27, -27, 9)]
            ):
                v = [sum(x * y for x, y in zip(coord, w)) for coord in zip(*points)]
                if common:
                    row[a] = v
                else:
                    row.append(v)
            N[a] = []
            if len(b) == 2:
                q = cross(*(sub(Z[0][a], Z[0][v]) for v in prior))
                N[a] = [tuple(x * B // isqrt(norm(q)) for x in q)]
            for y in Y:
                check(y[a], [y[j] for j in prior], N[a])
            if changing.intersection(prior):
                assert min(norm(sub(p, q)) for p, q in combinations(points, 2)) * 10**12 > B**2
                changing.add(a)
            else:
                assert all(p == points[0] for p in points)
        assert len(new) == len(set(new.values())) and new.keys() >= live.keys()
        tri = induced(new)

        def closed(m):
            return {i for i in rings[5] if adj[i] <= m.keys()}

        assert len(closed(new)) == n
        print(
            n,
            "vertices faces variables depth changing",
            len(new),
            len(tri),
            len(depth),
            max(depth.values()),
            len(changing & set(new.values())),
            "gains",
            sorted(closed(new) - closed(live)) if n != 324 else "fresh rim",
        )
        print("reassigned inner labels", sorted(set(labels) & live.keys() & set(range(617))))
        maps[n] = live = new
    assert max(depth.values()) <= 12
    return maps, Y, Z, N, plan


def check(p, centers, normals):
    e = [sub(p, q) for q in centers]
    assert all(abs(norm(v) - B**2) * 10**76 < B**2 for v in e)
    u, v, w = e + normals
    assert norm(u) + norm(v) + norm(w) < 4 * B**2 and 50 * abs(dot(u, cross(v, w))) > B**3


def induced(m):
    tri = [tuple(m[i] for i in f) for f in faces if set(f) <= m.keys()]
    assert {frozenset(e) for f in tri for e in combinations(f, 2)} == {
        frozenset((m[i], m[j])) for i in m for j in adj[i] & m.keys()
    }
    assert set(m.values()) == {i for f in tri for i in f}
    return tri


def tubes(T, C, drift):
    g = R // 500
    v = list(map(speed, C))
    box = [
        [(a[0] - e - sum(map(abs, a[1:])), a[0] + e + sum(map(abs, a[1:]))) for a in p]
        for p, e in zip(C, drift, strict=True)
    ]

    @lru_cache(None)
    def sample(i, k, m):
        return midpoint(C[i], k, m)

    total = depth = 0
    for a, b in pairs(T, box, g):
        pending = [(0, 1)]
        while pending:
            k, m = pending.pop()
            depth = max(depth, m)
            total += 1
            goal = g + sum(max(drift[i] + 1 + v[i] // m for i in f) for f in (a, b))
            if not separate([sample(i, k, m) for i in a], [sample(i, k, m) for i in b], goal):
                assert m < 8192, (a, b, k, m)
                pending.extend([(2 * k - 1, 2 * m), (2 * k + 1, 2 * m)])
    print("gap > .002", len(T), "triangles", total, "tests to denominator", depth)


if __name__ == "__main__":
    common = "closure" in sys.argv
    maps, Y, Z, N, plan = build(common)
    if "generate" in sys.argv:
        sys.modules.pop("geometry", None)
        sys.path.insert(0, str(pack / "papers/p22"))
        from carry import make

        work.mkdir(parents=True, exist_ok=True)
        for k, r in enumerate(z["paths"], 1):
            P, _, _ = predictor(r)
            C = make(P, Z, plan, N)
            (work / f"{k}.json").write_text(json.dumps(C))
            print("candidate", k)
    else:
        if common:
            verify = audit
        else:
            from sharper import audit as verify
        ref = load(work, 1)
        d = [0] * len(ref)
        for k in range(1, 10):
            C = load(work, k)
            print("path", k, *verify(k, C, Y, Z, N, plan, True))
            for i, p in enumerate(C):
                d[i] = max(d[i], mag(minus(p, ref[i])) + 2 * 10**13 + 2)
        print("maximum inflated radius", max(d))
        for n, m in maps.items():
            if n != 272:
                tubes(induced(m), ref, d)
