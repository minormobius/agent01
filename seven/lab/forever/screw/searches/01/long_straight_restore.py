"""Restore all original stars with both formerly blocked edges present."""

from long_straight11 import (
    here,
    json,
    Counter,
    complete,
    choices,
    sector,
    tower,
    grow,
    move,
    pairs,
    Q,
    box,
    lifted,
    edge_arcs,
    locate,
)
from long_straight89 import data
from long_straight9 import original
from functools import cache

record = json.loads((here / "long_straight_restore.json").read_text())
req, bands = sector(11)
rows, faces, levels, _ = tower(11)
start = levels.index(11)
boundary = {t for t in bands[11] if all(i < start for i, m in rows[t])}
assert len(req[11]) == 233 and len(boundary) == 234
baseline = {
    int(t): x
    for g in (data["common"], data["B"], choices["160123"])
    for t, x in g.items()
}


@cache
def base():
    return complete("B")[1]


def realize(delta):
    edits = {int(t): x for t, x in delta.items()}
    assert all(t >= 377 and baseline.get(t) != x for t, x in edits.items())
    guides = {t: x for t, x in (baseline | edits).items() if x is not None}
    assert {t for t in guides if t < start} == set(
        sum((bands[h] for h in range(7, 11)), [])
    )
    assert {t for t in guides if t >= start} <= set(bands[11])
    p = original[:377] + [None] * (len(rows) - 377)
    grow(p, rows, guides)
    fs = [g for g in faces if all(p[t] for t, m in g)]
    ext = [g for g in fs if any(t >= 377 for t, m in g)]
    assert set(fs) == set(base() + ext) and all(m == 0 for f in ext for t, m in f)
    n = Counter(t for g in fs for t, m in g)
    assert set(n) == {i for i, x in enumerate(p) if x} and max(n.values()) == 7
    assert all(n[t] == 7 for h in range(6, 11) for t in req[h])
    full = {t for t, i in n.items() if levels[t] == 10 and i == 7}
    assert full <= set(req[11])
    edges = boundary & set(n)
    assert all((*rows[t], (t, 0)) in fs for t in edges)
    print(
        "vertices, faces, stars, edge triangles",
        len(n),
        len(fs),
        len(full),
        len(edges),
        flush=True,
    )
    return p, ext, full, edges


def spacing(versions, gap=8):
    c = base()
    heights = [move(p[t], m)[2] for p, fs, *_ in versions for g in c + fs for t, m in g]
    assert max(z.hi for z in heights) - min(z.lo for z in heights) < (gap + 1) * Q

    def boxes(p, group, m):
        return [box(lifted(p, f, m)) for f in group]

    old = {m: boxes(versions[0][0], c, m) for m in range(-gap, gap + 1)}
    for i, b in enumerate(old[0]):
        pairs([b], old[0][:i])
    for m in range(1, gap + 1):
        pairs(old[0], old[m])
    upper = [boxes(p, fs, gap) for p, fs, *_ in versions]
    # Apply the same strict vertical rejection as pairs() to an entire
    # family at once. Keep every box touching a limiting horizontal plane.
    floor = min((x[4] for group in upper for x in group), default=0)
    for p, fs, *_ in versions:
        b = boxes(p, fs, 0)
        for i, x in enumerate(b):
            pairs([x], b[:i])
        for y in old.values():
            pairs(b, y)
        high = [x for x in b if x[5] >= floor]
        if high:
            ceiling = max(x[5] for x in high)
            for y in upper:
                pairs(high, [x for x in y if x[4] <= ceiling])
    print(len(versions) ** 2, "ordered products at offset", gap, flush=True)


def block(v, k):
    p, fs, _, _ = v
    # No eleventh-band input for 20. One remote triangle for 21.
    core = base() + [g for g in fs if all(i < start for i, m in g)]
    if k == "21":
        remote = (*rows[24608], (24608, 0))
        assert remote in fs and rows[24608] == [(15209, 0), (9399, 0)]
        assert req[11].index(15243) - req[11].index(15209) == 55
        core.append(remote)

    def known(face):
        f = tuple(map(tuple, face))
        assert f in core
        return f

    t = 24663
    a, b = rows[t]
    assert (a, b) == ((15243, 0), (9420, 0)) and (a, b, (t, 0)) in faces
    power, expected = 4, Counter(strict=13, dual=1)
    pt = locate(p, move, Q // 10**power)
    c = Counter()
    arcs = edge_arcs(
        pt,
        t,
        record["cuts"][k],
        pt(a),
        c,
        rows=rows,
        faces=[(a, (t, 0), b)],
        base_faces=core,
        old=known,
    )
    assert not arcs and c == expected
    print("excluded", t, k, c, flush=True)


def verify():
    old = realize({})
    assert len(old[2]) == 147 and len(old[3]) == 229
    patch = json.loads((here / "long_straight_exit.json").read_text())
    versions = []
    # 32 is stored as a small patch to 21. All others are relative to 160123.
    assert set(map(int, record["32"])) == {24608, 24609, 39817, 39819, 24663}
    for k in ("13", "20", "21", "32"):
        changes = record[k] if k != "32" else record["21"] | record["32"]
        v = realize(changes)
        assert v[2] == old[2] and {24538, 24566} <= v[3]
        lower = {t: x for t, x in changes.items() if int(t) < start}
        if k == "13":
            assert lower == {t: x for t, x in patch.items() if int(t) < start}
            assert v[3] - old[3] == {24538, 24566} and old[3] - v[3] == {24540}
        else:
            assert all(x is not None for x in changes.values())
            assert min(map(int, lower)) >= levels.index(10)
            if k in ("20", "21"):
                assert boundary - v[3] == {24663}
                block(v, k)
            else:
                assert v[3] == boundary
                a, b = versions[-1][0][24608], v[0][24608]
                assert any(
                    max(x.lo - y.hi, y.lo - x.hi) > Q // 10000 for x, y in zip(a, b)
                )
        versions.append(v)
    spacing(versions)


if __name__ == "__main__":
    verify()
