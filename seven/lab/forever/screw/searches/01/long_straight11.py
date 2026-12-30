"""Band eleven above the complete 89-star sector. Two extensions and fixed-band obstructions."""

from long_straight89 import here, json, Counter, complete, sector, tower, grow, move
from long_straight_repair import pairs
from long_edge import locate
from long_28 import edge_arcs
from long_straight6 import box, lifted, Q

choices = json.loads((here / "long_straight11.json").read_text())


def attempt(key):
    p, core, earlier = complete("B")
    start = len(p)
    rows, faces, levels, rim = tower(11)
    assert start == levels.index(11)
    req, bands = sector(11)
    changes = {int(t): x for t, x in choices[key].items()}
    edits = {t: x for t, x in changes.items() if t < start}
    assert set(edits) <= set(bands[10])
    # Reconstruct all descendants, even where the guide did not change.
    if edits:
        from long_straight89 import data

        old = {int(t): v for t, v in data["B"].items() if int(t) in bands[10]}
        assert all(old[t] != x for t, x in edits.items())
        for t in old:
            p[t] = None
        grow(p, rows, old | edits)
    extra = {t: x for t, x in changes.items() if t >= start}
    assert set(extra) <= set(bands[11])
    p.extend([None] * (len(rows) - start))
    grow(p, rows, extra)
    fs = [f for f in faces if all(p[t] for t, m in f)]
    ext = [f for f in fs if any(t >= 377 for t, m in f)]
    assert all(m == 0 for f in ext for t, m in f)
    assert set(core + earlier) == {g for g in fs if all(t < start for t, m in g)}
    count = Counter(t for f in fs for t, m in f)
    assert set(count) == {t for t, x in enumerate(p) if x} and max(count.values()) == 7
    assert all(count[t] == 7 for h in range(6, 11) for t in req[h])
    full = {t for t in count if levels[t] == 10 and count[t] == 7}
    assert full <= set(req[11])
    edges = {t for t in bands[11] if all(i < start for i, m in rows[t])}
    assert len(edges) == 234 and len(req[11]) == 233
    result = len(count), len(fs), len(full), len(edges & set(extra))
    print(
        key,
        len(edits),
        "earlier edits, vertices, faces, stars, edges",
        result,
        flush=True,
    )
    assert (
        result
        == {"160121": (1192, 1573, 143, 228), "160123": (1198, 1583, 147, 229)}[key]
    )
    return p, core, ext


def obstruct(variant, first):
    p, c, e = variant
    rows, faces, levels, _ = tower(11)
    base = c + [f for f in e if all(levels[i] <= 10 for i, m in f)]

    def known(face):
        f = tuple(map(tuple, face))
        if f not in base:
            assert f == ((123, -3), (322, -3), (323, -3))
            assert tuple((i, 0) for i, m in f) in c
        return f

    pt = locate(p, move, Q // 10**4)
    lost = set()
    req, bands = sector(11)
    tests = [(24538, 10, 4), (24566, 7, 5)]
    if first:
        tests.append((24693, 7, 2))
    for t, strict, dual in tests:
        a, b = rows[t]
        assert t in bands[11] and (a, b, (t, 0)) in faces
        assert a[1] == b[1] == 0
        lost.update((a[0], b[0]))
        counts = Counter()
        arcs = edge_arcs(
            pt,
            t,
            choices["cuts"][str(t)],
            pt(a),
            counts,
            rows=rows,
            faces=[(a, (t, 0), b)],
            base_faces=base,
            old=known,
        )
        assert not arcs and counts == dict(strict=strict, dual=dual)
    assert lost <= set(req[11]) and len(lost) == 2 * len(tests)
    print("excluded centers", sorted(lost), "upper bound", 233 - len(lost))


def verify():
    variants = [attempt(key) for key in ("160121", "160123")]
    obstruct(complete("A"), True)
    for variant in variants:
        obstruct(variant, False)
    heights = [move(p[t], m)[2] for p, c, e in variants for f in c + e for t, m in f]
    assert max(z.hi for z in heights) - min(z.lo for z in heights) < 9 * Q

    def boxes(p, group, m):
        return [box(lifted(p, f, m)) for f in group]

    p, c, _ = variants[0]
    base = {m: boxes(p, c, m) for m in range(-8, 9)}
    for i, b in enumerate(base[0]):
        pairs([b], base[0][:i])
    for m in range(1, 9):
        pairs(base[0], base[m])
    for p, core, ext in variants:
        assert c == core
        block = boxes(p, ext, 0)
        for i, b in enumerate(block):
            pairs([b], block[:i])
        for old in base.values():
            pairs(block, old)
        for q, _, fs in variants:
            pairs(block, boxes(q, fs, 8))
    print("arbitrary choices at gaps of at least eight")


if __name__ == "__main__":
    verify()
