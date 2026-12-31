"""Twenty seed repairs plus 261 additional sixth-ring fans."""

from long_straight_inward6 import inward, complete, repair, start, classify, read
from long_straight_261 import extend


def grow(p, f):
    assert (len(p), len(f)) == (1022, 1272)
    return extend(p, f, read("281"), (106, 90, 171))


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    q, g = inward(*complete(*repair(*start())))
    grow(q, g)
    classify(q, g)
