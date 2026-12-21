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
<style>
/* the junction maps: panels in a grid; tap one and it becomes the live view (one at a time) */
.p-body figure.jfig { margin: 18px 0; break-inside: avoid; }
.jfig .pans { display: grid; grid-template-columns: repeat(var(--cols, 2), 1fr); gap: 8px; }
.jfig .pan { position: relative; margin: 0; }
.jfig .pan img { width: 100%; height: auto; display: block; border: 0.5px solid #e4e4e0; border-radius: 4px; cursor: pointer; }
.jfig .pan span { display: block; font-size: 0.82em; line-height: 1.3; color: #444; margin-top: 3px; }
.jfig .pan iframe { position: absolute; left: 0; top: 0; width: 100%; aspect-ratio: 1; border: 0.5px solid #c9961a; border-radius: 4px; background: #fbfbf9; }
.jfig .pan button { position: absolute; right: 6px; top: 6px; z-index: 2; font: 12px system-ui, sans-serif; padding: 2px 7px; border-radius: 5px; border: 1px solid #bbb; background: rgba(255,255,255,.9); color: #222; cursor: pointer; }
.jfig figcaption { margin-top: 8px; }
.jfig .tap { color: #888; font-size: 0.9em; margin-left: 4px; }
@media (max-width: 640px) { .jfig .pans { grid-template-columns: repeat(min(var(--cols, 2), 2), 1fr); } }
@media print { .jfig .pan iframe, .jfig .pan button, .jfig .tap { display: none !important; } }
</style>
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
<script>
/* tap a junction picture and it wakes: the same view, live, from ../live/ (one at a time: a browser keeps few canvases busy) */
(()=>{let on=null;const off=()=>{if(on){on.f.remove();on.b.remove();on=null}};document.addEventListener("click",e=>{const i=e.target.closest("img[data-live]");if(!i)return;off();const f=document.createElement("iframe"),b=document.createElement("button");f.src=i.dataset.live;f.title=i.alt+" (live: drag to turn, pinch or wheel to zoom)";b.type="button";b.textContent="picture";b.addEventListener("click",ev=>{ev.stopPropagation();off()});i.parentNode.append(f,b);on={f,b}})})();
</script>
</body>
</html>
`;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (process.argv.includes('--check')) { if (stale()) { console.error('papers/p1: page stale (node ana/papers/p1/page.mjs)'); process.exit(1); } console.log('papers/p1: page current'); }
  else { writeFileSync(OUT, render()); console.log('wrote draft/paper.html'); }
}
