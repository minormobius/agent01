"""Enumerate missing faces. Try to exclude every first move on the fixed frame."""

from collections import Counter, defaultdict
from itertools import combinations
import csv
import io
import json
from argparse import ArgumentParser
from math import isqrt
from stages import here, surface, stable_faces, load
from band import orientation
from verify import triangulation
from seal import I, S, one, half, two, add, sub, mul, cross, dot, pierce


def frontier(z):
    faces = stable_faces(z)
    present = {orientation(t) for t in faces}
    disk = triangulation(load("before"))
    missing = {k: t for k, t in enumerate(disk) if orientation(t) not in present}
    old = {(i, j) for t in faces for i, j in zip(t, t[1:] + t[:1])}
    around = defaultdict(set)
    for k, t in missing.items():
        for a, b in combinations(t, 2):
            around[tuple(sorted((a, b)))].add(k)
    graph = {k: set() for k in missing}
    for adjacent in around.values():
        for k in adjacent:
            graph[k] |= adjacent - {k}
    chains = []
    visited = set()
    for k in sorted(missing):
        if k in visited or len(graph[k]) > 1:
            continue
        path = [k]
        for v in path:
            assert v not in visited
            visited.add(v)
            nxt = graph[v] - visited
            assert len(nxt) <= 1 and len(graph[v]) <= 2
            path.extend(nxt)
        chains.append(path)
    assert visited == set(missing) and len(missing) == 175
    return missing, old, chains


def box(rows, Q, r):
    return [tuple(I(x * S // Q - r, x * S // Q + r + 1) for x in row) for row in rows]


def inputs(z, r):
    X = box(z["X"], z["Q"], r)
    U = []
    for q in box(z["V"], z["Q"], 1):
        unit = mul(q, dot(q, q).root().inv())
        U.append(tuple(I(t.a - r, t.b + r) for t in unit))
    return X, U


def semicircles(i, j, X):
    """Parameterize both closed semicircles of all tips over the oriented unit edge."""

    mid = mul(add(X[i], X[j]), half)
    axis = sub(X[j], X[i])
    unit = [I(0, 0) for _ in range(3)]
    unit[min(range(3), key=lambda a: abs(axis[a].a))] = one
    perp = cross(axis, unit)
    v = mul(perp, (half * (one + half) * dot(perp, perp).inv()).root())
    w = cross(axis, v)

    def point(lo, hi, sign):
        t = I(lo, hi)
        sq = t * t
        if lo <= 0 <= hi:
            sq.a = 0
        factor = (one + sq).inv()
        return add(
            mid, mul(add(mul(v, one - sq), mul(w, two * t)), factor if sign > 0 else -factor)
        )

    return point


def test_circle(i, j, X, U, links, fixed, near):
    assert links[i][-1] == j and links[j][0] == i
    axis = sub(X[j], X[i])
    point = semicircles(i, j, X)
    # For each endpoint, record what sign the new ray must have
    # when seen from each existing ray. An ordered projected fan
    # cannot have a negative determinant followed by a positive one.
    signs = []
    for c in [i, j]:
        cycle = links[c]
        for k, l in enumerate(cycle):
            line = cross(U[c], sub(X[l], X[c]))
            tail = [dot(line, sub(X[a], X[c])) for a in cycle[k + 1 :]]
            head = [dot(line, sub(X[a], X[c])) for a in cycle[:k]]
            if any(t.b < 0 for t in tail):
                signs.append((c, line, -1))
            if any(t.a > 0 for t in head):
                signs.append((c, line, 1))
    cache = []
    hist = Counter()

    def reason(y, depth):
        normal = cross(axis, sub(y, X[i]))
        if any(dot(normal, U[c]).b < 0 for c in (i, j)):
            return "normal"
        for c, line, required in signs:
            d = dot(line, sub(y, X[c]))
            if d.a > 0 and required < 0 or d.b < 0 and required > 0:
                return "turn"
        tri = X[i], X[j], y

        def hit(h):
            return pierce(tri, fixed[h]) or pierce(fixed[h], tri)

        if any(hit(h) for h in cache):
            return "collision"
        if depth >= 6:
            for h in near:
                if hit(h):
                    cache.insert(0, h)
                    return "collision"

    def cover(lo, hi, sign, depth):
        y = point(lo, hi, sign)
        why = reason(y, depth)
        if why:
            hist[why] += 1
            return True
        if depth >= 36:
            return False
        cut = (lo + hi) // 2
        return cover(lo, cut, sign, depth + 1) and cover(cut, hi, sign, depth + 1)

    ok = all(cover(-S, S, s, 0) for s in (1, -1))
    return ok, hist, cache


def nearby(z, i):
    # This just removes potential witnesses. Every rejection still requires a
    # strictly certified intersection. Rows are in the full frame's face order.
    def distance(t):
        return sum((sum(z["X"][v][a] for v in t) - 3 * z["X"][i][a]) ** 2 for a in range(3))

    return [h for h, t in enumerate(z["T"]) if distance(t) < 25 * z["Q"] ** 2]


def first_moves(z, links, missing, old, chains):
    """Return the complete missing face ledger, including unexposed faces."""
    row = {j: i for i, j in enumerate(z["ids"])}
    X, U = inputs(z, S // 10**6)
    fixed = [tuple(X[v] for v in f) for f in z["T"]]
    totals = Counter()
    out = [
        [
            "disk_face",
            "a",
            "b",
            "c",
            "chain",
            "chain_position",
            "chain_length",
            "old_edges",
            "test",
            "normal_intervals",
            "turn_intervals",
            "collision_intervals",
        ]
    ]
    for number, chain in enumerate(chains, 1):
        for pos, k in enumerate(chain, 1):
            f = missing[k]
            pairs = list(zip(f, f[1:] + f[:1]))
            assert all(e not in old for e in pairs)
            shared = [(a, b) for a, b in pairs if (b, a) in old]
            hist = Counter()
            if not shared:
                reason = "not exposed"
            elif all(v in row for v in f):
                for a, b in combinations(f, 2):
                    vec = sub(X[row[a]], X[row[b]])
                    s = dot(vec, vec)
                    if s.a > S or s.b < S:
                        break
                else:
                    raise ValueError(f"unresolved fixed face {f}")
                reason = "length"
            else:
                assert len(shared) == 1
                i, j = map(row.get, shared[0])
                ok, hist, _ = test_circle(i, j, X, U, links, fixed, nearby(z, i))
                assert ok, (k, f)
                reason = "circle"
            totals[reason] += 1
            out.append(
                [
                    k,
                    *f,
                    number,
                    pos,
                    len(chain),
                    len(shared),
                    reason,
                    hist["normal"],
                    hist["turn"],
                    hist["collision"],
                ]
            )
    assert totals == {"length": 104, "circle": 40, "not exposed": 31}
    print("Frontier at component radius 1e-6", dict(totals))
    return out


def tipdata(links, i):
    f = links[i]
    a, b = f[0], f[-1]
    loose = [v for v in (a, b) if len(links[v]) == 2]
    assert len(loose) in (1, 2)
    l = loose[0]
    g = b if l == a else a
    s = next(k for k in links[l] if k != i)
    t = next(k for k in links[g] if k != i) if len(loose) == 2 else g
    assert len({i, s, t}) == 3 and all(len(links[j]) > 2 for j in [i, s, t])
    return (i, s, t), loose


def blocked(X, U, T, links, i, obstacles=()):
    """Eliminate the tips using the two possible square-root branches.
    With no obstacles the test uses only three old positions and directions."""

    (i, s, t), loose = tipdata(links, i)
    l = loose[0]
    a, b = links[i][0], links[i][-1]
    g = b if l == a else a
    free = len(loose) == 2
    tests = [tuple(f) for f in T if set(f).intersection(loose)] + [(i, b, a)]
    assert len(tests) == len(loose) + 1
    assert set().union(*map(set, tests)) == {i, s, t, *loose}
    cache = []
    if free:
        point = semicircles(i, t, X)
    part = sub(X[s], X[i])

    def ruled(lo, hi, sign, depth):
        if free:
            y = point(lo, hi, sign)
        else:
            y = X[g]
        B = sub(y, X[i])
        c = dot(part, B)
        num = one + two * c
        if num.b < 0:
            return True
        den = two * (one + c) * (one - c * c)
        if den.a > 0:
            m = add(X[i], mul(add(part, B), (two * (one + c)).inv()))
            r = mul(cross(part, B), (num * den.inv()).root())

            def rejected(p):
                at = {g: y, l: p}
                triangles = []
                for f in tests:
                    A, B, C = [at.get(k, X[k]) for k in f]
                    triangles.append((A, B, C))
                    normal = cross(sub(B, A), sub(C, A))
                    if any(dot(normal, U[k]).b < 0 for k in f if k not in loose):
                        return True
                if obstacles:

                    def hit(k, h):
                        return pierce(triangles[k], obstacles[h]) or pierce(
                            obstacles[h], triangles[k]
                        )

                    if any(hit(k, h) for k, h in cache):
                        return True
                    if depth >= 6 or not free:
                        for k in range(len(triangles) - 1, -1, -1):
                            for h in range(len(obstacles)):
                                if hit(k, h):
                                    cache.insert(0, (k, h))
                                    return True
                return False

            if rejected(add(m, r)) and rejected(sub(m, r)):
                return True
        if not free or depth >= 27:
            return False
        cut = (lo + hi) // 2
        return ruled(lo, cut, sign, depth + 1) and ruled(cut, hi, sign, depth + 1)

    return all(ruled(-S, S, sig, 0) for sig in ([1, -1] if free else [1]))


def terminal_tests(z, links, missing):
    """Free every terminal tip. Keep only collision witnesses disjoint from that set."""
    T = z["T"]
    ids = z["ids"]
    terminals = {i for i, f in enumerate(links) if len(f) == 2}
    assert len(terminals) == 122
    canonical = {orientation(t) for t in triangulation(load("before"))}

    def translate(f):
        return orientation(tuple(ids[v] for v in f))

    holes = {orientation(f) for f in missing.values()}
    sites = [i for i in range(232, 617) if len(links[i]) == 7]
    assert len(sites) == 82
    paired = set()
    diameters = []
    # Compare distances to sqrt(3) using integer lower and upper bounds.
    # The final column is a lower bound for the larger endpoint displacement.
    scale = 10**8
    limit = isqrt(3 * scale**2) + 1
    rows = [
        [
            "site",
            "anchor_s",
            "anchor_t",
            "terminal_1",
            "terminal_2",
            "distance_floor_1e-8",
            "movement_lower_1e-8",
            "triple_1e-2",
            "disjoint_1e-2",
            "triple_1e-6",
            "disjoint_1e-6",
            "all_tips_excluded",
        ]
    ]
    for i in sites:
        (_, s, t), loose = tipdata(links, i)
        assert translate((i, links[i][-1], links[i][0])) in holes
        assert all(translate(f) in canonical for f in T if set(f).intersection(loose))
        dist = 0
        lower = 0
        if len(loose) == 1:
            squared = sum((a - b) ** 2 for a, b in zip(z["X"][s], z["X"][t]))
            dist = isqrt(squared * scale**2) // z["Q"]
            if dist > limit:
                assert paired.isdisjoint({s, t})
                paired.update([s, t])
                lower = (dist - limit) // 2
                diameters.append((lower, i))
        rows.append(
            [
                i,
                ids[s],
                ids[t],
                ids[loose[0]],
                ids[loose[1]] if len(loose) == 2 else "",
                dist or "",
                lower or "",
            ]
        )
    assert len(paired) == 26 and len(diameters) == 13
    assert max(diameters) == (12778983, 447)
    print(
        "Disjoint excessive spans", len(diameters), "max lower bound in 1e-8 units", max(diameters)
    )
    for exponent, expected in [(2, (53, 53)), (6, (74, 72))]:
        X, U = inputs(z, S // 10**exponent)
        used = set()
        count = 0
        for row in rows[1:]:
            i = row[0]
            triple, _ = tipdata(links, i)
            ok = blocked(X, U, T, links, i)
            count += int(ok)
            disjoint = ok and used.isdisjoint(triple)
            if disjoint:
                used.update(triple)
            row.extend([int(ok), int(disjoint)])
            if exponent == 6:
                if not ok:
                    # A face touching ANY movable terminal is ineligible as an obstacle.
                    fixed = [
                        tuple(X[a] for a in T[j])
                        for j in nearby(z, i)
                        if terminals.isdisjoint(T[j])
                    ]
                    assert blocked(X, U, T, links, i, fixed), i
                row.append(1)
        assert (count, len(used) // 3) == expected
        print(
            f"At radius 1e-{exponent} excluded by triples alone",
            count,
            "disjoint triples",
            len(used) // 3,
        )
    print(
        "All 82 one-face gaps excluded with 122 terminal tips free and other component errors up to 1e-6"
    )
    return rows


def replay(write=False):
    z = json.loads((here / "frame.json").read_text())
    links = surface(len(z["X"]), z["T"], True)[0]
    missing, old, chains = frontier(z)
    counts = Counter(map(len, chains))
    assert counts == {1: 45, 2: 29, 3: 9, 4: 6, 5: 1, 7: 1, 9: 1}
    print(
        "Missing", len(missing), "chains", len(chains), "by length", dict(sorted(counts.items()))
    )
    for name, rows in [
        ("frontier.csv", first_moves(z, links, missing, old, chains)),
        ("anchors.csv", terminal_tests(z, links, missing)),
    ]:
        buf = io.StringIO()
        csv.writer(buf, lineterminator="\n").writerows(rows)
        if write:
            (here / name).write_text(buf.getvalue())
        else:
            assert (here / name).read_text() == buf.getvalue(), name
    print("PASS frontier checks.")


if __name__ == "__main__":
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--write", action="store_true", help="regenerate both tables")
    replay(parser.parse_args().write)
