"""Locate every possible ordinary counterexample with absolute heights at most 3/4."""

import argparse
from collections import Counter
from fractions import Fraction
from itertools import product

import star_middle
import star_orbits
import star_strip
from star_bounds import verify
from star_grid import PI, S, arc, atan


def classify(word):
    assert word[0] == 2 and word[6] in (-2, -1)
    assert -1 <= word[1] <= 1 and -1 <= word[2] <= 1 and -2 <= word[5] <= 1
    assert -1 <= word[3] <= 0 and -1 <= word[4] <= 0
    outside = [j for j in (1, 2, 5) if word[j] not in (-1, 0)]
    assert len(outside) <= 1
    if outside:
        assert word[6] == -2
        if outside == [1]:
            assert word[1] == 1
        else:
            assert outside == [5] and word[5] == -2 and word[1] == 0
    assert any(all(word[j] in (-1, 0) for j in range(i, i + 4)) for i in (1, 2))
    return f"extra at {outside[0]}" if outside else "none"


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
    paid = {}
    pending = Counter()
    total = 0
    for i, w in enumerate(sorted(words)):
        if i in missing:
            pending[classify(w)] += 1
            total += words[w]
        else:
            paid[i] = " ".join(str(k * 250000000000) for j in w for k in (j, j + 1))
    print(
        len(paid),
        "covered orbits.",
        sum(pending.values()),
        "omitted orbits in",
        total,
        "products.",
        flush=True,
    )
    assert len(paid) + sum(pending.values()) == len(words)
    assert pending <= Counter({"none": 58, "extra at 1": 16, "extra at 5": 6})
    assert sum(pending.values()) <= 80 and total <= 2184
    print("Omitted", sorted(pending.items()), flush=True)
    return paid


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
    print(f"Verified {len(paid)} assigned products at B > .0010079.")


if __name__ == "__main__":
    main()
