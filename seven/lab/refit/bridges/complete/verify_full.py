"""Integer replay for bridges attached to the two complete six-ring disks."""

from decimal import Decimal, localcontext
from math import isqrt
from pathlib import Path
import json
import sys

here = Path(__file__).resolve().parent
sys.path.insert(0, str(here.parent / "six"))
from check import geometry, upper, patch
from replay import (
    band, clearance, disk, edges, location, margin, paths, rate, strip, surface, paper,
)
from band import index
from verify import sub, dot


def read(path):
    return json.loads(path.read_text())


def seventh(collar):
    """Lift the standard radius-seven ball from its marked oriented center edge."""
    n, faces, _ = disk(7)
    src, dst = index(faces), index(collar)
    entries = {0: 0, 1: 1}
    queue = [(0, 1), (1, 0)]
    visited = set()
    for i, j in queue:
        if (i, j) in visited or (i, j) not in src:
            continue
        visited.add((i, j))
        k = src[i, j]
        v = dst[entries[i], entries[j]]
        assert entries.setdefault(k, v) == v
        queue.extend([(k, j), (i, k)])
    assert len(entries) == len(set(entries.values())) == n
    return [tuple(entries[i] for i in f) for f in faces]


def structure(z, rows):
    n, t, _ = disk(6)
    assert n == 1625 and len(t) == 2240
    rim = surface(n, t)[1]
    basepath = paths(n, t)
    taken, cuts, routes = set(), {}, []
    for letter, (a, b, c, d, length) in enumerate(rows, 1):
        assert rim[a] == b and rim[c] == d
        assert len({a, b, c, d} - taken) == 4
        assert length >= 4 and length % 2 == 0
        taken.update((a, b, c, d))
        t.extend(strip(n, (a, b, c, d), length))
        routes.append(basepath[a] + list(range(n, n + length, 2)) + basepath[d][::-1])
        for i, j in ((n, n + 2), (n + 1, n + 2), (n + 1, n + 3)):
            cuts[i, j] = letter
            cuts[j, i] = -letter
        n += length
    assert z["ids"] == list(range(n)) and t == list(map(tuple, z["T"]))
    fans, boundary, rims = surface(n, t)
    e = edges(t)
    eset = set(e)
    assert n - len(e) + len(t) == 1 - len(rows)
    assert min(map(len, rims)) >= 9 and n - len(boundary) == 617
    for a, b, c in t:
        w = [cuts[p] for p in ((a, b), (b, c), (c, a)) if p in cuts]
        assert not w or len(w) == 2 and sum(w) == 0
    for k, r in enumerate(routes, 1):
        assert r[0] == r[-1] == 0
        assert all(tuple(sorted(p)) in eset for p in zip(r, r[1:]))
        assert [cuts[p] for p in zip(r, r[1:]) if p in cuts] == [k]
    m, collar = band(n, t, boundary)
    surface(m, collar)
    target = seventh(collar)
    ids = location(target, t, list(range(n)))
    assert ids[:2240] == list(range(2240))
    assert len(target) == 5887 and sum(i >= 2240 for i in ids) == 4 * len(rows)
    print("V E F", n, len(e), len(t), "rank", len(rows), "rims", sorted(map(len, rims)))
    print("Based circuits", len(routes), "longest", max(map(len, routes)) - 1, "edges")
    print("Six rings 2240 of 2240, seventh", 4 * len(rows), "of", len(target) - 2240)
    return t, e, fans


def original(name, z):
    # Compare the refined positions and velocities with the handoff's decimal literals.
    src = here.parents[2] / "sheets" / (name + ".json")
    data = json.loads(src.read_text(), parse_float=Decimal)
    assert data["T"] == z["T"][:2240]
    assert len(data["P"]) == len(data["U"]) == len(data["logU"]) == 1625
    with localcontext() as ctx:
        ctx.prec = 70
        dx = dv = Decimal(0)
        for i in range(1625):
            assert abs(data["logU"][i]) < 20
            speed = Decimal(data["logU"][i]).exp()
            for j in range(3):
                dx = max(dx, abs(Decimal(z["X"][i][j]) / z["Q"] - data["P"][i][j]))
                dv = max(dv, abs(Decimal(z["V"][i][j]) / z["Q"] - speed * data["U"][i][j]))
        print("Max input differences per component", f"{dx:.3E}", f"{dv:.3E}")
        assert dx < Decimal("1e-10") and dv < Decimal("1e-8")


def old_spans(z, old):
    """Necessary motion for each old strip under the original marked identification."""
    parent = read(here.parent / old / "frame.json")
    rows = read(here.parent / old / "strips.json")["strips"]
    _, faces = patch(len(parent["X"]), list(map(tuple, parent["T"])))
    lookup = {}
    for actual, canonical in zip(faces, z["T"]):
        for a, b in zip(actual, canonical):
            assert lookup.setdefault(a, b) == b
    assert len(lookup) == len(set(lookup.values())) == 1625
    n, obstructed = 617, []
    for k, (a, b, c, d, length) in enumerate(rows, 1):
        ends = (n, n + 1, n + length - 1, n + length - 2)
        assert all(i in lookup for i in ends)
        steps = length // 2 - 1
        for i, j in ((ends[0], ends[3]), (ends[1], ends[2])):
            s, t = lookup[i], lookup[j]
            y = sub(z["X"][s], z["X"][t])
            # Floor the distance in millionths and reserve one unit for the correction.
            excess = isqrt(dot(y, y) * 10**12) // z["Q"] - 1 - steps * 10**6
            if excess > 0:
                obstructed.append((excess // 2, k, s, t, steps))
        n += length
    count = len(set(x[1] for x in obstructed))
    print(old, "old strips too short", count, "of", len(rows),
          "worst required move in millionths, strip, ends, steps", max(obstructed))
    assert count == (27 if old == "side_5" else 33)


def verify(name, folder=here):
    z = read(folder / name / "frame.json")
    meta = read(folder / name / "strips.json")
    rows = meta["strips"]
    t, e, fans = structure(z, rows)
    geometry(z, e, fans)
    original(name, z)
    floor, extra = margin(z, t), margin(z, t[2240:])
    assert floor == margin(z, t[:2240]) < extra
    print("Normal margin in millionths, all and added", floor, extra)
    goal = meta["gap"]
    add = 9100 if name == "side_6" else 22300
    assert goal == (8906 if name == "side_6" else 21778)
    assert floor == (54980 if name == "side_6" else 18890)
    assert extra > floor + 200
    assert all(0 <= i < 1625 for i in meta["sites"])
    upper(z, t[:2240], meta["sites"], meta["weights"], goal + 1)
    clearance(z, t, goal, add, initial=2240)
    for old in ("side_5", "side_5b"):
        old_spans(z, old)
    p = meta["base"]
    assert p == 1406 and len(rows) == (73 if name == "side_6" else 72)
    ratio = rate(t[:2240], rows, p)
    print("Growth base", p, "/ 1000, minimum weight ratio in billionths", ratio)
    assert ratio > 10**9
    print(name, "PASS")


if __name__ == "__main__":
    for name in ("side_6", "side_6b"):
        verify(name)
