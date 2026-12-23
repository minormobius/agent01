"""Verify the growth witness and retest the remaining one-face gaps."""

from collections import Counter
from math import isqrt
from growth import frames, changes
from sweep import cover
from stages import load, surface, prefix, stable_faces
from audit import edges, geometric_exclusions
from verify import check_surface, check_geometry, span, triangulation
from band import orientation
from frontier import S, inputs, tipdata, blocked, nearby, test_circle
from seal import add, sub, mul, dot, cross, one, two


def winding_523(X, U, links, terminals):
    # Test the two possible locations of 1974 using the fan across the new edge.
    i, s, t, l = 523, 1946, 320, 1974
    assert tipdata(links, i) == ((i, s, t), [l])
    assert links[i][0] == l and links[i][-1] == t
    assert links[t][:5] == [523, 118, 195, 522, 818]
    assert terminals.isdisjoint({i, s, t, 118, 522})
    A, B = sub(X[s], X[i]), sub(X[t], X[i])
    c = dot(A, B)
    num, den = one + two * c, two * (one + c) * (one - c * c)
    assert num.a > 0 and den.a > 0
    M = add(X[i], mul(add(A, B), (two * (one + c)).inv()))
    R = mul(cross(A, B), (num * den.inv()).root())
    for sign, p in [(-1, sub(M, R)), (1, add(M, R))]:
        line = cross(U[t], sub(p, X[t]))

        def side(v):
            return dot(line, sub(X[v], X[t]))

        if sign == -1:
            assert side(i).b < 0
        else:
            assert side(118).b < 0 and side(522).a > 0
    print("523 at 320: negative corner on minus branch, second turn on plus branch")


def gaps(z, links):
    X, U = inputs(z, S // 10**6)
    tips = {j for j, f in enumerate(links) if len(f) == 2}
    disk = {orientation(t) for t in triangulation(load("before"))}
    present = {orientation(t) for t in stable_faces(z)}
    counts = Counter()
    pairs = {}
    used = set()
    lengths = []
    for i in range(232, 617):
        f = links[i]
        if len(f) != 7:
            continue
        assert orientation((i, z["ids"][f[-1]], z["ids"][f[0]])) in disk - present
        (_, s, t), loose = tipdata(links, i)
        d = span(z["X"], z["Q"], f[0], f[-1])
        lengths.append((abs(d - 10**8), i, d))
        if len(loose) == 1:
            excess = span(z["X"], z["Q"], s, t) - isqrt(3 * 10**16) - 1
            if excess > 0:
                assert used.isdisjoint({s, t})
                used.update((s, t))
                pairs[i] = excess // 2
        if blocked(X, U, z["T"], links, i):
            counts["anchors"] += 1
            continue
        fixed = [
            tuple(X[v] for v in z["T"][k]) for k in nearby(z, i) if tips.isdisjoint(z["T"][k])
        ]
        if blocked(X, U, z["T"], links, i, fixed):
            counts["intersection"] += 1
        else:
            assert i == 523, i
            winding_523(X, U, links, tips)
            counts["turn"] += 1
    assert len(tips) == 103 and len(lengths) == 67 and len(pairs) == 11
    assert counts == {"anchors": 59, "intersection": 7, "turn": 1}
    assert min(lengths)[1:] == (403, 101090378)
    print("Disjoint pairs, lower bounds in hundred-millionths", pairs)
    print("Nearest gap (error, site, length) in hundred-millionths", min(lengths))
    print(
        "At radius 1e-6 with",
        len(tips),
        "terminal tips released,",
        len(lengths),
        "excluded",
        dict(counts),
    )


def frontier(z, links):
    """Test exposed triangles, now keeping all previously placed vertices close."""
    X, U = inputs(z, S // 10**6)
    ids = {j: v for v, j in enumerate(z["ids"])}
    faces = stable_faces(z)
    placed = {orientation(t) for t in faces}
    old = {(a, b) for t in faces for a, b in zip(t, t[1:] + t[:1])}
    fixed = [tuple(X[k] for k in t) for t in z["T"]]
    counts = Counter()
    for f in triangulation(load("before")):
        if orientation(f) in placed:
            continue
        directed = list(zip(f, f[1:] + f[:1]))
        assert old.isdisjoint(directed)
        shared = [(ids[a], ids[b]) for a, b in directed if (b, a) in old]

        def wrong_length(a, b):
            v = sub(X[ids[a]], X[ids[b]])
            sq = dot(v, v)
            return sq.a > S or sq.b < S

        if any(wrong_length(a, b) for a, b in directed if a in ids and b in ids):
            counts["length" if shared else "unexposed length"] += 1
        elif not shared:
            counts["unexposed"] += 1
        else:
            assert len(shared) == 1 and sum(v in ids for v in f) == 2
            ((i, j),) = shared
            ok, _, _ = test_circle(i, j, X, U, links, fixed, nearby(z, i))
            assert ok, f
            counts["circle"] += 1
    assert sum(counts.values()) == 2240 + 635 - len(faces)
    assert counts == {"length": 88, "circle": 39, "unexposed": 13, "unexposed length": 15}
    print("Frontier with all vertices constrained at radius 1e-6", dict(counts))


def replay():
    old, z = frames()
    delta = changes(old, z)
    ids, before = prefix(stable_faces(old))
    assert len(before) == 251 and ids == set(old["ids"])
    print("Added oriented triangles in stable IDs", stable_faces(z)[2700:])
    print("Newly closed", sorted(delta))
    fresh = sorted(set(z["ids"]) - ids)
    assert fresh == [1976, 2012, 2013]
    chain = [f for f in stable_faces(z)[2700:] if 409 in f]
    assert chain == [(250, 1947, 409), (409, 1947, 2012), (409, 2012, 2013), (409, 2013, 1976)]
    print("Fresh vertices", fresh, "faces at 409", chain)
    for i, d in sorted(delta.items()):
        if d["lower"]:
            print(
                i,
                "anchors",
                d["anchors"],
                "spans",
                d["spans"],
                "lower",
                d["lower"],
                "moves",
                d["motions"],
                "in hundred-millionths",
            )
    T, E, fans, rim, seen = check_surface(z, load("before"))
    n = len(fans)
    assert (n, len(E), len(T), len(seen), n - len(rim)) == (2084, 4872, 2720, 2085, 500)
    assert len(delta) == 17 and {i for i, d in delta.items() if d["lower"]} == {323, 346}
    after = {i for i in range(232, 617) if len(fans[i]) == 8}
    assert before <= after and after - before == set(delta)
    cleared = sorted(set(geometric_exclusions(load("before"))) & after)
    assert cleared == [241, 270, 283, 297, 298, 340, 345, 346, 360, 370]
    print("Former geometric exclusions now closed", cleared)
    # A permutation changes the tie-break in the peel. Preserve the measured star.
    order = list(range(8)) + list(range(n - 1, 7, -1))
    assert all(order[order[i]] == i for i in range(n))
    faces = [tuple(order[i] for i in t) for t in T]
    points = {k: [z[k][i] for i in order] for k in ("X", "V")}
    rays = surface(n, faces, True)[0]
    print("Geometry tie-break uses descending vertex IDs after the central star")
    h = check_geometry(dict(Q=z["Q"], **points), faces, edges(faces), rays)
    assert h * 10**8 > 572 * z["Q"] ** 2
    frontier(z, fans)
    gaps(z, fans)
    _, obstacles, arcs = cover(z)
    counts = Counter(k for a, b, k in arcs)
    assert counts == {0: 7, 1: 19, 2: 18, 3: 10}
    print("409 sweep at radius 1e-3 using direction 410 and obstacles", obstacles)
    print(
        len(arcs),
        "closed intervals, reversed at 410 then collisions in order",
        [counts[j] for j in range(4)],
    )
    print("PASS growth checks.")


if __name__ == "__main__":
    replay()
