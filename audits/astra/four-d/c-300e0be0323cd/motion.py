"""Particular solution for bar curvature, then a homogeneous correction."""

from boxes import dot, sub, mul, add, cross
from secant import rows, dual, combine
from curve import normal, operator

literal = rows[1:9] + rows[11:]


def nf(X, f):
    return mul(normal(X, f), -1 if f in ("CLV", "CVS", "CDI", "CIL") else 1)


def prod(X, V, word):
    return dot(nf(X, word[:3]), V[word[3]])


def bars(X, Y, e, half):
    k = e * 0
    N = normal(X, "UBC")

    def cost(i, j):
        d = sub(Y[i], Y[j])
        return half * dot(d, d)

    # Arbitrarily clamp A and the transverse components of U.
    W = {"A": X["U"], "U": mul(X["A"], -cost("U", "A"))}
    for i, adj, extra in [
        ("O", "UA", "UOA"),
        ("B", "UA", "BGF"),
        ("Z", "UB", "UZP"),
        ("P", "UOZ", ""),
        ("C", "UB", "CLV"),
        ("F", "BE", "BGF"),
        ("G", "ABF", ""),
        ("R", "AO", "AOR"),
        ("J", "AG", "ATJ"),
        ("T", "ARJ", ""),
    ]:
        M = [sub(X[i], X[j]) for j in adj]
        rhs = [dot(d, W[j]) + cost(i, j) for j, d in zip(adj, M, strict=True)]
        if i == "Z":
            rhs[1] += e * dot(N, sub(Y["Z"], Y["C"]))
        if extra:
            M.append(nf(X, extra))
            rhs.append(k)
        W[i] = combine(dual(*M), rhs)
        if i == "C":
            W["E"] = W["C"]
    op = operator(X)

    def complete(target, q):
        residual = [
            k if w in ("b0", "D") else q if w == "q" else target[w] - prod(X, W, w) for w in rows
        ]
        inc = op(residual)
        return {i: add(W[i], inc[i]) for i in W}

    return complete


def ride(X, Y, i, j, m, spin, half):
    d = sub(X[j], X[i])
    v = sub(Y[j], Y[i])
    z = sub(X[m], X[i])
    return add(Y[i], mul(v, half), mul(d, -dot(v, z)), mul(cross(d, z), spin))


def meet(X, Y, i, adj):
    M = [sub(X[i], X[j]) for j in adj]
    return combine(dual(*M), [dot(d, Y[j]) for d, j in zip(M, adj, strict=True)])


def derivative(X, Y, f):
    i, j, k = f
    return add(cross(sub(Y[i], Y[j]), sub(X[k], X[i])), cross(sub(X[j], X[i]), sub(Y[i], Y[k])))
