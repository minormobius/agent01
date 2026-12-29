"""Compare the previous explicit remainder to the current interval jobs."""

from pathlib import Path
import sys
from collections import defaultdict
from hashlib import sha256

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "followup"))
from bands import cells, covered, pairs, compact, unpack, fits  # noqa: E402
from grid import grid, plan, ids, fmt  # noqa: E402


def main(old, src, empty):
    words, weight = grid()
    outside = set(range(len(words))) - ids(old, "orbits") - ids(old, "strip")
    assert len(outside) == 5 and sum(weight[words[i]] for i in outside) == 18
    assert ids(src, "strip") == ids(old, "strip") | outside
    assert plan(old, "orbits") == plan(src, "orbits")
    oldpaid = dict(plan(old, "frontier"))
    ours = {}
    copied = 0
    for i in sorted(outside):
        prior = []
        for j, box in cells(words[i], 32):
            if any(fits(box, b) for b in prior):
                copied += 1
                continue
            prior.append(box)
            if 7 * i + j in oldpaid:
                continue
            assert j == 0
            ours[32000000 + 7 * i + j] = box
    assert copied == 3
    stream = (
        str(len(ours))
        + "\n"
        + "".join(f"{label} 4764940 {compact(box)}\n" for label, box in sorted(ours.items()))
    )
    digest = sha256(stream.encode()).hexdigest()
    assert digest == "4daabe809c5b68fc8d2842262beb3a8cadc51eaef020e7f6bfe8e59607f59569"
    print("prior remainder", len(ours), digest)
    assert not plan(src, "frontier") and empty.read_bytes() == b"0\n"
    chosen = {i for k, *row in plan(src, "strip") if k == 71 for i in row}
    span = {i: cc for i, *cc in plan(src, "span")}
    assert chosen == span.keys() and len(chosen) == 25 and chosen.isdisjoint(ids(src, "orbits"))
    assert sum(weight[words[i]] for i in chosen) == 103
    assert set(span) - outside == {i for i, *cc in plan(old, "span")}
    for i, *cc in plan(old, "span"):
        assert span[i] == cc
    for key, code in oldpaid.items():
        i, j = divmod(key, 7)
        assert j in [idx for idx, b in cells(words[i], 32)]
        assert span[i][words[i][:j].count(7)] == code
    wanted = defaultdict(set)
    wanted[29].update(pairs(words))
    code = {(lv, i): cc for lv, i, *cc in plan(src, "range")}
    for i in chosen:
        w = words[i]
        wanted[28].update(b for j, b in cells(w, 28))
        for lv in (29, 30, 32):
            if lv == 29 and i in (22029, 22041, 22043):
                continue
            c = span[i] if lv == 32 else code[lv, i]
            wanted[lv].update(b for j, b in covered(i, w, lv, c))
    sys.path.insert(0, str(src.resolve()))
    import star_span
    import star_caps

    jobs = {
        i: compact(tuple(((a - 4) * 250000000000, (a - 3) * 250000000000) for a in words[i]))
        for i in chosen
    }
    inner, batches = star_span.requests(jobs, chosen)
    assert set(inner) == chosen
    seen = defaultdict(set)
    labels = set()
    for cfg, batch in batches.items():
        for label, (threshold, box) in batch.items():
            assert label not in labels
            labels.add(label)
            lv = label // 1000000
            lv = {0: 28, 4: 29, 5: 29, 6: 29}.get(lv, lv)
            _, b = unpack(f"{label} {threshold} {box}")
            assert b not in seen[lv]
            seen[lv].add(b)
            if cfg == star_span.SETTINGS[4]:
                assert ours.pop(label) == b
                key = label - 32000000
                assert star_caps.LAST[key][0] == fmt(words[key // 7])
    assert not ours and seen == wanted and len(labels) == 222
    print(
        "25 words, 103 starters, 222 distinct signed band tests",
        sorted((k, len(v)) for k, v in seen.items()),
    )
    print(
        "four promoted partial checks agree on code, all five new products match at every endpoint"
    )
    print("no missing words. empty export verified")


if __name__ == "__main__":
    main(*map(Path, sys.argv[1:]))
