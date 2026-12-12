/* Paper 1's page: draft/paper.md (which build.mjs fills from text/paper.md) rendered to HTML by pandoc, its TeX maths
   as MathML (browsers draw it natively; nothing is downloaded), on the paper stylesheet (paper.css, forked from four's
   paper 1, itself forked from wormhole's). Citations ([@key]) go through pandoc's citeproc on references.json (CSL
   JSON), author–date, each linked to its entry; an entry whose "status" is not "read" or "index" is flagged as not yet
   checked against its source. The page carries the SHA-256 of its source and the references, so a stale page shows.
     node ana/papers/p1/page.mjs           render draft/paper.html (needs pandoc)
     node ana/papers/p1/page.mjs --check   exit 1 if the page is missing or older than its source */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url)), DRAFT = path.join(here, 'draft');
const sha = (t) => createHash('sha256').update(t).digest('hex');
const LIVE = 'https://ana.mino.mobi/papers/p1/draft/';
const CARD_DESC = 'Traffic in cities whose ground is three-dimensional: streets as tubes, junctions of six streets, the woodpile, roundabouts, Kelvin, diamond and Voronoi patterns on one road budget, a highway one slice up, and what sets capacity.';
const CSL = path.join(here, 'references.json'), SRC = path.join(DRAFT, 'paper.md'), OUT = path.join(DRAFT, 'paper.html');
const srcSha = () => sha(readFileSync(SRC, 'utf8') + readFileSync(CSL, 'utf8'));

export function stale() {
  if (!existsSync(OUT)) return true;
  const m = readFileSync(OUT, 'utf8').match(/<meta name="source-sha256" content="([0-9a-f]+)"/);
  return !m || m[1] !== srcSha();
}
function render() {
  const md = readFileSync(SRC, 'utf8').replace(/<!--[\s\S]*?-->\n?/g, '');
  const refs = JSON.parse(readFileSync(CSL, 'utf8'));
  const csl = path.join(tmpdir(), 'ana-p1-refs.csl.json'); writeFileSync(csl, JSON.stringify(refs.map(({ status, note_check, ...r }) => r)));
  let body = execFileSync('pandoc', ['-f', 'markdown', '-t', 'html5', '--mathml', '--citeproc', `--bibliography=${csl}`, '-M', 'link-citations=true', '-M', 'link-bibliography=true'], { input: md, encoding: 'utf8' });
  for (const r of refs.filter((x) => x.status !== 'read' && x.status !== 'index'))
    body = body.replace(new RegExp(`(<div id="ref-${r.id}"[^>]*>[\\s\\S]*?)(</div>)`), `$1 <em class="unchecked">(Not yet checked against the source.)</em>$2`);
  const title = (md.match(/^# (.+)$/m) || [, 'Paper 1'])[1].replace(/\s*\{[^}]*\}\s*$/, '');
  const t = title.replace(/[<>&"]/g, '');
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="source-sha256" content="${srcSha()}" />
<title>${t}</title>
<meta name="description" content="${CARD_DESC}" />
<meta property="og:type" content="article" />
<meta property="og:title" content="${t}" />
<meta property="og:description" content="${CARD_DESC}" />
<meta property="og:url" content="${LIVE}paper" />
<meta property="og:image" content="${LIVE}og.png" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta property="og:image:alt" content="Capacity against conflict spacing for three city patterns" />
<meta name="twitter:card" content="summary_large_image" />
<link rel="icon" href="data:," />
<link rel="stylesheet" href="../paper.css" />
</head>
<body>
<div class="toolbar"><span class="brand"><a href="../../../">ana · papers</a></span><span>paper 1</span><span class="grow" style="flex:1"></span><a href="https://ana.mino.mobi/dice/">DICE</a>&nbsp;·&nbsp;<a href="paper.pdf">PDF</a>&nbsp;·&nbsp;<a href="paper.md">source with its numbers</a></div>
<article class="sheet">
<div class="p-venue">ana.mino.mobi · paper 1 · preprint, December 2026</div>
<div class="p-body single">
${body}
</div>
<div class="p-source">Generated from <code>ana/papers/p1/text/paper.md</code>: every number in it is read by <code>build.mjs</code> from the runs' data, so this text says what the code did. Rendered by pandoc with MathML.</div>
</article>
</body>
</html>
`;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (process.argv.includes('--check')) { if (stale()) { console.error('papers/p1: page stale (node ana/papers/p1/page.mjs)'); process.exit(1); } console.log('papers/p1: page current'); }
  else { writeFileSync(OUT, render()); console.log('wrote draft/paper.html'); }
}
