"""Read the actual rational bounds from the unmodified owner checker."""
from math import ceil
import runpy
import sys

for name in sys.argv[1:]:
    sys.argv = ["check.py", name]
    values = runpy.run_path("check.py", run_name="__main__")
    for key in ["L", "L1"]:
        x = values[key]
        print(f"{key} ~ {float(x):.9f}, outward integer bound {ceil(x)}")
