"""Recheck full assignments outside the 26 multiple-steep cases in the 54-word cut."""

from pathlib import Path
import sys


def main(src):
    sys.path.insert(0, str(src.resolve()))
    import star_bounds
    import star_middle
    import star_orbits

    star_bounds.verify()
    jobs, weights = star_orbits.roots()
    chosen = {
        i
        for line in (src / "star_arch.plan").read_text().splitlines()
        for i in map(int, line.split()[1:])
    }
    assert len(chosen) == 54 and sum(weights[i] for i in chosen) == 165
    exceptions = {12716, 12844, 15612, 22890}
    singles = {
        i
        for i in chosen - exceptions
        if list(map(int, jobs[i].split()))[::2].count(750000000000) == 1
    }
    assert len(singles) == 24
    sought = singles | exceptions | {22196}
    assert len(sought) == 29 and sought <= chosen
    cases = {i: jobs[i] for i in sorted(sought)}
    first, rest = star_middle.select(cases)
    star_middle.replay(cases, first, rest)
    print("All 29 supplementary whole words passed.")


if __name__ == "__main__":
    main(Path(sys.argv[1]))
