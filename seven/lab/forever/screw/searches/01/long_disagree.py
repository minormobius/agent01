"""A positive gap between two possible placements of tip 170 over long_swap."""

from long_free import (
    here,
    json,
    base_rows,
    checked,
    verify,
    fans,
    rows,
    Q,
    rat,
    sub,
    proof,
)
from long_link_replay import inner


def run():
    source = here / "long_swap.json"
    data = json.loads(source.read_text())
    cert = json.loads((here / "long_disagree.json").read_text())
    assert 81 in data["extra"] and 130 not in data["extra"]
    X, _ = checked(data)
    fit = dict(
        data, extra=[130], choices=data["choices"][: len(base_rows) - 1] + cert["fit"]
    )
    Y, _ = checked(fit)
    assert set(fans[81]) & set(fans[130]) == {170}
    assert rows[170] == [(81, 0), (130, 0)]
    assert fans[81][1] == fans[130][0] == 170
    assert cert["81"][0][1][0][0] == cert["130"][0][0][0][0] == [48, 0]
    for i in range(len(base_rows)):
        assert all(a.lo == b.lo and a.hi == b.hi for a, b in zip(X[i], Y[i]))
    for v, den, skip in [
        (81, 10**6, [(-1, 0, 1)]),
        (130, 10**8, [(-1, 5, 256), (1, 5, 256)]),
    ]:
        _, point = inner(source, den)
        print("restricted", v, verify(v, point, cert[str(v)], {170: skip}))

    def d(j):
        return rat(3 * j * j, (256 - j) ** 2 + j * j).root()

    assert proof.norm2(sub(X[170], X[48])).hi < (d(1) * d(1)).lo
    assert proof.norm2(sub(Y[170], Y[48])).lo > (d(5) * d(5)).hi
    assert 10**7 * d(1).hi < 67924 * Q
    assert 10**7 * d(5).lo > 344961 * Q
    # Even if the two copies of the inner strip can move independently,
    # subtract a conservative bound on the drift of the common old apex.
    drift = rat(2, 10**6) * rat(3).root()
    assert (d(5) - d(1) - drift).lo * 10000 > 277 * Q
    print("admissible tip sets separated by more than .0277")


if __name__ == "__main__":
    run()
