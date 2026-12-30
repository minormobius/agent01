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
gaps = {k: later[k] for k in ("63007", "82002", "82003")} | {
    "99209": {3597},
    "101003": {5821},
    "121003": {5825},
    "123000": {3601},
    "123008": {3598},
    "123010": {3599},
    "141002": {3600},
    "five": {5809, 3589},
    "99000": {5808, 5810},
    "101000": {5811, 3590},
    "111307": {3589, 5822, 5823},
    "111714": {5800, 5797, 3582},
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
    # The pairwise disjoint rows alone suffice for any 12 requests.
    keys = (
        "63007",
        "82002",
        "99209",
        "101003",
        "121003",
        "123000",
        "123008",
        "123010",
        "141002",
        "82003",
        "five",
        "99000",
        "101000",
    )
    used = set()
    for k, size in zip(keys, [1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 2, 2, 2], strict=True):
        assert len(gaps[k]) == size and used.isdisjoint(gaps[k])
        used.update(gaps[k])
    assert len(used) == 17 and used <= set(children)


def coverage():
    packing()
    # Count the requests of each size by their set of surviving witnesses.
    # A child present in all rows only affects the final binomial factor.
    choices = sorted(gaps.values(), key=len)
    support = sorted(set.union(*choices))
    assert set(support) <= set(children)
    limit = 13
    outside = len(children) - len(support)
    dp = [Counter() for _ in range(limit + 1)]
    dp[0][(1 << len(choices)) - 1] = 1
    for v in support:
        mask = sum(1 << i for i, g in enumerate(choices) if v not in g)
        for n in range(limit, 0, -1):
            for active, count in dp[n - 1].items():
                dp[n][active & mask] += count
    for n in range(limit + 1):
        hist = Counter()
        for j in range(n + 1):
            for active, count in dp[j].items():
                i = (active & -active).bit_length() - 1
                best = 89 - len(choices[i]) if active else 0
                hist[best] += count * comb(outside, n - j)
        assert sum(hist.values()) == comb(89, n)
        print(n, "requested", dict(hist))
    missed = uncovered(limit)
    assert hist[0] == len(missed) == 4 and all(len(m) == limit for m in missed)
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
