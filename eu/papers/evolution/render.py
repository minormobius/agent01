"""Build the Europa draft offline using the pinned rxiv reader and Typst 0.15.1.

Run in a checkout with the reader revision in its Git history. No PDS or
publishing workflow is involved. The ZIP also carries the compiled input
for recompiling the PDF with Typst alone.
"""
import argparse
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import tempfile
from xml.etree import ElementTree
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

HERE = Path(__file__).resolve().parent
EU = HERE.parents[1]
OUT = EU / 'public/paper'
REV = '9f52d030228cfc49a0b5f10c2e4454d943689a20'
VERSION = Path('draft.invalid/inventing-europa/v1')
FIGURES = ['histories.png', 'pairs.png', 'interfaces.png','freeze.png','flow.png','exchange.png']
FILES = ['paper.md', 'references.json', 'SOURCES.md', 'README.md', 'build.mjs', 'figures.py',
         'render.py', 'reader.html', 'experiments.csv', 'refinement.csv', 'histories.csv',
         'sensitivity.csv', 'crossings.csv', 'maps.mjs', 'plots.py', 'paired-flow.mjs', 'stress.mjs', 'ensemble.mjs', 'thermal.csv', 'stress.csv', 'circulation.csv', 'neutral.csv', *FIGURES]

# An adapter runs only inside a disposable copy of rxiv. Empty byline is deliberate.
ADAPTER = r"""
ADAPTERS.eu = () => {
  const load = p => readFileSync(join(process.env.EU_DRAFT, p));
  const md = load('paper.md').toString().replace(/^---[\s\S]+?\n---\s*/, '');
  const files = [
    {path:'paper.md', text:md, role:'document'},
    {path:'references.json', text:load('references.json').toString(), role:'bibliography'}
  ];
  for (const path of ['histories.png','pairs.png','interfaces.png','freeze.png','flow.png','exchange.png'])
    files.push({path, role:'figure', bytes:load(path)});
  return {
    title: 'Inventing Europa',
    abstract: md.split('## Abstract')[1].split('## Scope')[0].trim(),
    authors: [],
    statusNote:'How tides shape a hidden ocean and its seafloor. Working draft for review. Authorship pending.',
    source:{format:'pandoc-markdown',entry:'paper.md',bibliography:'references.json',citationStyle:'author-year',files}
  };
};
"""
CONFIG = dict(repo='did:web:draft.invalid', handle='draft.invalid', pds='https://draft.invalid', papers=[
    dict(rkey='inventing-europa', series='Europa Atlas',
         summary='Could faster currents today have moved less sediment over time?',
         subjects=['astro-ph.EP'], keywords=['Europa', 'thermal evolution', 'ocean worlds'], links=[],
         versions=[dict(adapter='eu', version=1, status='draft', createdAt='2026-12-20T00:00:00Z')])
])


def make_archive(work):
    files = {'README.md': HERE / 'bundle.md', 'eu/evolution.test.mjs': EU / 'evolution.test.mjs'}
    for name in FILES + ['bundle.md']:
        files['eu/papers/evolution/' + name] = HERE / name
    for name in ('interior/model.mjs', 'evolution/history.mjs', 'evolution/terrain.mjs',
                 'evolution/preview.svg', 'paper/view.js', 'paper/view.css','paper/draw.mjs'):
        files['eu/public/' + name] = EU / 'public' / name
    for name in ['ocean.test.mjs','public/ocean/model.mjs','public/ocean/projection.mjs','public/ocean/methods.md',
                 'papers/ocean/bench.mjs','papers/ocean/results.csv']:
        files['eu/'+name] = EU / name
    files['typst/main.typ'] = work / 'main.typ'
    for image in (work / 'img').iterdir():
        files['typst/img/' + image.name] = image
    with ZipFile(OUT / 'europa.zip', 'w') as z:
        for key, file in sorted(files.items()):
            z.writestr(ZipInfo(key, (2026, 12, 20, 0, 0, 0)), file.read_bytes(),
                       compress_type=ZIP_DEFLATED, compresslevel=9)


def publish_assets(folder, work, typst, page):
    OUT.mkdir(exist_ok=True)
    pdf = folder / 'rxiv.pdf'
    if not pdf.is_file():
        raise ValueError('Typst failed to compile a complete proof.')
    shutil.copyfile(pdf, OUT / 'rxiv.pdf')
    # Render the exact same Typst input to vector pages. Scalable at any zoom.
    subprocess.run([typst, 'compile', '--ignore-system-fonts', '--root', work,
                    work / 'main.typ', work / 'page-{p}.svg'], check=True)
    count = len(list(work.glob('page-*.svg')))
    if count != 14:
        raise ValueError(f'Update the reader for {count} pages.')
    for i in range(1, count + 1):
        # Typst 0.15.1 emits raw query separators in SVG link attributes.
        # Preserve their URL value while making the standalone document valid XML.
        name = f'page-{i}.svg'
        svg = (work / name).read_text()
        svg = re.sub(r'&(?=[a-zA-Z0-9_-]+=)', '&amp;', svg)
        ElementTree.fromstring(svg)
        (OUT / name).write_text(svg)
    for name in FIGURES + ['paper.md', 'SOURCES.md', 'references.json', 'crossings.csv', 'thermal.csv', 'stress.csv', 'circulation.csv', 'neutral.csv']:
        shutil.copyfile(HERE / name, OUT / name)
    # Native reflow uses the exact reader body, math and formatted citations.
    article = page.split('<div class="body" id="body">', 1)[1].split(
        '</div>\n      <section class="reviews"', 1)[0]
    assert article.count('<img ') == len(FIGURES)
    images = iter(FIGURES)
    article = re.sub(r'<img loading="lazy" src="[^"]+"',
                     lambda m: '<img loading="lazy" src="' + next(images) + '"', article)
    assert not any(s in article for s in ['draft.invalid', '<script', 'math-error', '<merror', ':::'])
    assert article.count('class="ref"') == len(json.loads((HERE / 'references.json').read_text()))
    (OUT / 'index.html').write_text((HERE / 'reader.html').read_text().replace('<!--MANUSCRIPT-->', article))
    make_archive(work)


def render(tmp, typst):
    def run(*args):
        subprocess.run(args, check=True, cwd=tmp, env=dict(os.environ, EU_DRAFT=str(HERE)))

    with (tmp / 'reader.tar').open('wb') as target:
        subprocess.run(['git', 'archive', REV, 'rxiv/tools', 'rxiv/js', 'rxiv/lexicons', 'rxiv/spec',
                        'rxiv/vendor/temml', 'rxiv/package.json'], cwd=EU.parent, stdout=target, check=True)
    run('tar', '-xf', 'reader.tar')
    site = tmp / 'rxiv'
    with (site / 'tools/adapters.mjs').open('a') as adapters:
        adapters.write(ADAPTER)
    (site / 'tools/papers.json').write_text(json.dumps(CONFIG))
    run('node', 'rxiv/tools/pack.mjs')
    run('node', 'rxiv/tools/prerender.mjs')
    folder = site / VERSION
    html = folder / 'index.html'
    # This is a proof without an AT record. Replace the record identifier with the real draft location.
    page, n = re.subn(r'<p class="print-only">.*?</p>',
                      '<p class="print-only">eu.mino.mobi/paper/ · rxiv typesetting preview · No publication record</p>',
                      html.read_text())
    assert n == 1
    html.write_text(page)
    run('node', 'rxiv/tools/typeset.mjs', '--typst', typst, '--report')
    publish_assets(folder, site / '.typst-build' / VERSION, typst, page)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--typst', default='typst')
    binary = str(Path(shutil.which(parser.parse_args().typst) or 'typst').resolve())
    if not subprocess.check_output([binary, '--version']).startswith(b'typst 0.15.1 '):
        raise ValueError('Use the same Typst 0.15.1 release as rxiv.')
    with tempfile.TemporaryDirectory(dir=HERE) as root:
        render(Path(root), binary)
