"""Read the last two r04 groups under the pinned partition (run from screw)."""
import contextlib
import sys
from pathlib import Path

sys.path.insert(0, str(Path.cwd()))
from star_chain import MORE
from star_r04 import partition

with contextlib.redirect_stdout(sys.stderr):
    rows = partition(Path(sys.argv[1]))['other']
assert len(MORE)==28
print(len(MORE))
for i in sorted(MORE):
    print(i,4764940,rows[i])
