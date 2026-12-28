"""Second open-boundary replay for four.md. Use python-sat and assertions."""

from sys import argv

import turn_check as t
from wheel_check import extend


def corners(limit):
    for o in t.points:
        if o[0] > limit:
            continue
        a = t.link(o)
        for i in range(7):
            group = (a * 2)[i:i+4]
            if min(v[0] for v in group) == 1:
                continue
            quiet = []
            for v in group:
                around = t.link(v)
                k = around.index(o)
                quiet.extend((around * 2)[k+2:k+6])
            assert len(set(quiet)) == 13
            t.need(group, quiet)


def run(mode):
    assert mode in ("entry", "carry")
    base = len(t.rows)
    carry = mode == "carry"
    extend(carry)
    corners(5)
    t.need([], [(2, 7), (3, 19)])
    if carry:
        # Require a difference from the common 32, or at most
        # one of the three possible extra sites at the entrance.
        common = [(2, i) for i in [*range(13, 21), *range(28, 36), *range(48, 52)]]
        common += [(3, i) for i in [39, 40, 41, 78, 79, 80, *range(130, 136)]]
        assert len(common) == 32
        for x in [(2, 7), (4, 50)]:
            t.need(common + [(3, 19), x], [])
    print(mode, "clauses", len(t.rows), flush=True)
    t.verify(35 if carry else 33)
    del t.rows[base:]


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    for name in argv[1:] or ("entry", "carry"):
        run(name)
