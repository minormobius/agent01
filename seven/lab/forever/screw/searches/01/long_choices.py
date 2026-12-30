"""Arbitrary choices in the 24 old gaps, while keeping 27 original fans."""

import argparse
from itertools import product
from long_joined import load, boundary
from long_search import base_faces, checked, ids, encode, fans
from long_five import realize, proof
from long_rim import construct, sub, dot
from collections import Counter
from long_words import boxes_for, test
from long_foldpair import run as previous


def maximal(data, R, free):
    """Check every omitted R fan for this particular pair of nine-center choices."""
    X, F, m, h = construct(R)

    def new(a):
        g = sorted(free | {a})
        r = dict(R, extra=g, choices=R["choices"][:143] + data[str(a)])
        J, fs, move, k = realize(r)
        idx = ids(g)
        Z = dict(zip(idx, J))
        fs = [tuple((idx[t], j) for t, j in f) for f in fs[len(base_faces) :]]
        boxes, H, k = boxes_for(Z, fs, move, k)
        return Z, {j: list(boxes(j)) for j in range(-10, 11)}, H

    left, right = map(new, (58, 71))

    def check(v):
        active = set(ids([v]))
        f = [q for q in F[len(base_faces) :] if all(t in active for t, i in q)]
        assert len(f) == len(fans[v]) + 1
        boxes, H, k = boxes_for(X, f, m, h)
        first = list(boxes(0))
        for Z, D, W in (left, right):
            for t in set(fans[v]) & Z.keys():
                d = sub(X[t], Z[t])
                if dot(d, d).lo > 0:
                    return "shared"
            for j in range(-10, 11):
                ok, res = test(first, D[j])
                if not ok:
                    return "pierce"
            assert min(z.lo for z in H + W) + 11 * h.lo > max(z.hi for z in H + W)
        return "possible"

    counts = Counter(check(v) for v in R["extra"] if v not in data["retain"])
    assert counts == {"shared": 7, "pierce": 31}
    print("other original fans", counts)


def control(outer, keep, parent, items):
    """Directly lift a mixed period. This test uses no cross-order table."""
    keep = set(keep)
    choices = [outer | {58}, outer | {71}, set(), {71, 92}, {58, 68, 103}]
    n = len(choices)
    ps = {}
    fs = []
    for j, s in enumerate(choices):
        v = 71 if 71 in s else 58
        g = outer | {v}
        a = parent | dict(zip(ids(g)[144:], items[str(v)]))
        record = encode(keep | s, a)
        p, F, m, h = realize(record)
        t = ids(keep | s)
        for i, z in zip(t, p, strict=True):
            ps[i, j] = m(z, j)
        fs.extend(tuple(((t[i], (l + j) % n), (l + j) // n) for i, l in f) for f in F)
    c = Counter(v for f in fs for v, _ in f)
    for j, s in enumerate(choices):
        assert {v for v in boundary if c[(v, j)] == 7} == keep | s
    proof.all_pairs(ps, fs, lambda z, d: m(z, n * d), proof.rat(n) * h)
    print("period-five control", len(ps), len(fs), list(map(len, choices)))


def run(full=False):
    if full:
        previous()
    r = load("rim65")
    old = set(r["extra"])
    gaps = set(boundary) - old
    possible = gaps - set(map(int, load("capacity65")["negative"]))
    assert len(gaps) == 24
    assert possible == {58, 71, 68, 92, 96, 99, 103, 112, 121, 126}
    alternatives = {58, 71}
    free = possible - alternatives
    items = load("choices")
    keep = items["retain"]
    assert len(keep) == 27 and set(keep) < old
    parent = dict(zip(ids(old)[1:], r["choices"], strict=True))

    def layout(v):
        requested = free | {v}
        group = sorted(set(keep) | requested)
        t = ids(requested)[144:]
        assert len(group) == 36 and set(t).isdisjoint(ids(keep))
        values = parent | dict(zip(t, items[str(v)], strict=True))
        record = encode(group, values)
        assert record["choices"][:143] == r["choices"][:143]
        # Establish the within-letter and old-strip cases independently.
        pts, _ = checked(record)
        _, ff, move, h = realize(record)
        types = ids(group)
        assert ff[: len(base_faces)] == base_faces
        added = [tuple((types[i], j) for i, j in f) for f in ff[len(base_faces) :]]
        assert all(j == 0 for f in added for i, j in f)
        assert len(added) == 148
        return boxes_for(pts, added, move, h)

    A, B = map(layout, (58, 71))
    heights = A[1] + B[1]
    low = min(z.lo for z in heights)
    high = max(z.hi for z in heights)
    assert low + 10 * A[2].lo > high
    counts = []
    for left, right in ((A, B), (B, A)):
        first = list(left[0](0))
        total = 0
        for d in range(1, 10):
            ok, result = test(first, list(right[0](d)))
            assert ok, result
            total += result
        counts.append(total)
    assert counts == [188, 193]
    print("mixed orders through offset 9", counts)
    maximal(items, r, free)
    control(free, keep, parent, items)
    # Every maximal assignment contains eight free labels and one of 58,71.
    for baseline in ("rim65", "rim66"):
        active = set(load(baseline)["extra"])
        assert active == (old if baseline == "rim65" else old | {121})
        candidates = possible - active
        valid = 0
        for mask in product((0, 1), repeat=len(candidates)):
            group = {a for a, b in zip(sorted(candidates), mask) if b}
            if alternatives <= group:
                continue
            assert any(group <= free | {v} for v in alternatives)
            valid += 1
        assert valid == (768 if baseline == "rim65" else 384)
        print(
            baseline,
            "gaps",
            89 - len(active),
            "max",
            len(candidates) - 1,
            "possible subsets",
            valid,
        )


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument(
        "--full",
        action="store_true",
        help="also replay all individual and 71/58 exclusions",
    )
    run(ap.parse_args().full)
