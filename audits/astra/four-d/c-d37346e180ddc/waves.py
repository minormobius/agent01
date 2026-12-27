"""Separate patch stages by graph distance and check mixed edges in both directions."""

from collections import Counter
from pathlib import Path
from itertools import product
import json
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "c-366696fd51776"))
from extend import extend, done, pack
from disks import family, maps, install, pierce, marked_change, length_interval, projections
from marks326 import distances
from catalogue import cuts
from lift import paths
from contacts import excludes
from covers import R, adj, tri
from supports import check


def patches(H):
    G = install(H)
    base, inter, F = H[4:]
    output = {}
    changed = set()
    for i, X, Y in [(468, base, inter), (450, inter, F)]:
        d = distances(i)
        labels = {v for v, s in Y.items() if X.get(v) != s}
        assert changed.isdisjoint(labels)
        changed.update(labels)
        near = {v for v in labels if d[v] <= 2}
        far = labels - near
        assert len(near) == 6 and max(d[v] for v in near) == 2
        assert all(not adj[v] & far for v in near)
        assert Counter(d[v] for v in far) == ({4: 2} if i == 468 else {10: 4, 11: 10})
        assert all(v >= 617 or d[v] == 10 for v in far)
        output[i] = near, far
    assert len(changed & base.keys()) == 26 and {v for v in changed if v < 617} == {
        344,
        560,
        561,
        562,
    }
    assert changed & {v for v in base if base[v] != H[3].get(v)} == {1238}
    assert all(
        {p for p in adj[v] & changed}
        <= (set.union(*output[468]) if v in set.union(*output[468]) else set.union(*output[450]))
        for v in changed
    )
    # Infer group indices from their earlier single-star gains.
    for parent, stages in [
        (467, output[468][::-1]),
        (344, [output[450][1]]),
        (452, [output[450][0]]),
    ]:
        (j,) = [k for k, g in enumerate(G) if done(H[0] | g[-1]) - done(H[0]) == {parent}]
        assert j == {467: 8, 344: 15, 452: 20}[parent] and len(G[j]) == 2
        new = set.union(*stages) - G[j][-1].keys()
        G[j] = [{v: base[v] for v in new & base.keys()} | p for p in G[j]]
        for step in stages:
            G[j].append(G[j][-1] | {v: F[v] for v in step})
    first, _ = maps(F, G)
    blocks = list(cuts)
    t = tuple(F[i] for i in (450, 1189, 1190))
    for level, e in enumerate([(344, 561), (127, 560)]):
        M = first | G[15][level]
        if level:
            assert all(M[i] == base[i] for i in e)
        blocks.append(((15, level), (20, 2), tuple(M[i] for i in e), t))
    # Test all combinations of before, far only and closed at the old maximum.
    valid = {(p[8], p[15], p[20]) for p in projections(G, {8, 15, 20}, blocks)}
    assert len(valid) == 28
    for a, (b, c) in product((1, 2, 3), [(1, 1), (2, 1), (2, 2)]):
        assert (a, b, c) in valid
        M = base | G[8][a] | G[15][b] | G[20][c]
        assert done(M) == done(base) | ({468} if a == 3 else set()) | ({450} if c == 2 else set())
    print("local choices", len(valid), "stage combinations", 9)
    return G, blocks, output


def propagation(C, base, F, far, seed):
    def gap(x, y, goal):
        bounds = [length_interval(c[x], c[y]) for c in C]
        return min(max(a - goal, goal - b) for a, b in bounds)

    def prove(x, y, goal):
        bound = gap(x, y, goal)
        if bound > 2002 * (R // 10**6):
            return bound
        if all(excludes(c[x], c[y], goal, 2002 * (R // 10**6)) for c in C):
            return 2002 * (R // 10**6)
        return None

    moves = [prove(F[i], base[i], 0) for i in sorted(far)]
    assert all(moves)
    arrows = {}
    for i in sorted(far):
        for j in sorted(adj[i] & far):
            b = prove(F[i], base[j], R)
            if b is not None:
                arrows[i, j] = b
    omitted = {(i, j) for i in far for j in adj[i] & far} - arrows.keys()
    assert omitted == ({(910, 1477), (1477, 910)} if seed == 560 else set())
    for i, j in sorted(omitted):
        # An upper bound below the threshold rules out a blanket exclusion
        # by this mixed distance. It says nothing about full feasibility.
        bounds = [length_interval(c[F[i]], c[base[j]]) for c in C]
        largest = max(max(R - x, y - R) for x, y in bounds)
        print("omitted", i, j, "upper unit mismatch in 1e-18", largest)
        assert largest < 2002 * (R // 10**6)
    print("weakest certified edge", min(arrows, key=arrows.get))
    # Keep the successful orientation of each implication. The alternatives
    # test the other endpoint at its old slot even if the reverse test failed.
    layers = [[seed]]
    reached = {seed}
    while reached != far:
        nxt = sorted({j for i, j in arrows if i in reached} - reached)
        assert nxt
        layers.append(nxt)
        reached.update(nxt)
    print(
        "seed",
        seed,
        "min movement and certified mixed gap (1e-18)",
        min(moves),
        min(arrows.values()),
    )
    print("arrows", sorted(arrows), "layers", layers)
    return layers


def run():
    H, _, _, _, plan = extend()
    base, _, F = H[4:]
    C = paths()
    G, blocks, changes = patches(H)
    if "supports" in sys.argv:
        check(H, C, G, blocks)
        return
    assert (468, 762, 1237) in tri and (466, 758, 1231) in tri
    assert all(base[i] == F[i] for i in (466, 758, 468, 127, 450))
    pierce(C, (F[468], F[1237], base[466], base[758], base[1231]), 20000)
    for v, ppm in [(1231, 180000), (1232, 180000), (1189, 1320000), (560, 44000)]:
        marked_change(C, base, F, v, ppm)
    layers = [propagation(C, base, F, changes[i][1], seed) for i, seed in [(468, 1231), (450, 560)]]
    doc = family(F, plan, C, G, blocks)
    doc["waves"] = layers
    assert sum(doc["counts"].values()) == 15482880 and doc["counts"][371] == 1
    assert json.loads(json.dumps(doc)) == json.loads(
        (pack / "explore/wave-choices.json").read_text()
    )
    print("groups, slots, gains, conflicts, histogram and waves match")


if __name__ == "__main__":
    run()
