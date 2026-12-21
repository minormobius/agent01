"""Download the pinned Unitree source files. Run in tools/."""

from concurrent.futures import ThreadPoolExecutor
import hashlib
import json
from pathlib import Path
from urllib.request import urlopen

REV = "276801e46c5d433564f24658bac64f254b7d2d4b"
ROOT = "https://raw.githubusercontent.com/unitreerobotics/unitree_rl_gym/"
files = json.loads(Path("unitree-blobs.json").read_text())
Path("source").mkdir(exist_ok=True)


def download(item):
    name, blob_id = item
    path = Path("source") / Path(name).name
    if path.exists():
        content = path.read_bytes()
    else:
        with urlopen(ROOT + REV + "/" + name, timeout=60) as response:
            content = response.read()
    header = f"blob {len(content)}\0".encode()
    if hashlib.sha1(header + content).hexdigest() != blob_id:
        raise ValueError(f"Unexpected Git blob for {name}")
    if not path.exists():
        path.write_bytes(content)


with ThreadPoolExecutor(5) as pool:
    list(pool.map(download, files.items()))
print(f"Verified {len(files)} Unitree files at {REV}.")
