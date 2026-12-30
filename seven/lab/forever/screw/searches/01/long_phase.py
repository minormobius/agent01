"""Check independent sixth-band choices by residue of the screw index."""

from long_joined import load, boundary
from long_search import base_faces
from long_five import proof, shifted
from long_rim import construct
from collections import Counter


def configuration(record):
    group, guides, wings = record
    assert group == sorted(set(group)) and 55 not in group
    parent = load("rim65")
    data = dict(
        parent, extra=group, choices=parent["choices"][:143] + guides, wings=wings
    )
    pos, expected, move, h = construct(data)
    assert expected[: len(base_faces)] == base_faces
    outer = []
    for f in expected[len(base_faces) :]:
        # The triangle on the edge (55,0) to (136,-2) is indexed
        # from its 136 end, including when the outer tip stands alone.
        if f[0][0] == 55:
            assert f == ((55, 0), (144, 0), (136, -2))
            f = shifted(f, 2)
        assert all(j == (2 if t == 144 else 0) for t, j in f if t >= 144)
        outer.append(f)
    return pos, outer, move, h


def replay(records):
    """A record lists the centers to complete at one residue, with sixth-band guides only."""
    k = len(records)
    assert k > 0
    block = []
    pts = {}
    for r, record in enumerate(records):
        pos, outer, move, h = configuration(record)
        for t, x in pos.items():
            a = (r + 2 if t == 144 else r) % k
            assert (t, a) not in pts
            pts[t, a] = move(x, a)
        for f in [*base_faces, *outer]:
            block.append(shifted(f, r))
    assert len(set(block)) == len(block)
    incident = Counter((t, j % k) for f in block for t, j in f)
    for r, (group, _, _) in enumerate(records):
        for t in range(55):
            assert incident[t, r] == 7
        assert sorted(t for t in boundary if incident[t, r] == 7) == group

    def lift(f):
        return tuple(((t, j % k), j // k) for t, j in f)

    lifted = list(map(lift, block))
    assert len(set(lifted)) == len(block)
    print(
        "period",
        k,
        "fans",
        [len(g) for g, _, _ in records],
        "vertices",
        len(pts),
        "faces",
        len(block),
    )
    proof.all_pairs(pts, lifted, lambda x, j: move(x, k * j), proof.rat(k) * h)


def classify(records, full=False):
    """Count starts allowing one occurrence on the infinite inner strip."""
    import long_foldpair
    import long_wall
    from long_foldpair import windows

    if full:
        long_foldpair.run()
        long_wall.exclude(load("wall"))
    cap = load("capacity65")
    old = set(load("rim65")["extra"])
    possible = set(boundary) - set(map(int, cap["negative"]))
    blocked = [{71, 58}, {112, 94}]
    assert len(possible) == 75 and blocked[0].isdisjoint(blocked[1])
    assert all(p <= possible for p in blocked)
    counts = [len(g) for g, _, _ in records]
    assert counts == [71, 54, 50]
    main = set(records[0][0])
    assert main - old == {68, 92, 99, 103, 121, 126} and old <= main
    assert possible - main == {58, 71, 96, 112}
    assert 55 not in possible and all(
        j == 0 for v, (_, j) in boundary.items() if v != 55
    )
    limits = [old, *[set(g) for g, _, _ in records]]
    limits.extend(
        set(g) for g, _ in cap["positive"] + cap["pairs"] + load("foldpair")["witness"]
    )
    print("at one index", max(counts), len(possible) - len(blocked))
    starts = []
    for width in range(1, 45):
        realized = set.union(*(windows(g, width) for g in limits))
        allowed = set()
        for a in boundary:
            v = a
            visit = set()
            for _ in range(width):
                visit.add(v)
                v = boundary[v][0]
            if visit <= possible and not any(p <= visit for p in blocked):
                allowed.add(a)
        assert realized == allowed
        starts.append(len(allowed))
        if width == 43:
            assert realized == windows(main, width) == {66}
            v = 66
            for _ in range(42):
                v = boundary[v][0]
            assert v == 65
    assert starts == [75, 66, 58, 52, 46, 44, 41, 39, 37, 35, *range(33, -1, -1)]
    print("possible starts at lengths 1 through 44", starts)


if __name__ == "__main__":
    import argparse

    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument(
        "--full",
        action="store_true",
        help="replay all prior exclusions and positive records used in classification",
    )
    args = ap.parse_args()
    records = load("phase")
    replay(records)
    classify(records, args.full)
