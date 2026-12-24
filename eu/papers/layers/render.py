"""Create the companion from a single Markdown source. Keep draft 0.3 unchanged."""
import os
import subprocess
from pathlib import Path

here = Path(__file__).resolve().parent
root = here.parents[1]
out = root / "public/paper/layers"
typst = os.environ.get("TYPST", "typst")
def convert(s, fmt):
    return subprocess.run(["pandoc","--from=markdown-auto_identifiers","--to="+fmt,"--wrap=none",
                           "--shift-heading-level-by=-1" if fmt=="typst" else "--shift-heading-level-by=0"],
                           input=s, text=True, capture_output=True, check=True).stdout.strip()

title, rest = (here/"paper.md").read_text().strip().split("\n\n", 1)
intro, body = rest.split("\n\n", 1)
assert title=="# From tides to frost"
pages = body.split("<!-- page -->")
assert len(pages)==3
sections = []
for key, content in zip(("models", "experiment", "rattle"), pages):
    html = convert(content,"html5").replace("<h2>",f'<h2 id="{key}">',1)
    html = html.replace("<p>FIGURE</p>",'''<figure>
    <img src="reversal.png" loading="lazy" alt="With all three ridge patterns, sublimation falls below the smooth comparison when the terrain heat estimate drops from 100 to 75 percent.">
    <figcaption>Each point compares the same patch at 50 mW/m² of internal heat. Lines join the four experiments for each terrain seed.</figcaption>
    </figure>''')
    sections.append(html.replace("https://eu.mino.mobi/","/"))
web = (here/"reader.html").read_text().replace("INTRO",convert(intro,"html5")).replace("CONTENT","\n".join(sections))
(out / "index.html").write_text(web)
if (root / "share/metadata.cjs").exists():
    subprocess.run(["node", "-e", "require('./share/metadata.cjs').sync('layers',true)"], cwd=root, check=True)

template=(here/"rxiv.typ").read_text().replace("New Computer Modern Sans","New Computer Modern")
front = '''
#show: rx-paper.with(
  title: [From tides to frost],
  plain-title: "From tides to frost",
  kicker: "Inventing Europa · Research note · 2026-12-20",
  authors: (),
  note: [How five physical models connect at Conamara Chaos. Companion to working draft 0.3.],
  provenance: "eu.mino.mobi/paper/layers/ · rxiv typesetting preview · No publication record",
  date: datetime(year: 2026, month: 12, day: 20),
)
#show link: set text(fill: rgb("#195a74"))
#set text(size: 10.2pt)
#set par(leading: .53em, spacing: .75em)
'''
figure = '''#align(center, image("reversal.png",width:94%))
#text(size: 8.8pt)[*Figure 1.* Change in mean gross sublimation at 50 mW/m² of internal heat. Lines connect the four tested levels for each generated landscape. Each point compares the same 194 m square.]'''
pages[0] = intro + "\n\n" + pages[0]
src=template+front+"\n#pagebreak()\n".join(convert(p,"typst").replace("FIGURE",figure) for p in pages)
(out/"main.typ").write_text(src+"\n")
subprocess.run([typst, "compile","--ignore-system-fonts", "main.typ","layers.pdf"],cwd=out,check=True)
