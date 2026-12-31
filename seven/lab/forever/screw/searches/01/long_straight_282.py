"""Twenty-three seed repairs plus 259 additional sixth-ring fans."""

from long_straight_all147 import together, complete, repair, start, classify, read
from long_straight_261 import extend


def grow(p, f):
    assert (len(p), len(f)) == (1025, 1278)
    return extend(p, f, read("282"), (120, 86, 173))


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    q, g = together(*complete(*repair(*start())))
    grow(q, g)
    classify(q, g)
