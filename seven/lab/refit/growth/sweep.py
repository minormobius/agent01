"""A circle obstruction using one direction and three older triangles."""

from growth import stable_faces
from stages import load
from frontier import inputs, semicircles
from seal import S, sub, dot, cross, pierce
from band import orientation
from verify import triangulation


def cover(z):
    i, j = 410, 409
    faces = stable_faces(z)
    goal = orientation((i, j, 1976))
    assert goal in {orientation(t) for t in triangulation(load("before"))}
    assert goal not in {orientation(t) for t in faces}
    assert (152, 409, 410) in faces
    assert z["ids"][409:411] == [409, 410]
    indices = (686, 1516, 2487)
    obstacles = [faces[k] for k in indices]
    assert obstacles == [(193, 517, 317), (318, 1162, 814), (317, 811, 1918)]
    assert all({i, j, 1976}.isdisjoint(f) for f in obstacles)
    X, U = inputs(z, S // 1000)
    fixed = [tuple(X[v] for v in z["T"][k]) for k in indices]
    axis = sub(X[j], X[i])
    basis = min(range(3), key=lambda k: abs(axis[k].a))
    point = semicircles(i, j, X)
    arcs = []

    def split(a, b, sign):
        p = point(a, b, sign)
        tri = X[i], X[j], p
        why = None
        if dot(cross(axis, sub(p, X[i])), U[i]).b < 0:
            why = 0
        else:
            for k, obstacle in enumerate(fixed, 1):
                if pierce(tri, obstacle) or pierce(obstacle, tri):
                    why = k
                    break
        if why is not None:
            offset = 1 if sign == 1 else 3
            arcs.append([offset * S + a, offset * S + b, why])
            return
        mid = (a + b) // 2
        assert a < mid < b and b - a > S // 2**30
        split(a, mid, sign)
        split(mid, b, sign)

    for sign in [1, -1]:
        split(-S, S, sign)
    assert arcs[0][0] == 0 and arcs[-1][1] == 4 * S
    assert all(x[1] == y[0] for x, y in zip(arcs, arcs[1:]))
    return basis, obstacles, arcs
