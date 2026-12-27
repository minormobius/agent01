"""Optional reconstruction of the owner's timed sample by full batches.

Run from the audit checkout with NumPy and the pinned Git object. The
fixed-batch replay executes the pinned sampling code, not the proof.
"""

import ast
from hashlib import sha256
import subprocess
import sys

rev = "279ad9d9aa3628f6b36a5ddc0aa16da6aa74d994"
path = "seven/lab/forever/slide_test.py"
source = subprocess.check_output(["git", "show", f"{rev}:{path}"])
assert (
    sha256(source).hexdigest() == "bf3ab7d24485e3383cbc8615cdcf144a3ae247dfd1cd4b9193951c1e508272c0"
)
tree = ast.parse(source)
(index,) = [i for i, node in enumerate(tree.body) if isinstance(node, ast.While)]
initialize = compile(ast.Module(tree.body[:index], []), path, "exec")
step = compile(ast.Module(tree.body[index].body, []), path, "exec")
seed, batches = map(int, sys.argv[1:])
assert seed in (1, 2) and 1 <= batches <= 10
sys.argv = [path, str(seed), "70", "fin"]
scope = {"__name__": "__main__"}
exec(initialize, scope)
for batch in range(1, batches + 1):
    exec(step, scope)
    print(seed, batch, scope["tot"], flush=True)
