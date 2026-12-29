"""Replay the five last products, or all the tests in layer 71."""

import argparse
from tempfile import TemporaryDirectory

import star_bounds
import star_chain
import star_orbits
import star_roof
import star_span
import star_strip

# Compare against the independent, explicit products from checkpoint d68b81af.
LAST = {
    145558: ("7657575", 298335, 56),
    109305: ("7575755", 239154, 60),
    108962: ("7575445", 159574, 77),
    108941: ("7575435", 147065, 82),
    108808: ("7575335", 118355, 78),
}


def main():
    if not __debug__:
        raise RuntimeError("Enable assertions")
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--full", action="store_true", help="repeat all of layer 71")
    args = p.parse_args()
    star_bounds.verify()
    jobs, weights = star_orbits.roots()
    layers, _ = star_strip.partition(jobs)
    words = layers[71]
    assert len(words) == 25 and sum(weights[i] for i in words) == 103
    methods, batches = star_span.requests(jobs, words)
    cfg = star_span.SETTINGS[4]
    last = batches.pop(cfg)
    assert last.keys() == {32000000 + key for key in LAST}
    ordered = {}
    for key, (word, _, _) in LAST.items():
        assert key % 7 == 0
        heights = [int(d) - 4 for d in word]
        parts = [k * 250000000000 for h in heights for k in (h, h + 1)]
        parts[0] = 937500000000
        label = 32000000 + key
        assert last[label] == (4764940, " ".join(map(str, parts)))
        ordered[label] = last[label]
    with TemporaryDirectory() as folder:
        exe = star_chain.compile_checker(folder)
        if args.full:
            # Different visit caps only stop unsuccessful searches. Combine
            # matching settings so a slow case need not idle the other cores.
            for c in sorted(batches, reverse=True):
                if c[1:] == cfg[1:] and c[0] <= cfg[0]:
                    batch = batches.pop(c)
                    assert ordered.keys().isdisjoint(batch)
                    ordered.update(batch)
        print("Signed tests", len(ordered), cfg, flush=True)
        out = star_chain.run(exe, ordered, cfg)
        for row in out.splitlines():
            i, _state, visits, depth = row.split()
            key = int(i) - 32000000
            if key in LAST:
                print(row, flush=True)
                assert (int(visits), int(depth)) == LAST[key][1:]
        if args.full:
            for settings, batch in sorted(batches.items()):
                star_chain.run(exe, batch, settings)
    if args.full:
        star_roof.replay(jobs, methods, star_span.ARCH)
        print("Complete layer 71 replay passed.")


if __name__ == "__main__":
    main()
