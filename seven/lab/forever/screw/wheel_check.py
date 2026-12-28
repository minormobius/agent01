"""Separate open counts using turn_check's unary tree. Needs python-sat."""

from itertools import product
import turn_check as t

# Cover of the low interior supports. A 33-site support might contain a
# listed 32-site support plus a site anywhere. Each field is one ring.
COVER = """
13-20,28-35,48-51 39-41,78-80,130-135
13-20,28-35,48-51 39-41,78-80,130-133 345-347
13-20,28-35,48-51 39-41,78-80,129-132 340-342
13-15,22-26,33-35,48-51 36-39,60-62,65-67,88-91,130-132
13-16,22-26,33-35,48-51 39-41,60-62,65-67,88-91,130-132
12-15,22-26,33-35,48-51 34-36,60-62,65-67,88-91,130-132
13-20,28-35,48-51 39-41,75-78,130-135
13-20,28-35,48-51 39-41,78-80,130-132 342-345
13-20,28-35,48-51 36-39,78-80,130-135
13-16,22-26,33-36,48-51 39-41,60-62,65-67,91-93,132-135
13-15,22-26,33-36,48-51 36-39,60-62,65-67,91-93,132-135
12-15,22-26,33-36,48-51 34-36,60-62,65-67,91-93,132-135
""".strip().splitlines()


def extend(interior):
    for o in t.points:
        d, _ = o
        if d == 8 and interior:
            a = t.link(o)
            if all(8 <= t.C.projection[x] <= 50 for x in t.C.children[o]):
                for j in range(7):
                    for offsets in [[0, 1, 2, 3, 4], [0, 2, 4, 5]]:
                        out = [a[(j+k) % 7] for k in offsets]
                        t.need([o], [x for x in out if x[0] < 9])
        if d > (5 if interior else 4):
            continue
        cycle = t.link(o)[::-1]
        for j in range(7):
            corners = (cycle*2)[j:j+5]
            if min(w[0] for w in corners) > 1:
                outside = []
                for w in corners:
                    around = t.link(w)
                    k = around.index(o)
                    outside.extend((around*2)[k+2:k+6])
                assert len(set(outside)) == 16
                t.need(corners, outside)
            p = cycle[j]
            ends = [cycle[j-1], cycle[(j+1) % 7]]
            if o > p or min(w[0] for w in ends+[p]) == 1:
                continue
            quiet, tips = [], []
            for x, y in [(o, p), (p, o)]:
                a = t.link(x)
                k = a.index(y)
                quiet.extend((a*2)[k+2:k+6])
            for x in ends:
                a = t.link(x)
                k = a.index(o)
                if a[k-1] == p:
                    k = (k-1) % 7
                assert set((a*2)[k:k+2]) == {o, p}
                tips.append((a*2)[k+3:k+6])
            assert all(len(set(q) - set(quiet)) == 3 for q in tips)
            for a, b in product(*tips):
                t.need([o, p]+ends, quiet+[i for i in sum(tips, []) if i not in (a, b)])


def exclude_cover():
    for line in COVER:
        sites = []
        for d, field in enumerate(line.split(), 2):
            for part in field.split(","):
                r = list(map(int, part.split("-")))
                sites.extend((d, j) for j in range(r[0], r[-1]+1))
        assert len(sites) == len(set(sites)) and len(sites) in (32, 33)
        assert min(t.C.projection[q] for q in sites) > 8
        if len(sites) == 32:
            v = (3, 135) if (3, 135) in sites else (2, 51)
            assert v in sites
            on = t.C.on | set(sites)
            assert len(on.intersection(t.link(v))) == 2
            requests = [q for q in t.link(v) if q[0] > 1 and t.C.projection[q] > 51]
            assert requests and set(requests) <= {(2, 52), (3, 136)}
            for q in requests:
                assert len(on.intersection(t.link(q))) <= 2
                assert all(r[0] == 1 or 7 <= t.C.projection[r] <= 53 for r in t.link(q))
        t.rows.append([-t.ids[q] for q in sites])


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    base = len(t.rows)
    extend(False)
    t.verify(31)
    del t.rows[base:]
    extend(True)
    exclude_cover()
    print("Testing the remaining supports outside the cover.")
    t.verify(33)
