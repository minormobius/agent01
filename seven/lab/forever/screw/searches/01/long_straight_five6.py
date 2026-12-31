"""The five remaining single gaps require at least twelve old positions to move."""

from long_straight_double6 import combined, complete, repair, start, read, classify
from long_straight_swing import augment, swings, enumerate_sets
from long_straight_cost6 import requirements


def bound(q, g, scopes):
    p, f = q[:617], g[:847]
    # These earlier reflected collisions are no longer used. Recheck every
    # retained incidence and volume on the new interval coordinates.
    omit = {235: {1, 3}, 318: {0, 1, 2}, 319: {0, 1}, 320: {0, 1, 2, 3},
            386: {0}, 418: {0}, 529: {0}, 584: {0}, 585: {0}, 590: {0}}
    pins = [(i, [r for j, r in enumerate(rows) if j not in omit.get(i, ())])
            for i, rows in read("140")["reflections"]]
    assert sum(len(rows) for _, rows in pins) == 668
    rules = requirements(p, f, {"reflections": pins})
    assert sum(map(len, rules.values())) == 8908
    records = [(i, d) for i, d in read("14edits") if d[0][0][0] in scopes]
    assert len(records) == 9
    required = augment(p, f, scopes, rules, records=records)
    required.extend(swings(p, f))
    found = enumerate_sets(required, rules, 12)
    assert list(map(len, found)) == [0, 0, 0, 0, 79, 1264]
    assert all(set(x).intersection(range(232)) == {205} for x in found[4])
    assert set.intersection(*map(set, found[4])) == {205, 311, 312, 532, 533}
    assert not set.intersection(*map(set, found[5]))
    print("twelve-position candidates", len(found[4] | found[5]))
    return found[4] | found[5]


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    q, g = combined(*complete(*repair(*start())))
    bound(q, g, classify(q, g))
