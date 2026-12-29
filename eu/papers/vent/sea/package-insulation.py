"""Package the insulation, krill, forest or giant vent experiment and its local module dependencies."""
from pathlib import Path
import re
import sys
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

root = Path(__file__).resolve().parents[3]
study = Path('papers/vent/sea')
mouth = Path('public/vent/sea/neighborhoods/mouth')
name = next((opt for opt in ('swarm', 'migration', 'forest', 'giants', 'couriers')
             if '--' + opt in sys.argv), 'insulation')
out = mouth / ('forest/' + name if name in ('swarm', 'migration') else name)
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
if name == 'swarm':
    include(out / 'routes.csv')
    include(out / 'cuts.csv')
    include(out / 'recovery.csv')
    include(study / 'MIGRATION.md')
if name == 'migration':
    include(out / 'trials.csv')
if name in ('migration', 'swarm'):
    include(study / 'migration-sources.mjs')
    include(study / 'FOREST.md')
if name in ('swarm', 'migration', 'forest'):
    include(mouth / 'forest/trials.csv')
    include(mouth / 'radial.csv')
    include(study / 'forest-sources.mjs')
if name in ('swarm', 'migration', 'forest', 'giants'):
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
with ZipFile(root / out / (name + '.zip'), 'w') as archive:
    for target, source in sorted(files.items()):
        entry = ZipInfo(target.as_posix())
        entry.create_system = 3
        entry.external_attr = 0o100644 << 16
        archive.writestr(entry, (root / source).read_bytes(), compress_type=ZIP_DEFLATED)
