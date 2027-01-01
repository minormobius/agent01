"""A four-fan obstruction depending only on 47 labeled old sites."""

from pathlib import Path
import subprocess
import tempfile

from long_straight_fourfans import (together, complete, repair, start, gains, build, both,
    retained, DATA, EXTRA, CERT, independent378, narrow235, native, positive_b,
    filters, trial, joint, paired, tests, between, coordinates, alternate, control)
from long_straight_paths import add, ray, sub, dot, cross, Q
from long_straight_gates import edges

SUPPORT = {58, 69, 70, 78, 81, 109, 110, 111, 112, 115, 116, 117, 123, 124,
           125, 127, 159, 160, 161, 232, 233, 234, 235, 236, 238, 239, 240, 361,
           362, 377, 378, 386, 387, 388, 391, 478, 479, 552, 553, 556, 557, 588,
           589, 590, 591, 592, 593}


def crossing(w):
    # In link order A B C D E F around 378. Use just the four
    # sectors AB, BC, DE and EF. See the sign lemma in the note.
    a, b, c, d, e, f = [sub(w[i], w[378]) for i in (387, 617, 619, 618, 479, 112)]

    def neg(x, y, z):
        return dot(x, cross(y, z)).hi < 0

    return (neg(b, e, c) and neg(b, e, f)
            and neg(e, a, c) and neg(b, a, c)
            and neg(e, a, f) and neg(b, a, f)
            and neg(d, e, c) and neg(d, b, c))


def shift(rows, n):
    return [[i+n if i >= 617 else i for i in row] for row in rows]


def project378(p, f):
    _, before = independent378(p, f)
    assert before == [[-1, 1, 930, 1000], [1, -1, 119, 1000]]
    l, r = EXTRA['arcs378']
    rows = trial(f, 378, 387, 479, 617, shift(DATA['gate'][2], -3))
    assert (112, 378, 479) in f
    check = tests(f+[(232, 387, 620), (378, 617, 619)],
                  [[232, 620, 378, 617, 619], [387, 620, 378, 617, 619],
                   [378, 617, 232, 387, 620]])
    tips = {}
    count = 0

    def cut(w, lo, hi, depth):
        if (lo, hi) not in tips:
            tips[lo, hi] = add(p[232], ray(p, (232, 387, 111), (-1, 1, lo, hi)))
        if paired(w+[tips[lo, hi]], check):
            return True
        m = (lo+hi)//2
        return depth > 0 and cut(w, lo, m, depth-1) and cut(w, m, hi, depth-1)

    def blocked(w, local):
        nonlocal count
        if paired(w, local):
            return True
        if crossing(w):
            count += 1
            return True
        return cut(w, 550*(Q//1000), 573*(Q//1000), 8)

    for y in (before[0], [1, -1, 440, 1000]):
        result = joint(p, l, r[:2]+[[y]], rows, test=blocked, depth_limit=31)
        print('378 cut', y, result, 'cumulative link tests passed', count)
    return [[1, -1, 119, 440]]


def project233(p, f):
    empty, z, _, l, r, contacts = DATA['projections'][0]
    assert empty == [] and z == 612
    assert [l[0], r[0]] == [[233, 386, 109], [233, 553, 110]]
    assert l[2] == [[-1, -1, 605, 907], [1, 1, 0, 231]]
    filters(p, f, l, r)
    rows = trial(f, 233, 386, 553, 617, contacts)
    short = l[:2]+[[[-1, -1, 605, z], l[2][1]]]
    print('233 short', joint(p, short, r, rows, test=paired, depth_limit=42))
    positive_b(p, f)


def resolve(p, f, ranges235, ranges378, bits):
    a = [(233, 386, 617), (233, 553, 618), (233, 617, 619), (233, 618, 619)]
    b = [(235, 591, 620), (235, 588, 621), (235, 620, 622), (235, 621, 622)]
    c = [(378, 479, 623)]
    lines = [[bits]]+coordinates(p, bits)
    for extra, rows in [(a, shift(EXTRA['local233'], -3)), (a+c, between(a, c)),
                        (b, shift(CERT['local235'], 3)),
                        (a+b, CERT['other235']+between(a, b))]:
        tests(f+extra, rows)
        lines.extend([[len(rows)], *rows])
    for arcs in [[[-1, -1, 612, 907]], [[-1, 1, 53, 149]], ranges378,
                 CERT['arcs235'][0][2], ranges235]:
        lines.extend([[len(arcs)], *arcs])
    request = ''.join(' '.join(map(str, row))+'\n' for row in lines)
    with tempfile.TemporaryDirectory() as tmp:
        exe = Path(tmp)/'crossing'
        options = ['-DSEVEN_FINE_GRID', '-ftrapv'] if bits == 44 else []
        subprocess.run(['g++', '-std=c++20', '-O3', *options,
                        Path(__file__).with_suffix('.cpp'), '-o', exe], check=True)
        subprocess.run([exe], input=request, text=True, check=True)


def verify(patch, bits):
    p, faces = retained(*patch, [])
    f = [u for u in faces if set(u) <= SUPPORT]
    assert len(SUPPORT) == 47 and len(f) == 46
    # Remove even the coordinates of all other old sites. Coincident
    # placeholders are never used as anchors, edges or faces.
    p = [v if i in SUPPORT else p[233] for i, v in enumerate(p)]
    project233(p, f)
    ranges235 = narrow235(p, f)
    ranges378 = project378(p, f)
    # The first part of native covers the entire low B range. Its
    # second part is retained as a regression check for t <= 0.778.
    # This edge belongs to the disk but neither incident triangle
    # has its third vertex in SUPPORT. Only the edge is needed.
    assert (81, 127) in edges(faces) and (81, 127) not in edges(f)
    native(p, f+[(81, 127)], ranges235, ranges378, bits)
    resolve(p, f, ranges235, ranges378, bits)
    print('excluded on', len(SUPPORT), 'sites with', len(f), 'old faces')
    # Controls use the actual old positions.
    alternate(patch, ranges378)
    control(patch, *DATA['controls'][-1], {233, 236, 375, 376, 378})


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    import sys
    q, g = together(*complete(*repair(*start())))
    verify(both(q, gains(*build(q, g))[-1]), 44 if '--fine' in sys.argv else 40)
