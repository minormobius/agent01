"""Close the entire 168–169–170 path from a distant boundary segment."""

from long_straight_142 import patches, Counter, direct, edges, extend, read, topology
from long_straight_paths import (
    add, cross, dot, lock, necessity, norm2, pierces, rat, scale, sub, terms, valid,
)


def obstruction(p, f):
    data = read("paths")["138"]
    data["pins"]["28"] = [14, 29, 11, 27, 28]
    necessity(p, f, data, {27, 170})
    rec = data["locks"][1]
    assert rec[0][0][0] == 170
    assert lock(p[:232], f[:315], rec) & {215, 216, 217} == {216}
    # When only this triple may change, 216 must move. If one of
    # 215 and 217 stays, reflection is the only other possibility.
    e = edges(f[:315])
    hit = (25, 91, 86, 87, 216)
    valid(hit, f[:315], e)
    for j in (215, 217):
        a, b, c = (p[i] for i in (86, 87, j))
        assert all((i, 216) in e for i in (86, 87)) and tuple(sorted((j, 216))) in e
        n = cross(sub(b, a), sub(c, a))
        w = p[:232]
        w[216] = sub(p[216], scale(n, rat(2)*dot(n, sub(p[216], a))*norm2(n).inv()))
        assert pierces(w, [terms(*hit)])
    return data


def placements():
    rows = read("145")
    assert [ts for ts, _ in rows] == [[168], [170], [169]]
    assert [{i for i, _, _ in steps if i < 232} for _, steps in rows] == [
        {215, 216, 217}, set(), {217, 218}]
    for p, f in patches():
        data = obstruction(p, f)
        for row in rows:
            p, f = extend(p, f, [row])
        counts = Counter(i for face in f for i in face)
        assert (len(p), len(edges(f)), len(f)) == (614, 1455, 842)
        assert sum(n == 7 for n in counts.values()) == 230
        assert {i: counts[i] for i in range(232) if counts[i] != 7} == {27: 5, 28: 4}
        # The entire 27 certificate still applies to the final patch.
        left = data["locks"][:1]
        assert left[0][0][0][0] == 27
        scope = lock(p[:232], f[:315], left[0])
        assert scope.isdisjoint({215, 216, 217, 218})
        yield p, f


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    for i, (p, f) in enumerate(placements()):
        if not i:
            topology(p, f, (614, 842))
            direct(p, f, 354061)
