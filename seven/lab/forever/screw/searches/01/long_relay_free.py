"""Rerun exclusions with all fourteen new edge triangles removed."""

from functools import cache
from itertools import product, combinations
from collections import Counter
import json
from pathlib import Path

from long_relay_pair import a, b, c, base, rim, build, records, vertex, fans
from long_free import verify
from long_cubic import triangle, compare
from long_relay_turn import X
from check import Q, I, sub, add, scale, rat, choose, cross


def layout(tag, k, template=None):
    pts, data = build(records[0]) if template is None else template
    omit = {"N": "THW", "I": "THW", "L": "TH", "J": "TH"}.get(tag, "")
    if template is not None:
        assert tag != "N"
        omit = ""
    # After removing T,H, translation by c is enough at both parities.
    if omit:
        assert k == 0
        for t in X:
            if t not in omit:
                assert pts[0][t] is pts[1][t]
    assert len(base) == 15
    for block in data:
        assert block[:15] == [tuple(map(vertex, g)) for g in base]

    @cache
    def pt(t, i, j, m):
        return add(
            pts[m % 2][t],
            add(scale(a, rat(2 * i)), add(scale(b, rat(j)), scale(c, rat(m)))),
        )

    o = pt(tag, 0, 0, k)
    labs = {(tag, 0, 0, k): 0}
    fs = []
    # Only the original two-ring faces may serve as obstacles. Filtering
    # is optional for correctness. Never infer a face from its positions.
    for i, j, m in product(range(-1, 2), range(-2, 3), range(-3, 5)):
        if tag == "N" and (i or j):
            continue
        for index, g in enumerate(data[m % 2][: len(base)]):
            if tag == "N" and (m or not 8 <= index <= 13):
                continue
            if any(t in omit for t, z in g):
                continue
            ids = [(t, i, j, m + z) for t, z in g]
            ps = [sub(pt(*t), o) for t in ids]
            if any(
                min(x.lo for x in u) > Q or max(x.hi for x in u) < -Q for u in zip(*ps)
            ):
                continue
            f = tuple((labs.setdefault(t, len(labs)), 0) for t in ids)
            fs.append(f)
    if tag == "N":
        assert len(fs) == 6 and len(labs) == 8
        assert base[8:14] == [
            ("P", "D-", "L"),
            ("P", "L", "M"),
            ("P", "M", "N"),
            ("P", "N", "D"),
            ("D", "N", "I"),
            ("D", "I", "J"),
        ]
    x = [pt(*t) for t in labs]

    def point(t):
        assert 0 <= t[0] < len(x) and t[1] == 0
        return x[t[0]]

    out = []
    for y, d in fans[tag]:
        ends = [(labs[t, 0, 0, k + d + z], 0) for t, z in map(vertex, rim[y])]
        out.append(ends)
    return fs, x, point, out


def arguments(tag, k, reverse=False, template=None):
    fs, pts, point, rr = layout(tag, k, template)
    if reverse:
        rr = rr[::-1]
    retained = set(fs)

    def old(f):
        z = tuple(map(tuple, f))
        assert z in retained
        return z

    C = (0, 0)
    tip = len(pts)
    rows = {tip: rr[0], tip + 1: rr[1]}
    degree = sum(C in f for f in fs)
    assert degree == (3 if tag in "TLN" else 2)
    assert all(C in e for e in rr)
    private = list(range(tip + 2, tip + 6 - degree))
    assert len(private) == 4 - degree
    path = [tip, *private, tip + 1]
    faces = [(p, (j, 0), q) for j, (p, q) in rows.items()]
    faces.extend((C, (p, 0), (q, 0)) for p, q in zip(path, path[1:]))
    return point, dict(
        fans={0: [tip, tip + 1, *private]},
        rows=rows,
        faces=faces,
        base_faces=fs,
        old=old,
    )


def turn(p, q, z, t, d=32):
    """Circle about the unit edge pq, with start z and signed index t/d."""
    u, v = d - abs(t), t
    assert u >= 0
    g = cross(sub(q, p), sub(z, scale(add(p, q), rat(1, 2))))
    h = sub(add(p, q), z)
    return scale(
        add(add(scale(z, rat(u * u)), scale(h, rat(v * v))), scale(g, rat(2 * u * v))),
        rat(1, u * u + v * v),
    )


def controls():
    # R is D minus one height. Keep all but one endpoint of the six faces.
    paths = ["PRL", "PLM", "PMN", "PND", "DNI", "DIJ"]
    assert [tuple("D-" if t == "R" else t for t in f) for f in paths] == base[8:14]

    def check_patch(pts, fs):
        triangles = [triangle(f, [pts[t] for t in f]) for f in fs]
        for f, g in combinations(triangles, 2):
            compare(f, g, "local control")

    original = dict(X, R=sub(X["D"], c))
    check_patch(original, paths)
    for hinge, k, i, j, sg in [("PLR", -16, -30, -24, 1), ("DIJ", -10, 29, 14, -1)]:
        pts = original.copy()

        def pivot(key, t):
            return turn(*(pts[r] for r in key), t)

        pts[hinge[-1]] = pivot(hinge, k)
        pts["u"] = pivot("MNP", i)
        pts["w"] = pivot("NID", j)
        pts["x"] = choose([pts["N"], pts["u"], pts["w"]], sg, 1)
        check_patch(pts, paths + ["NMu", "Nux", "Nxw", "NwI"])
    print("six-face controls: original + both single-end changes passed")


def inflated(raw, d, denominator=10**6):
    e = Q * d // denominator

    @cache
    def point(t):
        return tuple(I(x.lo - e, x.hi + e) for x in raw(t))

    return point


def replay(cells):
    controls()
    counts = Counter()
    boxes = 0
    widths = {"I0": 1, "N0": 3, "L0": 10, "J0": 10, "T0": 10, "T1": 10}
    assert cells.keys() == widths.keys()
    for key, (reverse, cert) in sorted(cells.items()):
        assert reverse in (0, 1)
        raw, kwargs = arguments(key[0], int(key[1]), reverse)
        point = inflated(raw, widths[key])
        l, r, stats = verify(0, point, cert, **kwargs)
        print(key, len(kwargs["base_faces"]), "old faces", l, r, dict(stats))
        boxes += l * r
        counts.update(stats)
    assert boxes == 862 and counts["split"] == 368
    assert counts["strict"] + counts["dual"] == 208 and counts["pre"] == 94
    print("all", len(cells), "initial", boxes, "totals", dict(counts))


if __name__ == "__main__":
    replay(json.loads(Path(__file__).with_suffix(".json").read_text()))
