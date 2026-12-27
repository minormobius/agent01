"""Verify disjoint forced changes on the actual slots, projected across all relevant levels."""

import sys
from extended import build, paths
from families import first_map, split, change
from collections import Counter
from itertools import combinations
from extend import read, done

from disks import projections, chord

from covers import adj, tri, D, R, sub, norm
from repairs import single, circle, check_time


def check(H, C, G, blocks, n):
    F = H[369]
    first, owner = first_map(H[n], G)

    data = read("locks")
    W = {int(i): w for i, w in data["singles"].items() if int(i) != 326}
    W[469] = [[287, 763, 469, 1240, 764], [72, 199, 469, 1239, 1240]]
    assert len(W) == 16 and W.keys() == set(range(232, 617)) - done(F)

    normal = {i: single(C, F, i, w) for i, w in W.items()}
    assert [
        (i, j, normal[i] & normal[j])
        for i, j in combinations(sorted(W), 2)
        if normal[i] & normal[j]
    ] == [(247, 403, {657})]
    extra = circle(C, F, {int(i): w for i, w in data["circle"].items()})
    bundle = normal[247] | normal[403] | extra
    assert 657 not in extra and all(not bundle & normal[i] for i in W.keys() - {247, 403})
    older = {
        403: [[401, 402, 403, 1066, 1067], [150, 151, 403, 1067, 657]],
        415: W[415],
        467: [[759, 1233, 467, 1234, 760], [1233, 1234, 471, 766, 1244]],
        468: [[286, 761, 468, 1236, 1237], [758, 466, 468, 1237, 762]],
        560: [[34, 9, 560, 1477, 1478], [1477, 1478, 343, 910, 560]],
        561: [[2, 17, 561, 1480, 1481], [1480, 1481, 344, 912, 561]],
        562: [],
        582: [],
    }
    early = {i: single(C, first, i, w) for i, w in older.items()}
    assert all((254, v, 1099) in tri for v in (676, 677)) and 17321**2 > 3 * 10**8

    def apart(B):
        (x, u), (y, v) = B[676], B[677]
        return norm(sub(x, y)) > (17321 * D // 10000 + u + v) ** 2

    early[254] = check_time(C, first, {676, 677}, apart)
    for k, V in [(371, (560, 561, 562)), (373, (561, 562)), (375, (483, 565))]:
        if k > n:
            continue
        for i in V:
            assert single(C, H[k], i, W[i]) == normal[i]
            print("rechecked", k, i, sorted(normal[i]))
    remote = change(H, 372, 373)
    print(
        "R415 intersection with off supports",
        [(i, sorted(r & remote)) for i, r in early.items() if r & remote],
    )
    assert not remote & (bundle | set.union(*(s for i, s in normal.items() if i != 415)))
    assert not remote & set.union(*(s for i, s in early.items() if i not in (254, 403, 415)))
    keep = {295, 534, 535}
    if n == 373:
        keep |= {469, 566}
    relevant = {2, 4, 8, 15, 16, 17, 20}
    optional = {450, 467, 468, 560}
    hist = Counter()
    for pick in projections(G, relevant, blocks):
        selected = first.copy()
        for j, k in pick.items():
            selected.update(G[j][k])
        completed = done(selected)
        for v in optional | {254, 404}:
            assert all(owner[i] in relevant for i in (adj[v] & H[n].keys()) - first.keys())
        assert pick[4] < 2 or {254, 404} <= completed
        charges = [(F, normal[i], 1) for i in keep]
        if n != 377:
            if 254 in completed:
                assert 404 in completed
                charges.append((F, bundle, 2))
            else:
                charges.extend((first, early[i], 1) for i in (254, 403))
        if 450 not in completed:
            charges.append((F, normal[450], 1))
        if 467 not in completed:
            assert 468 not in completed
            charges.extend((first, early[i], 1) for i in (467, 468))
        elif 468 not in completed:
            charges.append((F, normal[468], 1))
        for i in (560, 561, 562):
            if i in completed:
                assert i == 560
                continue
            k = pick[15]
            charges.append(
                (first, early[i], 1) if k == 0 else (H[[0, 369, 371, 373][k]], normal[i], 1)
            )
        charges.append((F, normal[582], 1) if pick[17] else (first, early[582], 1))
        charges.append((H[375] if pick[8] >= 4 else F, normal[483], 1))
        charges.append((H[375] if pick[16] >= 3 else F, normal[565], 1))
        used = set()
        total = 0
        for M, sites, w in charges:
            assert not sites & used
            assert all(owner[i] in relevant for i in sites & owner.keys())
            assert all(selected[i] == M[i] for i in sites), (pick, sites)
            used.update(sites)
            total += w
        assert total == 385 - n + len(optional - completed)
        hist[total] += 1
    print(n, "projected patterns", sorted(hist.items()))
    for i, a, b, k in [(483, 786, 1275, 6274), (562, 914, 1482, 3904), (582, 945, 1535, 10279)]:
        M = H[n]
        (tip,) = adj[i] - M.keys()
        assert adj[tip] == normal[i] == {i, a, b}
        h = chord(C, M[a], M[b])
        assert h > k * (R // 100000)
        print("chord", n, i, h)


if __name__ == "__main__":
    H, *_ = build()
    C = paths()
    for n in [373] if int(sys.argv[3]) == 373 else [375, 377]:
        check(H, C, *split(H, n), n)
