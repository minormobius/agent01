"""Certify the ordinary inequality on the closed cube of radius 3/4."""

import argparse
from collections import Counter
from fractions import Fraction
from itertools import product

import star_middle
import star_orbits
import star_strip
from star_bounds import verify
from star_grid import PI, S, arc, atan


def inventory():
    p = (16 * atan(Fraction(1, 5)) - 4 * atan(Fraction(1, 239))) * S
    assert PI + Fraction(1, 10) < p < PI + 1 - Fraction(1, 10)
    words = Counter()
    counts = Counter()
    for w in product(range(-3, 3), repeat=7):
        faces = [arc(w[i - 1], w[i]) for i in range(7)]
        if None in faces:
            counts["face"] += 1
        elif sum(a for a, b in faces) > 2 * (PI + 1):
            counts["above"] += 1
        elif sum(b for a, b in faces) < 2 * PI:
            counts["below"] += 1
        else:
            words[star_orbits.canonical(w)] += 1
    print(
        "Geometry",
        dict(counts),
        "remaining",
        sum(words.values()),
        "orbits",
        len(words),
        flush=True,
    )
    assert counts == {"above": 15056, "below": 39452}
    assert sum(words.values()) == 225428 and len(words) == 8260
    assert sum(counts.values()) + sum(words.values()) == 6**7
    # The plans only select budgets. Regenerate all physical inputs here.
    keys = range(25629)
    _, outside_chain = star_orbits.partition(keys)
    _, outside_tables = star_strip.partition(keys)
    missing = outside_chain & outside_tables
    assert missing.isdisjoint(range(len(words)))
    jobs = {
        i: " ".join(str(k * 250000000000) for j in w for k in (j, j + 1))
        for i, w in enumerate(sorted(words))
    }
    print("All", len(jobs), "products have proof assignments.", flush=True)
    return jobs


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument(
        "--replay", action="store_true", help="also check every assigned payment"
    )
    args = p.parse_args()
    if not __debug__:
        raise RuntimeError("Enable assertions")
    paid = inventory()
    first, rest = star_middle.select(paid)
    if not args.replay:
        print("Inventory only. No payment proofs replayed.")
        return
    verify()
    star_middle.replay(paid, first, rest)
    print(f"Verified all {len(paid)} products on the closed cube at B > .0010079.")


if __name__ == "__main__":
    main()
