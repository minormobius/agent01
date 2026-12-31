"""Independent fan repairs. Replay with assertions enabled."""

from long_straight_restore import (
    baseline,
    here,
    json,
    rows,
    req,
    start,
    boundary,
    realize,
    spacing,
    box,
    lifted,
    pairs,
)

bank = json.loads((here / "long_straight_assemble.json").read_text())


def unpack(g):
    return {int(t): x for t, x in g.items()}


def changes(guides):
    return {i: x for i, x in guides.items() if baseline.get(i) != x}


def stage(before, guides, patches):
    # Propagate the patch number along every parent link of every occupied
    # vertex. Prohibit interference even if two dependency paths happen to cancel.
    owner = {}
    patches = {int(v): unpack(edits) for v, edits in patches.items()}
    assert set(patches) <= set(req[11]) - before[2]
    guides = guides.copy()
    for v, patch in patches.items():
        for i, x in patch.items():
            assert i not in owner and i >= 377 and x is not None and guides.get(i) != x
            owner[i] = v
            guides[i] = x
    after = realize(changes(guides))
    assert before[2] | set(patches) == after[2]
    assert after[3] == before[3] | (set(owner) & boundary)
    for i in sorted(guides):
        if guides[i] is None:
            continue
        seen = {owner[t] for t, m in rows[i] if t in owner}
        if i in owner:
            seen.add(owner[i])
        if seen:
            assert len(seen) == 1
            owner[i] = seen.pop()
    assert set(before[1]) <= set(after[1])

    def label(g):
        used = {owner[t] for t, m in g if t in owner}
        assert len(used) <= 1
        return next(iter(used), None)

    for g in set(after[1]) - set(before[1]):
        centers = {i for i, m in g if i in patches}
        assert centers == {label(g)}

    # Pairs at a single height not checked by the two complete states
    # consist of a changed face and an unchanged choice from another patch.
    def boxes(v):
        p, fs, _, _ = v
        d = {j: [] for j in patches}
        for f in fs:
            j = label(f)
            if j is not None:
                d[j].append(box(lifted(p, f, 0)))
        return d

    old, new = boxes(before), boxes(after)
    for i, a in old.items():
        for j, b in new.items():
            if i != j:
                pairs(a, b)
    print(
        len(owner),
        "dependent vertices",
        len(patches),
        "independent repairs",
        sorted(patches),
        flush=True,
    )
    return after, guides


def run():
    old = realize({})
    g = baseline | unpack(bank["first"])
    entry = realize(changes(g))
    assert (
        len(old[2]) == 147
        and old[2] <= entry[2]
        and len(entry[2]) == 151
        and entry[3] == boundary
    )
    states = [entry]
    for patches in bank["stages"]:
        entry, g = stage(entry, g, patches)
        states.append(entry)
    spacing(states)
    print(
        "verified",
        len(entry[2]),
        "of",
        len(req[11]),
        "full stars, all",
        len(entry[3]),
        "rim edges",
    )


if __name__ == "__main__":
    run()
