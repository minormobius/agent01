"""Negative controls for interpreting the source checker's final status."""

import json
from pathlib import Path
from subprocess import run
import sys
from tempfile import TemporaryDirectory

src = Path(sys.argv[1])
D = json.loads((src / "template.json").read_bytes())
with TemporaryDirectory() as tmp:
    for n, rings in [(9, 1), (24, 2)]:
        test = D.copy()
        for key in ("points", "rates"):
            test[key] = test[key][:n]
        z = next(i for i, row in enumerate(test["faces"]) if max(row) >= n)
        test["faces"] = test["faces"][:z]
        for key in ["apart", "order"]:
            test[key] = [x for x in test[key] if max(x[:2]) < z]
        path = Path(tmp) / "prefix.json"
        path.write_text(json.dumps(test))
        proc = run(
            [sys.executable, "-BS", str(src / "check.py"), str(path)],
            capture_output=True,
            text=True,
            check=True,
        )
        assert f"{rings} complete rings" in proc.stdout and "PASS:" in proc.stdout
        print("width control", n, "labels", rings, "ring(s), owner checker accepts")
