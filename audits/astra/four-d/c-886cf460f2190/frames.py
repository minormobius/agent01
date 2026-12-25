"""P17. Infer the attached strips from face incidence. Test both fields on the entire frame."""

from itertools import combinations
from math import isqrt
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "c-d87318ab2769b"))
from geometry import Q, read, dot, sub, cross, clearance, right_inverse, graph  # noqa: E402

assert __debug__
base = Path(sys.argv[1]) / "seven"


def topology(X, T, bridges):
    graph(1625, T[:2240])
    darts = {}
    links = [{} for _ in X]
    for idx, tri in enumerate(T):
        assert len(set(tri)) == 3
        for h, i in enumerate(tri):
            j, k = tri[h - 2], tri[h - 1]
            assert (i, j) not in darts and 0 <= i < len(X)
            darts[i, j] = idx
            links[i][j] = k
    edges = {tuple(sorted(key)) for key in darts}
    assert len(X) - len(edges) + len(T) == 1 - len(bridges)
    # Split exterior triangles into edge-connected components.
    outside = set(range(2240, len(T)))
    inferred = {}
    used = set()
    while outside:
        comp = [outside.pop()]
        attachments = set()
        for h in comp:
            tri = T[h]
            for i, j in zip(tri, tri[1:] + tri[:1]):
                other = darts.get((j, i))
                if other is not None and other < 2240:
                    attachments.add((j, i))
                if other in outside:
                    outside.remove(other)
                    comp.append(other)
        v = set(i for h in comp for i in T[h])
        ends = set(i for e in attachments for i in e)
        assert len(attachments) == 2 and len(ends) == 4
        assert ends == {i for i in v if i < 1625} and not (v & used)
        assert len(comp) == len(v) - 2 and len(comp) >= 6 and len(comp) % 2 == 0
        inferred[frozenset(attachments)] = len(v) - 4
        used.update(v)
    assert inferred == {frozenset(((a, b), (c, d))): n for a, b, c, d, n in bridges}
    assert len(inferred) == len(bridges)
    fans = []
    for i, row in enumerate(links):
        vertices = set(row) | set(row.values())
        starts = vertices - set(row.values())
        assert len(starts) == (i >= 617)
        f = [min(starts or vertices)]
        for _ in row:
            f.append(row[f[-1]])
        assert set(f) == vertices and len(vertices) == len(row) + len(starts)
        if not starts:
            assert f[-1] == f[0] and len(f) == 8
            f.pop()
        fans.append(f)
    print("vertices, edges, faces, disjoint bridges", len(X), len(edges), len(T), len(inferred))
    return edges, fans


def test(X, E, fans, V):
    assert len(X) == len(V)
    for vec in V:
        assert len(vec) == 3 and all(type(x) is int and abs(x) < Q * 10**6 for x in vec)
        assert dot(vec, vec) > 10**412
    for i, j in E:
        assert abs(dot(sub(X[i], X[j]), sub(V[i], V[j]))) * 10**180 < Q**2
    floor = 10**6
    for i, fan in enumerate(fans):
        rays = [sub(X[j], X[i]) for j in fan]
        pitch = []
        for a, b in combinations(range(len(fan)), 2):
            norm = cross(rays[a], rays[b])
            det = dot(norm, V[i])
            assert abs(det) * 10**30 > Q**3
            if a == 0:
                pitch.append(det > 0)
            if b == a + 1 or (i < 617 and a == 0 and b == 6):
                if b != a + 1:
                    det = -det
                assert det > 0 and 25 * dot(norm, norm) > 16 * Q**4
                denom = dot(norm, norm) * dot(V[i], V[i])
                floor = min(floor, isqrt(det**2 * 10**12 // denom))
        assert pitch == sorted(pitch, reverse=True)
    return floor


for tag, name, total, gap, expected in [
    ("C", "side_6", 73, 8906, [54980, 14072]),
    ("D", "side_6b", 72, 21778, [18890, 8481]),
]:
    folder = base / "lab/refit/bridges/complete" / name
    z = read(folder / "frame.json")
    X, T = z["X"], z["T"]
    rows = read(folder / "strips.json")["strips"]
    assert len(rows) == total and z["Q"] == Q and z["ids"] == list(range(len(X)))
    assert all(len(r) == 3 and all(type(x) is int and abs(x) < 10**6 * Q for x in r) for r in X)
    print("Frame", tag)
    E, fans = topology(X, T, rows)
    right_inverse(X, T, Q)
    floors = [test(X, E, fans, U) for U in (z["V"], read(base / "papers/p17" / (tag + ".json")))]
    print("unit normal dot unit field floors in millionths", floors)
    assert floors == expected
    clearance(X, T, gap)
