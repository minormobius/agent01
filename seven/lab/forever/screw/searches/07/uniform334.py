"""Finite order tests and exact endpoint arithmetic for uniform334.md."""

from fractions import Fraction as F
from itertools import combinations, permutations, product

from check import cross, dot, sub
from motion import add, scale


def simple(word):
    # One symbol per through-strand, two occurrences per symbol.
    letters = sorted(set(word))
    assert all(word.count(v) == 2 for v in letters)
    for i, j in combinations(letters, 2):
        four = [v for v in word if v in (i, j)]
        if four[0] == four[2]:
            return False
    return True


def lifts():
    # A and B are the neighbors of C, U and V the respective outer
    # occurrences of A and B. D is the other C, if present.
    for complete in ("U", "V"):
        links = {
            "C": "AZWYByz",
            "A": "VIZCzMj",
            "B": "CYXUxNy",
        }
        # I,j label X',x'. L,T are the other copies of M,N.
        if complete == "U":
            links["U"] = "BXoDtLx"
        else:
            links["V"] = "DgIAjTu"
        faces = {
            frozenset((center, start, end))
            for center, rim in links.items()
            for start, end in zip(rim, rim[1:] + rim[:1], strict=True)
        }
        assert len(faces) == 22
        assert len(set.union(*(set(face) for face in faces))) == 20
        needed = "AIZ CAZ CZW CWY CYB CBy Cyz CzA AVI AjV AMj AzM BYX BXU BUx BxN BNy"
        assert all(frozenset(f) in faces for f in needed.split())
        assert set("CAzM").isdisjoint("BXUx")
        # The joint AB has both outer triangles at its own back tip.
        if complete == "U":
            extra = "ULx UxB BXU BYX BCY BxN BNy ByC"
        else:
            extra = "AMj AjV VIA VgI VDg VjT VTu VuD"
        assert all(frozenset(f) in faces for f in extra.split())


def exits():
    # §2, at A' about -a. X' toward B', then the Z pair in order X',C.
    for order in permutations("SZ"):  # S = pair, Z = single exit toward z
        word = "X" + "".join("XC" if t == "S" else "C" for t in order)
        assert simple(word) == (order[0] == "S")
    # At C, order b, p, W, z if beta exceeds the W bearing.
    assert not simple("YAYA")
    # §3. At a the b pair, p, W triple. At W the two z legs must be adjacent.
    options = []
    for b_pair, w_triple in product(permutations("Yy"), permutations("AYy")):
        if w_triple[1] == "Y":
            continue
        word = "".join(b_pair) + "A" + "".join(w_triple)
        if simple(word):
            options.append(word)
    assert options == ["YyAAyY"]
    # §5. W above, p opposite b in bearing. First the b pair, then W,p.
    assert [x for x in ("YA", "AY") if simple(x + "YA")] == ["AY"]
    # §6. Disk at B' direction: X' and C exits followed by x,M in some order.
    # Transverse disk on AB: lower and upper C exits then M,x in some order.
    orders = ("Mx", "xM")
    at_A = {v for v in orders if simple("xM" + v)}
    at_AB = {v for v in orders if simple("Mx" + v)}
    assert at_A == {"Mx"} and at_AB == {"xM"}


# Physical basis a,b,sqrt(2/3) k. A positive determinant fixes handedness.
a, b, top = (1, 0, 0), (0, 1, 0), (0, 0, 1)
zero = (0, 0, 0)


def g(u, v):
    x, y, z = u
    X, Y, Z = v
    return x * X + y * Y + F(1, 2) * (x * Y + y * X) + F(2, 3) * z * Z


def tetra(d, e, sign):
    v = add(scale(F(1, 3), add(d, e)), scale(sign, top))
    for x, y in combinations((zero, d, e, v), 2):
        assert g(sub(x, y), sub(x, y)) == 1
    # Strict ray/face intersection at the centroid in units of tip separation.
    for f, r, s in permutations((zero, d, e)):
        assert sub(sub(v, f), scale(sign, top)) == scale(
            F(1, 3), add(sub(r, f), sub(s, f))
        )
    return v


def common_exit():
    # §3, W horizontal. Z above the triangle with vertices 0,a,W.
    W = sub(a, b)
    p = tetra(a, W, 1)
    assert g(p, b) == 0 and g(p, a) == g(p, W) == F(1, 2)
    assert dot(cross(a, p), W) > 0
    assert [g(sub(a, scale(F(1, 2), W)), v) for v in (a, p, W)] == [F(3, 4), F(1, 4), 0]
    assert g(add(a, p), W) == 1
    for mu in (0, 1):
        V = add(scale(F(1, 2), a), scale(mu, sub(p, scale(F(1, 2), a))))
        assert g(a, V) == F(1, 2)
        assert g(add(a, p), V) == F(3, 4) * (1 + mu)
        assert g(sub(W, scale(2, a)), V) == F(1, 4) * (mu - 3)
    assert F(5, 3) < 3


def exceptional_tips():
    # §§4–7. Signed triangle i,l,j at A'. One of the rim spokes
    # equals e, and the other one goes to the regular apex H.
    i, e = sub(b, a), sub(zero, a)
    transverse = sub(e, scale(F(1, 2), i))
    assert g(transverse, e) == F(3, 4) and g(transverse, i) == 0
    assert g(a, i) == F(-1, 2)
    assert dot(cross(e, i), top) < 0
    for sign in (-1, 1):
        H = tetra(a, b, sign)
        v = sub(H, a)
        assert dot(cross(i, e), v) == sign  # M = C
        assert dot(cross(i, v), e) == -sign  # x = C
        N = tetra(b, sub(b, a), sign)
        assert N[2] == sign
    p = sub(a, b)
    W = tetra(a, p, 1)
    assert dot(cross(a, p), W) < 0
    assert all(g(a, v) > 0 for v in (a, p, W))
    assert g(b, W) == 0 and g(a, W) == F(1, 2)
    # Toward the C ray in a transverse AB disk.
    assert transverse == scale(F(-1, 2), add(a, b))
    assert cross(i, transverse) == top


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    lifts()
    exits()
    common_exit()
    exceptional_tips()
    print(
        "334: both lifts, disk orders, opposed endpoint bounds, signed triangles and centroid crossings pass"
    )
