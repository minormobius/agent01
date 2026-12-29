"""Independent decimal/binary hulls, endpoint tests and ray identities."""
import sys
from fractions import Fraction as F
from math import floor, ceil
from pathlib import Path


def hull(s, upper):
    pair = F(s), F(float(s))
    return (ceil(max(pair)*10**12) if upper else floor(min(pair)*10**12))


def rows(folder, n):
    files = sorted(folder.glob('part-*.txt'))
    assert len(files) == n
    for i, f in enumerate(files):
        assert f.name == f'part-{i:03d}-of-{n:03d}.txt'
        *lines, end = f.read_text().splitlines()
        assert end.startswith('END in ') and int(end.split()[-1]) == len(lines)
        for line in lines:
            tag, depth, *coords = line.removeprefix('O ').split()
            assert len(coords) == 14 and int(depth) >= 0
            yield tuple((hull(a, False), hull(b, True)) for a,b in zip(coords[::2],coords[1::2]))


def inside(q):
    rect = [(863000,884000),(683000,697000),(-265000,-250000)] + [(-31250,31250)]*3 + [(0,36000)]
    return (all(a*10**6 <= x <= y <= b*10**6 for (x,y),(a,b) in zip(q,rect))
            and q[1][1]-q[2][0] <= 953*10**9 and 5*q[1][1]+q[6][1] <= 3495*10**9)


def archives(p):
    for name, count, n in [('r03',2672,715), ('r04',1882,1053), ('r05',2213,2017),
                           ('r06',3436,3436), ('r07',4148,4148), ('N',3368,3368)]:
        q = list(rows(p/'rows1/N/r01',8) if name == 'N' else rows(p/'corner12'/name,48))
        pair = len(q), sum(map(inside,q))
        print(name, 'total, inside', *pair)
        assert pair == (count,n)
        if name == 'r03':
            def rev(i,k):
                return tuple(q[i][(k-j)%7] for j in range(7))
            assert rev(641,0) == q[344]
            assert q[344][1] == (375000000000,500000000000)
            assert rev(821,3) == q[344][:1]+((437500000000,500000000000),)+q[344][2:]
            print('r03 reversal of 641 = 344, reversal of 821 = upper half of 344')


def calculus():
    import sympy as s
    a,b = s.symbols('a b', real=True)
    # Rows of the transverse frame maps. Recover X from (Y,n-) and vice versa.
    plus = s.Matrix([[s.sin(a),-s.cos(a)],[s.cos(a),s.sin(a)]])
    minus = s.Matrix([[s.sin(b),s.cos(b)],[s.cos(b),-s.sin(b)]])
    for mat in (plus*minus.T, minus*plus.T):
        assert s.trigsimp(mat[0,0]+s.cos(a+b)) == s.trigsimp(mat[0,1]-s.sin(a+b)) == 0
    for c,t in [(F('.50'),F('.9')),(F('.21'),F('.98'))]:
        assert c*c >= 1/t**2-1 and 3*c*c <= 1
    assert F('.036')/2 < F('.020')
    # Rational majorant. pi > 3.14159, and raise the proposed root to power 12.
    root = F('1.782')
    assert root**12 > 4**5
    f = F('1.74')*(F('1.0686')*F(19,12)*F(7,12)*root + 2*F('1.6027')/F('3.14159'))
    assert f < 6
    gap = F('4.76713')-F('.0021')-2*F('.000045')-7-F('.0010079')
    assert (F('.000000077')-gap)**2 < 5
    print('frame signs, last edge OK, curvature <',ceil(f*10**6)/10**6,
          'and headroom > 77 billionths')


if __name__ == '__main__':
    calculus()
    archives(Path(sys.argv[1])/'tmp')
