"""First-order obstruction at the completed contact. See contact_lock.md."""

import json
from itertools import combinations

from check import Q, add, cross, dot, here, rat, scale, sub
from contact import MIRROR, normal, origin, positions


def rows(Y, *, separate_outer_tips=False):
    # Each actual vertex gets its own three coordinates.
    labels = {}
    sides = []
    ge = []
    eq = []

    def vertex(name, label):
        if name in labels:
            assert labels[name] == label
        labels[name] = label
        return name

    def edge(i, j):
        d = sub(Y[labels[i]], Y[labels[j]])
        eq.append({i: d, j: scale(d, rat(-1))})

    def face(t):
        n = normal(Y, [labels[k] for k in t])
        for k in t:
            ge.append({k: n})
        for i, j in combinations(t, 2):
            edge(i, j)

    for side in ("A", "B"):

        def key(kind, i, tag, side=side):
            return vertex(f"{side}{kind}{i}", tag if side == "A" else MIRROR[tag])

        v = {i: key("V", i, (0, 2, 1)[i % 3]) for i in (-4, -2, 0, 2, 4)}
        w = {
            i: vertex(f"{side}W{i}", 16 if side == "A" else 17)
            if separate_outer_tips and i == -4
            else key("W", i, (3, 4, 5)[i % 3])
            if i not in (-2, 0)
            else vertex(f"W{i}", (3, 4)[int(i == -2)])
            for i in (-4, -2, 0, 2)
        }
        e = {
            i: key("E", i, (6, 8, 7)[i % 3])
            if i
            else vertex(("B" if side == "A" else "A") + "V0", 6 if side == "A" else 0)
            for i in (-2, 0, 2)
        }
        sides.append(e)

        def put(t, side=side):
            face(t if side == "A" else t[::-1])

        n = normal(Y, [0, 1, 2] if side == "A" else [6, 10, 9])
        for a in v.values():
            ge.append({a: n})
        # Tangential rigidity of the intervening spine triangles.
        for a, b in combinations(v.values(), 2):
            if labels[a] != labels[b]:
                edge(a, b)
        for i, apex in w.items():
            put((v[i], apex, v[i + 2]))
        for i, tip in e.items():
            if i or side == "A":
                put((v[i], tip, w[i]))
                put((v[i], w[i - 2], tip))
    for i in (2, -2):
        k = vertex(f"X{i}", 14 if i == 2 else 15)
        wkey = "W0" if i == 2 else "W-2"
        p, q = sides[0][i], sides[1][i]
        if i < 0:
            p, q = q, p
        face((wkey, q, k))
        face((wkey, k, p))
    # Discard repeated edge equations.
    eq = list({tuple(sorted(r)): r for r in eq}.values())
    return labels, ge, eq


def verify():
    Y = positions()
    labels, ge, eq = rows(Y)
    assert (len(labels), len(ge), len(eq)) == (22, 76, 51)
    coeff = json.loads((here / "contact_lock.json").read_text())
    H = 10**12
    assert all(type(x) is int and abs(x) <= 56 * H for x in coeff)
    assert min(coeff[: len(ge)]) >= H
    residual = dict.fromkeys(labels, origin)
    for x, row in zip(coeff, ge + eq, strict=True):
        for k, d in row.items():
            residual[k] = add(residual[k], scale(d, rat(x, H)))
            assert dot(d, d).hi <= Q + 10**25
    upper = sum(max(abs(a.lo), abs(a.hi)) for r in residual.values() for a in r)
    assert upper * 10**8 < Q
    print("Residual 1-norm < 1e-8")
    done = set()
    for count in (12, 10):
        add_now = set()
        for k in labels.keys() - done:
            vec = [r[k] for r in ge + eq if k in r and r.keys() - {k} <= done]
            for a, b, c in combinations(vec, 3):
                d = dot(cross(a, b), c)
                if d.lo > Q // 5 or d.hi < -Q // 5:
                    add_now.add(k)
                    break
        assert len(add_now) == count
        print(count, "vertices controlled by determinants > 1/5 in magnitude")
        done.update(add_now)
    assert done == set(labels)
    print("PASS completed contact")


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    verify()
