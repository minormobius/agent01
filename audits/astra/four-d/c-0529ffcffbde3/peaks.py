"""A10. Solve a fixed mass and a stationary temperature simultaneously."""

import json
from pathlib import Path
import numpy as np
from scipy.optimize import root, brentq, minimize_scalar
from core import Core, BURNING

inputs = json.loads(Path(__file__).with_name("inputs.json").read_text())
fractions = [0.656, 0.787, 0.919, 0.984, 0.997]
estimates = [1, 1.2, 1.4, 1.5, 1.52]
configs = [(36, 144, 10, 14), (72, 320, 12, 18), (108, 540, 15, 24)]
archive = {(r["d"], r["A"], m): T for r in inputs["archived"] for m, T, lr in r["hottest"]}


def peak(c, z, f, h=0.00015, init=None):
    if init is None:
        xp = np.interp(f, fractions + [1.0], [1.2, 1.7, 2.7, 4.4, 5.6, 6.1])
        tp = np.interp(f, fractions + [1.0], [0.7, 1.0, 1.55, 2.0, 2.2, 2.3])
        if c.d == 3:
            xp, tp = 1.4, 0.95
        init = [xp, tp]

    def equations(y):
        x, t = np.exp(y)
        val = c.model(z, x, t) - f
        der = (c.model(z, x * np.exp(h), t) - c.model(z, x * np.exp(-h), t)) / (2 * h)
        return val, der

    sol = root(equations, np.log(init), tol=3.0e-9)
    assert max(abs(sol.fun)) < 2.0e-9, (z, f, sol)
    x, t = np.exp(sol.x)
    detail = c.model(z, x, t, True)
    # Local maximum on the mass track requires positive dM/dT and
    # positive curvature in log density at fixed T.
    e = 0.003
    around = [c.model(z, x * np.exp(j * e), t) for j in [-1, 1]]
    assert min(around) > f and c.model(z, x, t * 1.0002) > f
    detail.update(dM_dlogx=sol.fun[1], curvature=(sum(around) - 2 * f) / e**2)
    return detail


def track_check(c, z, f, peak_x):
    # A second optimizer directly searches temperatures on a level curve.
    def value(logx):
        x = np.exp(logx)
        T = brentq(lambda t: c.model(z, x, t) - f, 0.1, 4.0, xtol=5.0e-10)
        return -T

    a = np.log(peak_x)
    opt = minimize_scalar(
        value, bounds=(a - 0.2, a + 0.2), method="bounded", options=dict(xatol=2.0e-6)
    )
    return dict(x=np.exp(opt.x), T_GK=-opt.fun)


def cold(c):
    raw = inputs["limits"][str(c.d)]
    assert abs(raw["estimate"] / BURNING[c.d] - 1) < 1e-10
    return dict(
        index_mass_kg=c.cold["kg"],
        estimate_kg=c.gas["kg"],
        ratio=c.ratio,
        in_paper_units=c.production,
        raw_metadata=raw["printed"],
        metadata_with_atomic_mass=raw["converted"],
        finite_grid=raw["gridCold"],
        residual=c.cold["residual"],
        virial=c.cold["virial"],
        cold_fraction_at_x={x: c.cold_at(x) for x in [1, 5, 10, 50, 100, 500, 1000, 10000]},
    )


def compute():
    c = Core(4, *configs[1])
    three = Core(3, *configs[1])
    mc = inputs["limits"]["4"]["gridCold"]
    table = []
    for z in [6, 8, 10, 12]:
        for f, m in zip(fractions, estimates):
            p = peak(c, z, f)
            owner = archive.get((4, 2 * z, m))
            t = p["T_GK"]
            item = dict(
                A=2 * z,
                m=m,
                f=f,
                paper=owner,
                at_f=t,
                lr=p["lr"],
                error_percent=None if owner is None else 100 * (t / owner - 1),
            )
            init = [p["x"], t]
            item["at_unrounded_f"] = peak(c, z, m / mc, init=init)["T_GK"]
            item["at_fixed_m"] = peak(c, z, m / c.production, init=init)["T_GK"]
            table.append(item)
    assert sum(k["paper"] is not None for k in table) == 14
    control = []
    for m in [1.0, 1.1]:
        p = peak(three, 7, m / three.production)
        control.append(dict(m=m, paper=archive[(3, 14, m)], T_GK=p["T_GK"], lr=p["lr"]))
    edge = []
    for z in [6, 7, 8, 9, 10, 11, 12, 13, 14]:
        row = peak(c, z, 1.0)
        Ti = next((T for i, a, T in inputs["ignition"] if z == i), None)
        if Ti is None:
            Ti = next(r[3] for r in inputs["slopes"] if r[0] == z)
        # At fixed x, a changed Ye rescales rho, and all masses in kg
        # by the same factor. 'estimate' uses that composition's gas unit.
        A = 2 * z + z % 2
        row["lr"] += np.log10(0.5 * A / z)
        row.update(Z=z, A=A, ignition=Ti, required_increase=100 * (Ti / row["T_GK"] - 1))
        edge.append(row)
    conv = []
    for i, config in enumerate(configs):
        q = Core(4, *config)
        row = dict(settings=config, cold=q.production)
        for z in (8, 12):
            row[z] = [peak(q, z, f, h=[0.0006, 0.00015, 0.00005][i]) for f in (0.997, 0.999, 1.0)]
        conv.append(row)
    check = {}
    for z in (8, 12):
        x = next(r["x"] for r in edge if r["Z"] == z)
        check[z] = track_check(c, z, 1.0, x)
    return dict(
        cold4=cold(c),
        cold3=cold(three),
        table=table,
        control=control,
        edge=edge,
        convergence=conv,
        track_check=check,
    )


if __name__ == "__main__":
    print(json.dumps(compute(), indent=2, allow_nan=False))
