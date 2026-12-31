"""One common fifth disk admits every single gap when tested separately."""

from long_straight_double6 import CENTERS, complete, repair, start, refit, read, audit


def together(q, f):
    targets = sorted(CENTERS+[234, 251, 268, 278, 312, 319, 345])
    return refit(q, f, read("all147"), targets, (354, 805, 111, 155),
                 inner=(35, 36, 42, 43, 136, 137, 138, 139, 175, 176,
                        204, 205, 206, 207, 227, 228), auxiliary=(505,))


def witnesses():
    changes = ("double6", "inward6", "146fans", "all147")
    changed = {row[0]: row for name in changes for row in read(name)["replace"]}
    original = read("140")["open"]
    assert set(changed) <= {row[0] for row in original}
    return [changed.get(row[0], row) for row in original]


def classify(q, g):
    # Reuse only instructions for placing the two tips and choosing a root.
    # All coordinates and all triangle separations are checked afresh.
    blocked = audit(q, g, {"open": witnesses(), "closed": []}, (23, 124, 0))
    assert not blocked


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    q, g = together(*complete(*repair(*start())))
    classify(q, g)
