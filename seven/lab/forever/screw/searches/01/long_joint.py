"""Replay the new strip, compare with the 46-fan control and bound motion at 81."""
from long_search import checked, here, json, proof, fans
from long_six import run


def radius(pts):
    # The two shared tips and center use the same screw index.
    left, right, middle = fans[81]
    assert (left, right, middle) == (218, 170, 259)
    from long_search import rows
    assert rows[middle] == [(81, 0), (left, 0), (right, 0)]
    half = proof.rat(1, 2)
    h = half * proof.norm2(proof.sub(pts[left], pts[right])).root()
    a = half - (proof.one - h*h).root()
    b = h - half * proof.rat(3).root()
    assert 0 < b.lo <= b.hi < a.lo
    fixed = (a*a + b*b).root()
    free = (a*a + b*b) * half * a.inv()
    return h+h, b, fixed, free


def bracket(x, lo, scale=10**6):
    assert lo*proof.Q < scale*x.lo <= scale*x.hi < (lo+1)*proof.Q
    print(lo, '< scaled value <', lo+1, 'at scale', scale)


def compare():
    before = json.loads((here/'long_six.json').read_text())
    after = json.loads((here/'long_joint.json').read_text())
    assert len(before['extra']) == 46 and len(after['extra']) == 52
    assert set(before['extra']) | {56, 69, 70, 82, 94, 141} == set(after['extra'])
    a, signs = checked(before)
    b, new = checked(after)
    assert [i for i in signs if isinstance(signs[i], int) and signs[i] != new[i]] == [99, 131]
    for i, lower in [(179, 207), (194, 257), (158, 56), (220, 572)]:
        print('motion of', i)
        bracket(proof.norm2(proof.sub(a[i], b[i])).root(), lower, 1000)
    print('81 chord, tip bound, fixed-center radius, free-center radius')
    for x, lower in zip(radius(b), (1980952, 124450, 383093, 202531), strict=True):
        bracket(x, lower)


if __name__ == '__main__':
    run(here/'long_joint.json')
    compare()
