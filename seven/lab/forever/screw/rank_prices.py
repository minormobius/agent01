"""Check the seven-position binary counts in rank_prices.md."""

import argparse
from collections import Counter
from itertools import product
from pathlib import Path
from subprocess import run
from tempfile import TemporaryDirectory

# Thousandths. The three C prices apply when there is no adjacent jump.
PRICES = (-3080, -490, 1)


def bound(word):
    value = 0
    for i, letter in enumerate(word):
        if letter == "J":
            value += 2000
        if letter == "C":
            sides = word[i - 1] + word[(i + 1) % 7]
            value += 1000 if "J" in sides else PRICES[sides.count("S")]
    return value


def canonical(word):
    return min(x[i:] + x[:i] for x in (word, word[::-1]) for i in range(7))


def counts():
    # A sum of at least 4.765 suffices. Check without rounding sqrt(5).
    assert (70000000 + 10079 - 47650000) ** 2 < 5 * 10**14
    low = Counter()
    for k in range(1, 8):
        costs = {}
        bad = Counter()
        for letters in product("CJS", repeat=7):
            if letters.count("J") != k:
                continue
            word = "".join(letters)
            key = canonical(word)
            value = bound(word)
            assert costs.setdefault(key, value) == value
            if value < 4765:
                bad[key] += 1
        low[k] = min(costs.values())
        print(k, len(costs), low[k], len(bad), sum(bad.values()))
        if k == 3:
            assert bad == {"CCCCJJJ": 7, "CCCJJJS": 14}
        if k > 3:
            assert not bad
    assert [low[k] for k in range(1, 8)] == [
        -8320,
        -3240,
        1840,
        6920,
        10000,
        12000,
        14000,
    ]
    # The two-ray check raises the CCCJJJS sum to at least 4.765.
    assert 3 * 2000 + 1000 - 2235 == 4765
    print("After the two-ray bound, only CCCCJJJ remains at k = 3.")


def main():
    if not __debug__:
        raise RuntimeError("Enable assertions")
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--counts", action="store_true", help="skip both interval tests")
    args = parser.parse_args()
    if not args.counts:
        for name in ("rank_prices.cpp", "rank_pair.cpp"):
            source = Path(__file__).with_name(name)
            with TemporaryDirectory() as folder:
                exe = str(Path(folder) / "prices")
                run(
                    [
                        "g++",
                        "-std=c++17",
                        "-O3",
                        "-Wall",
                        "-Wextra",
                        "-Werror",
                        "-fsanitize=signed-integer-overflow",
                        "-fno-sanitize-recover=all",
                        str(source),
                        "-o",
                        exe,
                    ],
                    check=True,
                )
                run([exe], check=True)
    counts()


if __name__ == "__main__":
    main()
