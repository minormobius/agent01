"""Independent exact repairs proposed by continuous local fitting."""

from long_straight_more import (
    build,
    here,
    json,
    boundary,
    req,
    stage,
    changes,
    realize,
    spacing,
)

refits = json.loads((here / "long_straight_refits.json").read_text())


def endpoint(n=None):
    g = build()
    for block in refits[:n]:
        for patch in block.values():
            g.update({int(t): v for t, v in patch.items()})
    return g


def run():
    g = build()
    state = realize(changes(g))
    assert len(state[2]) == 178 and state[3] == boundary
    states = [state]
    for k, block in enumerate(refits, 1):
        state, g = stage(state, g, block)
        assert g == endpoint(k) and state[3] == boundary
        states.append(state)
    spacing(states)
    assert len(state[2]) == 188 and len(state[3]) == 234
    print(len(state[2]), "full stars with every edge retained")
    print("remaining", sorted(set(req[11]) - state[2]))


if __name__ == "__main__":
    run()
