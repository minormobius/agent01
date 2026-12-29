"""Choose disjoint proof jobs from the independently reconstructed grid."""

from pathlib import Path
import sys
from hashlib import sha256
from collections import defaultdict

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "followup"))
from grid import grid, plan, ids  # noqa: E402


def batches(src):
    words, counts = grid()
    heights = {
        i: " ".join(str(k * 250000000000) for a in w for k in (a - 4, a - 3))
        for i, w in enumerate(words)
    }
    mul = {i: counts[w] for i, w in enumerate(words)}
    direct, tables = ids(src, "orbits"), ids(src, "strip")
    assert direct | tables == heights.keys() and len(direct & tables) == 1299
    by = defaultdict(dict)
    for name in ("orbits", "strip"):
        for code, *indices in plan(src, name):
            for i in indices:
                if name == "strip" and i in direct:
                    continue
                if name == "orbits":
                    b = "chains"
                elif code in (8, 16, 24, 32, 71):
                    b = str(code)
                elif code >= 64:
                    b = "short"
                elif code in (*range(17, 24), *range(40, 47)):
                    b = "residual"
                else:
                    b = "joined"
                by[b][i] = code
    seen = set()
    for key in sorted(by):
        group = by[key]
        assert seen.isdisjoint(group)
        seen.update(group)
        data = "".join(f"{i} {mul[i]} {group[i]} 4764940 {heights[i]}\n" for i in sorted(group))
        print(key, len(group), sum(mul[i] for i in group), sha256(data.encode()).hexdigest())
    assert seen == set(heights)
    return by, heights, mul


def main(src, parts):
    by, jobs, weights = batches(src)
    sys.path.insert(0, str(src.resolve()))
    import star_orbits
    import star_middle
    import star_bounds

    assert (jobs, weights) == star_orbits.roots()
    direct, rest = star_middle.select(jobs)
    assert (
        by["chains"] == direct
        and {i: c for b in by if b != "chains" for i, c in by[b].items()} == rest
    )
    print("All coordinates, multiplicities and method choices agree.")
    star_bounds.verify()
    assert len(set(parts)) == len(parts)
    for key in parts:
        rows = by[key]
        print("Starting", key, len(rows), flush=True)
        if key == "chains":
            star_middle.replay(jobs, rows, {})
        else:
            star_middle.replay(jobs, {}, rows)
        print("Passed", key, len(rows), sum(weights[i] for i in rows), flush=True)


if __name__ == "__main__":
    main(Path(sys.argv[1]), sys.argv[2:])
