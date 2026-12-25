"""Replay dual edge flows at every covered fourth level. Standard library only."""

from tiling import (
    combinations,
    cross,
    dot,
    faces,
    here,
    isqrt,
    json,
    norm2,
    read,
    sectors,
    sub,
)

G = 10**80
Y = 10**16


def check(tag):
    z = read(tag)
    assert z["Q"] == 10**220 and z["T"][:2240] == [list(f) for f in faces]
    x = [[a * G // z["Q"] for a in row] for row in z["X"]]
    N = [[] for _ in x]
    edges = set()
    for i, j, k in z["T"]:
        normal = cross(sub(x[j], x[i]), sub(x[k], x[i]))
        for v in (i, j, k):
            N[v].append(normal)
        edges.update(tuple(sorted(e)) for e in ((i, j), (j, k), (k, i)))
    H = [tuple(map(sum, zip(*ns))) for ns in N]
    rays = {}

    def extreme(i):
        if i in rays:
            return rays[i]
        ns = N[i]
        dets = [dot(a, cross(b, c)) for a, b, c in combinations(ns, 3)]
        assert max(map(abs, dets)) * 10**8 > G**6
        assert norm2(H[i]) * 10**6 > G**4
        R = []
        for a, b in combinations(ns, 2):
            for d in (cross(a, b), cross(b, a)):
                assert norm2(d) * 10**16 > G**8
                if all(dot(d, u) * 10**24 >= -(G**6) for u in ns):
                    R.append((d, isqrt(norm2(d)) + 1))
        assert R
        rays[i] = R
        return R

    def verify(root, group, q, coeff):
        assert all(type(i) == int for i in group)
        assert type(q) == int and 0 < q <= 10**9
        y = {i: [0, 0, 0] for i in [root, *group]}
        used = set()
        for i, j, v in coeff:
            assert i < j and (i, j) in edges and (i, j) not in used
            assert type(v) == int and abs(v) <= 10**6 * Y
            used.add((i, j))
            for a, b in ((i, j), (j, i)):
                target = y.setdefault(a, [0, 0, 0])
                for k, d in enumerate(sub(x[a], x[b])):
                    target[k] += v * d
        for i, z in y.items():
            C = isqrt(norm2(H[i])) + 1
            vec = [(Y * G * a if i in group else 0) - b * C for a, b in zip(H[i], z)]
            assert norm2(vec) < (10**8 * Y * G * C) ** 2
            for d, bound in extreme(i):
                assert (
                    dot(d, vec)
                    > ((q * 10**7 if i == root else 0) + 1000000) * G * C * bound
                ), (tag, root, i, dot(d, vec) / (G * C * bound * Y), q)
        return isqrt(isqrt(q * 10**23))

    trials = sectors()
    rows = json.loads((here / (tag + "proof.json")).read_text())
    assert len(rows) == len(trials) and set(trials) == {(r, p) for r, p, groups in rows}
    failed = []
    costs = []
    extended = 0
    for r, p, groups in rows:
        pair = trials[r, p]
        if not groups:
            failed.append((r, p))
            assert max(len(row[5]) for row in pair) < 89
            continue
        extended += sum(len(row[5]) == 89 for row in pair)
        remaining = set(pair[0][4])
        lower = 0
        for group, q, coeff in groups:
            assert group and group == sorted(set(group)) and set(group) <= remaining
            remaining.difference_update(group)
            lower += verify(r, group, q, coeff)
        assert lower > 100010000, (tag, r, p, lower)
        costs.append(lower)
    print(
        tag,
        "complete fourth levels",
        len(trials),
        "certified",
        len(costs),
        "minimum in units of 10^-8",
        min(costs),
    )
    print("Uncertified root and slot", sorted(failed))
    print("All complete fifth-level orientations covered", extended)


if __name__ == "__main__":
    for tag in "CD":
        check(tag)
