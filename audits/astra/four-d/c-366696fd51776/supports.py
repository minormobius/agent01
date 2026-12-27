"""Replay obstruction supports for every local selection using its actual slot map."""

from collections import Counter
from itertools import combinations
from extend import extend, read, done
from lift import paths
from disks import maps, install, projections, chord
from catalogue import cuts
from covers import adj, tri, D, R, sub, norm
from repairs import single, circle, check_time


def check(H, C, G, blocks):
    F = H[4]
    first, owner = maps(H[-1], G)
    waves = len(H) == 7
    assert waves == (len(G[8]) == 4)
    data = read("locks")
    W = {int(i): w for i, w in data["singles"].items() if int(i) != 326}
    W[469] = [[287, 763, 469, 1240, 764], [72, 199, 469, 1239, 1240]]
    assert len(W) == 16 and W.keys() == set(range(232, 617)) - done(F)
    assert W.keys() - ({450, 468} if waves else set()) == set(range(232, 617)) - done(H[-1])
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
    if waves:
        for i in (560, 561, 562):
            verified = single(C, H[-1], i, W[i])
            assert verified == normal[i]
            print("new slots", i, sorted(verified))
    fixed = W.keys() - {247, 403, 415, 450, 468, 560, 561, 562, 582}
    assert len(fixed) == 7
    # Keep only choices on which a charged slot or an optional closure depends.
    relevant = {2, 4, 8, 15, 17} | ({20} if waves else set())
    histogram = Counter()
    chords = {}
    for pick in projections(G, relevant, blocks):
        selected = first.copy()
        for j, level in pick.items():
            selected.update(G[j][level])
        completed = done(selected)
        # No other group can change the presence of a conditional parent.
        for v in (254, 450, 467, 468):
            assert all(owner[i] in relevant for i in (adj[v] & H[-1].keys()) - first.keys())
        charges = [(F, normal[i], 1) for i in fixed]
        if 254 in completed:
            assert 404 in completed
            charges.extend([(F, bundle, 2), (F, normal[415], 1)])
        else:
            charges.extend((first, early[i], 1) for i in (254, 403, 415))
        if 450 not in completed:
            charges.append((F, normal[450], 1))
        if 467 not in completed:
            assert 468 not in completed
            charges.extend((first, early[i], 1) for i in (467, 468))
        elif 468 not in completed:
            charges.append((F, normal[468], 1))
        for i in (560, 561, 562):
            level = pick[15]
            charges.append(
                (first, early[i], 1) if not level else (F if level == 1 else H[-1], normal[i], 1)
            )
        charges.append((F, normal[582], 1) if pick[17] else (first, early[582], 1))
        paid = set()
        total = 0
        for M, region, weight in charges:
            assert not region & paid
            paid |= region
            assert all(owner[v] in relevant for v in region & owner.keys())
            assert all(selected[v] == M[v] for v in region)
            total += weight
        assert total == 14 + len({450, 467, 468} - completed)
        histogram[total] += 1
        for i, a, b, units in [
            (450, 733, 1189, 8761),
            (483, 786, 1275, 8148),
            (562, 914, 1482, 4221),
            (582, 945, 1535, 6581),
        ]:
            if i in completed:
                continue
            assert all(v not in owner or owner[v] in relevant for v in (a, b))
            (j,) = adj[i] - selected.keys()
            assert all(tuple(sorted((i, j, v))) in tri for v in (a, b))
            key = i, selected[a], selected[b]
            if key not in chords:
                chords[key] = chord(C, *key[1:])
            if i == 562 and pick[15] == 2:
                units = 4897
            assert chords[key] > units * R // 100000, (key, units, chords[key])
    assert sum(histogram.values()) == (168 if waves else 24)
    print("support patterns", sorted(histogram.items()))
    print("chord lower bounds in 1e-18", sorted(chords.items()))


if __name__ == "__main__":
    H = extend()[0]
    check(H, paths(), install(H), cuts)
