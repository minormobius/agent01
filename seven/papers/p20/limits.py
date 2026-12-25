"""Rim obstructions with integer lower and upper bounds on the sphere fit."""

from verify20 import load, stars, missing, tree, cuts, read, norm2, sub, isqrt

# Two central vertices followed by their outer rim neighbors. Weights sum to D.
D = 10**12
S = 10**8
pairs = [
    (
        [1493, 1494, 2223, 2224],
        [-1052695776168, -474923055373, 1344369418409, 1183249413132],
        39191778,
    ),
    (
        [2163, 2158, 2241, 2236],
        [-2114435097487, -435358857338, 1745470370801, 1804323584024],
        12685993,
    ),
]


def bounds(z):
    X = z["X"]
    Q = z["Q"]
    L, fans, rim, rims = stars(len(X), z["T"])
    rev = {j: i for i, j in rim.items()}
    labels = cuts("D", read("D"))
    parents = [{i for i, j, a in missing(L, o, tree(L, labels, o)[5])} for o in [1, -1]]
    targets = set.union(*parents)
    print("Missing slots occur at", len(targets), "parents in the union")
    five = {i for i in targets if len(fans[i]) == 6}
    blocked = []
    lengths = {}
    for i in sorted(five):
        a, b = rev[i], rim[i]
        d = norm2(sub(X[a], X[b]))
        assert abs(d - 3 * Q**2) * 10**10 > Q**2
        lengths[i] = isqrt(d * S * S) // Q
        if d > 3 * Q**2:
            blocked.append(i)
            print("Long chord", i, a, b, "floor in 1e-8", lengths[i])
    assert blocked == [921, 1493, 1494]
    for ids, w, k in pairs:
        i, j, a, b = ids
        if i == 2163:
            assert all(v not in blocked for v in (i, j))
            print("Individual chords floor in 1e-8", lengths[i], lengths[j])
        assert {i, j} <= five and [rim[a], rim[i], rim[j]] == [i, j, b]
        assert sum(w) == D and sum(map(abs, w)) < 7 * D
        P = [X[r] for r in ids]
        center = [sum(v * t for v, t in zip(w, column)) for column in zip(*P)]
        # Pairwise weighted variance on denominator D^2 Q^2.
        var = sum(
            w[l] * w[m] * norm2(sub(P[l], P[m])) for l in range(4) for m in range(l)
        )
        # Add 10^-12 to the proposed lower bound for position correction.
        ell = k * (D // S) + 1
        assert var > (D * D + 2 * ell * sum(map(abs, w)) + ell * ell) * Q**2
        # Conversely, the same weighted center fits the relaxed spherical shell.
        hi = (k + 1) * (D // S) - 1
        for p in P:
            d = norm2(sub([D * t for t in p], center))
            assert (D - hi) ** 2 * Q**2 < d < (D + hi) ** 2 * Q**2
        print("Shared apex", ids, "shell radius error between", k, k + 1, "in 1e-8")
    return lengths


if __name__ == "__main__":
    bounds(load())
