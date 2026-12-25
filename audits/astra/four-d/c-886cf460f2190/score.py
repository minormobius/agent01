"""P17. Exact eighth powers, disk only. Track many centers per root as well as pair totals."""

from collections import Counter, defaultdict
from fractions import Fraction as F
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "c-d87318ab2769b"))
from geometry import Q, graph, read, dot  # noqa: E402
from lines import lam  # noqa: E402

assert __debug__
base = Path(sys.argv[1]) / "seven"
cut = F(7, 2) ** 8
err = 10**380
scales = [lam ** (8 * k) for k in range(8)]


def eighth(x, d=10**7):
    a, b = 0, d
    while x > F(b, d) ** 8:
        b *= 2
    while b - a > 1:
        mid = (a + b) // 2
        if x > F(mid, d) ** 8:
            a = mid
        else:
            b = mid
    assert F(a, d) ** 8 < x < F(b, d) ** 8
    return a


def interval(lo, hi, d=10**7):
    a = eighth(lo, d)
    b = eighth(hi, d)
    assert a == b
    return a


def shells(G, sources, n):
    layers = [set(sources)]
    seen = layers[0].copy()
    for _ in range(n):
        fresh = set.union(*(G[x] for x in layers[-1])) - seen
        seen.update(fresh)
        layers.append(fresh)
    return layers


def groups(G, rim):
    # Distance to the disk boundary determines which balls are complete.
    bands = shells(G, rim, 6)
    assert list(map(len, bands)) == [1008, 385, 147, 56, 21, 7, 1]
    for c in sorted(set.union(*bands[4:])):
        paths = shells(G, [c], 7)
        for n in (6, 7):
            if c not in set.union(*bands[n - 2 :]):
                continue
            assert list(map(len, paths[: n - 1])) == [1, 7, 21, 56, 147, 385][: n - 1]
            yield n, c, paths


def summary(data, V, refit, center, r6, r7, expected, table):
    G, _, rings, _ = graph(1625, data["T"][:2240])
    rim = rings[-1]
    assert r6 in G[r7] and r7 in rim and r6 in rings[-2]
    S = [dot(u, u) for u in V]
    assert min(S) > 10**412
    assert 3 * (2 * 10**6 * 10 ** (-71 + 220) * Q + 10 ** (2 * (-71 + 220))) < err
    count = Counter()
    passed = Counter()
    hits = defaultdict(list)
    candidates = defaultdict(list)
    chosen = {}
    by_depth = defaultdict(list)
    for n, c, paths in groups(G, rim):
        # Inside one shell only a maximum squared speed matters.
        vals = [max(S[i] for i in paths[h]) for h in range(n - 1)]
        low, high = [max(scales[n - h] * (v + e) for h, v in enumerate(vals)) for e in (-err, err)]
        for r in sorted(paths[n]):
            case = (n, r in rim)
            count[case] += 1
            assert (high < cut * (S[r] - err)) or (low > cut * (S[r] + err))
            if high < cut * (S[r] - err):
                passed[case] += 1
                hits[n, r].append(c)
            if (n, r) in ((6, r6), (7, r7)) and c == center:
                chosen[n] = interval(low / (S[r] + err), high / (S[r] - err))
            if n == 7 and refit:
                candidates[r].append((low / (S[r] + err), high / (S[r] - err), c))
    assert count == {(6, False): 4858, (6, True): 5516, (7, True): 3647}
    nums = tuple(passed[case] for case in sorted(count))
    assert nums == expected and [chosen[n] // 1000 for n in [6, 7]] == table
    print(
        "refit" if refit else "original",
        "passes in 4858/5516/3647",
        nums,
        "at",
        center,
        r6,
        r7,
        "J6,J7 floor in 1e-7",
        chosen[6],
        chosen[7],
    )
    for (n, r), cs in hits.items():
        by_depth[n].append(len(cs))
    if not refit:
        return
    print(
        "passing centers per successful root",
        [(n, sorted(Counter(by_depth[n]).items())) for n in (6, 7)],
    )
    assert max(by_depth[7]) == 1 and 2 < lam**7 / 400 < 3 and lam**6 / 400 < 1
    best = []
    for r, rows in candidates.items():
        if len(rows) < 3:
            continue
        # Third order statistics of the lower and upper endpoints bound
        # the true third score even when two candidates are tied.
        a, b = [sorted(row[j] for row in rows)[2] for j in (0, 1)]
        best.append((a, b, r))
    lo = min(a for a, b, r in best)
    hi = min(b for a, b, r in best)
    winner = [r for a, b, r in best if a <= hi]
    assert len(winner) == 1 and lo > cut
    print(
        "depth 7 roots with >=3 candidates",
        len(best),
        "best root",
        winner[0],
        "minimum third J floor in 1e-7",
        interval(lo, hi),
    )


if __name__ == "__main__":
    for tag, folder, c, r6, r7, results in [
        (
            "C",
            "side_6",
            6,
            413,
            1092,
            [((0, 215, 0), [47016, 88349]), ((56, 516, 45), [10013, 18650])],
        ),
        (
            "D",
            "side_6b",
            3,
            402,
            654,
            [((0, 68, 0), [53381, 119405]), ((83, 278, 53), [16218, 29689])],
        ),
    ]:
        print("Frame", tag)
        z = read(base / "lab/refit/bridges/complete" / folder / "frame.json")
        assert z["Q"] == Q
        for k, U in enumerate([z["V"], read(base / "papers/p17" / (tag + ".json"))]):
            summary(z, U, k, c, r6, r7, *results[k])
