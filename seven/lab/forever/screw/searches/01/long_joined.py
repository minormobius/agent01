"""Replay the union of the two different 64-fan lists, with all rim edges covered."""

import argparse
from pathlib import Path
from long_rejoin import longest
from long_search import checked, fans, here, json, rows, boundary
from long_rim import geometry, construct, proof, clearance, realize, check_gap, shifted
from collections import Counter
from long_edge import locate


def load(name):
    return json.loads((here / ("long_" + name + ".json")).read_text())


def refit(lib):
    import numpy as np
    import long_relax as fit

    fit.lib = fit.load_library(lib)
    parent = load("run")
    donor = load("pair")
    x = fit.targets(parent)
    w = fit.targets(donor)
    selected = sorted(parent["extra"] + [120])

    anchors = [120, 58, 121]
    a = w[anchors] - w[120]
    b = x[anchors] - x[120]
    u, _, vt = np.linalg.svd(a.T @ b)
    rot = u @ np.diag([1.0, 1.0, np.linalg.det(u @ vt)]) @ vt
    t = fans[120]
    x[t] = (w[t] - w[120]) @ rot + x[120]

    def model(add=()):
        m = fit.Model(selected, add)
        m.use(m.all[1:])
        return m

    def relax(m, x, stages):
        for e, d, k in stages:
            x, r = m.fit(x, eps=e, damp=d, steps=k)
            print("target", e, "squared residual", r)
        return x

    # Local fit followed by two global fits. Reconstruct before increasing
    # margins. The optimizer's residual is never the acceptance criterion.
    m = model()
    m.use(m.hood(t, 2))
    x = relax(m, x, [(5.0e-5, 0.001, 44)])
    x = relax(
        model(), x, [(0.0006, 0.007, 55), (0.0002, 0.00007, 56), (0.00002, 0.00007, 42)]
    )
    x = relax(
        model(),
        x,
        [(e, 0.00001, 72) for e in (8.0e-6, 3.0e-6, 1.0e-6, 4.0e-7, 1.0e-7, 2.0e-8)],
    )
    x = fit.targets(fit.record(x, selected))
    m = model()
    x = relax(m, x, [(1.0e-7, 0.00001, 60), (1.0e-6, 0.00001, 60)])
    base = fit.targets(fit.record(x, selected))
    x = relax(m, x, [(1.2e-6, 0.00001, 60), (1.5e-6, 0.00001, 60)])
    joined = dict(fit.record(x, selected), test_grid=10**7)

    # The remaining 14 tips. Use circle samples for 12. Transfer 174
    # and 227 relative to the old apex 52 to avoid refolding onto it.
    picks = {
        146: 1399,
        157: 2799,
        160: 4028,
        178: 1440,
        180: 1346,
        181: 1770,
        185: 3349,
        192: 3739,
        197: 1088,
        198: 1390,
        210: 4093,
        215: 1884,
    }
    for i, j in picks.items():
        p, q = [fit.at(base, h) for h in rows[i]]
        u = q - p
        a = np.cross(u, [0.0, 0.0, 1.0])
        a /= np.linalg.norm(a)
        b = np.cross(u, a)
        t = j * (2 * np.pi / 4096)
        base[i] = (p + q) / 2 + np.sqrt(0.75) * (np.cos(t) * a + np.sin(t) * b)

    def dense(data):
        pts = construct(data)[0]
        out = np.full((len(rows), 3), np.nan)
        for i, p in pts.items():
            out[i] = [a.lo / proof.Q for a in p]
        return out

    w = dense(donor)
    for i in (174, 227):

        def basis(x):
            p, q = [fit.at(x, h) for h in rows[i]]
            mid = (p + q) / 2
            v = x[52] - mid
            return mid, np.stack((v, np.cross(q - p, v)))

        a, U = basis(w)
        b, V = basis(base)
        base[i] = b + ((w[i] - a) @ U.T) @ V / 0.75
    add = sorted([*picks, 174, 227])

    def save(y):
        return dict(
            fit.record(y, selected),
            wings={str(i): list(map(int, np.rint(y[i] * 1.0e9))) for i in add},
        )

    x = relax(
        model(add),
        base,
        [
            (0.0001, 0.001, 75),
            (0.00002, 0.0001, 55),
            (0.000005, 0.0001, 55),
            (0.0000005, 0.00001, 55),
            (1.0e-7, 0.00001, 35),
        ],
    )
    x = relax(
        model(add),
        dense(save(x)),
        [
            (e, 0.00001, 55)
            for e in [1.2e-7, 1.5e-7, 2e-7, 2.5e-7, 3e-7, 4e-7, 5e-7, 6e-7, 8e-7]
        ],
    )
    return joined, save(x)


def run(joined, rim):
    a, b = map(lambda name: set(load(name)["extra"]), ["pair", "run"])
    assert a - b == {120} and b - a == {81}
    assert joined["extra"] == rim["extra"] == sorted(a | b)
    assert len(rim["extra"]) == 65 and len(rim["wings"]) == 14
    assert len(longest(rim)) == 41
    checked(joined)
    clearance(*realize(joined), 10**7)
    X, block, move = geometry(rim, 10**7)
    assert (len(X), len(block)) == (337, 457)
    cells = load("rim65_cells")
    gaps = set(boundary) - set(rim["extra"])
    assert gaps == set(map(int, cells)) and len(gaps) == 24
    retained = {shifted(f, -f[0][1]) for f in block}
    total = Counter()
    for v in sorted(gaps):
        den = {103: 10**7, 112: 10**7, 121: 10**8, 127: 10**11}.get(v, 10**6)
        at = locate(X, move, (proof.Q + den - 1) // den)
        counts = check_gap(v, cells[str(v)], lambda i, k: at((i, k)), retained)
        print("gap", v, den, counts)
        total.update(counts)
    print("excluded", len(gaps), total)


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--refit", type=Path)
    args = ap.parse_args()
    joined, rim = load("joined"), load("rim65")
    if args.refit:
        a, b = refit(args.refit)
        assert a == joined
        print("reproduced 65 fans")
        assert b == rim
        print("reproduced all rim triangles")
    run(joined, rim)
