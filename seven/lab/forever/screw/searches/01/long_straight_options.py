"""Independent sets of conditional fan repairs on the translating strip."""

from long_straight_assemble import stage, changes, unpack
from long_straight_limits import guides169, data as census, fans
from long_straight_restore import (
    data,
    json,
    here,
    req,
    levels,
    start,
    baseline,
    realize,
    spacing,
)
from collections import Counter
from long_straight_more import build

groups = json.loads((here / "long_straight_options.json").read_text())


def run():
    g = guides169()
    anchor = realize(changes(g))
    assert len(anchor[2]) == 169
    old = {i: x for i, x in g.items() if i < start}
    other = unpack(data["common"] | data["A"])
    assert set(old) == set(other)
    assert all(old[i] == other[i] for i in old if levels[i] <= 8)
    erase = {i: None for i in baseline if i >= start}
    seeds = {name: guides | erase for name, guides in [("169", old), ("A", other)]}
    empty = {k: realize(changes(base)) for k, base in seeds.items()}
    assert all(not u[2] and not u[3] for u in empty.values())
    # Also permit the larger simultaneous placement at neighboring heights.
    more = build()
    assert all(more[i] == old[i] for i in old if levels[i] <= 8)
    large = realize(changes(more))
    assert anchor[2] < large[2] and len(large[2]) == 178
    states = [anchor, large, *empty.values()]
    rescued = {}
    for name, patches in groups:
        for v, patch in patches.items():
            t = int(v)
            assert t not in rescued and t in set(req[11]) - anchor[2]
            assert {i for i in map(int, patch) if i >= start} == set(fans[t])
            first = min(levels[i] for i in map(int, patch))
            assert first >= 9
            if name == "A":
                first = min(first, 9)
            assert (first == 11) == (v in census["solo"])
            rescued[t] = first
        version, _ = stage(empty[name], seeds[name], patches)
        states.append(version)
    assert Counter(rescued.values()) == {11: 31, 10: 12, 9: 21}
    assert set(req[11]) == set(rescued) | anchor[2]
    assert len(req[11]) == 233
    assert set(map(int, next(b["15179"] for k, b in groups if "15179" in b))) - set(
        fans[15179]
    ) == {9379}
    print("guide changes by first band", Counter(rescued.values()), flush=True)
    print("covered per group", [len(p) for name, p in groups], flush=True)
    spacing(states, gap=8)
    print(
        "covered",
        169 + len(rescued),
        "of",
        len(req[11]),
        "in",
        len(groups) + 1,
        "placements, plus the 178 alternative",
    )


if __name__ == "__main__":
    run()
