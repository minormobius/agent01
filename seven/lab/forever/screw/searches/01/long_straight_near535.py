"""Require the far semicircle with 568 even if 345 is absent."""

from pathlib import Path
import subprocess
import sys
import tempfile

from long_straight_fifth535 import REGION, far, gain, tri

near = far.near
HERE = Path(__file__)


def request(base, center, bits):
    groups = near.DATA[str(center)]
    kept = [[r for r in rows if {534, 535}.isdisjoint(r)] for rows in groups]
    if center == 568:
        assert not kept[0]
        kept[0] = [[568, 617, 176, 345, 569]]
    data, support = near.request(base, center, bits, tests=kept)
    assert support <= REGION-far.M-{535}
    if center == 569:
        # Reuse the incidence check for all the original rows. The
        # displaced tests apply after the first three new faces exist.
        _, all_sites = near.request(base, center, bits)
        assert all_sites | {207, 313, 314} <= REGION-{309, 426, 573}
        assert {(207, 313, 534), (207, 534, 535), (207, 314, 535)} <= set(base[1][:847])
        extra = [r for i in (0, 2) for r in groups[i] if r not in kept[i]]
        assert len(extra) == 4 and kept[1] == groups[1] and kept[3] == groups[3]
        data += ''.join(' '.join(map(str, row))+'\n' for row in [[len(extra)], *extra])
    return data


def verify(bases, bits):
    with tempfile.TemporaryDirectory() as tmp:
        exe = Path(tmp)/'near'
        tri.compile_cover(HERE.with_suffix('.cpp'), exe, bits)
        for i, base in enumerate(bases):
            print('disk, bits', i, bits, flush=True)
            # At 568 use a completed 569 as the incidence template for
            # 569,F,U. Its coordinates are reconstructed by the cover.
            relay = near.prior.verify(i, base)
            assert {j for j in range(617) if relay[0][j] is not base[0][j]} == far.M
            for center, model in [(569, base), (568, relay)]:
                data = request(model, center, bits)
                subprocess.run([exe], input=data, text=True, check=True)


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    verify(gain.run(), 44 if '--fine' in sys.argv else 40)
