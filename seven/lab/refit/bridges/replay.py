"""Integer replay of the two bridge sets. Run with Python 3.10+ and assertions."""

from pathlib import Path
from decimal import Decimal, localcontext
import json
import sys

here = Path(__file__).resolve().parent
paper = here.parents[2] / "papers" / "p3"
sys.path.insert(0, str(paper))

from audit import edges, paths, strip, surface
from band import band, lifted, location
from disk import disk
from verify import check_geometry
from clearance import margin, clearance, upper
from growth import rate

if not __debug__:
    raise RuntimeError("Assertions must be enabled")


def topology(z, rows):
    n, t, _ = disk(5)
    assert n == 617 and len(t) == 847
    path = paths(n, t)
    rim = surface(n, t)[1]
    seen = set()
    labels = {}
    routes = []
    for letter, row in enumerate(rows, 1):
        a, b, c, d, L = row
        assert rim[a] == b and rim[c] == d
        assert len({a, b, c, d} - seen) == 4 and L >= 4 and L % 2 == 0
        seen.update((a, b, c, d))
        t.extend(strip(n, (a, b, c, d), L))
        routes.append(path[a] + list(range(n, n + L, 2)) + path[d][::-1])
        for i, j in [(n, n + 2), (n + 1, n + 2), (n + 1, n + 3)]:
            labels[i, j] = letter
            labels[j, i] = -letter
        n += L
    assert t == list(map(tuple, z["T"]))
    assert z["ids"] == list(range(n))
    e = set(edges(t))
    for a, b, c in t:
        word = [labels[p] for p in ((a, b), (b, c), (c, a)) if p in labels]
        assert not word or len(word) == 2 and sum(word) == 0
    for k, r in enumerate(routes, 1):
        assert r[0] == r[-1] == 0 and all(tuple(sorted(p)) in e for p in zip(r, r[1:]))
        assert [labels[p] for p in zip(r, r[1:]) if p in labels] == [k]
    fans, rim, rims = surface(n, t)
    assert min(map(len, rims)) >= 9
    assert len(e) - n - len(t) + 1 == len(rows)
    assert sum(len(f) == 8 for f in fans) == 232
    m, collar = band(n, t, rim)
    surface(m, collar)
    loc = location(lifted(collar), t, list(range(n)))
    assert loc[:847] == list(range(847))
    assert sum(i >= 847 for i in loc) == 4 * len(rows)
    print(
        "Through ring six",
        847 + 4 * len(rows),
        "of 2240, with",
        4 * len(rows),
        "in ring six",
    )
    print(
        "V E F",
        n,
        len(e),
        len(t),
        "free rank",
        len(rows),
        "rims",
        sorted(map(len, rims)),
    )
    print("Based circuits", len(routes), "longest", max(map(len, routes)) - 1, "edges")
    return n, t


def original(name, z, scale):
    # Compare to the decimal literals in the handoff, including velocity magnitudes.
    src = json.loads(
        (here.parents[1] / "sheets" / (name + ".json")).read_text(), parse_float=Decimal
    )
    assert (
        src["T"] == z["T"][:847]
        and len(src["P"]) == len(src["U"]) == len(src["logU"]) == 617
    )
    q = z["Q"]
    with localcontext() as ctx:
        ctx.prec = 70
        for i in range(617):
            mag = Decimal(src["logU"][i]).exp()
            assert abs(src["logU"][i]) < 10
            for j in range(3):
                assert abs(Decimal(z["X"][i][j]) / q - src["P"][i][j]) < Decimal(
                    "9e-13"
                )
                assert abs(
                    Decimal(z["V"][i][j]) * scale / q - mag * src["U"][i][j]
                ) < Decimal("9e-11")
    print("Original 617 vertices within 1e-12, velocities within 1e-10 after rescaling")


def replay(name):
    folder = here / name
    z = json.loads((folder / "frame.json").read_text())
    meta = json.loads((folder / "strips.json").read_text())
    n, t = topology(z, meta["strips"])
    p = 1378 if name == "side_5" else 1388
    ratio = rate(t[:847], meta["strips"], p)
    assert ratio > 10**9
    print("Growth base", p, "/ 1000, minimum weight ratio in billionths", ratio)
    q = z["Q"]
    assert q == 10**220
    for key in ("X", "V"):
        assert len(z[key]) == n and all(
            len(p) == 3 and all(type(x) == int and abs(x) < 100 * q for x in p)
            for p in z[key]
        )
    assert 1 <= meta["scale"] <= 1024
    original(name, z, meta["scale"])
    # Cyclically relabel the center's rays so the paper's chord test
    # uses a visibly changing fold. These order choices affect only the peel.
    order = meta["order"]
    assert sorted(order) == list(range(n))
    assert order[:8] == (
        [0, 3, 4, 5, 6, 7, 1, 2] if name == "side_5" else [0, 5, 6, 7, 1, 2, 3, 4]
    )
    idx = {v: k for k, v in enumerate(order)}
    faces = [tuple(idx[v] for v in f) for f in t]
    assert (0, 1, 2) in faces and (0, 7, 1) in faces
    pts = {k: [z[k][v] for v in order] for k in ("X", "V")}
    h = check_geometry(dict(Q=q, **pts), faces, edges(faces), surface(n, faces)[0])
    assert 10**6 * h > 5 * q * q
    floor = margin(z, t)
    extra = margin(z, t[847:])
    assert floor == margin(z, t[:847]) and extra > floor
    print("Margin in millionths, all and added", floor, extra)
    target = 53062 if name == "side_5" else 50311
    assert floor >= (98385 if name == "side_5" else 102276)
    assert len(meta["strips"]) == (31 if name == "side_5" else 33)
    if name == "side_5":
        upper(z, t, 372, (224, 598, 367), (600237045, 334418527, 65344428), target + 1)
    else:
        upper(z, t, 252, (93, 255, 155), (14421410, 431111593, 554466997), target + 1)
    clearance(z, t, target, 53500)
    print(name, "PASS")


if __name__ == "__main__":
    for name in ("side_5", "side_5b"):
        replay(name)
