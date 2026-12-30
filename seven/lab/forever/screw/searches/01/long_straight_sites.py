"""Check the complete transition relation on five optional star closures."""

from collections import Counter
from long_straight_switch import (
    here,
    json,
    before,
    data,
    fit,
    faces,
    fans,
    rows,
    apices,
    Q,
    move,
    box,
    lifted,
    compare,
)
from long_relay_pair import dets, strict


def load():
    # Strip the private vertices of unfinished stars from the dense fit.
    q = before[:52] + data["dense"]
    _, _, old = fit(q)
    for v in set(fans) - old:
        for t in fans[v][2:]:
            q[t - 3] = None
    p, block, check = fit(q)
    assert check == old and len(old) == 38
    variants = {None: (p, set(block))}
    key = {}
    options = {}
    document = json.loads((here / "long_straight_sites.json").read_text())
    for label, changes in document.items():
        v = int(label)
        options[v] = {0, *range(1, len(changes) + 1)}
        assert v not in old
        for d, change in enumerate(changes, 1):
            alt = q[:]
            for i, x in change.items():
                t = int(i)
                assert t >= 55 and key.setdefault(t, v) == v
                alt[t - 3] = x
            points, cells, stars = fit(alt)
            assert stars == old | {v}
            assert all(points[t] for t in apices)
            assert set(block) <= set(cells)
            assert {t for t, x in enumerate(points) if x and not p[t]} == set(
                fans[v][2:]
            )
            variants[v, d] = (points, set(cells))
    # All present child rows and all faces may consult at most one site.
    for t, parent in enumerate(rows):
        if not any(points[t] for points, _ in variants.values()):
            continue
        for i, m in parent:
            if i in key:
                assert m == 0 and key.setdefault(t, key[i]) == key[i]
    entries = []
    for g in faces:
        if not any(g in cells for points, cells in variants.values()):
            continue
        tagged = {(key[t], m) for t, m in g if t in key}
        if not tagged:
            assert g in variants[None][1]
            entries.append((g, None, 0, p))
            continue
        ((v, k),) = tagged
        assert k == 0
        for d in sorted(options[v]):
            points, cells = variants[(v, d) if d else None]
            if g in cells:
                entries.append((g, v, d, points))
    print("vertices by site", dict(Counter(key.values())))
    return entries, options


def collision(entries, forbid):
    xyz = [move(p[t], m)[2] for g, v, d, p in entries for t, m in g]
    span = (max(z.hi for z in xyz) - min(z.lo for z in xyz)) // Q
    assert span <= 8
    origin = [box(lifted(p, g, 0)) for g, v, d, p in entries]
    tests = near = skips = 0
    witness = {}
    for m in range(span + 1):
        for j, (g, v, d, p) in enumerate(entries):
            l, r, b, u, t, w, tri = origin[j] if not m else box(lifted(p, g, m))
            for i in range(len(entries) if m else j):
                f, a, c, s = entries[i]
                if m == 0 and v == a and d != c:
                    skips += 1
                    continue
                key = (v, c, d) if m == 1 and v == a else None
                L, R, B, U, T, W, face = origin[i]
                if key in forbid:
                    skips += 1
                    if key in witness:
                        continue
                else:
                    tests += 1
                if l > R or L > r or b > U or B > u or t > W or T > w:
                    continue
                if key in forbid:
                    if set((h, k + m) for h, k in g) & set(f):
                        continue
                    high = [move(p[h], k + m) for h, k in g]
                    low = [move(s[h], k) for h, k in f]
                    for j0 in range(6):
                        if strict(dets(high, low, j0)):
                            witness[key] = g, f, j0
                            break
                    continue
                near += 1
                compare(tri, face, 0)
    assert set(witness) == forbid
    print(
        len(entries),
        "last offset",
        span,
        "compatible",
        tests,
        "overlapping boxes",
        near,
        "skips",
        skips,
    )
    for key in sorted(witness):
        print("strict", key, witness[key])


# Each triple specifies the star, state at m, and state at m+1.
forbidden = {(124, 0, 2), (91, 2, 1), (85, 1, 0), (104, 2, 1), (91, 0, 1), (104, 2, 0)}

if __name__ == "__main__":
    entries, options = load()
    assert options == {
        85: {0, 1},
        91: {0, 1, 2},
        104: {0, 1, 2},
        113: {0, 1},
        124: {0, 1, 2},
    }
    collision(entries, forbidden)
    variants = {d: p for f, v, d, p in entries if v == 124}
    from check import norm2, sub

    dist = norm2(sub(variants[1][325], variants[2][325]))
    assert dist.lo * 10000 > 168**2 * Q
    print("two choices with 43 full stars, separation at 325 exceeds 1.68")
