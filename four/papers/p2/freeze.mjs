/* Freezes paper 4's current draft as a numbered version that never changes again (paper 1's freeze.cjs, for the stars
   paper): papers/p2/v<N>/ gets its own copy of every page the draft holds (the reading draft, the methods, supplements
   S1–S6, the status page, the audit sheet and the section pages; HTML and their markdown sources), the figures, the
   bibliography and the link card. Figure links are rewritten to the version's own copies, the card tags point at the
   version, and a line under the byline says what was frozen and where the living draft is. Links that leave the draft
   (the papers home, paper 1's stylesheet, the live figures, the outline) reach the same places from v<N>/, which sits
   at the draft's depth. Run it on a clean, current draft (build.mjs --check passes) and commit the result.
     node four/papers/p2/freeze.mjs 1        → papers/p2/v1/ (refuses to overwrite an existing version) */
import { readFileSync, writeFileSync, readdirSync, mkdirSync, copyFileSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

const n = Number(process.argv[2]);
if (!Number.isInteger(n) || n < 1) { console.error("usage: node four/papers/p2/freeze.mjs <version number>"); process.exit(2); }
const P2 = path.dirname(fileURLToPath(import.meta.url)), DRAFT = path.join(P2, "draft"), OUT = path.join(P2, `v${n}`);
if (existsSync(OUT)) { console.error(`papers/p2/v${n} already exists: a version is never rewritten`); process.exit(1); }
const git = (...a) => execFileSync("git", a, { cwd: P2, encoding: "utf8" }).trim();
if (git("status", "--porcelain", "--", ".")) { console.error("papers/p2 has uncommitted changes: freeze a committed draft, so the version names its commit"); process.exit(1); }
execFileSync("node", [path.join(P2, "build.mjs"), "--check"], { stdio: "inherit" });
const commit = git("rev-parse", "--short=9", "HEAD"), date = new Date().toISOString().slice(0, 10);
const DRAFT_URL = "https://four.mino.mobi/papers/p2/draft/", URL = `https://four.mino.mobi/papers/p2/v${n}/`;

mkdirSync(path.join(OUT, "figures"), { recursive: true });
for (const f of readdirSync(path.join(P2, "figures")).filter((f) => f.endsWith(".svg"))) copyFileSync(path.join(P2, "figures", f), path.join(OUT, "figures", f));
for (const f of ["og.png", "references.json"]) copyFileSync(path.join(DRAFT, f), path.join(OUT, f));

const pages = readdirSync(DRAFT).filter((f) => f.endsWith(".html"));
for (const f of pages) {
  const md = f.replace(/\.html$/, ".md");
  writeFileSync(path.join(OUT, md), readFileSync(path.join(DRAFT, md), "utf8").replaceAll("](../figures/", "](figures/"));
  const note = `<p class="p-meta">Version ${n}, frozen ${date} from commit ${commit}. This copy never changes; the <a href="../draft/${f}">living draft</a> keeps moving with the code.</p>`;
  let h = readFileSync(path.join(DRAFT, f), "utf8");
  const before = h;
  h = h.replaceAll('src="../figures/', 'src="figures/').replaceAll('href="../figures/', 'href="figures/')
    .replaceAll(DRAFT_URL, URL) // the card's og:url and og:image
    .replace(/(<div class="p-venue">[^<]*?)version \d+, \d{4}-\d\d-\d\d/, `$1version ${n}, frozen ${date}`)
    .replace(h.includes('<div class="p-affils">') ? /(<div class="p-affils">[\s\S]*?<\/div>)/ : /(<div class="p-venue">[^<]*<\/div>)/, `$1\n${note}`);
  if (h === before || !h.includes(`Version ${n}, frozen`) || !h.includes(URL)) throw new Error(`${f}: the rewrite didn't take; build.mjs's markup may have changed`);
  if (/(?:href|src)="\.\.\/(?!\.\.\/|draft\/|live\/|OUTLINE\.md)/.test(h)) throw new Error(`${f}: a relative link still reaches outside the version`);
  writeFileSync(path.join(OUT, f), h);
}
console.log(`froze papers/p2/v${n} from ${commit} (${date}): ${pages.length} pages, ${readdirSync(path.join(OUT, "figures")).length} figures`);
