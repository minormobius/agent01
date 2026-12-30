"""Replay the 81/130 joint refit, optionally regenerate it from a single seed."""

import argparse
from pathlib import Path
from long_five import here, json, proof, clearance, realize
from long_search import checked, fans

seed = [
    [-2.7012951059898307, -0.996317927404344, 0.7022615171084485],
    [-1.8164355965438967, -0.6430266728268648, 0.6483050194760862],
    [-2.8999319432365587, -1.6386796647172808, 1.4424741928476053],
    [-2.7119093136573533, -1.0877388373453942, 0.6293864389729686],
]


def refit(lib, original, selected):
    import long_relax as fit

    fit.lib = fit.load_library(lib)
    model = fit.Model(selected)
    model.use(model.all[1:])
    x = fit.targets(original)
    x[fans[130]] = seed
    for eps, damp, steps in [
        (0.0006, 0.007, 55),
        (0.0002, 0.00007, 56),
        (0.00002, 0.00007, 42),
    ]:
        x, r = model.fit(x, eps=eps, damp=damp, steps=steps)
        if r < 1.0e-19:
            break
    assert r < 1.0e-17
    return fit.record(x, selected)


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--refit", type=Path)
    args = ap.parse_args()
    a = json.loads((here / "long_swap.json").read_text())
    b = json.loads((here / "long_exchange.json").read_text())
    assert set(a["extra"]) - set(b["extra"]) == {70}
    assert set(b["extra"]) - set(a["extra"]) == {130}
    assert len(b["extra"]) == 54 and {81, 129, 130, 131} <= set(b["extra"])
    X, _ = checked(a)
    Y, _ = checked(b)
    # Control on the new inner strip, with every other outer fan removed.
    tip70 = [
        [-1718963356, -1673477660, -1871091494],
        [-3012105111, -1552680034, -1914278915],
        -1,
    ]
    checked(dict(b, extra=[70], choices=b["choices"][:143] + tip70))
    # Retain the exact 81 fan while adding 70 on the same inner strip.
    pair = [
        [-1691083163, -1651800440, -1886478637],
        [-2703769799, -999617967, 692364201],
        [-3029015719, -1541117661, -1834534263],
        [-3264486037, -457604081, 1552774665],
        -1,
        1,
    ]
    control, _ = checked(dict(b, extra=[70, 81], choices=b["choices"][:143] + pair))
    for i in fans[81]:
        assert all(a.lo == c.lo and a.hi == c.hi for a, c in zip(control[i], Y[i]))
    pts, block, move, h = realize(b)
    clearance(pts, block, move, h, 10**6)
    dist = {v: proof.norm2(proof.sub(X[v], Y[v])) for v in range(144)}
    assert all(d.hi * 10**6 < 41**2 * proof.Q for d in dist.values())
    assert dist[132].lo * 10**6 > 40**2 * proof.Q
    if args.refit:
        assert refit(args.refit, a, b["extra"]) == b
        print("refit reproduces the stored choices")
