"""Standalone mechanical sensitivity check. Leave the 0.4 study untouched."""
from hashlib import sha256
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

eu = Path(__file__).resolve().parents[2]
names = ['papers/flotation/' + n for n in ('results.json', 'study.mjs', 'package.py')]
names.extend('public/ice/' + n for n in ('forcing.json', 'mechanics.mjs', 'scene.mjs', 'methods.md'))
names.append('public/map/methods.md')
data = {name: (eu / name).read_bytes() for name in names}
data['README.md'] = data['public/map/methods.md']
data['SHA256SUMS'] = ''.join(f'{sha256(data[n]).hexdigest()}  {n}\n' for n in sorted(data)).encode()
with ZipFile(eu / 'public/map/flotation.zip', 'w') as archive:
    for name in sorted(data):
        archive.writestr(ZipInfo(name), data[name], compress_type=ZIP_DEFLATED, compresslevel=9)
