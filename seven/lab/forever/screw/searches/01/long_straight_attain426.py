"""Six old changes attain 426, 568 and 569 simultaneously on both disks."""

import json
from pathlib import Path

from long_straight_equal322 import box_point, gain, tri
from long_straight_local426 import REGION
from long_straight_attain568 import five

MOVED = {308, 414, 534, 535, 572, 573}
PARAMS = (-56738281, 18066406, 41113281)
NEW = {426, 568, 569}


def shift(sheet, point=box_point):
    q, h = sheet
    p = q[:617]
    assert {r for r in h[:847] if not MOVED.isdisjoint(r)} == {
        (207, 313, 534), (207, 534, 535), (207, 314, 535),
        (201, 202, 308), (201, 308, 414), (201, 307, 414),
        (202, 309, 573), (202, 572, 573), (202, 308, 572)}
    assert (202, 203, 309) in h[:847]
    a, b, c = PARAMS
    p[534] = point(p, 207, 313, 534, -1, a)
    p[535] = five.roots(p, 207, 534, 314)[-1]
    p[308] = point(p, 202, 201, 308, 1, b)
    p[414] = five.roots(p, 201, 308, 307)[-1]
    p[573] = point(p, 202, 309, 203, 1, c)
    p[572] = five.roots(p, 202, 573, 308)[-1]
    assert {j for j in range(617) if p[j] is not q[j]} == MOVED <= REGION
    assert all(five.norm2(five.sub(p[i], q[i])).lo > 0 for i in MOVED)
    return p


def fit(sheet, point=box_point):
    q, h = sheet
    p = shift(sheet, point)
    # Reuse the seven new positions of long_straight_attain568, with
    # their own independent parameter intervals. Only 618 is shared.
    p.append(point(p, 345, 569, 176, -1, 8262974))
    p.append(point(p, 569, 568, 176, -1, 8084031))
    p.append(point(p, 569, 618, 568, 1, -84759782))
    p.append(five.roots(p, 569, 619, 617)[-1])
    p.append(point(p, 568, 344, 176, 1, 770787))
    p.append(point(p, 568, 621, 344, 1, -11190825))
    p.append(five.roots(p, 568, 622, 618)[-1])
    f = h[:847]+[(345, 569, 617), (568, 569, 618), (569, 618, 619),
                 (569, 619, 620), (569, 617, 620), (344, 568, 621),
                 (568, 621, 622), (568, 622, 623), (568, 618, 623)]
    # Copy the entire original fan at 426, including both original tips.
    extra = [r for r in h[847:] if 426 in r]
    old = set().union(*extra)
    labels = sorted(i for i in old if i >= 617)
    assert len(extra) == 5 and len(labels) == 4 and old.isdisjoint(MOVED)
    ids = {i: j for j, i in enumerate(labels, len(p))}
    p.extend(q[i] for i in labels)
    f.extend(tuple(ids.get(i, i) for i in r) for r in extra)
    return p, f


def verify(sheet, full=False):
    candidates = json.loads(Path(__file__).with_name('long_straight_sixcore569.json').read_text())
    assert sorted(MOVED) == candidates[18]
    p, f = fit(sheet)
    assert len(p) == 628 and len(f) == 861
    stars = tri.identify6(p, f)
    assert {i for i, count in stars.items() if count == 7} == set(range(232)) | NEW
    assert tri.check_pairs(p, f, MOVED | set(range(617, len(p)))) == (19527, 480)
    if full:
        assert gain.ring.patch.local.audit(p, f) in [(11686, 18417, 58, 0), (11684, 18415, 58, 0)]
    center, faces = fit(sheet, five.point)
    assert f == faces and all(a.lo <= b.lo <= b.hi <= a.hi
                               for u, v in zip(p, center, strict=True)
                               for a, b in zip(u, v, strict=True))
    return p, f


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    for sheet in gain.run():
        verify(sheet, full=True)
