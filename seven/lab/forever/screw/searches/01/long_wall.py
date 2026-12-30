"""The obstruction from 112 to 94 and remaining rim windows on long_rim65."""

import argparse
from collections import Counter
from itertools import product

from long_free import (
    I,
    one,
    rat,
    half,
    add,
    sub,
    dot,
    cross,
    scale,
    strict,
    scale_det,
    volumes,
    hull,
    base_faces,
    faces,
    rows,
    fans,
    here,
    verify,
    checked,
)
from long_28 import control
from long_edge import key
from long_foldpair import windows, det, load, boundary, run as earlier
from long_link_replay import inner

source = here / "long_rim65.json"
arc = (-1, 156, 182)


def fold(point, A, B):
    """Strict signs for the three crossing cases in long_wall.md."""
    C = (112, 0)
    o = point(C)

    def old(i):
        return sub(point((i, 0)), o)

    t = old(113)
    z = old(39)
    assert rows[146] == [(57, 0), C]
    m = scale(old(57), half)
    g = cross(sub(o, point((57, 0))), sub(z, m))
    s = I(0, rat(4, 256).hi)
    J = sub(scale(g, one - s), scale(sub(z, m), s))
    U, W = [hull([a for a, w in h.U]) for h in [A, B]]
    X = hull(A.X)
    Y = hull(B.X)
    L = add(t, X)

    def pos(*values):
        assert min(q.lo for q in values) > 0

    pos(dot(t, L), dot(J, t), det(J, t, z), det(J, X, z))
    pos(det(U, cross(t, U), L), det(U, cross(t, z), L))
    pos(det(U, W, t), -det(U, X, W))
    pos(-det(Y, W, t), -det(X, Y, W), det(U, cross(W, t), L), det(U, cross(Y, t), L))


def verify_wall(point, r, extra):
    O = point((94, 0))
    F = (112, 201, 113)
    obs = [
        (point((112, 0)), add(O, u), point((113, 0)))
        for u, _ in control(point, 201, (39, 0), *arc, 8, O)
    ]
    pairs = [(163, 277), (277, 278), (183, 278), (74, 163), (60, 183)]
    assert fans[94] == [163, 183, 277, 278]
    assert rows[163] == [(74, 0), (94, 0)] and rows[183] == [(94, 0), (60, 0)]
    for a, b in pairs:
        assert any(set(f) == {(94, 0), (a, 0), (b, 0)} for f in faces)
    counts = Counter()
    stream = iter(extra)

    def check(A, B):
        i, *data = next(stream)
        assert 0 <= i < len(pairs)
        lab = (94, *pairs[i])
        assert not set(F) & set(lab)
        U = [a for a, w in A.U]
        W = [b for b, w in B.U]
        M, N = [(U, A.X), (A.X, B.X), (W, B.X), ([A.a], U), ([B.a], W)][i]

        def test(j, weak=None):
            assert 0 <= j <= 5

            def vals(f, m, n):
                g = O, add(O, m), add(O, n)
                return [
                    scale_det(*v) for k, v in enumerate(volumes(f, g, j)) if k != weak
                ]

            # Testing the interval hulls first is sufficient when strict.
            # Otherwise exploit separate affinity in all three moving tips.
            terms = [z for f in obs for z in vals(f, hull(M), hull(N))]
            if not strict(terms):
                terms = [z for f, m, n in product(obs, M, N) for z in vals(f, m, n)]
                assert strict(terms)
            if weak is not None:
                assert 2 <= weak <= 4
                ids, k = key(volumes(F, lab, j)[weak])
                return ids, k if terms[0].lo > 0 else -k

        if len(data) == 1:
            test(data[0])
            counts["single"] += 1
        else:
            j, t, k, u = data
            ids, sg = test(j, t)
            assert test(k, u) == (ids, -sg)
            counts["double"] += 1

    result = verify(94, point, r, remote=check)
    assert next(stream, None) is None
    assert counts == {"single": 494, "double": 118}
    print("94", result, counts)
    return result


def exclude(data):
    # Labels of the old and new link edges used in fold().
    assert fans[112] == [146, 201, 313, 314]
    assert rows[201] == [(112, 0), (113, 0)]
    link = [57, 146, 313, 314, 201, 113, 39]
    for a, b in zip(link, link[1:] + link[:1]):
        check = base_faces if a in (113, 39) else faces
        assert any(set(f) == {(112, 0), (a, 0), (b, 0)} for f in check)
    cert = data["112"]
    first, second = [side[0] for side in cert[0]]
    assert first[0] == second[0] == [39, 0]
    assert len(first) == len(second) == 3 and first[2] == [[1, 0, 4]]
    _, point = inner(source, 10**9)
    left = verify(112, point, cert, {201: [arc]}, remote=lambda A, B: fold(point, A, B))
    assert left[2]["remote"] == 36
    print("112", left)
    _, point = inner(source, 10**12)
    right = verify_wall(point, data["94"], data["cuts"])
    terminal = [a * b + counts["split"] for a, b, counts in (left, right)]
    assert terminal == [403, 3104]
    print("incompatible", 112, 94, "terminal", terminal)


def classify(extra):
    cap = load("capacity65")
    parent = load("rim65")
    allowed = boundary.keys() - set(map(int, cap["negative"]))
    forbidden = [{71, 58}, {112, 94}]
    assert len(allowed) == 75 and not forbidden[0] & forbidden[1]
    assert all(p <= allowed for p in forbidden)
    print("simultaneous bounds", len(parent["extra"]), len(allowed) - len(forbidden))
    # The parent and earlier compressed choices are checked by --full.
    groups = [parent["extra"]] + [
        g for g, _ in cap["positive"] + cap["pairs"] + load("foldpair")["witness"]
    ]
    parent.pop("wings")
    for group, choices in extra:
        assert group == sorted(set(group)) and set(group) <= allowed
        checked(dict(parent, extra=group, choices=parent["choices"][:143] + choices))
        groups.append(group)
    # Every allowed start stays at the same index since 55 is forbidden.
    assert [(i, k) for i, (_, k) in boundary.items() if k] == [
        (55, -2)
    ] and 55 not in allowed
    by_width = []
    for n in range(1, 12):
        lower = set.union(*(windows(g, n) for g in groups))
        upper = windows(allowed, n)
        for a in list(upper):
            g = set()
            b = a
            for _ in range(n):
                g.add(b)
                b = boundary[b][0]
            if any(pair <= g for pair in forbidden):
                upper.remove(a)
        assert lower <= upper
        print(
            "length",
            n,
            "realized",
            len(lower),
            "excluded",
            89 - len(upper),
            "open",
            sorted(upper - lower),
        )
        if lower == upper:
            by_width.append(len(lower))
    assert by_width[:9] == [75, 66, 58, 52, 46, 44, 41, 39, 37]


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument(
        "--full",
        action="store_true",
        help="also replay all the prior individual, pair and run proofs used for the counts",
    )
    if ap.parse_args().full:
        earlier()
    data = load("wall")
    exclude(data)
    classify(data["extra"])
