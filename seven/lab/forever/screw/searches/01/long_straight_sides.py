"""Force a strictly opposite pair, including the possibility of flat folds."""

from collections import defaultdict

from long_straight_spread import (
    certificates, count, examples, expand, loop, more, prepare, read, restrict,
)


def flat_masks(states):
    """Which slots could be flat, allowing arbitrary signs at all flat slots?"""
    index = defaultdict(list)
    for L, h, D in states:
        index[L, h].append(D)

    def possible(L, h, D, i):
        if D[i][1] != 6:
            return False
        alt = h[:i] + (-h[i],) + h[i+1:]
        for E in index[L, alt]:
            if E[i][1] == 6 and all(max(a, x) < min(b, y)
                                    for (a, b), (x, y) in zip(D, E)):
                return True
        return False

    return [sum(1 << i for i in range(7) if possible(*w, i)) for w in states]


def needed(state):
    # If the desired strictly opposite pair is absent, each such wide
    # fold must be flat. The narrow fold is always nonflat.
    L, h, D = state
    return sum(1 << i for i, (a, _) in enumerate(D) if a >= 3 and any(
        D[j][1] <= 1 and h[i] != h[j] for j in ((i-1) % 7, (i+1) % 7)
    ))


def transfer(states):
    can = flat_masks(states)
    must = list(map(needed, states))
    keep = [i for i in range(len(states)) if not must[i] & ~can[i]]
    T = [states[i] for i in keep]
    U, Q = prepare(T, allow_bb=True)
    Q = restrict(T, Q)
    possible = sum(1 << k for k, i in enumerate(keep) if can[i] & 1)
    required = sum(1 << k for k, i in enumerate(keep) if must[i] & 1)
    assert not required & ~possible
    print("all weak exclusions, flat candidates, retained", must.count(0),
          sum(z & 1 for z in can), len(T))
    print("possible, forced, pairs", possible.bit_count(), required.bit_count(), count(Q))
    for k, i in enumerate(keep):
        if must[i] & 1:
            Q[k] &= possible
        elif not can[i] & 1:
            Q[k] &= ~required
    return U, Q


def verify():
    hits = set.union(*examples(read()))
    C = certificates(hits)
    states = sorted(set(expand(C)) | more(C, hits))
    assert len(states) == 35602
    U, Q = transfer(states)
    print("initial pairs", count(Q))
    for d in range(1, 20):
        Q, S = loop(U, Q)
        print("depth, supports, reciprocal pairs, states", d, count(S), count(Q), sum(map(bool, S)))
        if not any(S):
            break
    assert not any(S)


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    verify()
