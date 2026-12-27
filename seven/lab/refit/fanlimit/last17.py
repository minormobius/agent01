"""Displacement bounds for the 368-star and 369-star placements."""

import json
from itertools import combinations

from fans import (
    D,
    arcs,
    bars,
    circle,
    faces,
    halves,
    here,
    length,
    links,
    orientation,
    sub,
    third_balls,
)

# fans adds the Paper 22 modules to the import path.
from carry import R, bound, evaluate, sample, speed


def labels(w):
    assert len(set(w)) == len(w) == 5
    assert tuple(sorted(w[:2])) in bars and tuple(sorted(w[2:])) in faces
    return set(w)


def cuts(points, w):
    b = [points[i] for i in w]
    try:
        for d in range(5):
            u = orientation(*(b[:d] + b[d + 1 :])) * (-1) ** d * (1 if d < 2 else -1)
            if d == 0:
                side = u
            elif side != u:
                return False
    except AssertionError:
        return False
    return True


def enclose(paths, index, support, test):
    # Cover time using path one and outward bounds for the other eight.
    # Use separate paths if their spread is too large for a joint test.
    def cover(cs, limit):
        reference = cs[0]
        drift = {
            v: max(
                bound(
                    [
                        [x - y for x, y in zip(a, b, strict=True)]
                        for a, b in zip(c[index[v]], reference[index[v]], strict=True)
                    ]
                )
                for c in cs
            )
            for v in support
        }

        def visit(k, m):
            h = sample(k, m)
            b = {}
            for v, d in drift.items():
                p = reference[index[v]]
                x = tuple(x * D // (R * m ** (len(h) - 1)) for x in evaluate(p, h))
                r = (
                    (R // 10**6 + d + (speed(p) + m - 1) // m) * (D // R)
                    + 2
                    + D // 100000
                )
                b[v] = (x, r)
            if test(b):
                return 1
            if m >= limit:
                return 0
            left = visit(2 * k - 1, 2 * m)
            if not left:
                return 0
            right = visit(2 * k + 1, 2 * m)
            return left + right if right else 0

        return visit(0, 1)

    n = cover(paths, 512)
    if n:
        return n
    counts = [cover([c], 8192) for c in paths]
    assert all(counts)
    return sum(counts)


def single(paths, index, i, witnesses):
    (j,) = links[i] - index.keys()
    l, r = sorted(links[j] - {i})
    assert links[j] == {i, l, r} and {l, r} <= links[i] & index.keys()
    support = {i, l, r}
    assert len(witnesses) in (0, 2)
    for w in witnesses:
        assert j in w
        support.update(labels(w) - {j})

    def test(b):
        try:
            roots = third_balls(b[i], [b[l]], [b[r]])
        except AssertionError:
            return False
        if not witnesses:
            return roots is None
        if roots is None:
            return True
        return all(cuts(b | {j: p}, w) for p, w in zip(roots, witnesses, strict=True))

    return support, enclose(paths, index, support, test)


def shared(paths, index, rows):
    # Free R657 completely. Its center must lie on the common unit circle.
    assert {247, 403} <= links[657] & links[90] and 403 in links[247]
    support = {247, 403, 90, 658, 1066}
    neighbors = [(247, 1068, 658), (403, 1067, 1066)]
    for i, j, l in neighbors:
        assert links[j] == {i, 657, l} and l in links[i]
    for v, candidates in rows.items():
        assert v in (657, 1067, 1068)
        for w in candidates:
            assert v in w
            s = labels(w) - {v, 657}
            assert s <= index.keys()
            support.update(s)
    assert 657 not in support

    def test(b):
        control = circle(b[247], b[403], b[90])

        def visit(arc, d):
            points = [control(z)[0] for z in arc]
            center = points[1][0]
            b[657] = center, max(length(sub(p, center)) + r for p, r in points)
            if any(cuts(b, w) for w in rows[657]):
                return True
            for i, j, l in neighbors:
                try:
                    roots = third_balls(b[i], points, [b[l]])
                except AssertionError:
                    continue
                if roots is None:
                    return True
                if all(any(cuts(b | {j: p}, w) for w in rows[j]) for p in roots):
                    return True
            return d < 8 and all(visit(child, d + 1) for child in halves(arc))

        return all(visit(a, 0) for a in arcs)

    return support, enclose(paths, index, support, test)


def check(paths, index, base, groups, compatible, *, closed326=False):
    assert D % R == 0 and R % 10**6 == 0 and len(paths) == 9
    data = json.loads((here / "locks.json").read_text())
    rows = {int(i): w for i, w in data["singles"].items()}
    if closed326:
        del rows[326]
        rows[469] = [[287, 763, 469, 1240, 764], [72, 199, 469, 1239, 1240]]
    count = 16 if closed326 else 17
    assert set(rows) == {i for i in range(232, 617) if not links[i] <= index.keys()}
    assert len(rows) == count and {i for i, w in rows.items() if not w} == {
        326,
        450,
        483,
        562,
        582,
    } - ({326} if closed326 else set())
    g = {}
    for i, w in rows.items():
        g[i], n = single(paths, index, i, w)
        print("R", i, "intervals", n, "support", sorted(g[i]), flush=True)
    # The only overlap between single-gap supports is R657.
    for i, j in combinations(rows, 2):
        assert g[i] & g[j] == ({657} if {i, j} == {247, 403} else set())
    extra, n = shared(paths, index, {int(i): w for i, w in data["circle"].items()})
    assert all(extra.isdisjoint(g[i]) for i in rows.keys() - {247, 403})
    print("Free R657, intervals", n, "support", sorted(extra))
    print(f"At least {count} displacements above 0.00001 throughout all nine motions.")
    regions = catalogue(paths, base, groups, compatible, rows, g, extra)
    long_chords(paths, base, index, groups)
    return rows, g, regions


def catalogue(paths, base, groups, compatible, rows, g, extra):
    """Tile the lower bound by disjoint supports, conditional on patch choices."""
    from fans import norm2

    owner = {v: i for i, group in enumerate(groups) for v in group["variants"][-1]}
    affected = {2: 404, 4: 254, 8: 467, 15: 344, 17: 581}
    for i, v in affected.items():
        assert groups[i]["gains"] == [[], [v]]
    assert not compatible((4, 1), (2, 0))

    # Recheck the earlier slot maps on the differing supports.
    earlier = {
        403: [[401, 402, 403, 1066, 1067], [150, 151, 403, 1067, 657]],
        415: rows[415],
        467: [[759, 1233, 467, 1234, 760], [1233, 1234, 471, 766, 1244]],
        468: [[286, 761, 468, 1236, 1237], [758, 466, 468, 1237, 762]],
        560: [[34, 9, 560, 1477, 1478], [1477, 1478, 343, 910, 560]],
        561: [[2, 17, 561, 1480, 1481], [1480, 1481, 344, 912, 561]],
        562: [],
        582: [],
    }
    old = {i: single(paths, base, i, w)[0] for i, w in earlier.items()}

    # Two equilateral triangles meeting on the edge 254--1099 put their
    # opposite vertices on a circle of diameter sqrt(3) in every completion.
    old[254] = {676, 677}
    assert all(tuple(sorted((254, 1099, i))) in faces for i in old[254])
    assert 17321**2 > 3 * 10000**2

    def apart(b):
        distance2 = norm2(sub(b[676][0], b[677][0]))
        return distance2 > (17321 * D // 10000 + b[676][1] + b[677][1]) ** 2

    assert enclose(paths, base, old[254], apart)

    def disjoint(sets):
        assert all(a.isdisjoint(b) for a, b in combinations(sets, 2))
        return set().union(*sets)

    def independent(sets, allowed):
        region = disjoint(sets)
        assert {owner[v] for v in region if v in owner} <= allowed
        return region

    constant = rows.keys() - {247, 403, 415, 468, 560, 561, 562, 582}
    assert len(constant) == len(rows) - 8
    regions = [independent([g[i] for i in constant], set())]

    # If R254 closes then R404 must also close. Otherwise the replacement
    # supports avoid both versions of the R404 patch.
    two = g[247] | g[403] | extra
    on = independent([two, g[415]], {2, 4})
    off = independent([old[i] for i in (254, 403, 415)], {4})
    regions.append(on | off)
    # When a later R404 level replaces the R247/R403 tests, only these
    # sites are free of the retained R254 and R415 tests in both cases.
    only_off = {4: off - on, 2: (two | old[403]) - g[415] - old[415] - old[254]}
    for patch, sites in [(8, [468]), (15, [560, 561, 562]), (17, [582])]:
        on = independent([g[i] for i in sites], {patch})
        off = independent(
            [old[i] for i in sites + ([467] if patch == 8 else [])], {patch}
        )
        only_off[patch] = off - on
        regions.append(on | off)
    region = disjoint(regions)
    print(
        f"All choices require at least {len(constant)} + 3 + 1 + 3 + 1 = {len(rows)} changes, or {len(rows) + 1} if R467 stays open."
    )
    return (region, only_off)


def long_chords(paths, base, final, groups):
    """Lower bounds on the larger endpoint displacement in edge units."""
    from math import isqrt

    from ripple import separation

    owner = {v: i for i, g in enumerate(groups) for v in g["variants"][-1]}
    pairs = set()
    for i, a, b, units in [
        (326, 864, 865, 13324),
        (450, 733, 1189, 8761),
        (483, 786, 1275, 8148),
        (562, 914, 1482, 4221),
        (582, 945, 1535, 6581),
    ]:
        if i == 326 and links[i] <= final.keys():
            continue
        (j,) = links[i] - final.keys()
        assert all(tuple(sorted((i, j, v))) in faces for v in (a, b))
        assert a in base and b in base and not pairs & {a, b}
        pairs.update((a, b))
        # In a hybrid the pair must come entirely from the earlier or
        # entirely from the later map. This check excludes mixed endpoints.
        colors = {owner[v] for v in (a, b) if v in owner}
        assert len(colors) <= 1 and all(len(groups[t]["variants"]) == 2 for t in colors)
        lo = min(separation(c[m[a]], c[m[b]])[0] for m in (base, final) for c in paths)
        assert lo - 2 * (R // 10**6) > isqrt(3 * R**2) + 1 + 2 * units * (R // 100000)
        print("R", i, "either endpoint", a, b, "moves more than", units, "/ 100000")
