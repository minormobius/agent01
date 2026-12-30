"""Two free edge tips and two private tips on the five-ring part of long_pair."""

from collections import Counter
from functools import cached_property
from itertools import product
from long_28 import (
    Q,
    I,
    one,
    half,
    here,
    json,
    realize,
    shifted,
    faces,
    fans,
    rows,
    split,
    strict,
    add,
    sub,
    scale,
    rat,
    cross,
    dot,
    proof,
    volumes,
    scale_det,
    polynomials,
    locate,
    edge_arcs,
    old,
    base_rows,
    base_faces,
    hull,
)
from long_search import checked
from long_edge import key
from long_rim import geometry


class Patch:
    """A box for one edge tip u and the next tip x about u, relative to O."""

    def __init__(self, point, center, tip, U, sign, apex, j=0, D=1, *, rows=rows):
        self.rows = rows
        self.point = point
        self.center = center
        self.O = point(center)
        self.tip = tip
        self.U = U
        (self.top,) = [t for t in rows[tip] if t != center]
        self.a = sub(point(self.top), self.O)
        self.sign = sign
        self.apex = apex
        self.j = j
        self.D = D

    def halves(self, axis):
        assert axis in (0, 1)
        for i, U in enumerate(split(self.U) if axis == 0 else (self.U, self.U)):
            j, D = (self.j, self.D) if axis == 0 else (2 * self.j + i, 2 * self.D)
            yield Patch(
                self.point,
                self.center,
                self.tip,
                U,
                self.sign,
                self.apex if axis == 1 or i == 0 else None,
                j,
                D,
                rows=self.rows,
            )

    @cached_property
    def coeff(self):
        D, j = self.D, self.j
        return [
            ((D - l) * (D - r), self.sign * ((D - l) * r + (D - r) * l), l * r)
            for l, r in [(j, j), (j, j + 1), (j + 1, j + 1)]
        ]

    @cached_property
    def X(self):
        # Restricted rational controls for the private tip about the edge tip.
        out = []
        for u, _ in self.U:
            t = cross(u, self.a)
            w = sub(u, self.a)
            for a, b, c in self.coeff:
                assert a + c > 0
                out.append(
                    add(
                        add(scale(self.a, rat(a, a + c)), scale(t, rat(b, a + c))),
                        scale(w, rat(c, a + c)),
                    )
                )
        return out

    def pierce(self, test):
        # For fixed private-tip parameter the cleared volume is affine
        # in u ON its circle. Use actual circular samples to interpolate.
        e = (self.center, (self.tip, 0))

        def coeff(u):
            def at(z):
                return add(self.O, u) if z == e[1] else self.point(z)

            return next(polynomials(at, e, self.top, [test]))

        (l, w0), (_, w1), (r, w2) = self.U
        m = split(self.U)[0][-1][0]

        def middle(a, b, c):
            return (
                rat(w0 + 2 * w1 + w2, 2 * w1) * b
                - rat(w0, 2 * w1) * a
                - rat(w2, 2 * w1) * c
            )

        values = []
        labels = volumes(test[0], (*e, None), test[1])
        for form, A, B, C in zip(labels, coeff(l), coeff(m), coeff(r), strict=True):
            before = len(values)
            for pos, (a, b, c) in enumerate([A, tuple(map(middle, A, B, C)), C]):
                # At the excluded old apex the two labels coincide.
                if (
                    pos == 0
                    and self.apex is not None
                    and self.apex in form[:4]
                    and e[1] in form[:4]
                ):
                    continue
                for index, (i, j, k) in enumerate(self.coeff):
                    if index == 0 and self.j == 0 and a.lo == a.hi == 0:
                        continue
                    values.append(rat(i) * a + rat(j) * b + rat(k) * c)
            assert len(values) - before >= 4
        assert strict(values)


def middle_cut(left, right, test):
    f, j = test
    other = [left.point(q) for q in f]

    def terms(a, b):
        new = [left.O, add(left.O, a), add(left.O, b)]
        return [scale_det(*v) for v in volumes(other, new, j)]

    if not strict(terms(hull(left.X), hull(right.X))):
        assert strict([z for x, y in product(left.X, right.X) for z in terms(x, y)])


def middle_alternative(left, right, labels, test, weak):
    """Return the signed volume whose nonnegative sign suffices for a cut."""
    f, j = test
    assert 2 <= weak < 5 and len(set(f) & set(labels)) <= 1
    # The segment parameters stay strict. Only one barycentric numerator
    # may vanish. At equality the closed triangle still meets the open edge.
    ids, orientation = key(volumes(f, labels, j)[weak])
    other = [left.point(q) for q in f]

    def terms(a, b):
        new = [left.O, add(left.O, a), add(left.O, b)]
        return [
            scale_det(*v) for k, v in enumerate(volumes(other, new, j)) if k != weak
        ]

    values = terms(hull(left.X), hull(right.X))
    if not strict(values):
        values = [z for x, y in product(left.X, right.X) for z in terms(x, y)]
        assert strict(values)
    return ids, orientation if values[0].lo > 0 else -orientation


class Bare:
    """A right edge-tip arc when the fan needs just one private tip."""

    def __init__(self, point, C, tip, U, top, apex, *, rows=rows):
        self.rows = rows
        self.args = point, C, tip
        self.U = U
        self.X = [u for u, _ in U]
        (b,) = [q for q in rows[tip] if q != C]
        self.a = sub(point(b), point(C))
        self.top = top
        self.t = sub(point(top), point(C))
        self.apex = apex

    def halves(self, axis):
        assert axis == 0
        for i, U in enumerate(split(self.U)):
            yield Bare(*self.args, U, self.top, None if i else self.apex, rows=self.rows)


def cone(left, right, z, index, weak=None):
    """Certify a crossing, or return the one sign that suffices for it."""
    vectors = [
        [left.a],
        [u for u, _ in left.U],
        left.X,
        right.X,
        [u for u, _ in right.U],
        [right.a],
        [z],
    ]
    bare = isinstance(right, Bare)
    if bare:
        vectors[4:6] = [[right.a], [right.t]]
    i, j = divmod(index, 7)
    assert 0 <= i < i + 1 < j <= 6 and (i, j) != (0, 6)
    a, b, c, d = i, i + 1, j, (j + 1) % 7
    determinants = [(-1, b, c, d), (1, a, c, d), (1, a, b, d), (-1, a, b, c)]
    values = []
    for k, (sgn, r, s, t) in enumerate(determinants):
        if weak is not None and weak % 4 == k:
            direction = 1 if weak < 4 else -1
            parity = (r > s) + (r > t) + (s > t)
            key = tuple(sorted((r, s, t)))
            missing = key, direction * sgn * (-1) ** parity
            continue

        def at(h):
            for idx, x in enumerate(vectors[h]):
                # Equal labels only at the excluded start of an edge arc.
                label = h
                if idx == 0 and h == 1 and left.apex is not None:
                    label = 6
                if idx == 0 and h == (3 if bare else 4) and right.apex is not None:
                    label = 5 if bare else 6
                # At private parameter zero the private tip equals the
                # old neighbor. This endpoint also violates injectivity.
                if h == 2 and left.j == 0 and idx % 3 == 0:
                    label = 0
                if not bare and h == 3 and right.j == 0 and idx % 3 == 0:
                    label = 5
                yield x, label

        for (y, j1), (w, j2) in product(at(s), at(t)):
            n = cross(y, w) if sgn == 1 else cross(w, y)
            for x, j0 in at(r):
                if len({j0, j1, j2}) == 3:
                    values.append(dot(x, n))
    assert values
    if weak is None:
        assert strict(values)
    else:
        assert (
            all(t.lo > 0 for t in values)
            if direction == 1
            else all(t.hi < 0 for t in values)
        )
        return missing


def verify(
    v, point, certificate, exempt=None, *, defer=None, remote=None,
    fans=fans, rows=rows, faces=faces, base_faces=base_faces, old=old,
):
    """Only the calling proof may supply additional cell obligations."""
    sides, table, tree = certificate
    l, r, *private = fans[v]
    bare = len(private) == 1
    assert len(private) in (1, 2)
    exempt = {} if exempt is None else exempt
    assert set(exempt) <= {l, r}
    C = (v, 0)
    path = [l, *private, r]
    assert C in rows[l] and C in rows[r]
    assert all((C, (a, 0), (b, 0)) in faces for a, b in zip(path, path[1:]))
    cuts = []
    for f, j in table:
        assert 0 <= j < 6
        cuts.append((old(f), j))
    counts = Counter()

    def side(tip, source):
        record, codes = source
        stream = iter(codes)
        out = []

        def visit(A):
            k = next(stream)
            if k == -1:
                assert A.D >= 2
                out.append(A)
            elif k == -4:
                assert defer is not None
                defer(A)
                counts["deferred"] += 1
            elif k in (-2, -3):
                for child in A.halves(-2 - k):
                    visit(child)
            else:
                assert 0 <= k < len(cuts)
                A.pierce(cuts[k])
                counts["pre"] += 1

        arcs = edge_arcs(
            point, tip, record, point(C), counts, exempt.get(tip, ()),
            rows=rows, faces=faces, base_faces=base_faces, old=old,
        )
        for U, (_, lo, _) in zip(arcs, record[2], strict=True):
            apex = tuple(record[0]) if lo == 0 else None
            if bare and tip == r:
                out.append(Bare(point, C, tip, U, tuple(record[0]), apex, rows=rows))
                continue
            for sign in (1, -1):
                visit(Patch(point, C, tip, U, sign, apex, rows=rows))
        assert next(stream, None) is None
        return out

    assert len(sides) == 2
    L, R = side(l, sides[0]), side(r, sides[1])
    # The two old faces meet at z, or have one further old face between them.
    p, q = (tuple(side[0][0]) for side in sides)
    if bare:
        assert any(set(f) == {C, p, q} for f in base_faces)
    else:
        assert p == q
    assert len({C, *rows[l], *rows[r], p, q}) == 4 + int(bare)
    z = sub(point(p), point(C))
    stream = iter(tree)

    def join(A, B):
        code = next(stream)
        if code == -1:
            assert strict([dot(a, b) - half for a, b in product(A.X, B.X)])
            counts["distance"] += 1
        elif -5 <= code <= -2:
            side, axis = divmod(-code - 2, 2)
            for child in (A, B)[side].halves(axis):
                if side == 0:
                    join(child, B)
                else:
                    join(A, child)
            counts["split"] += 1
        elif code == -9:
            labels = (C, (private[0], 0), (path[2], 0))

            def witness():
                t, j = divmod(next(stream), 5)
                assert 0 <= t < len(cuts)
                return middle_alternative(A, B, labels, cuts[t], j)

            ids, sign = witness()
            assert witness() == (ids, -sign)
            counts["middle_pair"] += 1
        elif code == -7:
            assert remote is not None
            remote(A, B)
            counts["remote"] += 1
        elif code == -6:
            a, b = next(stream), next(stream)
            key, t = cone(A, B, z, *divmod(a, 8))
            assert cone(A, B, z, *divmod(b, 8)) == (key, -t)
            counts["alternative"] += 1
        elif code <= -10:
            cone(A, B, z, -10 - code)
            counts["self"] += 1
        else:
            index, k = divmod(code, 3)
            assert 0 <= index < len(cuts)
            if k == 2:
                middle_cut(A, B, cuts[index])
                counts["middle"] += 1
            else:
                (A, B)[k].pierce(cuts[index])
                counts["side"] += 1

    for A, B in product(L, R):
        join(A, B)
    assert next(stream, None) is None
    assert len(L) * len(R) + counts["split"] == sum(
        counts[k]
        for k in [
            "side",
            "distance",
            "middle",
            "middle_pair",
            "self",
            "alternative",
            "remote",
        ]
    )
    return len(L), len(R), counts


def run():
    data = json.loads((here / "long_pair.json").read_text())
    assert data["rings"] == 5 and data["grid"] == 10**9
    family = {v for v, t in fans.items() if len(t) == 4}
    assert family == set(range(89, 144))
    geometry(data, 50000)
    possible = set(data["extra"]) & family
    assert len(possible) == 39
    data.pop("extra")
    data.pop("wings")
    data["choices"] = data["choices"][: len(base_rows) - 1]
    fits = json.loads((here / "long_free_fits.json").read_text())
    for label, cs in fits.items():
        v = int(label)
        assert v in family - possible
        print("individual fit", v)
        checked(dict(data, extra=[v], choices=data["choices"] + cs))
        possible.add(v)
    pts, block, move, _ = realize(data)
    assert block == base_faces
    certs = json.loads((here / "long_free_cells.json").read_text())
    point = locate(pts, move, (Q + 10**8 - 1) // 10**8)
    counts = Counter()
    excluded = set()
    for label, certificate in certs.items():
        v = int(label)
        assert v in family - possible - excluded
        n, m, total = verify(v, point, certificate)
        print("excluded", v, n, m, dict(total))
        excluded.add(v)
        counts.update(total)
    print("totals", dict(counts))
    print(
        "two private tips",
        len(possible),
        "possible individually",
        len(excluded),
        "excluded",
        "unresolved",
        sorted(family - possible - excluded),
    )
    assert excluded == {89, 91, 100, 107, 108, 138, 139}
    assert len(possible) == 48 and family == possible | excluded


if __name__ == "__main__":
    run()
