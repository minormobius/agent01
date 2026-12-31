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


def intervals(width):
    assert 2 <= width <= len(req[11])
    row = req[11]
    return {row[i]: row[i : i + width] for i in range(len(row) - width + 1)}


def build_group(name, block, templates, runs, width):
    # Verify each simultaneous state as a whole. A shared rim edge has just
    # one guide even though two consecutive fans need its triangle.
    g = templates[name].copy()
    centers = set()
    edited = set()
    for label, delta in block.items():
        requested = runs[int(label)]
        for i, j in zip(requested, requested[1:]):
            assert fans[i][1] == fans[j][0]
        assert centers.isdisjoint(requested)
        centers.update(requested)
        patch = unpack(delta)
        assert all(t >= 2584 and h is not None for t, h in patch.items())
        assert edited.isdisjoint(patch)
        edited.update(patch)
        assert {t for t in patch if t >= start} == {
            t for i in requested for t in fans[i]
        }
        g.update(patch)
    placed = realize(changes(g))
    assert placed[2] == centers and len(placed[3]) == (width + 1) * len(block)
    return placed


def verify_runs(width, choices, base_count, extra=()):
    assert levels.index(9) == 2584
    runs = intervals(width)

    def starts(centers):
        return {i for i, run in runs.items() if centers.issuperset(run)}

    g = build()
    main = realize(changes(g))
    covered = starts(main[2])
    assert len(main[2]) == 178 and len(covered) == base_count
    states = [main]
    fixed = {i: x for i, x in guides169().items() if i < start}
    other = unpack(data["common"] | data["A"])
    assert set(other) == set(fixed)
    assert all(g[i] == fixed[i] == other[i] for i in fixed if levels[i] <= 8)
    erase = {i: None for i in baseline if i >= start}
    templates = {"169": fixed | erase, "A": other | erase}
    for name, block in choices:
        assert covered.isdisjoint(map(int, block))
        version = build_group(name, block, templates, runs, width)
        assert starts(version[2]) == set(map(int, block))
        covered.update(starts(version[2]))
        states.append(version)
    missing = set(runs) - covered
    print("missing", sorted(missing), flush=True)
    spacing([*states, *extra])
    print(len(covered), "of", len(runs), "runs of", width, "in", len(states), "states")
    return missing


def run():
    assert len(following) == 232 and len(groups) == 24
    assert following[9397] == 15207 and fans[9397][1] == 24604
    missing = verify_runs(2, groups, 159)
    assert not missing


if __name__ == "__main__":
    run()
