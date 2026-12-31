"""Keep all 385 bridges while closing 276 fans on the eighteen-repair seed."""

from long_straight_double6 import combined, complete, repair, start, classify, read
from long_straight_261 import extend


def grow(p, f):
    assert (len(p), len(f)) == (1020, 1268)
    return extend(p, f, read("276"), (96, 89, 169))


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    q, g = combined(*complete(*repair(*start())))
    grow(q, g)
    classify(q, g)
