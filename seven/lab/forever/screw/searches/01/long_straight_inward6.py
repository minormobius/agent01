"""Change two pairs in layer four and open 268 and 345 simultaneously."""

from long_straight_double6 import CENTERS, complete, repair, start, refit, read, audit


def inward(q, f):
    targets = sorted(CENTERS+[234, 268, 319, 345])
    return refit(q, f, read("inward6"), targets, (246, 560, 96, 98),
                 inner=(175, 176, 227, 228))


def classify(q, g):
    changed = {row[0]: row for name in ("double6", "inward6") for row in read(name)["replace"]}
    assert set(changed) == {269, 270, 271, 297, 298, 311, 318, 320}
    positive = [changed.get(row[0], row) for row in read("140")["open"]]
    negative = [row for row in read("free6")["closed"] if row[0][0][0] in {251, 278, 312}]
    scopes = audit(q, g, {"open": positive, "closed": negative}, (20, 124, 3))
    assert set(scopes) == {251, 278, 312}
    return scopes


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    q, f = inward(*complete(*repair(*start())))
    classify(q, f)
