"""Check two-step LP witnesses and second-ring scores using integers."""
import json
from math import isqrt
from pathlib import Path

if not __debug__:
    raise RuntimeError('Run without -O')

here = Path(__file__).resolve().parent
frames = here.parents[1] / 'lab/refit/bridges/complete'
G, D = 10**30, 10**12


def sub(a, b):
    return [x-y for x, y in zip(a, b)]


def dot(a, b):
    return sum(x*y for x, y in zip(a, b))


def cross(a, b):
    return [a[i-2]*b[i-1] - b[i-2]*a[i-1] for i in range(3)]


def check(name, rows):
    data = json.loads((frames / name / 'frame.json').read_text())
    assert data['Q'] == 10**220
    x = [[p*G//data['Q'] for p in v] for v in data['X'][:1625]]
    t = data['T'][:2240]
    link, stars = [{} for _ in x], [[] for _ in x]
    for i, j, k in t:
        n = cross(sub(x[j], x[i]), sub(x[k], x[i]))
        for a, b, c in ((i, j, k), (j, k, i), (k, i, j)):
            assert b not in link[a]
            link[a][b] = c
            stars[a].append(n)
    assert len(x) == 1625 and len(t) == 2240 and len(rows) == 85
    assert {i for i, s in enumerate(stars) if len(s)==7} == set(range(617))
    for i in range(617):
        cols = list(zip(*stars[i]))
        m = [[dot(a, b) - (j == k)*9*G**4//100 for j, a in enumerate(cols)]
             for k, b in enumerate(cols)]
        assert m[0][0] > 0 and m[0][0]*m[1][1] > m[0][1]**2
        assert dot(m[0], cross(m[1], m[2])) > 0
    worst = 0
    for i, row in enumerate(rows):
        children = [min(link[i])]
        for _ in range(6):
            children.append(link[i][children[-1]])
        assert len(set(children)) == 7 and len(row) == 21 and link[i][children[-1]] == children[0]
        ball = {i, *children}.union(*(link[j] for j in children))
        assert len(ball) == 29 and max(ball) < 617
        for j, witness in zip(sorted(ball - {i,*children}), row):
            if witness == [0]:
                continue
            q, ids, eps, coeff = witness
            assert type(q) is int and 0 < q <= 10**6
            assert eps in (10**5, 10**6) and ids == sorted(set(ids))
            assert {i,j} <= set(ids) <= ball and all(type(v) is int for v in ids)
            assert all(type(a) is int and abs(a) <= D*10**6 for a in coeff)
            r = {a:[0,0,0] for a in ids}
            it = iter(coeff)
            for a in ids:
                for b in sorted(link[a]):
                    if b not in r or a >= b:
                        continue
                    y = next(it)*G
                    for h, e in enumerate(sub(x[b], x[a])):
                        r[a][h] -= y*e
                        r[b][h] += y*e
            for a in ids:
                target = D*(a == j) - (q*D//10**6)*(a == i) - eps
                for n in stars[a]:
                    beta = next(it)
                    assert beta >= 0
                    for h in range(3):
                        r[a][h] += (beta-target)*n[h]
                error = max(map(abs, r[a]))
                assert error*10**9 < 2*D*G**2, (i, j, a, error)
                worst = max(worst, (error + G**2 - 1)//G**2)
            assert next(it, None) is None
    qs = [[w[0] for w in row] for row in rows]
    def score(row):
        return sum(isqrt(isqrt(q*10**18)) for q in row)
    sums = list(map(score, qs))
    print(name, 'positive witnesses', sum(q>0 for row in qs for q in row), 'of 1785')
    print('max grid residual in trillionths, rounded up', worst)
    print('minimum score in millionths', min(sums), 'at center', sums.index(min(sums)))
    print('all 21-site scores above 11', sum(v>11*10**6 for v in sums), 'of 85')
    half = [sum(isqrt(q*10**6) for q in row) for row in qs]
    print('minimum at power 1/2 in millionths', min(half), 'at center', half.index(min(half)))
    assert min(sums)>11*10**6 and min(half)>9600000
    return qs


if __name__ == '__main__':
    z = json.loads((here / 'duals.json').read_text())
    table = [check(name, z[name]) for name in ('side_6', 'side_6b')]
    # Tail estimate with b=1/20, a<9/10, and lambda>2.618.
    assert 9**8 * 2618**4 > 20 * 10**8 * 1000**4
    assert 40*9**100*10*250 < 3*10**100
    assert table == json.loads((here / 'bounds.json').read_text())
