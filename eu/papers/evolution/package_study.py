"""One archive of the manuscript, executable calculations, tables and figure inputs."""
from hashlib import sha256
from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

HERE = Path(__file__).resolve().parent
EU = HERE.parents[1]
OUT = EU / 'public/paper'


def make_archive(work):
    files = {'README.md': HERE / 'bundle.md', 'REVIEW.md': HERE / 'REVIEW.md',
             'Inventing-Europa.pdf': OUT / 'rxiv.pdf', 'requirements.txt': HERE / 'requirements.txt',
             'eu/papers/evolution/archive/0.3-AUDIT.md': HERE / 'archive/0.3-AUDIT.md',
             'typst/main.typ': work / 'main.typ'}
    for image in (work / 'img').iterdir():
        files['typst/img/' + image.name] = image
    for name in ('interior', 'evolution', 'ocean', 'ice', 'frost', 'layers'):
        path = f'{name}.test.mjs'
        files['eu/' + path] = EU / path
    for name in ('terrain.wasm', 'base.css', 'mark.svg', 'paper/view.js', 'paper/view.css', 'paper/draw.mjs',
                 'paper/thermal.csv', 'paper/circulation.csv', 'paper/neutral.csv', 'paper/stress.csv'):
        files['eu/public/' + name] = EU / 'public' / name
    # No other deployment artifacts or build directories enter the study.
    for folder in ('papers/evolution', 'papers/ocean', 'papers/ice', 'papers/frost', 'papers/layers',
                   'etl', 'rattle', 'public/data', 'public/vendor', 'public/map', 'public/surface',
                   'public/interior', 'public/evolution', 'public/ocean', 'public/ice', 'public/frost',
                   'public/paper/layers'):
        base = EU / folder
        paths = base.rglob('*') if folder == 'rattle' else base.iterdir()
        for path in paths:
            if not path.is_file() or path.name.startswith('.') or path.suffix in ('.zip', '.pyc'):
                continue
            if folder.startswith('public/') and path.suffix in ('.webp', '.png', '.jpg') and folder != 'public/paper/layers':
                continue
            files['eu/' + path.relative_to(EU).as_posix()] = path
    # The ice controls and full table live in the earlier release or in the
    # root of an extracted study. Neither needs to be fetched at build time.
    data = {key: path.read_bytes() for key, path in files.items()}
    inputs = ('neutral-forcing.json', 'scenarios.csv')
    if (EU.parent / 'neutral-forcing.json').is_file():
        for name in inputs:
            data[name] = (EU.parent / name).read_bytes()
    else:
        with ZipFile(EU / 'public/ice/study.zip') as ice:
            for name in inputs:
                data[name] = ice.read(name)
            for name in ('eu/public/ice/forcing.json', 'eu/public/ice/results.json'):
                assert data[name] == ice.read(name), f'Refresh the ice archive before packaging {name}'
    data['SHA256SUMS'] = ''.join(f'{sha256(data[k]).hexdigest()}  {k}\n' for k in sorted(data)).encode()
    target = OUT / 'europa.zip'
    with ZipFile(target, 'w') as z:
        for key, payload in sorted(data.items()):
            z.writestr(ZipInfo(key, (2026, 12, 20, 0, 0, 0)), payload,
                       compress_type=ZIP_DEFLATED, compresslevel=9)
    if target.stat().st_size >= 25 * 1024 * 1024:
        raise ValueError('Study exceeds the asset size limit')
    print('Archive', len(data), target.stat().st_size, sha256(target.read_bytes()).hexdigest())
