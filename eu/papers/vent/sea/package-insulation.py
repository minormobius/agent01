"""Package the insulation, krill, forest or giant vent experiment and its local module dependencies."""
from pathlib import Path
import re
import sys
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

root = Path(__file__).resolve().parents[3]
study = Path('papers/vent/sea')
mouth = Path('public/vent/sea/neighborhoods/mouth')
name = 'forest' if '--forest' in sys.argv else 'giants' if '--giants' in sys.argv else 'couriers' if '--couriers' in sys.argv else 'insulation'
files = {Path('README.md'): study / (name.upper() + '.md')}


def include(path):
    path = (root / path).resolve().relative_to(root)
    if path in files:
        return
    files[path] = path
    if path.suffix == '.mjs':
        source = (root / path).read_text(encoding='utf-8')
        for ref in re.findall(r"""(?:from\s*|import\s*)["']([.][^"']+)["']""", source):
            include(path.parent / ref)


include(study / (name + '.mjs'))
include(study / (name + '.test.mjs'))
if name == 'forest':
    include(mouth / 'forest/trials.csv')
    include(mouth / 'radial.csv')
    include(study / 'forest-sources.mjs')
if name in ('forest','giants'):
    include(mouth / 'giants/trials.csv')
    include(study / 'giants-sources.mjs')
    include(study / 'giants-mixing.py')
    include(study.parent / 'chemistry/logK.csv')
    include(study.parent / 'chemistry/speciation.py')
else:
    include(mouth / 'radial.csv')
if name == 'couriers':
    include(mouth / 'couriers/budget.csv')
    include(study / 'courier-chemistry.py')
    include(study.parent / 'chemistry/logK.csv')
    include(study.parent / 'chemistry/speciation.py')
elif name == 'insulation':
    include(mouth / 'insulation/wall-runs.csv')
with ZipFile(root / mouth / name / (name + '.zip'), 'w') as archive:
    for target, source in sorted(files.items()):
        entry = ZipInfo(target.as_posix())
        entry.create_system = 3
        entry.external_attr = 0o100644 << 16
        archive.writestr(entry, (root / source).read_bytes(), compress_type=ZIP_DEFLATED)
