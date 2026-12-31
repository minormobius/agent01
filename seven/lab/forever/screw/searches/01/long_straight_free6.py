"""Classify all one-vertex gaps, allowing the two bridge tips to vary freely."""

from collections import Counter
from pathlib import Path
import json

from long_straight_261 import grow, unlock, complete, repair, start, choose, check_pairs
from long_straight_gaps6 import structure, third
from long_straight_locks6 import exclude, joint
from long_straight_corner344 import cover
from long_straight_cost6 import requirements, exclude_small


def probe(q, f, t, sign, guides, expected):
    assert len(guides) == 2
    assert {tuple(sorted((i, j))) for i, j, _ in guides} == expected
    w = q.copy()
    g = f.copy()
    for i, j, guide in guides:
        assert len(guide) == 3 and all(isinstance(x, int) for x in guide)
        g.append((i, j, len(w)))
        w.append(choose([q[i], q[j]], guide, 10**10))
    w.append(third(q[t], w[617], w[618], sign))
    g.extend([(t, 617, 619), (t, 618, 619)])
    return check_pairs(w, g, {617, 618, 619})


def audit(q, g, data, counts):
    singles = {i for i, (n, a, b) in structure(g).items() if n == 1}
    count = Counter(i for tri in g for i in tri)
    done = {i for i in singles if count[i] == 7}
    assert len(singles) == 147 and len(done) == counts[0]
    p, f = q[:617], g[:847]
    other = set()
    pairs = fine = 0
    for t, sign, guides in data["open"]:
        assert t in singles-done-other
        expected = {tuple(sorted((i, j))) for i, j, v in g[847:1232] if t in (i, j)}
        assert len(expected) == 2
        n, m = probe(p, f, t, sign, guides, expected)
        pairs += n
        fine += m
        other.add(t)
    print("additional centers, pairs, overlapping boxes", len(other), pairs, fine)
    blocked = {}
    for record in data["closed"]:
        method = cover if record[0][0][0] == 344 else joint
        t, scope = exclude(p, f, record, cover=method)
        assert t in singles-done-other-blocked.keys()
        blocked[t] = scope
    assert (len(other), len(blocked)) == counts[1:]
    assert singles == done | other | blocked.keys()
    print("open individually, excluded", len(done | other), sorted(blocked))
    return blocked


def classify(q, g):
    data = json.loads(Path(__file__).with_suffix(".json").read_text())
    scopes = audit(q, g, data, (99, 36, 12))
    rules = requirements(q[:617], g[:847], data)
    print("nodes excluding twelve or fewer changes", exclude_small(scopes.values(), rules, 12))
    return scopes


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    classify(*grow(*unlock(*complete(*repair(*start())))))
