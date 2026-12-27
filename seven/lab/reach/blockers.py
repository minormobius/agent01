"""Two-face gaps near the nine new centers in targets.mjs. Run after check.py."""

from collections import Counter

from check import proof, read, witness
from fixed_fans import Bound, close, collision


def audit():
    if not __debug__:
        raise RuntimeError("Assertions must be enabled.")
    P, T, prev = read(witness, 43)
    # A missing pair of faces must supply one common new direction.
    # Values are the old face IDs cutting each candidate, in sign order.
    cases = {
        417404: [525237, 566870],
        443953: [640578, 540956],
        64445: [],
        230282: [341163, 305540],
        717459: [None, 1032575],
    }
    need = set(cases)
    ends = {}
    for v, hits in cases.items():
        fan = [t for t in T if v in t]
        assert len(fan) == 5
        degree = Counter(i for t in fan for i in t if v != i)
        assert sorted(degree.values()) == [1, 1, 2, 2, 2, 2]
        ends[v] = sorted(i for i in degree if degree[i] == 1)
        need.update(ends[v])
        for face in hits:
            if face is not None:
                need.update(T[face])
    # Newton centers depend only on the earlier neighbors. Take their
    # transitive closure to obtain the same centers as the full certificate.
    for i in range(max(need), 0, -1):
        if i in need:
            need.update(prev[i])
    order = sorted(need)
    idx = {v: i for i, v in enumerate(order)}
    centers = proof.certify_lengths(
        [P[v] for v in order],
        [[idx[j] for j in prev[v]] for v in order],
        radius_digits=50,
    )

    def x(v):
        return tuple(Bound(c - 2, c + 2) for c in centers[idx[v]])

    for v, hits in cases.items():
        a, b = map(x, ends[v])
        mids = list(close(x(v), a, b))
        assert len(mids) == len(hits)
        for mid, face in zip(mids, hits):
            if face is not None:
                assert collision(tuple(map(x, T[face])), x(v), a, mid, b)
        print(v, "blocked by angle" if not mids else hits, flush=True)


if __name__ == "__main__":
    audit()
