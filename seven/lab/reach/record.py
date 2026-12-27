"""Lossless little-endian record of the growing patch, after the eighth layer."""

import json
import struct
import sys
from pathlib import Path

HEADER = struct.Struct("<6I")
XYZ = struct.Struct("<3d")
MAGIC = b"REACH001"
witness = Path(__file__).with_name("reach.bin")


def pack(folder, path):
    with path.open("xb") as out:
        out.write(MAGIC)
        i = 9
        while (folder / f"{i}.json").is_file():
            d = json.loads((folder / f"{i}.json").read_text())
            chosen = d["closed"]
            out.write(HEADER.pack(i, d["eligible"], len(chosen), *d["fail"]))
            out.write(struct.pack(f"<{len(chosen)}I", *chosen))
            out.write(struct.pack("<I", len(d["new"])))
            for p in d["new"]:
                out.write(XYZ.pack(*p))
            i += 1


def unpack(path):
    with path.open("rb") as inp:
        if inp.read(8) != MAGIC:
            raise ValueError("file header")
        while block := inp.read(HEADER.size):
            i, total, n, *fails = HEADER.unpack(block)
            ids = struct.unpack(f"<{n}I", inp.read(4 * n))
            (m,) = struct.unpack("<I", inp.read(4))
            yield {
                "layer": i,
                "eligible": total,
                "closed": list(ids),
                "fail": fails,
                "new": list(XYZ.iter_unpack(inp.read(m * XYZ.size))),
            }


if __name__ == "__main__":
    pack(Path(sys.argv[1]), Path(sys.argv[2]))
