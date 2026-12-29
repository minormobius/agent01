"""Disjoint audit batches for the proof selected by star_frontier.py."""

import argparse

import star_bounds
import star_middle
import star_orbits
import star_strip


# The individual chains and layer 71 also have focused replay drivers.
BATCHES = ("chains", "8", "16", "24", "32", "71", "other")


def partition(jobs, weights):
    chains, tables = star_middle.select(jobs)
    batches = {name: {} for name in BATCHES}
    batches["chains"] = chains
    for i, code in tables.items():
        name = str(code) if str(code) in batches else "other"
        batches[name][i] = code
    assigned = set()
    assert len(jobs) == 25629 and sum(weights.values()) == 132665
    for name, rows in batches.items():
        assert rows and assigned.isdisjoint(rows)
        assigned.update(rows)
        print(name, len(rows), "words", sum(weights[i] for i in rows), "starters")
    assert assigned == jobs.keys()
    assert len(chains) == 9973 and len(batches["71"]) == 25
    return batches


def main():
    if not __debug__:
        raise RuntimeError("Enable assertions")
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("batches", nargs="*", help="any of " + " ".join(BATCHES))
    names = p.parse_args().batches
    if len(names) != len(set(names)) or not set(names) <= set(BATCHES):
        p.error("use distinct names from " + " ".join(BATCHES))
    star_bounds.verify()
    jobs, weights = star_orbits.roots()
    batches = partition(jobs, weights)
    if not names:
        print("Inventory only. No payments replayed.")
        return
    for name in names:
        rows = batches[name]
        print("Starting", name, flush=True)
        if name in ("8", "16", "24", "32"):
            masks = star_strip.run(int(name), rows, jobs)
            assert not masks
        elif name == "chains":
            star_middle.replay(jobs, rows, {})
        else:
            star_middle.replay(jobs, {}, rows)
        print("Verified", name, len(rows), "words",
              sum(weights[i] for i in rows), "starters", flush=True)


if __name__ == "__main__":
    main()
