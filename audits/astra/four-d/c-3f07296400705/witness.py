"""Generate only coefficient witnesses from the owner's interpolator."""

import sys
import json
from pathlib import Path
from annuli import construct
from paths import z, predictor

six = "six" in sys.argv
_, Z, normals, plan, _ = construct(six)
sys.modules.pop("geometry", None)
sys.path.insert(0, str(Path(sys.argv[1]).resolve() / "seven/papers/p22"))
from carry import make  # noqa: E402

target = Path(sys.argv[2])
target.mkdir(parents=True, exist_ok=True)
for k, r in enumerate(z["paths"], 1):
    P, _, _ = predictor(r)
    C = make(P, Z, plan, normals)
    (target / f"{k}.json").write_text(json.dumps(C))
    print(k, flush=True)
