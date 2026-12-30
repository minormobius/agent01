"""Child requests on one eighth band. Separate sharp cap on ninth band K."""

from collections import Counter
from math import comb

from long_straight84 import recipe, verify
from long_straight86 import new_state, record
from long_straight87 import changes
from long_straight88 import table, gaps as later
from long_straight_repair import spacing
from long_straight10 import (
    here,
    json,
    Q,
    rows,
    faces,
    fans,
    order,
    levels,
    canonical,
    check_fan,
    children,
    start,
)

data = json.loads((here / "long_straight_requests.json").read_text())
gaps = {k: later[k] for k in ("63007", "82002", "82003", "63002")} | {
    "99209": {3597},
    "101003": {5821},
    "five": {5809, 3589},
    "99000": {5808, 5810},
    "101000": {5811, 3590},
    "99116": {5825, 5826, 3598},
    "99101": {5825, 5810, 5826, 3590},
    "99017": {5808, 3598, 5822, 5823},
    "113500": {5825, 5826},
    "111903": {3602, 5829, 3598, 3599},
    "111307": {3589, 5822, 5823},
    "111714": {5800, 5797, 3582},
    "111518": {5810, 3589},
    "111310": {5811, 3589},
}


def uncovered(limit):
    # Every uncovered request hits every gap. Grow such sets one gap
    # at a time and prune supersets, keeping the minimal ones.
    pool = {frozenset()}
    for gap in sorted(gaps.values(), key=len):
        candidates = set()
        for s in pool:
            if gap.intersection(s):
                candidates.add(s)
            elif len(s) < limit:
                candidates.update(s | {t} for t in gap)
        pool = set()
        for s in sorted(candidates, key=len):
            if not any(t <= s for t in pool):
                pool.add(s)
    return sorted(tuple(sorted(s)) for s in pool)


def packing():
    # Already sufficient for any nine. No enumeration is needed.
    keys = (
        "63007",
        "82002",
        "99209",
        "101003",
        "82003",
        "five",
        "99000",
        "101000",
        "113500",
        "111903",
    )
    used = set()
    for k, size in zip(keys, [1] * 4 + [2] * 5 + [4], strict=True):
        assert len(gaps[k]) == size and used.isdisjoint(gaps[k])
        used.update(gaps[k])
    assert len(used) == 18 and used <= set(children)


def coverage():
    packing()
    # Count the requests of each size by their set of surviving witnesses.
    # A child present in all rows only affects the final binomial factor.
    choices = sorted(gaps.values(), key=len)
    support = sorted(set.union(*choices))
    assert set(support) <= set(children)
    limit = 10
    outside = len(children) - len(support)
    dp = [Counter() for _ in range(limit + 1)]
    dp[0][(1 << len(choices)) - 1] = 1
    for v in support:
        mask = sum(1 << i for i, g in enumerate(choices) if v not in g)
        for n in range(limit, 0, -1):
            for active, count in dp[n - 1].items():
                dp[n][active & mask] += count
    for n, low in enumerate([88, 88, 88, 88, 87, 87, 87, 87, 87, 85, 0]):
        hist = Counter()
        for j in range(n + 1):
            for active, count in dp[j].items():
                i = (active & -active).bit_length() - 1
                best = 89 - len(choices[i]) if active else 0
                hist[best] += count * comb(outside, n - j)
        assert sum(hist.values()) == comb(89, n) and min(hist) == low
        print(n, "requested", dict(hist))
    missed = uncovered(limit)
    assert hist[0] == len(missed) == 20 and all(len(m) == limit for m in missed)
    return missed


def sharp_k(guides, common):
    delta = {int(t): x for t, x in changes["K"].items()}
    assert min(delta) >= 2584
    p, fs = verify(guides | delta, {3582, 5798}, "K", common)
    base = p[:start] + [None] * (len(p) - start)
    core = common + [f for f in fs if all(t < start for t, m in f)]
    names = {canonical(f) for f in core}

    def known(f):
        g = tuple(map(tuple, f))
        assert canonical(g) in names and all(t < 377 or k == 0 for t, k in g)
        return g

    for v, power, total in [(3582, 6, 45), (5798, 5, 71)]:
        a, b, c = check_fan(
            v,
            data["K"][str(v)],
            Q // 10**power,
            base,
            core,
            rows,
            faces,
            fans,
            order,
            known,
        )
        assert a * b + c["split"] == total
        print("K excludes", v, "cells", total)
    return p, fs


def joint():
    p, groups = new_state(True)
    common = groups[6]
    guides, _ = recipe("open")
    for choice in [record["changes"], record["next"]]:
        guides.update({int(t): x for t, x in choice.items()})
    cases = {}
    for key, missing in gaps.items():
        if key in later:
            assert min(map(int, table[key])) >= start
            delta = changes["I"] | table[key]
        elif key == "five":
            delta = changes[key]
        else:
            delta = data[key]
        assert min(map(int, delta)) >= 2584
        z = guides | {int(t): x for t, x in delta.items()}
        cases[key] = verify(z, missing, key, common)
    k = sharp_k(guides, common)
    spacing(p, common, [k, *cases.values()])
    return cases


if __name__ == "__main__":
    coverage()
    joint()
