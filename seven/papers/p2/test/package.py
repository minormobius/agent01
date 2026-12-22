"""Bundle the verification files. Run from anywhere with Python 3."""
from io import BytesIO
from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED
import sys

root = Path(__file__).resolve().parents[1]
files = ['paper.tex', 'proof.py', 'example.py', 'disk1094.js', 'balance.js']
text = """# Seven triangles and the obstruction to periodic folds

Draft 1, 22 December 2026. Read paper.tex or the accompanying paper.pdf.
Run python3 proof.py and python3 example.py with assertions enabled.
Python 3.10 or later is sufficient. Both programs use the standard library.

The integer verifier checks the two-variable estimate in Lemma 3.
The example checks the signs in Section 6, then prints a numerical illustration.
The geometric and covering-space arguments require independent review.

For Section 3, disk1094.js contains the 85 positions, 112 triangles and 29
velocities from the finite disk search. balance.js shows the viewer calculation,
including the coordinate convention. Its vector functions live in fold.js.
"""
buf = BytesIO()
with ZipFile(buf, 'w') as out:
    for name, content in [('README.md', text.encode()),
                          *((f, (root / f).read_bytes()) for f in files),
                          ('fold.js', (root / '../../fold.js').read_bytes())]:
        if name == 'balance.js':
            content = content.replace(b"../../fold.js", b"./fold.js")
        info = ZipInfo(name, (2026, 12, 22, 0, 0, 0))
        info.external_attr = 0o100644 << 16
        out.writestr(info, content, compress_type=ZIP_DEFLATED)
target = root / 'checks.zip'
if '--check' in sys.argv:
    with ZipFile(target) as old, ZipFile(buf) as new:
        assert old.namelist() == new.namelist()
        for f in old.namelist():
            assert old.read(f) == new.read(f), f
else:
    target.write_bytes(buf.getvalue())
