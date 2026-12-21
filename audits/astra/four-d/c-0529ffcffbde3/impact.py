"""Carry the revised limit through the published classifications and S5."""

import json
import numpy as np
from scipy.optimize import brentq
from core import Core, adiabat
from peaks import inputs, configs


def census(limit):
    result = {}
    for s, m, core, stopped in inputs["cores"]:
        bucket = next((str(g) for g in (1, 1.25, 1.5) if core * g >= limit), "below")
        result.setdefault(bucket, []).append([s, m, core, stopped])
    return result


def slope(c, z, x, t, delta):
    def dlog(f):
        return f(np.exp(delta)) - f(np.exp(-delta))

    dx = dlog(lambda k: c.model(z, x * k, t))
    dt = dlog(lambda k: c.model(z, x, t * k))
    return -dx / (c.d * dt)


def crossing(c, z, t, f, bracket):
    def fn(x):
        return c.model(z, x, t) - f

    x = brentq(fn, *bracket, xtol=2.0e-9)
    return x, slope(c, z, x, t, 0.0004)


def turns(c, m):
    """A counterexample to monotone heating above the cold limit.
    Hold the mass fixed, change central density x^4 and solve for T.
    """

    def state(x):
        t = brentq(lambda q: c.model(8, x, q) - m / c.production, 0.2, 5.0, xtol=1e-10)
        s = adiabat(4, 8, x, t, *c.config)[0, 3]
        return dict(x=x, T_GK=t, sigma=slope(c, 8, x, t, 1e-4), reduced_entropy=s)

    roots = [
        brentq(lambda x: state(x)["sigma"], a, b, xtol=1e-6) for a, b in [(5.0, 10.0), (10.0, 20.0)]
    ]
    grid = np.unique(np.r_[np.geomspace(5.0, 20.0, 17), roots])
    rows = [state(x) for x in grid]
    assert np.diff([r["reduced_entropy"] for r in rows]).max() < 0
    assert rows[0]["sigma"] > 0 and state(10.0)["sigma"] < 0 and rows[-1]["sigma"] > 0
    high, low = map(state, roots)
    assert high["T_GK"] > low["T_GK"]
    return dict(m=m, fraction=m / c.production, maximum=high, minimum=low, path=rows)


def effects():
    c = Core(4, *configs[1])
    old = inputs["limits"]["4"]["gridCold"]
    a, b = census(old), census(c.production)
    assert a == b
    report = dict(
        groups=b,
        group_sizes={k: len(v) for k, v in b.items()},
        stopped_among_hits=sum(r[3] for k, g in b.items() if k != "below" for r in g),
        nearest=min(
            (abs(core * g - c.production), s, m, g, core * g)
            for s, m, core, _ in inputs["cores"]
            for g in (1, 1.25, 1.5)
        ),
        climb_above=[m for m in inputs["climb"] if m >= c.production],
    )
    assert report["climb_above"] == [m for m in inputs["climb"] if m >= old]
    # The example uses the archived mass as a scale only. No claim of
    # a pure oxygen analogue in this particular processed stellar core.
    (example,) = [core for s, m, core, _ in inputs["cores"] if (s, m) == (1.55, 2.5)]
    t = next(t for z, A, t in inputs["ignition"] if z == 8)
    x, sig = crossing(c, 8, t, example / c.production, (6.0, 20.0))
    sample = c.model(8, x, t, True)
    sample.update(sigma=sig, sigma_halfstep=slope(c, 8, x, t, 0.0002))
    path = []
    for y in (3.0, 5.0, 7.0, x, 12.0, 16.0):
        ty = brentq(lambda q: c.model(8, y, q) - example / c.production, 0.4, 5.0)
        path.append([float(y), ty])
    sample["constant_mass_path"] = path
    report["supercritical_example"] = sample

    # Use the mass of the closest census entry at g=1.5 merely as a
    # scale, as above. No assignment of a composition to that star.
    near = report["nearest"][-1]
    report["above_limit_turns"] = [turns(k, near) for k in (c, Core(4, *configs[2]))]

    # Sample isotherms broadly before solving. Use the FIRST crossing
    # encountered while increasing density. Record multiplicities.
    low = Core(4, *configs[0])
    trial = np.geomspace(0.5, 2048.0, 153)
    raw = inputs["slopes"]
    threshold = {z: t for z, _, _, t, _ in raw}
    # collapse4.mjs sets mu_e=2 and mu_i=A even for odd Z.
    # Pass the electron/ion number ratio A/2 to reproduce this convention.
    ratio = {z: A / 2 for z, A, *_ in raw}
    scan = {z: np.array([low.model(ratio[z], x, t) for x in trial]) for z, t in threshold.items()}
    tests = []
    for z, A, m, t, recorded in raw:
        # Two comparisons: preserve the absolute estimate-unit mass, or
        # relabel the old relative-to-limit coordinate as a true fraction.
        for view, f in [("fixed", m / c.production), ("rescaled", m)]:
            y = scan[z] - f
            idx = np.where(y[1:] * y[:-1] < 0)[0]
            row = dict(view=view, Z=z, A=A, source_m=m, old_slope=recorded, roots=len(idx))
            if len(idx):
                i = idx[0]
                xx, ss = crossing(
                    c, A / 2, t, f, (trial[max(0, i - 1)], trial[min(i + 1, len(trial) - 1)])
                )
                row.update(x=xx, sigma=ss, slope_change=abs(ss - slope(c, A / 2, xx, t, 0.0002)))
            tests.append(row)
    above = [v for v in tests if v["view"] == "fixed" and v["source_m"] >= c.production]
    new = [v for v in tests if v["view"] == "rescaled"]

    def summary(rows):
        vals = [v["sigma"] for v in rows if v["roots"]]
        return dict(
            count=len(rows),
            hits=len(vals),
            lo=min(vals),
            hi=max(vals),
            pass_slope=sum(bool(0 < k < 0.5) for k in vals),
            max_slope_change=max(v["slope_change"] for v in rows if v["roots"]),
        )

    report["fixed_above"] = summary(above)
    report["rescaled"] = summary(new)
    report["fixed_below_no_hit_by_Z"] = {
        z: sum(
            v["view"] == "fixed"
            and v["Z"] == z
            and v["source_m"] < float(c.production)
            and not v["roots"]
            for v in tests
        )
        for z in threshold
    }
    report["old_above_range"] = [op(v["old_slope"] for v in above) for op in [min, max]]
    report["comparisons_columns"] = ["view", "Z", "source_m", "brackets", "x_first", "sigma_first"]
    report["comparisons"] = [
        [
            v["view"],
            v["Z"],
            v["source_m"],
            v["roots"],
            round(v.get("x", 0.0), 6) if v["roots"] else None,
            round(v["sigma"], 7) if v["roots"] else None,
        ]
        for v in tests
    ]
    return report


if __name__ == "__main__":
    print(json.dumps(effects(), indent=2, allow_nan=False))
