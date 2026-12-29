"""Reconstruct both early cuts from raw saved rows, without the project parsers."""

from collections import Counter
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "c-ee48d388188c9"))
from verify import rows, inside


def image(b, sign, start, step):
    assert sign in (1, -1) and 0 <= start < 7 and step in (1, -1)
    q = b[start:] + b[:start]
    if step < 0:
        q = q[:1] + q[:0:-1]
    return q if sign > 0 else tuple((-hi, -lo) for lo, hi in q)


def covers(q, b):
    return all(lo <= x <= y <= hi for (lo, hi), (x, y) in zip(q, b, strict=True))


def read(archive, plan):
    b = {}
    for n, offset, size in [(1, 20000, 1733), (2, 0, 14304)]:
        boxes = list(rows(archive / "tmp/corner12" / f"r{n:02d}", 48))
        assert len(boxes) == size
        b.update(dict(enumerate(boxes, offset)))
    seen = {i for i, v in b.items() if inside(v)}

    def one(i):
        return i >= 20000

    assert len(seen) == 395 and sum(map(one, seen)) == 35
    hulls = {}
    owners = {}
    layers = {}
    aliases = {}
    for line in plan.read_text().splitlines():
        layer, *ids = map(int, line.split())
        if layer:
            assert (
                1 <= layer <= 7 and ids and set(ids).isdisjoint(seen) and len(ids) == len(set(ids))
            )
            key = ids[0]
            h = tuple(
                (min(x[0] for x in coords), max(x[1] for x in coords))
                for coords in zip(*(b[i] for i in ids), strict=True)
            )
            assert all(covers(h, b[i]) for i in ids)
            hulls[key] = h
            owners[key] = ids[:]
            seen.update(ids)
            layers[key] = layer
        else:
            i, key, sign, start, step = ids
            assert i not in seen and covers(hulls[key], image(b[i], sign, start, step))
            aliases[i] = (key, sign, start, step)
            owners[key].append(i)
            seen.add(i)
    assert set(b) == seen
    print("region", 395, "hulls", len(hulls), "aliases", len(aliases))
    for n in [1, 2]:
        groups = [k for k, m in owners.items() if any(one(i) == (n == 1) for i in m)]
        print(
            "r0" + str(n),
            len(groups),
            "hulls by layer",
            sorted(Counter(layers[k] for k in groups).items()),
        )
    print("r01 via r02", sorted(i for i, (k, *_) in aliases.items() if one(i) and not one(k)))
    print("also directly grouped in 27", [i for i in owners[27] if one(i) and i not in aliases])
    print("max hull membership", max(map(len, owners.values())))
    assert len(hulls) == 3111 and len(aliases) == 114
    assert len(owners[0]) == 4003
    for src, targets in [(20701, [11540, 11541, 11543, 11544]), (21345, [13467])]:
        assert all(i in owners[src] and covers(b[src], b[i]) for i in targets)
    return hulls, layers


if __name__ == "__main__":
    h, layers = read(Path(sys.argv[1]), Path(sys.argv[2]))
    dest = Path(sys.argv[3])
    # Hardest cases first for load balancing. Each row can be checked separately.
    with dest.open("w") as f:
        print(len(h), file=f)
        for i in sorted(h, key=lambda k: (-layers[k], k not in (20974, 21213), k)):
            print(i, 4764940, *(v for z in h[i] for v in z), file=f)
