"""Compatibility of the five fixed outer configurations A, B, C, R and E."""

from long_phase import configuration, replay, load
from long_five import proof, shifted
from long_edge import scale_det, volumes
from long_free import strict


def blocks(record):
    return boxes_for(*configuration(record))


def boxes_for(pos, faces, move, h):

    def boxes(d):
        p = {v: move(pos[v[0]], v[1] + d) for f in faces for v in f}
        grid = {v: tuple(x.grid() for x in q) for v, q in p.items()}
        for f in faces:
            l = shifted(f, d)
            tri = [grid[v] for v in f]
            x, y, z = zip(*tri)
            yield (
                min(x) - 1,
                max(x) + 1,
                min(y) - 1,
                max(y) + 1,
                min(z) - 1,
                max(z) + 1,
                l,
                tri,
                [p[v] for v in f],
            )

    return boxes, [move(pos[t], i)[2] for f in faces for t, i in f], h


def test(left, right):
    count = 0
    for l, r, b, t, m, n, f, F, x in left:
        for L, R, B, T, M, N, g, G, y in right:
            if l > R or L > r or b > T or B > t or m > N or M > n:
                continue
            count += 1
            shared = set(f) & set(g)
            assert len(shared) < 3
            for mask in range(1 << len(shared)):
                omit = {v for k, v in enumerate(sorted(shared)) if mask >> k & 1}
                a = [p for p, v in zip(F, f) if v not in omit]
                c = [p for p, v in zip(G, g) if v not in shared - omit]
                if proof.separate(a, c):
                    continue
                # Failure to separate alone never certifies incompatibility.
                for j in range(6):
                    if strict([scale_det(*z) for z in volumes(x, y, j)]):
                        return False, (f, g, j)
                raise AssertionError((f, g, "undecided"))
    return True, count


def matrix(records):
    layouts = list(map(blocks, records))
    height = [z for _, heights, _ in layouts for z in heights]
    h = layouts[0][2]
    high = max(z.hi for z in height)
    low = min(z.lo for z in height)
    last = (high - low) // h.lo
    assert low + (last + 1) * h.lo > high
    print("outer offsets", last)
    orig = [list(boxes(0)) for boxes, _, _ in layouts]
    bad = [[[] for g in layouts] for f in layouts]
    successes = cuts = 0
    for d in range(1, last + 1):
        for j, (boxes, _, _) in enumerate(layouts):
            new = list(boxes(d))
            for i, left in enumerate(orig):
                ok, res = test(left, new)
                if not ok:
                    bad[i][j].append(d)
                    cuts += 1
                else:
                    successes += res
    print("overlapping boxes for allowed pairs", successes, "piercings", cuts)
    assert (last, successes, cuts) == (10, 7364, 40)
    print(bad)
    return bad


def records():
    def uniform(name):
        r = load(name)
        assert r["choices"][:143] == load("rim65")["choices"][:143]
        return [r["extra"], r["choices"][143:], r["wings"]]

    return [*load("phase"), uniform("rim65"), uniform("rim66")]


def check_words():
    layouts = records()
    replay(layouts[:3])
    for row in layouts[3:]:
        replay([row])
    assert [len(g) for g, _, _ in layouts] == [71, 54, 50, 65, 66]
    assert set(layouts[4][0]) == set(layouts[3][0]) | {121}
    bad = matrix(layouts)
    assert bad == [
        [[2, 5, 7], [2, 5], [7], [2, 5, 7], [2, 5, 7]],
        [[7], [2, 5, 7], [], [2, 5, 7], [2, 5, 7]],
        [[2, 5], [], [], [5], [2, 5]],
        [[2, 5, 7], [2, 5], [], [], [2, 5]],
        [[2, 5, 7], [2, 5], [], [2], []],
    ]
    # Arbitrary independent choice A or C at multiples of three.
    choices = [[0, 2], [1], [2]]
    for r, opts in enumerate(choices):
        for a in opts:
            for b in range(5):
                assert all(b not in choices[(r + d) % 3] for d in bad[a][b])
    # A forces B two positions earlier and C two later.
    assert [i for i in range(5) if 2 not in bad[i][0]] == [1]
    assert [i for i in range(5) if 2 not in bad[0][i]] == [2]
    print("all bi-infinite concatenations of ABC and CBC pass")


if __name__ == "__main__":
    check_words()
