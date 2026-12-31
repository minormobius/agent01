"""Twenty-two repairs and a single remaining individual exclusion at 312."""

from long_straight_double6 import CENTERS, complete, repair, start, refit, read, audit


def joined(q, f):
    targets = sorted(CENTERS+[234, 251, 268, 278, 319, 345])
    return refit(q, f, read("146fans"), targets, (315, 717, 106, 134),
                 inner=(35, 36, 42, 43, 136, 137, 138, 139, 175, 176, 227, 228),
                 auxiliary=(505,))


def classify(q, g):
    changed = {row[0]: row for name in ("double6", "inward6", "146fans")
               for row in read(name)["replace"]}
    assert len(changed) == 17
    positive = [changed.get(row[0], row) for row in read("140")["open"]]
    negative = [row for row in read("free6")["closed"] if row[0][0][0] == 312]
    scopes = audit(q, g, {"open": positive, "closed": negative}, (22, 124, 1))
    assert set(scopes) == {312}
    return scopes


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    q, g = joined(*complete(*repair(*start())))
    classify(q, g)
