#!/usr/bin/env bash
# Run from a clone of minormobius/agent01. Only the temporary directory gets outputs.
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
cd "$(git rev-parse --show-toplevel)"
pin=560cfaaf0b09c9512c17d3855334f0779ce4583f
if ! git cat-file -e "$pin^{commit}" 2>/dev/null; then
    git fetch --no-tags --depth=1 origin "$pin"
fi
test "$(git rev-parse "$pin:seven/lab")" = e46869070d54e2382779e94dc740be6b25429fc0
out=$(mktemp -d)
echo "Replay directory $out"
git archive "$pin" seven/lab/{THREE.md,AUDIT-3D.md,locks.py,patch_exact.py,disk.py,fcc444_all.json,sheets/partial_8.json} |
    tar -xf - -C "$out"
lab="$out/seven/lab"
export PYTHONDONTWRITEBYTECODE=1
unset PYTHONOPTIMIZE
python3 "$here/fans.py" "$lab" > "$out/fans.json"
python3 "$here/block.py" "$lab" > "$out/local.json"
python3 "$here/patch.py" "$lab" > "$out/patch.json"
python3 "$here/extensions.py" "$lab" "$out/detail.jsonl" > "$out/extensions.json"
python3 "$here/block.py" "$lab" --centers > "$out/block.json"
python3 "$here/export.py" "$lab" "$out/extensions.json" > "$out/augmented.json"
python3 - "$here" "$out" <<'PY'
import hashlib, json, sys
from pathlib import Path
here, out = map(Path,sys.argv[1:])
for name in ('fans','patch','block','extensions'):
    read = lambda root: json.loads((root/(name+'.json')).read_bytes())
    assert read(here)==read(out), name
assert (out/'block.json').read_bytes()==(out/'local.json').read_bytes()
for name,digest in [('augmented.json','a1a172e1dc350a528390bc5e5d8cce11a5fb481955e93454e9196a7f5a9cd34b'),
                    ('detail.jsonl','4aa149e92de27d071d1457a3b6dc9f529bf84f349d488033554c7929a4081506')]:
    assert hashlib.sha256((out/name).read_bytes()).hexdigest()==digest, name
print("Independent results, local obstruction and generated files match.")
PY
(
    cd "$lab"
    python3 locks.py
    python3 patch_exact.py
    python3 patch_exact.py "$out/augmented.json"
) | tee "$out/reference.txt"
diff -u "$here/reference.txt" "$out/reference.txt"
echo "Both inputs pass the pinned verifier."

next=71a4cb031b8d9f099bd405084427fe0b88be7163
if ! git cat-file -e "$next^{commit}" 2>/dev/null; then
    git fetch --no-tags --depth=1 origin "$next"
fi
test "$(git rev-parse "$next:seven/lab")" = 9bd4285e4533ed07cf651be001ca1d99d0105e73
mkdir "$out/next"
git archive "$next" seven/lab/{CONTINUATION.md,AUDIT-3D.md,patch_exact.py,disk.py,fcc_obstruction.py,fcc_weights.txt,fixed_fans.py,sheets/hinged_8.json} |
    tar -xf - -C "$out/next"
later="$out/next/seven/lab"
python3 "$here/wheels.py" "$later" > "$out/wheels.json"
python3 "$here/hinged.py" "$later" "$out/blocked.jsonl" > "$out/hinged.json"
python3 - "$here" "$out" <<'PY'
import hashlib, json, sys
from pathlib import Path
here, out = map(Path,sys.argv[1:])
for name in ('wheels.json','hinged.json'):
    assert json.loads((here/name).read_bytes())==json.loads((out/name).read_bytes()),name
raw = (out/'blocked.jsonl').read_bytes()
assert hashlib.sha256(raw).hexdigest()=='71b37902192bbd6bb487b0a347ef16f2160d7ec6d26b49edaf95fb9a6c21bf74'
with (out/'blocked.tsv').open('w') as f:
    print('parent','apex_a','apex_b','obstruction','old_face_plus','old_face_minus',sep='\t',file=f)
    for text in raw.splitlines():
        i,a,b,lo,hi,*pairs=json.loads(text)
        ids=[v[1] for v in pairs] if pairs else ['-','-']
        print(i,a,b,'crossing' if pairs else 'angle',*ids,sep='\t',file=f)
assert (out/'blocked.tsv').read_bytes()==(here/'blocked.tsv').read_bytes()
print("All nine rounds and 309 two-step fan checks match.")
PY
(
    cd "$later"
    python3 fcc_obstruction.py
    python3 patch_exact.py sheets/hinged_8.json
    python3 fixed_fans.py sheets/hinged_8.json
) | tee "$out/reference2.txt"
diff -u "$here/reference2.txt" "$out/reference2.txt"
echo "Continuation checks passed."
