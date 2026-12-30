"""Replay the four paths without building or querying any comparison graph."""
import json
from collections import Counter, defaultdict
from itertools import combinations, permutations
from pathlib import Path

from fcc_order import check_seeds, d2, disk, edge, label, vertices


def check(T, seed, paths, windows):
    at, _, _, _ = label(T, seed)
    incident = defaultdict(list)
    for i, t in enumerate(T):
        for a, b in combinations(t, 2):
            incident[edge(a, b)].append(i)

    used = {k for group in paths + windows for k in group}
    assert all(0 <= k < len(T) for k in used)

    def strip(faces, n):
        assert len(faces) == n and len(set(faces)) == n
        f = [set(T[i]) for i in faces]
        v = []
        for j in range(n-1):
            x, = f[j] - f[j+1]
            v.append(x)
        a, = f[-3] & f[-2] & f[-1]
        b, = (f[-2] & f[-1]) - f[-3]
        c, = f[-1] - f[-2]
        v.extend((a, b, c))
        assert len(set(v)) == n+2
        labels = [at[x] for x in v]
        assert len(set(labels)) == 3 and labels[3:] == labels[:-3]
        for j, face in enumerate(faces):
            assert f[j] == set(v[j:j+3])
            x, y = v[j], v[j+2]
            flap, = set(incident[edge(x, y)]) - {face}
            used.add(flap)
            tip, = set(T[flap]) - {x, y}
            assert d2(at[tip], at[v[j+1]]) == 4
        return labels

    u, v, h, left, right = windows
    for long, short in ((u, h), (v, left), (v, right)):
        assert vertices(T, long).isdisjoint(vertices(T, short))
        p, q = strip(long, 12), strip(short, 6)
        for k in (0, 3, 6):
            assert p[k:k+8] == q  # three aligned six-face windows

    assert [p[0] for p in paths] == [u[2], u[5], u[8], h[2]]
    assert [p[-1] for p in paths] == [left[2], v[5], right[2], v[8]]
    assert all(len(p) == 7 for p in paths)
    images = []
    for column in zip(*paths):
        assert len(set(column)) == 4
        t, = {frozenset(at[x] for x in T[i]) for i in column}
        assert len(t) == 3
        images.append(t)
    for a, b in zip(images, images[1:]):
        assert len(a & b) == 2
    for path in paths:
        for j, (i, k) in enumerate(zip(path, path[1:])):
            common = set(T[i]) & set(T[k])
            assert len(common) == 2
            assert {at[x] for x in common} == images[j] & images[j+1]
    assert [d2(*sorted(a ^ b)) for a, b in zip(images, images[1:])] == [4, 6, 4, 4, 6, 4]

    # The order of M lies strictly between L and R. No total order can
    # put H outside at one end and on M's side of both L and R at the other.
    for L, M, R, H in permutations(range(4)):
        if min(L, R) < M < max(L, R) and not min(L, R) < H < max(L, R):
            assert (M < L) != (H < L) or (M < R) != (H < R)

    for i in used:
        assert all(d2(at[x], at[y]) == 2 for x, y in combinations(T[i], 2))
    deg = Counter(x for i in used for x in T[i])
    assert (len(used), len(deg), max(deg.values())) == (96, 98, 6)
    return used


if __name__ == "__main__":
    _, T, ring = disk(7)
    data = json.loads(Path(__file__).with_name("fcc_four.json").read_text())
    assert len(data) == 6
    for o, (seed, (paths, windows)) in enumerate(zip(check_seeds(), data, strict=True)):
        used = check(T, seed, paths, windows)
        assert max(ring[x] for x in vertices(T, used)) == 7
        print(o, "four lifts verified on 96 faces, 98 vertices, max 6 incident faces")
