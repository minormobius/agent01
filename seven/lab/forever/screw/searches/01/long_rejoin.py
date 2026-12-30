"""Check a joint 70, 81, 130 placement after refitting the exchange geometry."""

import argparse
from pathlib import Path
from long_five import clearance, realize, proof
from long_search import checked, ids, fans, here, json, boundary, previous, faces
from long_edge import locate
from long_rim import check_gap, shifted
from long_triple import source, path

seed = [
    [-2.7965851451505523, -1.0845365896632104, 0.787852760451112],
    [-1.8232719545487481, -0.6274362810089053, 0.6409736154791875],
    [-2.5764440182023662, -2.028925966746154, 0.5435853072796484],
    [-2.728649343570237, -1.0501625895261877, 0.6809016950220697],
    [-3.217453055734984, -0.38595503415473975, 1.2962327025747533],
    [-3.0509929929737902, -1.2677925484457357, 1.7374284027970208],
]


def refit(lib, a):
    import long_relax as fit

    fit.lib = fit.load_library(lib)

    def adjust(y, sel, polish=False):
        m = fit.Model(sel)
        m.use(m.all[1:])
        for e, d, k in [
            (0.0006, 0.007, 55),
            (0.0002, 0.00007, 56),
            (0.00002, 0.00007, 42),
        ]:
            y, r = m.fit(y, eps=e, damp=d, steps=k)
            if r < 1e-19:
                break
        if polish:
            m = fit.Model(sel)
            m.use(m.all[1:])
            for e, d, k in [
                (8.0e-6, 0.00005, 48),
                (2.0e-6, 0.00003, 55),
                (5.0e-7, 0.00001, 28),
            ]:
                y, r = m.fit(y, eps=e, damp=d, steps=k)
                if r < 1e-19:
                    break
        print("fit", len(sel), r)
        return y, r

    small = [70, 81, 130]
    pair = dict(
        a,
        extra=[70, 81],
        choices=a["choices"][:143] + json.loads(path.read_text())["pair81"],
    )
    x = fit.targets(a)
    z = x.copy()
    z[fans[70]] = fit.targets(pair)[fans[70]]
    z[fans[130] + [218, 259]] = seed
    z, r = adjust(z, small)
    assert r < 1.0e-17
    # Reconstruct the intermediate triple before transferring its positions.
    subset = fit.targets(fit.record(z, small))
    sel = sorted(a["extra"] + [70])
    keep = ids(small)[144:] + [81, 129, 56, 64, 70, 128]
    y = x.copy()
    y[keep] = subset[keep]
    y, _ = adjust(y, sel)
    for i, j in [(158, 22), (312, 199)]:
        y[i] = y[j] + (y[j] - y[i])
    y, _ = adjust(y, sel)
    sel.remove(135)
    y, r = adjust(y, sel)
    assert r < 1.0e-17
    b = fit.record(y, sel)

    def transfer(parent, donor, additions, direct=False, edge=False):
        import numpy as np

        x, w = fit.targets(parent), fit.targets(donor)
        for v in additions:
            t = [i for i in fans[v] if not np.isfinite(x[i, 0])]
            if direct:
                x[t] = w[t]
                continue
            active = [i for i in fans[v][:2] if np.isfinite(x[i, 0])]
            anchors = (
                [v, *active]
                if len(active) == 2
                else [v, previous[v], boundary[v][0], *active]
            )
            if edge:
                anchors = [v, previous[v], boundary[v][0]]
            a = w[anchors] - w[v]
            q = x[anchors] - x[v]
            u, _, vt = np.linalg.svd(a.T @ q)
            rot = u @ np.diag([1.0, 1.0, np.linalg.det(u @ vt)]) @ vt
            x[t] = (w[t] - w[v]) @ rot + x[v]
        sel = sorted(parent["extra"] + additions)
        z, r = adjust(x, sel, polish=edge)
        assert r < 1.0e-17
        return fit.record(z, sel)

    left = transfer(
        b, json.loads((here / "long_pair.json").read_text()), [97, 135, 137]
    )
    right = transfer(
        b, json.loads((here / "long_shift.json").read_text()), [83, 86, 97]
    )
    c = transfer(left, right, [83, 86], direct=True)
    donor = json.loads((here / "long_pair.json").read_text())
    mid = transfer(c, donor, [132, 133], edge=True)
    bridge = transfer(mid, donor, [65], direct=True)

    # Transfer the two missing fans between the two longest runs,
    # along with their immediate neighbors. Open the fold beside 44.
    import numpy as np

    x = fit.targets(bridge)
    w = fit.targets(json.loads((here / "long_shift.json").read_text()))
    ext = sorted(bridge["extra"] + [76, 95])
    m = fit.Model(ext)
    use = sorted(i for i in m.hood([76, 95], 1) if np.isfinite(w[i, 0]))
    x[use] = w[use]
    y, _ = adjust(x, ext)
    n = np.cross(y[43] - y[44], y[77] - y[44])
    n /= np.linalg.norm(n)
    y[121] = y[44] - 0.08 * n
    y, r = adjust(y, ext, polish=True)
    assert r < 1.0e-17
    return b, c, bridge, fit.record(y, ext)


def gaps(b, Y, move):
    ff = {shifted(f, -f[0][1]) for f in faces if all(i in Y for i, k in f)}
    cells = json.loads((here / "long_rejoin_cells.json").read_text())
    isolated = {
        v for v in boundary if v not in b["extra"] and all(i in Y for i in fans[v][:2])
    }
    assert set(map(int, cells)) == isolated == {97, 107, 135}
    for v in sorted(isolated):
        den, cert = cells[str(v)]
        assert den == (10**5 if v == 97 else 10**6)
        point = locate(Y, move, (proof.Q + den - 1) // den)
        print("blocked", v, check_gap(v, cert, lambda i, k: point((i, k)), ff))


def longest(data):
    selected = set(data["extra"])
    paths = []
    for t in selected:
        if previous[t] in selected:
            continue
        path = []
        while t in selected:
            path.append(t)
            t = boundary[t][0]
        paths.append(path)
    assert sorted(t for path in paths for t in path) == sorted(selected)
    return max(paths, key=len)


def check(a, b, c, bridge, run):
    assert set(a["extra"]) - set(b["extra"]) == {135}
    assert set(b["extra"]) - set(a["extra"]) == {70}
    assert len(b["extra"]) == 54 and {70, 81, 130, 129, 131} <= set(b["extra"])
    X, _ = checked(a)
    Y, _ = checked(b)
    d = {i: proof.norm2(proof.sub(X[i], Y[i])) for i in set(X) & set(Y)}
    Q = proof.Q
    assert all(d[i].hi * 1000**2 < 103**2 * Q for i in range(144))
    assert d[136].lo * 1000**2 > 102**2 * Q
    assert d[349].lo * 1000**2 > 1320**2 * Q and d[349].hi * 1000**2 < 1321**2 * Q
    pts, ff, move, h = realize(b)
    clearance(pts, ff, move, h, 10**6)
    gaps(b, Y, move)

    assert set(c["extra"]) == set(a["extra"]) | {70, 83, 86, 97, 137}
    assert len(c["extra"]) == 59
    Z, _ = checked(c)
    pts, ff, move, h = realize(c)
    clearance(pts, ff, move, h, 10**6)
    delta = {i: proof.norm2(proof.sub(X[i], Z[i])) for i in X}
    print(
        "largest displacement bounds in millionths",
        [
            (i, delta[i].root().hi * 10**6 // Q + 1)
            for i in (
                max(range(144), key=lambda i: delta[i].hi),
                max(delta, key=lambda i: delta[i].hi),
            )
        ],
    )

    assert set(bridge["extra"]) == set(c["extra"]) | {65, 132, 133}
    old = set(json.loads((here / "long_pair.json").read_text())["extra"])
    assert old - set(bridge["extra"]) == {76, 95, 120} and set(
        bridge["extra"]
    ) - old == {81}
    checked(bridge)
    clearance(*realize(bridge), 10**6)

    assert set(run["extra"]) == set(bridge["extra"]) | {76, 95}
    assert len(run["extra"]) == 64
    assert len(longest(json.loads((here / "long_pair.json").read_text()))) == 29
    chain = longest(run)
    assert len(chain) == 41 and (chain[0], chain[-1]) == (66, 84)
    print("longest run", len(chain), chain)
    checked(run)
    clearance(*realize(run), 10**6)


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--refit", type=Path)
    args = ap.parse_args()
    a = json.loads(source.read_text())
    b = json.loads((here / "long_rejoin.json").read_text())
    c = json.loads((here / "long_union.json").read_text())
    bridge = json.loads((here / "long_bridge.json").read_text())
    run = json.loads((here / "long_run.json").read_text())
    if args.refit:
        assert refit(args.refit, a) == (b, c, bridge, run)
        print("reproduced all guides")
    check(a, b, c, bridge, run)
