"""Find both kinds of fold pair in a single ball of radius one."""

from long_straight_sides import flat_masks, needed
from long_straight_spread import (
    buckets, certificates, count, examples, expand, forced, loop, members,
    more, prepare, read, restrict,
)


def alternatives(states):
    can = flat_masks(states)
    must = list(map(needed, states))
    avoid_close = [not forced(x)[2] for x in states]
    avoid_opposite = [not (m & ~p) for p, m in zip(can, must)]
    keep = [i for i in range(len(states)) if avoid_close[i] or avoid_opposite[i]]
    T = [states[i] for i in keep]
    U, Q = prepare(T, allow_bb=True)
    Q = restrict(T, Q)

    def mask(test):
        return sum(1 << k for k, i in enumerate(keep) if test(i))

    A = mask(lambda i: avoid_close[i])
    B = mask(lambda i: avoid_opposite[i])
    possible = mask(lambda i: can[i] & 1)
    required = mask(lambda i: must[i] & 1)
    left, right = [], []
    for k, i in enumerate(keep):
        left.append(Q[k] & A if avoid_close[i] else 0)
        row = Q[k] & B if avoid_opposite[i] else 0
        if must[i] & 1:
            row &= possible
        elif not can[i] & 1:
            row &= ~required
        right.append(row)
    print("states, two initial pair counts", len(T), count(left), count(right))
    assert (len(T), count(left), count(right)) == (22778, 4831560, 21135636)
    return U, left, right


def reciprocal(S):
    rev = [0] * len(S)
    for row, group in buckets(S).items():
        for j in members(row):
            rev[j] |= group
    return [x & y for x, y in zip(S, rev)]


def verify():
    hits = set.union(*examples(read()))
    C = certificates(hits)
    states = sorted(set(expand(C)) | more(C, hits))
    assert len(states) == 35602
    U, left, right = alternatives(states)
    for d in range(1, 25):
        # A real closed turn must use one alternative throughout its
        # seven spokes and seven rim edges. Its neighbors may use either.
        _, a = loop(U, left)
        _, b = loop(U, right)
        S = [x | y for x, y in zip(a, b)]
        Q = reciprocal(S)
        print("depth, separate supports, union, reciprocal, roots",
              d, count(a), count(b), count(S), count(Q), sum(map(bool, S)))
        if not any(S):
            break
        left = [x & y for x, y in zip(left, Q)]
        right = [x & y for x, y in zip(right, Q)]
    assert not any(S)


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    verify()
