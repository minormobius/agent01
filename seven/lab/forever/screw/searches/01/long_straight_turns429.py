"""Turn and root ranges for the possible three-change sets."""

from collections import defaultdict
import json
from pathlib import Path
import subprocess
import sys
import tempfile

from long_straight_choices429 import R, CHOICES, FREE, tri
from check import Q, cross, dot, rat, sub
from long_straight_growth145 import crossing

HERE = Path(__file__)
# t -> i,j,c for the turn, a,k for root one, b,l for the optional root two.
AXES = {
    332: (188, 189, 89, 522, 523, 525, 524),
    333: (187, 188, 89, 429, 334, 523, 522),
    334: (187, 186, 88, 429, 333, 560, 561),
    337: (183, 184, 63, 558, 559, 428, 336),
    521: (185, 336, 184, 520, 335, 0, 0),
    523: (188, 333, 187, 522, 332, 0, 0),
    560: (186, 334, 187, 561, 335, 0, 0),
    522: (188, 523, 333, 332, 189, 525, 524),
    429: (187, 333, 188, 334, 186, 560, 561),
}


def windows(base, t, bits, exe, *, axes=AXES, region=R, bridges=()):
    q, h = base
    i, j, c, a, k, b, l = axes[t]
    es = tri.edges(h[:847])
    moving = {a, t, b or 558}
    assert moving <= R and set(axes[t])-{0} <= R
    assert moving.isdisjoint({i, j, c, k, l})
    if not b:
        q = tri.reflected(q, 558, [183, 337, 559], es)
        assert moving.isdisjoint({183, 337, 559})
    core = [f for f in h[:847] if set(f) <= region]
    assert tuple(sorted((i, j, c))) in core and tuple(sorted((i, j, t))) in core
    for site, centers in [(a, (i, t, k)), (b, (k, a, l) if t in {429, 522} else (j, t, l))]:
        if site:
            assert len(set(centers)) == 3
            assert all(tuple(sorted((site, z))) in es for z in centers)
    contacts = crossing.between([f for f in core if not {a, t, b}.isdisjoint(f)], core)
    groups = [[r for r in contacts if a not in r and b not in r],
              [r for r in contacts if a in r and b not in r]]
    if b:
        groups.append([r for r in contacts if b in r])
    lines = [[bits, t, *axes[t]]]+crossing.coordinates(q[:617], bits)
    for group in groups:
        tri.tests(core, group)
        lines.extend([[len(group)], *group])
    lines.append([len(bridges)])
    for u, v, w in bridges:
        assert tuple(sorted((u, v, w))) in core
        assert {u, v} in [set(f[:2]) for f in h[847:1232]]
        tip = [tuple(sorted((u, v, 617)))]
        hits = crossing.between(tip, core)
        tri.tests(core+tip, hits)
        lines.extend([[u, v, w], [len(hits)], *hits])
    request = ''.join(' '.join(map(str, row))+'\n' for row in lines)
    result = subprocess.run([exe], input=request, text=True, check=True, stdout=subprocess.PIPE)
    out = defaultdict(list)
    for line in result.stdout.splitlines():
        d, r, s, z = map(int, line.split())
        ranges = out[d, r, s]
        if ranges and ranges[-1][1] == z:
            ranges[-1][1] += 1
        else:
            ranges.append([z, z+1])
    return [[*key, *pair] for key, ranges in sorted(out.items()) for pair in ranges]


def control(q, t, found, *, axes=AXES):
    """Invert the turn and signs at the unchanged reference positions."""
    i, j, c, a, k, b, l = axes[t]
    u, v, w = (sub(q[z], q[i]) for z in (j, c, t))
    cos = dot(v, w)-rat(1, 4)
    assert cos.lo > 0 or cos.hi < 0
    d = 1 if cos.lo > 0 else -1
    den = cos+rat(3*d, 4)
    z = dot(cross(u, v), w)*(den.inv() if d == 1 else -(-den).inv())

    def sign(center, x, y, point):
        u, v, w = (sub(q[m], q[center]) for m in (x, y, point))
        s = dot(cross(u, v), w)
        assert s.lo > 0 or s.hi < 0
        return 1 if s.lo > 0 else -1

    r = sign(i, t, k, a)
    s = 0
    if b:
        s = sign(k, a, l, b) if t in {522, 429} else sign(j, t, l, b)
    n = {429: 4096, 522: 1024}.get(t, 2048)
    assert any((d, r, s) == (dd, rr, ss) and lo*Q <= z.lo*n <= z.hi*n <= hi*Q
               for dd, rr, ss, lo, hi in found)


def verify(bases, bits):
    data = json.loads(HERE.with_suffix('.json').read_text())
    assert {tuple(sorted((t, a, b or 558))) for t, (_, _, _, a, _, b, _) in AXES.items()} == CHOICES
    with tempfile.TemporaryDirectory() as tmp:
        exe = Path(tmp)/'ranges'
        tri.compile_cover(HERE.with_suffix('.cpp'), exe, bits)
        for base in bases:
            for t in AXES:
                found = windows(base, t, bits, exe)
                print(t, found)
                assert found == data[str(t)]
                control(base[0], t, found)


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    verify(FREE.sheets(), 44 if '--fine' in sys.argv else 40)
