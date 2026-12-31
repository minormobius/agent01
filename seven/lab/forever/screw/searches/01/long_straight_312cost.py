"""The last individual obstruction at 312 still needs at least three changes."""

from long_straight_146fans import complete, repair, start, joined, classify, read
from long_straight_swing import swing, enumerate_sets, augment
from long_straight_cost6 import requirements


def bound(q, g, scopes):
    p, f = q[:617], g[:847]
    local = {311, 312, 313, 314, 415, 416, 530, 531, 532, 533, 534, 536, 537}
    pins = [row for row in read("140")["reflections"] if row[0] in local]
    assert sum(len(rows) for _, rows in pins) == 23
    rules = requirements(p, f, {"reflections": pins})
    records = [(i, d) for i, d in read("14edits") if d[0][0][0] == 312]
    assert len(records) == 2
    required = augment(p, f, scopes, rules, records=records)
    band = read("swing")[0]
    assert band[0] == [205, 312, 533]
    required.append(swing(p, f, band))
    found = enumerate_sets(required, rules, 3)
    assert set.union(*found) == {(312, 415, 533), (313, 415, 534)}
    print("three-position candidates", sorted(found[5]))


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    q, g = joined(*complete(*repair(*start())))
    bound(q, g, classify(q, g))
