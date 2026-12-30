"""All pairs can close on the exchange prefix, but one triple cannot."""

from itertools import product
from long_free import (
    Q,
    here,
    json,
    base_rows,
    checked,
    verify,
    fans,
    rows,
    faces,
    shifted,
    Patch,
    add,
    volumes,
    scale_det,
)
from long_28 import control
from long_edge import key
from long_link_replay import inner

source = here / "long_exchange.json"
path = here / "long_triple.json"
den = 10**7
near = ((70, 0), (196, 0), (248, 0))
far = ((130, -7), (170, -7), (349, -7))


def boxes(point):
    """Enclose the entire remaining face in the frame centered at index 7."""

    def moved(label):
        i, k = label
        return point((i, k - 7))

    o = moved((130, 0))
    u = control(moved, 170, (48, 0), -1, 0, 7, 8, o)
    for j in (7, 8):
        side = Patch(moved, (130, 0), 170, u, -1, None, j, 16)
        yield [[o], [add(o, b) for b, w in side.U], [add(o, x) for x in side.X]]


def forced(A, obstacles):
    """The remote and near triangles have no common label."""
    assert A.center == near[0] and A.tip == near[1][0]
    first = volumes(far, near, 1)
    second = volumes(far, near, 3)
    assert key(first[2]) == key(second[3])
    for triangle in obstacles:
        domain = dict(zip(far, triangle, strict=True))
        domain.update(
            zip(
                near,
                [[A.O], [add(A.O, b) for b, w in A.U], [add(A.O, x) for x in A.X]],
                strict=True,
            )
        )
        for forms, skip, sign in ((first, 2, -1), (second, 3, 1)):
            for j, (*labels, t) in enumerate(forms):
                if j == skip:
                    continue
                for xyz in product(*(domain[q] for q in labels)):
                    assert scale_det(*xyz, t * sign).lo > 0


def exclude(cert, tolerance=den):
    assert fans[70] == [196, 159, 248] and fans[130] == [170, 219, 349, 350]
    assert near in faces and shifted(far, 7) in faces
    assert set(near).isdisjoint(far)
    assert fans[81][1] == 170 and rows[170] == [(81, 0), (130, 0)]
    assert cert["81"][0][1][0][0] == cert["130"][0][0][0][0] == [48, 0]
    # The split is on the same oriented circle in both proofs.
    _, point = inner(source, tolerance)
    print("81", verify(81, point, cert["81"], {170: [(-1, 0, 7)]}))

    def defer(A):
        assert A.center == (130, 0) and A.tip == 170 and A.sign == -1
        assert 7 * A.D <= 16 * A.j and 16 * (A.j + 1) <= 9 * A.D

    assert cert["130"][0][0][0][2] == [[-1, 0, 7]]
    print(
        "130",
        verify(
            130, point, cert["130"], {170: [(-1, 7, 256), (1, 0, 256)]}, defer=defer
        ),
    )
    obs = list(boxes(point))
    print("70", verify(70, point, cert["70"], remote=lambda A, B: forced(A, obs)))
    print("incompatible", (81, 0), (130, 0), (70, 7))


def controls(cert):
    a = json.loads(source.read_text())
    assert {81, 130} <= set(a["extra"]) and 70 not in a["extra"]
    x, _ = checked(a)
    for v in (81, 130):
        b = dict(
            a,
            extra=[70, v],
            choices=a["choices"][: len(base_rows) - 1] + cert[f"pair{v}"],
        )
        y, _ = checked(b)
        for i in range(len(base_rows)):
            assert all(
                p.lo == q.lo and p.hi == q.hi for p, q in zip(x[i], y[i], strict=True)
            )
    print("all three pairs possible")


if __name__ == "__main__":
    data = json.loads(path.read_text())
    exclude(data)
    controls(data)
