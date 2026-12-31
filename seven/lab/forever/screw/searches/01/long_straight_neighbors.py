"""Adjacent requests on the straight translating strip, with eight bands fixed."""

from long_straight_options import (
    build,
    guides169,
    unpack,
    changes,
    data,
    here,
    json,
    req,
    levels,
    baseline,
    start,
    realize,
    spacing,
    fans,
)

groups = json.loads((here / "long_straight_neighbors.json").read_text())
following = dict(zip(req[11], req[11][1:]))


def edges(centers):
    return {a for a, b in following.items() if a in centers and b in centers}


def build_group(name, block, templates):
    # Assemble the indicated state all at once. Separation will be checked
    # for the resulting state, independent of how its guides were found.
    g = templates[name].copy()
    centers = set()
    edited = set()
    for label, delta in block.items():
        i = int(label)
        j = following[i]
        assert fans[i][1] == fans[j][0]
        assert not centers.intersection((i, j))
        centers.update((i, j))
        patch = unpack(delta)
        assert all(t >= 2584 and h is not None for t, h in patch.items())
        assert edited.isdisjoint(patch)
        edited.update(patch)
        assert {t for t in patch if t >= start} == set(fans[i]) | set(fans[j])
        g.update(patch)
    placed = realize(changes(g))
    assert placed[2] == centers and len(placed[3]) == 3 * len(block)
    return placed


def run():
    assert len(following) == 232 and levels.index(9) == 2584
    g = build()
    main = realize(changes(g))
    covered = edges(main[2])
    assert len(main[2]) == 178 and len(covered) == 159
    states = [main]
    fixed = {i: x for i, x in guides169().items() if i < start}
    other = unpack(data["common"] | data["A"])
    assert set(other) == set(fixed)
    assert all(g[i] == fixed[i] == other[i] for i in fixed if levels[i] <= 8)
    erase = {i: None for i in baseline if i >= start}
    templates = {"169": fixed | erase, "A": other | erase}
    for name, block in groups:
        assert covered.isdisjoint(map(int, block))
        version = build_group(name, block, templates)
        assert edges(version[2]) == set(map(int, block))
        covered.update(edges(version[2]))
        states.append(version)
    assert covered == set(following)
    assert len(states) == 25
    assert following[9397] == 15207 and fans[9397][1] == 24604
    spacing(states)
    print(
        len(covered),
        "of",
        len(following),
        "neighboring pairs in",
        len(states),
        "states",
    )


if __name__ == "__main__":
    run()
