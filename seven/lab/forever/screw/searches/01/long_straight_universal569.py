"""Replay the finite support exclusions with access to only the two bridge ends."""

from collections import Counter
from importlib import import_module
from pathlib import Path
import sys
import tempfile
from unittest.mock import patch

from long_straight_local426 import G, REGION, sets, tri, gain
from long_straight_next426 import free, keep

PAIR = {568, 569}
M = {309, 426, 534, 573}
GROUPS = {
    'four': ('keep426',),
    'ends': ('five426',),
    'five': ('local426', 'front426', 'pivots426', 'force535', 'release426'),
    'last': ('transfer426', 'switch426', 'six426'),
}


def restrict(base):
    p, h = base
    edges = [r for r in h[847:1232] if PAIR.intersection(r[:2])]
    assert len(edges) == 3 and (568, 569, 630) in edges
    assert all(426 not in row for row in edges)
    return p[:617], h[:847]+edges


def verify(bases, bits, groups=tuple(GROUPS)):
    reduced = [restrict(sheet) for sheet in bases]
    assert keep.LARGER <= G <= REGION and len(keep.LARGER) == 137
    assert len(REGION) == 165 and len(G) == 142
    assert keep.CASES[1] == M and len(keep.CASES) == 27
    assert [set(keep.CASES[i]) for i in (12, 15)] == [
        {344, 407, 568, 569}, {345, 566, 568, 569}]
    # Known feasible control stars have their own full reference. All
    # exclusions must instead run with the reduced incidence lists.
    original_controls, original_visit = free.controls, free.visit
    original_compile = tri.compile_cover
    built, seen = {}, Counter()

    def controls(sheet, precision, exe):
        assert len(sheet[1]) == 850 and bits == precision
        original_controls(bases[0], precision, exe)

    def visit(sheet, x, rows, precision, exe, **options):
        if x[0] in (409, 463):
            assert sheet is bases[0]
            assert original_visit(sheet, x, rows, precision, exe, **options) is None
            return None
        assert len(sheet[1]) == 850 and x[0] in PAIR
        seen[x[0]] += 1
        return original_visit(sheet, x, rows, precision, exe, **options)

    def compile_once(source, output, precision):
        source = Path(source).resolve()
        assert precision == bits
        if source not in built:
            target = Path(tmp)/source.stem
            assert not target.exists()
            original_compile(source, target, precision)
            built[source] = target
        Path(output).symlink_to(built[source])

    with tempfile.TemporaryDirectory() as tmp, patch.object(free, 'controls', controls), \
            patch.object(free, 'visit', visit), patch.object(tri, 'compile_cover', compile_once):
        for group in groups:
            if group == 'four':
                for sheet in reduced:
                    assert list(map(set, keep.choices.classify(sheet))) == list(map(set, keep.CASES))
            for name in GROUPS[group]:
                print('checking', name, bits, flush=True)
                module = import_module('long_straight_'+name)
                module.verify(reduced, bits)
                print('passed', name, 'cumulative free fan calls', sorted(seen.items()), flush=True)


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    selected = [g for g in sys.argv[1:] if g != '--fine']
    verify(gain.run(), 44 if '--fine' in sys.argv else 40, selected or tuple(GROUPS))
