"""Certify anchored flexes, stationary subtrees and simultaneous tests."""

from tiling import (
    base,
    clearance,
    cross,
    dot,
    faces,
    geometry,
    h,
    here,
    json,
    isqrt,
    layers,
    norm2,
    order,
    read,
    structure,
    sub,
    tree,
)

Q = 10**220
D = 10**65
G = 10**45


def check_rank(x, active, edges):
    # Half-squared length derivative, retaining only moving columns.
    rows = {i: {} for i in active}
    for k, (i, j) in enumerate(edges):
        if i in active:
            rows[i][k] = sub(x[i], x[j])
        if j in active:
            rows[j][k] = sub(x[j], x[i])
    n = len(edges)
    mat = [{k: -(G**2) // 10**5} for k in range(n)]
    for blocks in rows.values():
        for i, a in blocks.items():
            for j, b in blocks.items():
                mat[i][j] = mat[i].get(j, 0) + dot(a, b)
    for _ in range(n):
        i = min((i for i in range(n) if mat[i]), key=lambda j: len(mat[j]))
        A = mat[i]
        pivot = A.pop(i)
        assert pivot > 0
        for j, u in A.items():
            assert mat[j].pop(i) == u
            for k, v in A.items():
                mat[j][k] = mat[j].get(k, 0) - u * v // pivot
        A.clear()


def shortest(adj, root, n):
    d = {root: 0}
    q = [root]
    for i in q:
        if d[i] < n:
            for j in adj[i]:
                if j not in d:
                    d[j] = d[i] + 1
                    q.append(j)
    return d


def flex(name, z, t, edges, fans):
    v = json.loads((here / (name + ".json")).read_text())
    r, p, o = v["r"], v["p"], v["o"]
    assert 0 <= r < 617 and p in order[r] and o in (1, -1)
    S = set(map(int, v["U"]))
    assert r in S and S <= set(range(len(fans)))
    W = [v["U"].get(str(i), [0] * 3) for i in range(len(fans))]
    assert all(
        len(a) == 3 and all(type(h) == int and abs(h) < 2 * D for h in a) for a in W
    )
    assert all(norm2(W[i]) * 10**20 > D * D for i in S)
    E = [(i, j) for i, j in edges if i in S or j in S]
    assert len(E) < 1000
    X = z["X"]
    for i, j in E:
        assert abs(dot(sub(X[i], X[j]), sub(W[i], W[j]))) * 10**60 < Q * D
    check_rank([[a * G // Q for a in row] for row in X], S, E)
    reserve = Q**2 * D // 10**20
    for i in S:
        f = fans[i]

        def side(j, k):
            return dot(cross(sub(X[j], X[i]), sub(X[k], X[i])), W[i])

        assert all(side(j, k) > reserve for j, k in zip(f, f[1:]))
        val = [side(f[0], j) for j in f[1:] if j != f[0]]
        assert all(abs(w) > reserve for w in val)
        sig = [w > 0 for w in val]
        assert sig == sorted(sig, reverse=True)
    rows = layers(tree(r, p, o, 13))
    assert len(set(sum(rows, []))) == sum(map(len, rows))
    assert not rows[-1] and not S.intersection(sum(rows[1:5], []))
    adj = [set() for _ in range(1625)]
    for i, j, k in faces:
        adj[i].update([j, k])
        adj[j].update([i, k])
        adj[k].update([i, j])
    quiet = []
    for depth, row in enumerate(rows[1:], 1):
        if not row or set(row) & S:
            break
        quiet.append(len(row))
    centers = {}
    for depth in (4, 5, 6):
        centers[depth] = []
        for j in rows[depth]:
            if h[j] > 8 - depth:
                continue
            ball = shortest(adj, j, depth - 2)
            assert len(ball) == {4: 29, 5: 85, 6: 232}[depth]
            if S.isdisjoint(ball):
                centers[depth].append(j)
    assert all(centers.values())

    def upper(i):
        if i not in S:
            return 0
        n = (norm2(W[i]) + 10**80) * 10**48 // (norm2(W[r]) - 10**80)
        return min(1000000, isqrt(isqrt(isqrt(n))) + 1)

    score = sum(map(upper, order[r]))
    print(
        name,
        "slot",
        p,
        "live",
        len(S),
        "live in disk",
        sum(i < 1625 for i in S),
        "rows",
        len(E),
        "free",
        3 * len(S) - len(E),
    )
    print(
        "Marked rim",
        sum(i < 1625 and h[i] == 6 for i in S),
        "descendants",
        sum(map(len, rows)) - 1,
        "moving by depth",
        [len(S.intersection(row)) for row in rows[1:] if row],
    )
    print("Stationary levels", quiet, "first-ring upper bound in millionths", score)
    print("Stationary balls at depths 4, 5 and 6", centers)
    return W, quiet, centers


def run():
    for tag, folder, names, gap, extra in [
        ("C", "side_6", ["C87", "C257"], 8906, 9100),
        ("D", "side_6b", ["D287", "D611"], 21778, 22300),
    ]:
        z = read(tag)
        strips = json.loads((base / folder / "strips.json").read_text())["strips"]
        t, e, fans = structure(z, strips)
        geometry(z, e, fans)
        clearance(z, t, gap, extra, initial=2240)
        for name in names:
            flex(name, z, t, e, fans)


if __name__ == "__main__":
    run()
