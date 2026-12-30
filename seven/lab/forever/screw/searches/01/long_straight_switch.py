"""Every binary sequence on each of three local repairs, independently on each rail."""

import json
from collections import Counter
from long_straight6 import (
    here,
    n,
    order,
    rows,
    faces,
    apices,
    fans,
    move,
    choose,
    sub,
    close,
    norm2,
    rat,
    box,
    lifted,
    compare,
    support,
    Q,
    p,
)
from long_five import clearance

data = json.loads((here / "long_straight_switch.json").read_text())
before = json.loads((here / "long_straight5.json").read_text())["choices"]
off = json.loads((here / "long_straight6_fits.json").read_text())["omit227"]
patch = {int(i): x for i, x in data["switch"].items()}


def fit(q):
    points = p[:3]
    for t, x in enumerate(q, 3):
        if x is None:
            assert t >= 144
            points.append(None)
            continue
        near = [move(points[u], i) for u, i in rows[t]]
        y = choose(near, x, 10**9)
        assert y[1].lo > 0
        for z in near:
            close(norm2(sub(y, z)) - rat(1))
        points.append(y)
    assert len(points) == 377
    block = [g for g in faces if all(points[t] for t, m in g)]
    used = Counter(t for g in block for t, m in g)
    assert set(used) == {i for i, y in enumerate(points) if y}
    assert all(used[t] == 7 for t in range(1, 55))
    return points, block, {v for v in order if used[v] == 7}


def translate(key, m):
    if key is not None:
        return (key[0], key[1] + m)


def input_states():
    q = before + [None] * (377 - 144)
    full = {t for v in order if all(str(i) in off for i in fans[v]) for t in fans[v]}
    for i, x in off.items():
        t = int(i)
        if t >= 233 and t not in full:
            continue
        if type(x) == list:
            assert all(v % 1000 == 0 for v in x)
            x = [v // 1000 for v in x]
        q[t - 3] = x
    # A label at height m reads switch j at m+k if tagged (j,k).
    key = {
        58: (0, -1),
        59: (0, -1),
        72: (0, 0),
        96: (0, -1),
        76: (1, 0),
        77: (1, 0),
        78: (1, 0),
        128: (1, 0),
        141: (2, 0),
    }
    assert {t for t in patch if t < n} == set(key)
    # Four additional stars meet a switching face across the strip.
    for v, j, k in [(56, 1, 0), (84, 2, 0), (115, 0, 0), (91, 1, -1)]:
        for t in fans[v][2:]:
            key[t] = (j, k)
    for t in range(55, 377):
        owners = {translate(key[u], m) for u, m in rows[t] if u in key}
        if t in key:
            owners.add(key[t])
        assert len(owners) <= 1
        if owners:
            key[t] = owners.pop()
    assert set(patch) <= set(key)
    assert [sum(k[0] == j for t, k in key.items() if t < n) for j in range(3)] == [
        9,
        9,
        2,
    ]
    alt = q[:]
    for t, x in patch.items():
        alt[t - 3] = x
    for t in key:
        if t >= 233:
            alt[t - 3] = None
    return key, fit(q), fit(alt)


def all_choices(key, a, b):
    P, A, old = a
    R, B, new = b
    assert all((t in key) or bool(P[t]) == bool(R[t]) for t in range(len(P)))
    assert new <= old and (len(old), len(new)) == (34, 24)
    assert {t for t in apices if not P[t]} == {192, 203, 227}
    assert all(R[t] for t in apices)
    assert [key[t] for t in [192, 203, 227]] == [(0, 0), (1, 0), (2, 0)]
    cuts = json.loads((here / "long_straight6_cuts.json").read_text())
    for j, v in enumerate([119, 126, 141]):
        labels = support(v, cuts[str(v)], lifts=True)
        assert {translate(key[t], m) for t, m in labels if t in key} == {(j, 0)}
    variants = []
    for g in faces:
        if g not in A and g not in B:
            continue
        owners = {translate(key[t], k) for t, k in g if t in key}
        assert len(owners) <= 1
        if not owners:
            assert g in A and g in B
            variants.append((g, None, 0))
        else:
            tag = owners.pop()
            if g in A:
                variants.append((g, tag, 0))
            if g in B:
                variants.append((g, tag, 1))
    pts = [P, R]
    heights = [move(pts[d][t], m)[2] for g, h, d in variants for t, m in g]
    span = (max(z.hi for z in heights) - min(z.lo for z in heights)) // Q
    assert span <= 8
    origin = [box(lifted(pts[d], g, 0)) for g, h, d in variants]
    total = cut = near = 0
    for m in range(span + 1):
        for j, (g, h, d) in enumerate(variants):
            left = box(lifted(pts[d], g, m)) if m else origin[j]
            owner = translate(h, m)
            l, r, bot, u, t, w, tri = left
            for i in range(len(variants) if m else j):
                _, other, e = variants[i]
                if owner is not None and owner == other and d != e:
                    cut += 1
                    continue
                total += 1
                L, Y, H, U, T, W, face = origin[i]
                if l > Y or L > r or bot > U or H > u or t > W or T > w:
                    continue
                compare(tri, face, 0)
                near += 1
    print("variants", len(variants), "last", span, "mutually exclusive pairs", cut)
    print("compatible pairs", total, "overlapping boxes", near)
    print("stars common", len(new), "additional when off", sorted(old - new))


def phase_check(a, b):
    # Test both mismatches of the two pieces of switch zero.
    from long_relay_pair import dets, strict

    for high, low, left, right in [
        (a, b, (37, 58, 96), (45, 27, 72)),
        (b, a, (95, 58, 153), (115, 301, 302)),
    ]:
        assert tuple((t, 0) for t in left) in high[1]
        assert tuple((t, 0) for t in right) in low[1]
        assert set(left).isdisjoint(right)
        upper = [move(high[0][t], 1) for t in left]
        lower = [low[0][t] for t in right]
        assert strict(dets(upper, lower, 0))
    print("strict crossings for both mismatched pairs")


def run():
    key, a, b = input_states()
    all_choices(key, a, b)
    phase_check(a, b)
    pts, block, stars = fit(before[:52] + data["dense"])
    assert all(pts[t] for t in apices)
    assert len(stars) == 38 and len(block) == 418
    clearance(pts, block, move, rat(1), 10**6)
    print("fixed four, all edges, simultaneous stars", len(stars), sorted(stars))


if __name__ == "__main__":
    run()
