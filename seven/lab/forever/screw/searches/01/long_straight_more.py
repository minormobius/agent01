"""Later repairs on the 169-star sector. Replay with assertions enabled."""

from long_straight_limits import guides169, data as census
from long_straight_assemble import (
    stage,
    changes,
    here,
    json,
    req,
    boundary,
    realize,
    spacing,
)

stages = json.loads((here / "long_straight_more.json").read_text())


def build():
    guides = guides169()
    for patches in stages:
        for patch in patches.values():
            guides.update({int(t): x for t, x in patch.items()})
    return guides


def run():
    g = guides169()
    before = realize(changes(g))
    assert len(before[2]) == 169 and before[3] == boundary
    states = [before]
    for patches, total in zip(stages, [171, 173, 176, 178], strict=True):
        current, g = stage(states[-1], g, patches)
        assert len(current[2]) == total and current[3] == boundary
        states.append(current)
    assert g == build()
    spacing(states)
    gained = states[-1][2] - before[2]
    lifted = gained & set(map(int, census["cuts"]))
    assert lifted == {9349, 15252, 15269}
    print("previously excluded", sorted(lifted))
    print(
        "verified",
        len(states[-1][2]),
        "of",
        len(req[11]),
        "with",
        len(boundary),
        "edge triangles",
    )


if __name__ == "__main__":
    run()
