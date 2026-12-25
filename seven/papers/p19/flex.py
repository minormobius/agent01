from pathlib import Path
import sys

local = Path(__file__).resolve().parent
sys.path.insert(0, str(local.parent / "p18"))
import motions as m
from tiling import (
    base,
    json,
    read,
    layers,
    tree,
    structure,
    geometry,
    clearance,
    order,
    here,
    norm2,
    isqrt,
    h,
)


def run():
    m.here = local
    c = read("C")
    attached = json.loads((base / "side_6" / "strips.json").read_text())["strips"]
    t, e, fans = structure(c, attached)
    geometry(c, e, fans)
    clearance(c, t, 8906, 9100, initial=2240)
    z = read("D")
    strips = json.loads((base / "side_6b" / "strips.json").read_text())["strips"]
    t, e, fans = structure(z, strips)
    geometry(z, e, fans)
    clearance(z, t, 21778, 22300, initial=2240)
    W, quiet, centers = m.flex("D130", z, t, e, fans)
    S = {i for i, w in enumerate(W) if any(w)}
    for o in [1, -1]:
        a = layers(tree(130, 573, o, 13))
        assert not a[-1] and not (S & set(sum(a[1:], [])))
        assert len(set(sum(a, []))) == sum(map(len, a))
        print(
            "Orientation",
            o,
            "reached",
            sum(map(len, a)) - 1,
            "levels",
            list(map(len, a)),
        )
        print("Unexpanded at depth four", [i for i in a[4] if i >= 617])
    print(
        "First-ring lower in millionths",
        sum(
            min(
                1000000,
                isqrt(
                    isqrt(
                        isqrt(
                            max(0, norm2(W[i]) - 10**80)
                            * 10**48
                            // (norm2(W[130]) + 10**80)
                        )
                    )
                ),
            )
            for i in order[130]
        ),
    )


if __name__ == "__main__":
    run()
