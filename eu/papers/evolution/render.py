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
from html import escape
import fitz
from package_study import make_archive

HERE = Path(__file__).resolve().parent
EU = HERE.parents[1]
OUT = EU / 'public/paper'
REV = '9f52d030228cfc49a0b5f10c2e4454d943689a20'
VERSION = Path('draft.invalid/inventing-europa/v1')
FIGURES = ['histories.png', 'pairs.png', 'interfaces.png','freeze.png','flow.png','exchange.png','comparison.png','reversal.png']
# An adapter runs only inside a disposable copy of rxiv. Empty byline is deliberate.
ADAPTER = r"""
ADAPTERS.eu = () => {
  const load = p => readFileSync(join(process.env.EU_DRAFT, p));
  const md = load('paper.md').toString().replace(/^---[\s\S]+?\n---\s*/, '');
  const files = [
    {path:'paper.md', text:md, role:'document'},
    {path:'references.json', text:load('references.json').toString(), role:'bibliography'}
  ];
  for (const path of ['histories.png','pairs.png','interfaces.png','freeze.png','flow.png','exchange.png','comparison.png','reversal.png'])
    files.push({path, role:'figure', bytes:load(['comparison.png','reversal.png'].includes(path) ? '../../public/paper/layers/'+path : path)});
  return {
    title: 'Inventing Europa',
    abstract: md.split('## Abstract')[1].split('## Scope')[0].trim(),
    authors: [],
    statusNote:'From tidal heating to frost at Conamara Chaos. Independent audit and authorship pending.',
    source:{format:'pandoc-markdown',entry:'paper.md',bibliography:'references.json',citationStyle:'author-year',files}
  };
};
"""
CONFIG = dict(repo='did:web:draft.invalid', handle='draft.invalid', pds='https://draft.invalid', papers=[
    dict(rkey='inventing-europa', series='Europa Atlas',
         summary='What can broken ice and frost tell us about the ocean beneath Europa?',
         subjects=['astro-ph.EP'], keywords=['Europa', 'thermal evolution', 'ocean worlds'], links=[],
         versions=[dict(adapter='eu', version=1, status='draft', createdAt='2026-12-20T00:00:00Z')])
])


def add_proof(reader, article, pdf):
    # The browser treats an SVG in an img as a static image. Preserve the
    # URL annotations of the same Typst proof at every zoom level.
    chapters = json.loads((HERE / 'chapters.json').read_text())
    nav, pages = [], []
    labels = {url: text for text, url in re.findall(r'\[([^\]\n]+)\]\((https?://[^)]+)\)', (HERE / 'paper.md').read_text())}
    with fitz.open(pdf) as doc:
        if len(chapters) != len(doc):
            raise ValueError(f'Update chapters.json for {len(doc)} pages')
        for i, (page, (key, label)) in enumerate(zip(doc, chapters), 1):
            assert f'id="{key}"' in article, key
            name = escape(label)
            nav.append(f'<a href="#page-{i}" data-text="{key}">{name}</a>')
            load = 'fetchpriority="high"' if i == 1 else 'loading="lazy"'
            pages.append(f'<section class="sheet" id="page-{i}"><img alt="Page {i}. {name}" '
                         f'src="page-{i}.svg" width="595" height="842" {load} />')
            for link in page.get_links():
                url = link.get('uri', '')
                if not url.startswith(('https://', 'http://')):
                    continue
                box = link['from']
                title = labels.get(url, url)
                if url.startswith('https://eu.mino.mobi/paper/#draw-'):
                    url = '#' + url.split('#')[-1]
                x, y = 100 / page.rect.width, 100 / page.rect.height
                pos = (f'left:{x*box.x0:.4f}%;top:{y*box.y0:.4f}%;'
                       f'width:{x*box.width:.4f}%;height:{y*box.height:.4f}%')
                pages.append(f'<a style="{pos}" href="{escape(url)}" aria-label="{escape(title)}"></a>')
            pages.append('</section>')
    return (reader.replace('<!--PAGES-->', '\n'.join(pages))
            .replace('<!--CHAPTERS-->', '\n'.join(nav))
            .replace('PAGE_COUNT', str(len(chapters)))
            .replace('SOURCE_COUNT', str(article.count('class="ref"'))))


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
    print('Pages:', count)
    for i in range(1, count + 1):
        # Typst 0.15.1 emits raw query separators in SVG link attributes.
        # Preserve their URL value while making the standalone document valid XML.
        name = f'page-{i}.svg'
        svg = (work / name).read_text()
        svg = re.sub(r'&(?=[a-zA-Z0-9_-]+=)', '&amp;', svg)
        ElementTree.fromstring(svg)
        (OUT / name).write_text(svg)
    for name in FIGURES + ['paper.md', 'SOURCES.md', 'references.json', 'crossings.csv', 'thermal.csv', 'stress.csv', 'circulation.csv', 'neutral.csv']:
        shutil.copyfile((OUT / 'layers' if name in FIGURES[-2:] else HERE) / name, OUT / name)
    # Native reflow uses the exact reader body, math and formatted citations.
    article = page.split('<div class="body" id="body">', 1)[1].split(
        '</div>\n      <section class="reviews"', 1)[0]
    assert article.count('<img ') == len(FIGURES)
    images = iter(FIGURES)
    article = re.sub(r'<img loading="lazy" src="[^"]+"',
                     lambda m: '<img loading="lazy" src="' + next(images) + '"', article)
    assert not any(s in article for s in ['draft.invalid', '<script', 'math-error', '<merror', ':::'])
    assert article.count('class="ref"') == len(json.loads((HERE / 'references.json').read_text()))
    reader = add_proof((HERE / 'reader.html').read_text(), article, pdf)
    reader = reader.replace('<!--MANUSCRIPT-->', article)
    # Only advertise an available mirror. The website link is outside the frozen archive.
    link = HERE / 'mirror.html'
    if link.is_file():
        reader = reader.replace('<!--MIRROR-->', link.read_text().strip())
    (OUT / 'index.html').write_text(reader)
    make_archive(work)


def render(tmp, typst, repo):
    def run(*args):
        subprocess.run(args, check=True, cwd=tmp, env=dict(os.environ, EU_DRAFT=str(HERE)))

    with (tmp / 'reader.tar').open('wb') as target:
        subprocess.run(['git', 'archive', REV, 'rxiv/tools', 'rxiv/js', 'rxiv/lexicons', 'rxiv/spec',
                        'rxiv/vendor/temml', 'rxiv/package.json'], cwd=repo, stdout=target, check=True)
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
    # rxiv's integer record version is unrelated to the working draft number.
    label = '<span class="status s-draft">draft</span> · version 1 ·'
    assert page.count(label) == 1
    page = page.replace(label, 'draft 0.4 ·')
    # Disambiguate the two Nimmo et al. papers in print as well as on screen.
    for key, year in [('origin', '2026a'), ('dynamics', '2026b')]:
        page, cites = re.subn(f'(<a href="#ref-{key}" class="cite">)2026</a>',
                              rf'\g<1>{year}</a>', page)
        page, refs = re.subn(f'(<li id="ref-{key}" class="ref">[^<]*?)2026[.]',
                             rf'\g<1>{year}.', page)
        assert cites and refs == 1
    html.write_text(page)
    template = site / 'tools/typst/rxiv.typ'
    template.write_text(template.read_text().replace('show link: it => it',
        'show link: it => text(fill: rgb("#11666c"), it)'))
    run('node', 'rxiv/tools/typeset.mjs', '--typst', typst, '--report')
    publish_assets(folder, site / '.typst-build' / VERSION, typst, page)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--typst', default='typst')
    parser.add_argument('--rxiv-repo', type=Path, default=EU.parent)
    args = parser.parse_args()
    binary = str(Path(shutil.which(args.typst) or 'typst').resolve())
    if not subprocess.check_output([binary, '--version']).startswith(b'typst 0.15.1 '):
        raise ValueError('Use the same Typst 0.15.1 release as rxiv.')
    with tempfile.TemporaryDirectory(dir=HERE) as root:
        render(Path(root), binary, args.rxiv_repo.resolve())
