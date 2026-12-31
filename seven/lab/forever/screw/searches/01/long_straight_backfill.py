"""Exact three-star placements with one earlier defect, and both attempted repairs."""

from long_straight_restore import (
    here,
    json,
    data,
    req,
    levels,
    original,
    rows,
    grow,
    faces,
    base,
    Counter,
    start,
    Q,
)
from long_straight_limits import guides169, fans, unpack
from long_straight_neighbors import intervals
from long_edge import volumes, scale_det
from long_rim import strict, I
from long_straight89 import choose
from long_28 import sub, dot

book = json.loads((here / "long_straight_backfill.json").read_text())


def crossing(p, ext, t, sign, blocker, den):
    z = p[:]
    # Inflate all three centers and the whole obstructing face independently.
    assert all(m == 0 for i, m in rows[t])
    r = (Q + den - 1) // den
    for v in set(blocker) | {i for i, m in rows[t]}:
        z[v] = tuple(I(x.lo - r, x.hi + r) for x in p[v])
    z[t] = choose([z[v] for v, m in rows[t]], sign, 10**9)
    new = [f for f in faces if (t, 0) in f and all(z[i] for i, m in f)]
    assert len(new) == 2
    for old in ext:
        if tuple(i for i, m in old) != blocker:
            continue
        for f in new:
            assert all(m == 0 for i, m in f)
            assert {i for i, m in f} <= {t, *(i for i, m in rows[t])}
            for j in range(6):
                if strict(
                    [
                        scale_det(*v)
                        for v in volumes(
                            [z[i] for i, m in old], [z[i] for i, m in f], j
                        )
                    ]
                ):
                    print(t, sign, den, old, f, j)
                    return
    raise AssertionError((t, sign))


def build(first, t, center, plus, minus):
    g = (
        {i: h for i, h in guides169().items() if i < start}
        if first == 9424
        else unpack(data["common"] | data["A"])
    )
    edits = unpack(book[str(first)])
    assert min(edits) >= levels.index(9)
    h = {i: x for i, x in (g | edits).items() if x is not None}
    run = intervals(3)[first]
    assert set(h) == (set(g) - {t}) | {a for v in run for a in fans[v]}
    p = original[:377] + [None] * (len(rows) - 377)
    grow(p, rows, h)
    fs = [f for f in faces if all(p[i] for i, m in f)]
    ext = [f for f in fs if any(i >= 377 for i, m in f)]
    assert set(fs) == set(base() + ext) and all(m == 0 for f in ext for i, m in f)
    n = Counter(i for f in fs for i, m in f)
    assert max(n.values()) == 7
    assert all(n[v] == 7 for j in range(6, 10) for v in req[j])
    lost = [v for v in req[10] if n[v] != 7]
    print(first, lost, [n[v] for v in lost])
    assert lost == [center] and n[center] == 5
    assert {v for v in req[11] if n[v] == 7} == set(run)
    a, b, c = [p[i] for i, m in rows[t]]
    d = dot(sub(b, a), sub(c, a))
    assert 2 * d.lo > -Q and d.hi < Q
    crossing(p, ext, t, 1, plus, 500 if first == 9424 else 200)
    crossing(p, ext, t, -1, minus, 1000 if first == 9424 else 500)
    return p, ext


def versions():
    return [
        build(9424, 15248, 5824, (15249, 9424, 24673), (2226, 1375, 3601)),
        build(15250, 15249, 3599, (15250, 24674, 39925), (5808, 15206, 9397)),
    ]


def run():
    from long_straight_triples import groups, verify_runs

    assert set(book) == {"9424", "15250"}
    assert intervals(3)[9424] == [9424, 15250, 15251]
    assert intervals(3)[15250] == [15250, 15251, 9425]
    missing = verify_runs(3, groups, 147, extra=versions())
    assert missing == {9424, 15250} and len(groups) == 34
    print("231 of 231 triples with at least 88 of 89 earlier stars")


if __name__ == "__main__":
    run()
