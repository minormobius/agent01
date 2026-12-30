"""Two 85-star refits and a sharp intermediate 84-star cap."""

from collections import Counter
from long_straight10 import (
    here,
    json,
    Q,
    build,
    place,
    original,
    rows,
    faces,
    levels,
    order,
    start,
    edges,
    children,
    fans,
    data,
    target,
    segment,
    canonical,
    check_fan,
)
from long_straight_repair import b, spacing

record = json.loads((here / "long_straight84.json").read_text())
excluded = {3582, 5798, 3589, 5809}
gaps = excluded | {5799}
extra = {"left": {5802}, "both": {3585}, "wide": set()}


def recipe(state):
    ref = "wide" if state in record["recover"] else state
    edits = {int(t): x for t, x in record["states"][ref].items()}
    guides = {int(t): x for t, x in data["guides"].items()} | b
    assert all(t >= 987 and x != guides.get(t) for t, x in edits.items())
    assert {t for t in edits if t < 2584} == ({1368} if ref == "wide" else set())
    if state == "left":
        assert {t for t in edits if t < start} == {3585, 3586, 3587, 5804, 5806}
    missing = gaps | extra[ref]
    if state != ref:
        more = {int(t): x for t, x in record["recover"][state].items()}
        assert all(t >= 987 and (guides | edits).get(t) != x for t, x in more.items())
        early = {3582, 3583, 5798}
        if state == "open":
            early.update({2214, 3581, 5796})
        assert {t for t in more if t < start} == early
        edits.update(more)
        missing = missing - {3582}
    return guides | edits, missing


def refit(state, common):
    guides, missing = recipe(state)
    assert {3586, 3601, 5803, 5804, 5826} <= set(children) - missing
    return verify(guides, missing, state, common)


def verify(guides, missing, state, common):
    use = {str(t): x for t, x in guides.items() if x is not None}
    p = place(original[:377] + [None] * (len(rows) - 377), use)
    fs = [g for g in faces if any(t >= 377 for t, m in g) and all(p[t] for t, m in g)]
    assert all(m == 0 for g in fs for t, m in g)
    count = Counter(t for g in common + fs for t, m in g)
    assert set(count) == {t for t, x in enumerate(p) if x}
    assert sum(count[t] == 7 for t in range(55, 144)) == 43
    want = set(children) - missing
    for h, goal in enumerate(
        [{322, 323, 199, 324, 325}, set(target), set(segment), want], 6
    ):
        assert {t for t in count if levels[t] == h and count[t] == 7} == goal
    assert all(p[t] for t in edges)
    assert {t for t in count if t >= start} == {t for f in fans.values() for t in f} - {
        fans[v][-1] for v in missing
    }
    assert len(count) == 593 + len(want) and len(common) + len(fs) == 742 + 2 * len(
        want
    )
    print(
        state,
        len(want),
        "stars",
        len(count),
        "vertices",
        len(common) + len(fs),
        "faces",
        flush=True,
    )
    return p, fs


def single(p, core):
    # This comparison includes the six-band translates via spacing().
    v = 5799
    guide = record["single"]
    assert set(map(int, guide)) == set(fans[v])
    q = place(p, guide)
    fs = [g for g in faces if any(t >= start for t, m in g) and all(q[t] for t, m in g)]
    assert len(fs) == 5 and all(m == 0 for g in fs for t, m in g)
    assert len(fs) + sum((v, 0) in g for g in core) == 7
    return q, [g for g in core if any(t >= 377 for t, m in g)] + fs


def capacity(p, core):
    names = {canonical(g) for g in core}

    def known(f):
        g = tuple(map(tuple, f))
        assert canonical(g) in names and all(t < 377 or m == 0 for t, m in g)
        return g

    powers = {3582: 5, 3589: 5, 5798: 6, 5809: 6, 5799: 8, 3583: 5}
    sizes = {3582: 14, 3589: 61, 5798: 487, 5809: 40, 5799: 186, 3583: 21}
    assert set(map(int, record["cuts"])) == excluded
    assert set(map(int, record["pair"])) == {5799, 3583}
    assert rows[9382] == [(5799, 0), (3583, 0)]
    for v, power in powers.items():
        exempt = None
        if v in excluded:
            cert = record["cuts"][str(v)]
        else:
            cert = record["pair"][str(v)]
            side = int(v == 5799)
            assert fans[v][side] == 9382 and cert[0][side][0][0] == [2215, 0]
            exempt = {9382: [[1, 0, 17]] if v == 5799 else [[1, 147, 174]]}
        left, right, c = check_fan(
            v,
            cert,
            Q // 10**power,
            p,
            core,
            rows,
            faces,
            fans,
            order,
            known,
            reverse=(v == 5798),
            exempt=exempt,
        )
        assert left * right + c["split"] == sizes[v]
        print(
            v,
            sizes[v],
            "terminal cells",
            "exempt" if exempt else "excluded",
            exempt or "",
        )
    assert len(children) - len(excluded) - 1 == 84


if __name__ == "__main__":
    p, groups = build()
    common = groups[6]
    states = {key: refit(key, common) for key in [*extra, "tight", "open"]}
    wide, fs = states["wide"]
    core = common + [g for g in fs if all(t < start for t, m in g)]
    old = wide[:start] + [None] * (len(rows) - start)
    control = single(old, core)
    spacing(p, common, [(p, sum(groups[7:], [])), *states.values(), control])
    capacity(old, core)
