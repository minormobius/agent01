"""Package the insulation experiment and its local module dependencies."""
from pathlib import Path
import re
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

root = Path(__file__).resolve().parents[3]
study = Path('papers/vent/sea')
mouth = Path('public/vent/sea/neighborhoods/mouth')
files = {Path('README.md'): study / 'INSULATION.md'}


def include(path):
    path = (root / path).resolve().relative_to(root)
    if path in files:
        return
    files[path] = path
    if path.suffix == '.mjs':
        source = (root / path).read_text(encoding='utf-8')
        for ref in re.findall(r"""(?:from\s*|import\s*)["']([.][^"']+)["']""", source):
            include(path.parent / ref)


include(study / 'insulation.mjs')
include(study / 'insulation.test.mjs')
include(mouth / 'radial.csv')
include(mouth / 'insulation/wall-runs.csv')
with ZipFile(root / mouth / 'insulation/insulation.zip', 'w') as archive:
    for name, source in sorted(files.items()):
        entry = ZipInfo(name.as_posix())
        entry.create_system = 3
        entry.external_attr = 0o100644 << 16
        archive.writestr(entry, (root / source).read_bytes(), compress_type=ZIP_DEFLATED)
