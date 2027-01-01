"""Combinatorics on actual occurrences, independent of Seven. Python 3.12."""
from itertools import permutations, product

# U,V,H,j denote A',B',X',x'. No edges are added at limiting coincidences.
cycle = {'B':'CYXAxNy','C':'UZWYByz','U':'VHZCzMj'}


def oriented(s):
    return min(s,s[1:]+s[:1],s[2:]+s[:2])


def patch(*parts):
    result = set()
    for part in parts:
        if part in cycle:
            rim = cycle[part]
            result.update(oriented(part+x+y) for x,y in zip(rim,rim[1:]+rim[:1]))
        else:
            result.add(oriented(part))
    return result


def edges(fs):
    nxt = {}
    for tri in fs:
        for j in range(3):
            x,y,z = tri[j:]+tri[:j]
            assert (x,y) not in nxt
            nxt[x,y] = z
    return nxt


def fold(fs,bar,tips):
    e = edges(fs)
    assert set(tips)=={e[tuple(bar)],e[tuple(bar[::-1])]}


def hit(fs,bar,tri):
    assert oriented(tri) in fs and set(bar).isdisjoint(tri)
    assert any(set(bar)<=set(f) for f in fs)


full = patch('B','C','U')
double = patch('B','C','UHZ')
mixed = patch('U','CZW','CWY','CYB','BYX')
larger = mixed | patch('CBy','Cyz')
strip = patch('UVH','UHZ','CUZ','CZW','CWY')
flip = str.maketrans('BUAVXHxjYZyzMN','UBVAHXjxZYzyNM')


def exchange(fs):
    return {oriented(t.translate(flip)[::-1]) for t in fs}


def incidence():
    assert len(full)==17 and len(set(''.join(full)))==16
    assert len(edges(full))==51
    assert exchange(full)==full and exchange(double)==larger
    assert strip<mixed<larger<full and double<full
    assert [len(s) for s in (strip,mixed,larger,double)]==[5,11,13,13]
    assert set('AxNy').isdisjoint(''.join(mixed))
    assert set('VMj').isdisjoint(''.join(double))
    assert not any(set('XAZ')<=set(t) for t in full)
    assert patch('UVH','UjV','UHZ','CUZ','CzU','Cyz','CBy','BNy')<=full
    for bar,tips in [('UH','VZ'),('UZ','HC'),('CZ','UW'),('CW','ZY')]:
        fold(strip,bar,tips)
    for bar,tri in [('zM','CUZ'),('UM','Cyz'),('Nx','CBy'),('NB','CZW'),
                    ('CZ','BXA'),('CZ','BYX'),('XA','BCY'),('CU','BYX'),
                    ('HV','CUZ'),('CB','UHZ')]:
        hit(full,bar,tri)
    assert oriented('CUZ') in full and set('CUZ').isdisjoint('BYX')
    for bar,tips in [('By','NC'),('BC','Yy'),('Cz','yU'),('BY','XC'),('UZ','HC')]:
        fold(double,bar,tips)
    for bar,tri in [('YW','CBy'),('CW','BYX'),('yN','BCY'),('Nx','CBy')]:
        hit(double,bar,tri)
    for bar,tips in [('BY','CX'),('Uz','CM')]:
        fold(mixed,bar,tips)
    hit(mixed,'Mj','CzU')
    print("Oriented subpatches: 5, 11, 13, 17. Exchange maps the two 13-face patches exactly")


def possible(center,allowed):
    # Exact enumeration modulo overall sign, also admitting geometrically
    # impossible closures. At a complete star a switch needs a neighbor.
    r = cycle[center]
    for tail in product([1,-1],repeat=6):
        seq = (1,)+tail
        ch = {v for j,v in enumerate(r) if seq[j]!=seq[j-1]}
        if ch<=set(allowed) and all(v not in ch or r[j-1] in ch or r[(j+1)%7] in ch
                                   for j,v in enumerate(r)):
            yield ch


def switches():
    assert list(possible('C','Bz'))==[set()]
    # Double, N=C or regular N. Pin the open comparison through BC.
    for extra in ['','y']:
        for change in possible('B','CXA'+extra):
            if 'C' not in change:
                assert change in [set(),set('XA')]
    # Tips, after the five-face test has forced W different from B.
    for b,c in product(possible('B','CXAy'),possible('C','Byz')):
        if 'C' in b and 'B' in c:
            assert 'y' in b and 'y' in c  # all sides of CBy shut
    for a in possible('U','VCzMj'):
        assert 'C' not in a or 'z' in a  # Cz already shut in this case
    assert list(possible('U','Vz'))==[set()]
    print("Change lists: By inherits the BC sign, a BC switch in tips would branch")


def disk(names):
    # Stack reduction accepts exactly the noninterlacing chord diagrams.
    assert all(names.count(k)==2 for k in set(names))
    stack = []
    for k in names:
        if stack and stack[-1]==k:
            stack.pop()
        else:
            stack.append(k)
    return not stack


def follow(seq):
    return [''.join(r) for r in permutations(seq) if disk(seq+''.join(r))]


def middle():
    assert follow('30')==['03']
    # F0..F3 of copy 1 are 0..3, those of copy 2 are 4..7.
    # Retain only matched F2,F3 inequalities and the three necessary
    # disk tests. Neither monotonicity nor the other two signs are used.
    possible_orders = set()
    for word in permutations(range(8)):
        if any(word.index(z)>word.index(z+4) for z in (2,3)):
            continue
        cz = [n//4 for n in word if n%4 in (2,3)]
        if not disk(cz):
            continue
        ca = [n for n in word if n in (0,1,2,7)]
        if not disk([0,7]+[1 if n==2 else n for n in ca]):
            continue
        possible_orders.add(tuple(ca))
    assert possible_orders=={(1,2,7,0),(2,1,7,0)}
    assert all(w.index(1)<w.index(7)<w.index(0) for w in possible_orders)
    print("Middle, increasing m order at CA with 7 = F3 in copy 2",sorted(possible_orders))


def side():
    # At a tied exit this tests all strict orders of nearby strands.
    assert follow('ZyY')==['YyZ'] and follow('YA')==['AY']
    assert follow('Yyz')==['zyY']
    assert not disk('YyzyYz')  # A'z at T+delta comes last
    assert follow('zY')==['Yz']  # increasing Z,W at C
    assert follow('Yz')==['zY']  # increasing order at AB
    assert not disk('zYzY')  # M=C
    print("Double: YyZ. Tips: required zyY conflicts with yYz. Mixed: Yz then zY")


if __name__=='__main__':
    incidence()
    switches()
    middle()
    side()
