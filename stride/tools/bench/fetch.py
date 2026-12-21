"""Download the published model, mesh files and BSD notice at one fixed revision."""
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
from urllib.request import urlopen
from time import sleep
import xml.etree.ElementTree as et
import os

os.chdir(Path(__file__).resolve().parent)
revision = "42af0795621533717003885bdcbe1c88266a1ce4"
url = f'https://raw.githubusercontent.com/unitreerobotics/unitree_ros/{revision}/'
base = 'robots/g1_description/'
cache = Path('cache')
cache.mkdir(exist_ok=True)

def fetch(path):
    out = cache / Path(path).name
    if not out.exists():
        for attempt in range(4):
            try:
                data = urlopen(url + path, timeout=32).read()
                if len(data) < 100:
                    raise ValueError(path)
                out.write_bytes(data)
                break
            except Exception:
                if attempt == 3: raise
                sleep(1 + attempt)
    return out

model = fetch(base + 'g1_29dof_with_hand_rev_1_0.xml')
Path('../../bench/unitree.txt').write_bytes(fetch('LICENSE').read_bytes())
world = et.parse(model).find('worldbody')
pelvis = world.find('body')
for leg in list(pelvis.findall('body')):
    if 'hip' in leg.get('name'):
        pelvis.remove(leg)
want = {g.get('mesh') for g in world.iter('geom')}
with ThreadPoolExecutor(6) as pool:
    files = list(pool.map(fetch, [base+'meshes/'+m.get('file') for m in et.parse(model).iter('mesh') if m.get('name') in want]))
print(len(files), 'meshes')
