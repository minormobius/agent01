"""Nine analytic motions through one common quartet, verified over the entire interval."""

import contextlib
import io
import json
import sys

import inverse
from quartet import data_test, evaluate, sites, vectors
from supports import common, options
from verify22 import D, clearance, disk, dot, here, norm2, read

N = 200
Q = D * N**3
Z = 10**29


def polynomial(data, r, live):
    c = r["C"]
    assert len(c) == 26
    vectors(c, Z)
    assert all(not any(y[i]) for y in c for i in sites - live)
    P = [[0] * 255 for _ in range(30)]
    for k, l in enumerate("xvwu"):
        P[k] = [v * 3**k * N ** (3 - k) for a in data[l] for v in a]
    for k, z in enumerate(c):
        for i, x in enumerate(v for a in z for v in a):
            for j, m in [(0, 1), (2, -10), (4, 9)]:
                P[k + j][i] += x * m * (Q // Z)
    return P


def bounds(P, F, T):
    m = len(P) - 1
    errors = [[0] * len(F) for _ in range(2 * m + 1)]
    for h, (i, j) in enumerate(F):
        a = [[p[3 * i + c] - p[3 * j + c] for c in range(3)] for p in P]
        errors[0][h] = -(Q**2)
        for k, b in enumerate(a):
            for l, c in enumerate(a):
                errors[k + l][h] += dot(b, c)
    err = inverse.cheb(errors)
    r = norm2([sum(map(abs, z)) for z in zip(*err, strict=True)])
    den = (2 * Q * Q) << (2 * m)
    vel = inverse.cheb([[k * x for x in p] for k, p in enumerate(P) if k])
    maxv = [sum(map(abs, z)) for z in zip(*vel, strict=True)]
    speed = max(norm2(maxv[i : i + 3]) for i in range(0, 255, 3))
    div = Q << (m - 1)
    assert r * 10**38 < den**2
    assert speed * 100 < div**2
    for k in range(-39, 40, 2):
        z, den = evaluate(P, k, 40, Q)
        with contextlib.redirect_stdout(io.StringIO()):
            clearance({"Q": den, "X": z}, T, 16000, 16000)


def display(data, labels, T, S):
    # Coefficients only. The site evaluates the polynomial for the selected pattern.
    def rounded(a, den):
        return [[(v * 10**15 + den // 2) // den for v in r] for r in a]

    fields = [
        rounded([[v * 3**k for v in r] for r in data[c]], D * N**k)
        for k, c in enumerate("xvwu")
    ]
    paths = []
    for r in data["paths"]:
        live = sorted(S | set(r["moves"]))
        C = [rounded([y[i] for i in live], Z) for y in r["C"]]
        paths.append({"extra": sorted(set(r["moves"]) - common), "C": C})
    doc = {
        "common": sorted(common),
        "paths": paths,
        "base": fields,
        "ids": [str(labels.get(i, "R" + str(i))) for i in range(85)],
        "active": sorted(S),
        "T": T,
    }
    out = here / "patterns.json"
    source = json.dumps(doc, separators=(",", ":")) + "\n"
    if "--write" in sys.argv:
        out.write_text(source)
    else:
        assert out.read_text() == source


def check():
    _, labels, E, T, S = disk()
    data = read("nine")
    data_test(1, E, T, S, n=N)
    display(data, labels, T, S)
    for r, opts in zip(data["paths"], options, strict=True):
        moves = common | set(opts)
        assert sorted(moves) == r["moves"]
        assert min(norm2(r["C"][0][i]) for i in moves) * 10**20 > 9 * Z**2
        live = S | moves
        F = [e for e in E if set(e) & live]
        assert len(live) == 56 and len(F) == 156
        P = polynomial(data, r, live)
        bounds(P, F, T)
        inverse.check(P, Q, live, F)
        print(
            "Choice",
            *opts,
            "verified, residual below 1e-19, inverse norm below 120000, defect below 1/6",
        )


if __name__ == "__main__":
    check()
