"""Test the proposed obstructions on each trajectory and every relevant selection."""

from collections import Counter
from itertools import combinations
from lift import setup, paths, done
from covers import size, D, solve, arc, adj, tri, norm, sub
from motions import read, R, speed
from gaps import midpoint
from contacts import signs
from catalogue import split, projections


def checkrow(row, j):
    a, b, *t = row
    assert j in row and len(set(row)) == len(row) == 5 and a in adj[b] and tuple(sorted(t)) in tri
    return set(row) - {j}


def crosses(B, row):
    s = signs([B[i] for i in row])
    return 0 not in s and len(set(s)) == 1


def check_time(C, M, support, check):
    assert support <= M.keys() and D % R == 0
    cells = depth = 0
    for c in C:
        data = {v: (c[M[v]], speed(c[M[v]])) for v in support}
        todo = [(0, 1)]
        while todo:
            k, m = todo.pop()
            B = {
                v: (
                    tuple(x * (D // R) for x in midpoint(p, k, m)),
                    (11 * R // 10**6 + 3 + vel // m) * (D // R),
                )
                for v, (p, vel) in data.items()
            }
            if check(B):
                cells += 1
                depth = max(depth, m)
            else:
                assert m < 16384, (support, k, m)
                todo.extend([(2 * k + d, 2 * m) for d in [-1, 1]])
    print("time intervals and denominator", cells, depth)
    return support


def single(C, M, i, w):
    (j,) = adj[i] - M.keys()
    a, b = sorted(adj[j] - {i})
    assert adj[j] == {i, a, b} and {a, b} <= adj[i] and len(w) in (0, 2)
    support = {i, a, b}.union(*(checkrow(r, j) for r in w))

    def check(B):
        try:
            points = solve(B[i], [B[a]], [B[b]])
        except AssertionError:
            return False
        return points is None or (
            len(w) == 2 and all(crosses(B | {j: p}, r) for p, r in zip(points, w, strict=True))
        )

    print(i, end=" ")
    return check_time(C, M, support, check)


def circle(C, M, W):
    assert {247, 403} <= adj[657] & adj[90] and 247 in adj[403]
    sides = [(403, 1067, 1066), (247, 1068, 658)]
    support = {247, 403, 90, 658, 1066}
    for i, j, a in sides:
        assert adj[j] == {i, a, 657} and a in adj[i] and j not in M
    for j, ws in W.items():
        for w in ws:
            support |= checkrow(w, j) - {657}
    assert 657 not in support
    count = Counter()

    def check(B):
        controls = arc(B[247], B[403], B[90])
        todo = [(q, 0, 1) for q in range(4)]
        leaves = Counter()
        while todo:
            q, h, m = todo.pop()
            P = [ball for ball, _ in controls((q, h, m))]
            u = P[1][0]
            X = B | {657: (u, max(size(sub(p, u)) + r for p, r in P))}
            if any(crosses(X, w) for w in W[657]):
                leaves[657] += 1
                continue
            for i, j, a in sides:
                try:
                    roots = solve(B[i], P, [B[a]])
                except AssertionError:
                    continue
                if roots is None or all(any(crosses(X | {j: p}, w) for w in W[j]) for p in roots):
                    leaves[j] += 1
                    break
            else:
                if m >= 256:
                    return False
                todo.extend([(q, 2 * h + d, 2 * m) for d in (0, 1)])
        count.update(leaves)
        return True

    print("circle", end=" ")
    check_time(C, M, support, check)
    print("certified angular leaves by obstruction", sorted(count.items()))
    return support


def main():
    H = setup()[0]
    L, F = H[0], H[-1]
    C = paths()
    d = read("locks")
    W = {int(k): w for k, w in d["singles"].items()}
    assert len(W) == 17 and W.keys() == set(range(232, 617)) - done(F)
    last = {i: single(C, F, i, w) for i, w in W.items()}
    pairs = [
        (i, j, sorted(last[i] & last[j]))
        for i, j in combinations(sorted(W), 2)
        if last[i] & last[j]
    ]
    assert pairs == [(247, 403, [657])]
    print("overlap", pairs)
    extra = circle(C, F, {int(k): w for k, w in d["circle"].items()})
    bundle = extra | last[247] | last[403]
    assert all(not bundle & last[i] for i in W.keys() - {247, 403})
    # Alternative witnesses from the addendum, still tested as data
    early = {
        403: [[401, 402, 403, 1066, 1067], [150, 151, 403, 1067, 657]],
        415: W[415],
        467: [[759, 1233, 467, 1234, 760], [1233, 1234, 471, 766, 1244]],
        468: [[286, 761, 468, 1236, 1237], [758, 466, 468, 1237, 762]],
        560: [[34, 9, 560, 1477, 1478], [1477, 1478, 343, 910, 560]],
        561: [[2, 17, 561, 1480, 1481], [1480, 1481, 344, 912, 561]],
        562: [],
        582: [],
    }
    first = {i: single(C, L, i, w) for i, w in early.items()}
    assert all((254, v, 1099) in tri for v in (676, 677)) and 17321**2 > 3 * 10**8

    def apart(B):
        (x, u), (y, v) = B[676], B[677]
        return norm(sub(x, y)) > (17321 * D // 10000 + u + v) ** 2

    print("chord", end=" ")
    first[254] = check_time(C, L, {676, 677}, apart)
    choices, owner = split(H)
    keys = {2: 404, 4: 254, 8: 467, 15: 344, 17: 581}
    for j, i in keys.items():
        assert [done(L | p) - done(L) for p in choices[j]] == [set(), {i}]
    costs = Counter()
    for pick in projections(choices, keys):
        regions = [(F, last[i], 1) for i in W.keys() - {247, 403, 415, 468, 560, 561, 562, 582}]
        if pick[4]:
            assert pick[2]
            regions.extend([(F, bundle, 2), (F, last[415], 1)])
        else:
            regions.extend((L, first[i], 1) for i in (254, 403, 415))
        for j, labels in [(8, [468]), (15, [560, 561, 562]), (17, [582])]:
            if pick[j]:
                regions.extend((F, last[i], 1) for i in labels)
            else:
                regions.extend((L, first[i], 1) for i in labels + ([467] if j == 8 else []))
        seen = set()
        cost = 0
        for M, region, k in regions:
            assert seen.isdisjoint(region)
            seen |= region
            for v in region:
                if v in owner:
                    j = owner[v]
                    assert j in pick and choices[j][pick[j]][v] == M[v]
                else:
                    assert L[v] == F[v]
            cost += k
        assert cost == 18 - pick[8]
        costs[cost] += 1
    assert costs == {17: 12, 18: 12}
    print("disjoint lower bounds and numbers of patterns", sorted(costs.items()))


if __name__ == "__main__":
    main()
