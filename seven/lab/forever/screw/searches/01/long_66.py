"""One-step 66-center placement from the period-three construction."""

from long_joined import load
from long_search import ids
from long_rim import geometry


def refit(lib):
    import long_relax as fit

    fit.lib = fit.load_library(lib)
    old = load("rim65")
    x = fit.targets(old)
    g, c, _ = load("phase")[0]
    a = fit.targets(dict(old, extra=g, choices=old["choices"][:143] + c))
    t = ids([61, 95, 104, 105, 120, 121])[144:]
    x[t] = a[t]
    group = sorted(old["extra"] + [121])
    m = fit.Model(group)
    m.use(ids(group)[144:])
    for e, d, n in [
        (1.0e-4, 0.0002, 75),
        (1.0e-5, 0.0001, 100),
        (2.0e-6, 0.00001, 105),
        (1.0e-7, 0.000001, 75),
    ]:
        x, r = m.fit(x, eps=e, damp=d, steps=n)
        print(e, r)
        if r < 1.0e-17:
            break
    assert r < 1.0e-17
    v = fit.record(x, group)
    v["choices"][:143] = old["choices"][:143]
    v["wings"] = {t: p for t, p in old["wings"].items() if int(t) not in ids(group)}
    return v


if __name__ == "__main__":
    import argparse
    from pathlib import Path

    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--refit", type=Path)
    args = ap.parse_args()
    parent = load("rim65")
    saved = load("rim66")
    assert saved["extra"] == sorted(parent["extra"] + [121])
    assert saved["choices"][:143] == parent["choices"][:143]
    assert saved["wings"] == {
        t: p for t, p in parent["wings"].items() if int(t) not in ids(saved["extra"])
    }
    geometry(saved, 10**8)
    if args.refit:
        new = refit(args.refit)
        print("same guides and signs", new == saved)
        geometry(new, 10**8)
