"""Create an offline replay kit from the verified draft and a complete score run."""
from hashlib import sha256
from pathlib import Path
from sys import argv
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

eu = Path(__file__).resolve().parents[2]
output = Path(argv[1])
draft = eu / 'public/paper/europa.zip'
if sha256(draft.read_bytes()).hexdigest() != '029fca1e094c6e1f62facf090df3ad9c6e4ed835a823fc139c871aecc8323337':
    raise ValueError('Use the original 0.4 study archive')


def manifest(data):
    return ''.join(f'{sha256(data[n]).hexdigest()}  {n}\n' for n in sorted(data)).encode()


with ZipFile(draft) as study:
    names = ['eu/public/' + s for s in ('ice/forcing.json', 'evolution/terrain.mjs',
             'evolution/history.mjs', 'interior/model.mjs', 'data/sites.json')]
    names += [n for n in study.namelist() if n.startswith('eu/public/data/') and n.endswith('.bin')]
    inputs = {n: study.read(n) for n in names}
inputs['SHA256SUMS'] = manifest(inputs)
data = {'inputs/' + n: contents for n, contents in inputs.items()}
for name in ['flexure.test.mjs', 'public/map/flexure.mjs', 'public/map/isostasy.pdf',
             'public/map/methods.md', 'public/map/guide.mjs']:
    data[name] = (eu / name).read_bytes()
for name in ('README.md','aggregate.py','score.py','generate.mjs','run.sh','summary.csv','package.py','note.typ'):
    data['papers/isostasy/' + name] = (eu / 'papers/isostasy' / name).read_bytes()
if (output / 'summary.csv').read_bytes() != data['papers/isostasy/summary.csv']:
    raise ValueError('Summary differs from the reviewed run')
for name in ('summary.csv','support.csv','cells.csv','endpoints.csv'):
    data['results/' + name] = (output / name).read_bytes()
data['README.md'] = data['papers/isostasy/README.md']
data['SHA256SUMS'] = manifest(data)
with ZipFile(eu / 'public/map/isostasy.zip', 'w') as archive:
    for name in sorted(data):
        archive.writestr(ZipInfo(name), data[name], compress_type=ZIP_DEFLATED, compresslevel=9)
