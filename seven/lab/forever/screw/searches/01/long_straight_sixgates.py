"""Single bridge classification on the twelve-change construction."""

from collections import Counter
from contextlib import redirect_stdout
from io import StringIO
from itertools import combinations

from long_straight_sixjoint import (four, verify, together, complete, repair, start,
                                    join, check_pairs, circle, add, sub, rat)
from long_straight_pair6 import tests, read, Q
from long_straight_gates import blocked, terms, volume
from long_straight_paths import ray, complement


def classify(p, f):
    assert (len(p), len(f)) == (635, 871)
    data = read("sixgates")
    counts = Counter(e for t in f[:847] for e in combinations(sorted(t), 2))
    todo = {e for e in counts if counts[e] == 1}
    assert len(todo) == 385
    for t in f[847:]:
        for e in combinations(sorted(j for j in t if j < 617), 2):
            todo.remove(e)
    assert len(todo) == 373
    for edge, cases in data["closed"]:
        a, b, c = edge
        todo.remove((a, b))
        assert tuple(sorted(edge)) in f[:847]
        n, m = (617, 847) if b == 387 else (635, 871)
        tests(f[:m]+[(a, b, n)], cases)
        ranges = None
        if (a, b) == (566, 567):
            # Test the narrow arc directly with all four choices of origin.
            d, s, L, H = -1, -1, 537, 545
            ranges = complement([[d, s, L, H]])
            assert Q % 1000 == 0
            q = p+[add(p[a], ray(p, edge, (d, s, L*Q//1000, H*Q//1000)))]
            proof = [345, 632, a, b, n]
            assert proof in cases
            for i, (key, parity) in enumerate(terms(*proof)):
                z = volume(*(q[j] for j in key))
                assert (z * rat(parity if i < 2 else -parity)).lo > 0
        print("closed", edge, n, blocked(p[:n], edge, cases, ranges, tip=n))
    # Control. Remove just the 345 fan and fit both bridges at once.
    assert all(r[0] == 345 for r in f[867:]) and all(max(r) < 632 for r in f[:867])
    q, h = p[:632], f[:867]
    for a in (346, 566):
        assert (175, a, 567) in h
        u, v = sub(q[567], q[a]), sub(q[175], q[a])
        h.append((a, 567, len(q)))
        q.append(add(q[a], circle(u, v, -1, rat(1, 10), 1)))
    check_pairs(q, h, {632, 633})
    total = fine = 0
    for a, b, c, d, x in data["open"]:
        todo.remove((a, b))
        assert tuple(sorted((a, b, c))) in f[:847] and d in (-1, 1)
        u, v = sub(p[b], p[a]), sub(p[c], p[a])
        w = p+[add(p[a], circle(u, v, d, rat(abs(x), 10**7), 1 if x >= 0 else -1))]
        with redirect_stdout(StringIO()):
            pairs, overlap = check_pairs(w, f+[(a, b, 635)], {635})
        total += pairs
        fine += overlap
    assert not todo and len(data["closed"]) == 4 and len(data["open"]) == 369
    print("individually open, pairs, overlapping", len(data["open"]), total, fine)


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    q, g = together(*complete(*repair(*start())))
    classify(*join(q, g, four(q, g, verify(q, g))))
