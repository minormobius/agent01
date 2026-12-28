"""Check the 22 published supports and rim words. Python 3, standard library."""
from collections import Counter
from itertools import groupby, product
from pathlib import Path

from placement import Collar


def table(name, width):
    text = Path(__file__).with_name(name+'.md').read_text(encoding='utf8')
    for line in text.splitlines():
        fields = line.split()
        if len(fields) != width or not set(line) <= set('0123456789,- '):
            continue
        active = set()
        for d, field in enumerate(fields, 2):
            for group in field.split(','):
                bounds = list(map(int, group.split('-')))
                active.update((d, i) for i in range(bounds[0], bounds[-1]+1))
        yield frozenset(active)


def examples(c):
    mirror = {}
    first, last, offset = 7, 52, 0
    for d in range(2, 7):
        if d > 2:
            first = c.children[d-1, first][0][1]+1
            last = c.children[d-1, last][0][1]+1
        offset = c.children[d-1, offset][-1][1]
        for i in range(first, last):
            mirror[d, i] = d, first+(offset-i-first) % (last-first)
    for s in table('twopins', 5):
        assert len(s) == 66
        yield s
        yield frozenset(mirror[v] for v in s)
    for s in table('splitarc', 4):
        assert len(s) == 75
        yield s


def runs(c):
    sets = list(examples(c))
    assert len(sets) == len(set(sets)) == 22
    counts = Counter()
    first, last = 7, 52
    windows = {}
    for r in range(2, 8):
        windows[r] = range(first, last)
        if r == 7:
            break
        first = c.children[r, first][0][1]+1
        last = c.children[r, last][0][1]+1
    for active in sets:
        found = 0
        for d in range(3, 7):
            seq = sorted(i for r, i in active if r == d)
            for _, group in groupby(enumerate(seq), lambda t: t[1]-t[0]):
                run = [(d, i) for _, i in group]
                if len(run) != 11:
                    continue
                assert [len(c.parents[v]) for v in run] == list(map(int, '21211211212'))
                p = run[5]
                left, right = c.parents[p]
                assert {left, right} <= active
                assert c.children[left] == run[2:6] and c.children[right] == run[5:9]
                assert all(w[1] in windows[d+1] and w not in active
                           for v in run for w in c.children[v])
                assert c.children[run[4]][-1] == c.children[p][0]
                assert c.children[run[6]][0] == c.children[p][-1]
                assert len(c.children[p]) == 3
                counts[d] += 1
                found += 1
        assert found
    assert counts == {3: 36, 5: 4, 6: 12}
    print('22 distinct sets, 52 double fans checked', dict(counts))


def words():
    # Any eight letters from the start of a suffix of the first
    # tile fit in five tiles, since each further tile has length >= 2.
    seen = set()
    for w in product('12', repeat=5):
        if '22' in ''.join(w):
            continue
        tiles = ['211' if ch == '1' else '21' for ch in w]
        for start in range(len(tiles[0])):
            window = ''.join(tiles)[start:start+8]
            assert len(window) == 8
            gaps = ''.join('3' if ch == '1' else '2' for ch in window)
            assert '22' not in gaps and '33' in gaps
            seen.add(gaps)
    print(len(seen), 'eight-gap windows, all contain 33, none contain 22')


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Enable assertions')
    runs(Collar('110111101', '110110110', last_ring=6))
    words()
