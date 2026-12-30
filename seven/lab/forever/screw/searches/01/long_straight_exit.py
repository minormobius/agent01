"""Reopen the two blocked edges together, with all 89 old stars."""

from long_straight11 import (
    choices,
    complete,
    tower,
    move,
    grow,
    here,
    json,
    Q,
    box,
    lifted,
    pairs,
    Counter,
    sector,
)


def run():
    p, core, earlier = complete("B")
    rows, faces, levels, _ = tower(11)
    start = len(p)
    p.extend([None] * (len(rows) - start))
    from long_straight89 import data

    guides = {int(t): x for t, x in data["B"].items() if int(t) >= 6765}
    guides.update({int(t): x for t, x in choices["160123"].items() if int(t) < start})
    patch = {
        int(t): x
        for t, x in json.loads((here / "long_straight_exit.json").read_text()).items()
    }
    assert set(patch) - set(guides) == {24538, 24566}
    assert all(guides.get(t) != x for t, x in patch.items())
    for t in guides:
        p[t] = None
    grow(p, rows, guides | patch)
    fs = [f for f in faces if all(p[t] for t, m in f)]
    ext = [f for f in fs if any(t >= 377 for t, m in f)]
    assert len(fs) == 922 and len(ext) == 520
    assert all(m == 0 for f in ext for t, m in f)
    assert all((*rows[t], (t, 0)) in ext for t in (24538, 24566))
    assert set(core + earlier) <= set(fs)
    req, _ = sector(11)
    n = Counter(t for f in fs for t, m in f)
    assert all(n[t] == 7 for h in range(6, 11) for t in req[h])
    zs = [move(p[t], m)[2] for f in fs for t, m in f]
    assert max(z.hi for z in zs) - min(z.lo for z in zs) < 9 * Q
    block = [box(lifted(p, f, 0)) for f in fs]
    for i, b in enumerate(block):
        pairs([b], block[:i])
    for k in range(1, 9):
        pairs(block, [box(lifted(p, f, k)) for f in (fs if k == 8 else core)])
        if k < 8:
            pairs(
                [box(lifted(p, f, 0)) for f in core],
                [box(lifted(p, f, k)) for f in ext],
            )
    print("both edges reopened at spacing eight", len(patch) - 2, "guide changes")


if __name__ == "__main__":
    run()
