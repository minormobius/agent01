#!/usr/bin/env node
/* The paper's figures, drawn from the stored sheet and the values ledger. Writes fig/*.svg, and fig/side.png by way of
   a headless browser (26,607 edges are too many to keep as vector).
     node seven/papers/p1/figures.mjs
   Colours: the dataviz skill's default light palette (series 1 to 3, one blue ramp for height), inks #191919 / #666. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { BASE, SERIES, ceiling } from "./values.mjs";
const here = path.dirname(fileURLToPath(import.meta.url)), FIG = path.join(here, "fig"); fs.mkdirSync(FIG, { recursive: true });
const INK = "#191919", SOFT = "#666666", GRID = "#e4e4e4", S1 = "#257de0", S2 = "#f47230", S3 = "#00b894", RAMP = ["#cce3fd", "#84b9f3", "#338ced", "#1757ac"];
const FONT = 'font-family="ui-sans-serif, system-ui, Helvetica, Arial, sans-serif"';
const f1 = (x) => x.toFixed(1), f2 = (x) => x.toFixed(2);
const svg = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" ${FONT}><rect width="${w}" height="${h}" fill="#ffffff"/>${body}</svg>\n`;

/* ---- (a) the base surface: its shadow in R^3, a block of periods, shaded by level along w ---- */
function base() {
  const P = BASE.periods, tris = [], seen = new Set();
  const add = (a, b) => a.map((x, i) => x + b[i]);
  for (let n1 = 0; n1 < 2; n1++) for (let n2 = 0; n2 < 2; n2++) for (let n3 = 0; n3 < 2; n3++) {
    const shift = [0, 1, 2, 3].map((k) => n1 * P[0][k] + n2 * P[1][k] + n3 * P[2][k]);
    for (const c of BASE.corners) { const at = add(c.at, shift);
      for (let i = 0; i < 7; i++) { const t = [at, add(at, c.ring[i][0]), add(at, c.ring[(i + 1) % 7][0])], key = t.map((p) => p.join(",")).sort().join("|"); if (!seen.has(key)) { seen.add(key); tris.push(t); } } } }
  // a view from a general direction; depth-sorted, far to near
  const az = 0.52, el = 0.42, ca = Math.cos(az), sa = Math.sin(az), ce = Math.cos(el), se = Math.sin(el);
  const proj = ([x, y, z]) => { const X = ca * x + sa * y, Y = -sa * x + ca * y; return [X, ce * z - se * Y, se * z + ce * Y]; };   // screen x, screen y (up), depth
  const items = tris.map((t) => { const q = t.map(proj), w = (t[0][3] + t[1][3] + t[2][3]) / 3; return { q, depth: (q[0][2] + q[1][2] + q[2][2]) / 3, level: Math.round((w - Math.min(...BASE.corners.map((c) => c.at[3]))) * 3) }; }).sort((a, b) => b.depth - a.depth);
  const xs = items.flatMap((t) => t.q.map((p) => p[0])), ys = items.flatMap((t) => t.q.map((p) => p[1])), W = 520, H = 470, pad = 14;
  const k = Math.min((W - 2 * pad) / (Math.max(...xs) - Math.min(...xs)), (H - 2 * pad - 30) / (Math.max(...ys) - Math.min(...ys))), X = (x) => pad + (x - Math.min(...xs)) * k, Y = (y) => pad + (Math.max(...ys) - y) * k;
  let body = items.map((t) => `<path d="M${t.q.map((p) => f1(X(p[0])) + " " + f1(Y(p[1]))).join("L")}Z" fill="${RAMP[t.level]}" stroke="#ffffff" stroke-width="0.8" stroke-linejoin="round"/>`).join("");
  const count = [0, 1, 2, 3].map((l) => items.filter((t) => t.level === l).length);
  body += `<g font-size="12" fill="${SOFT}"><text x="${pad}" y="${H - 8}">corners on the upper level of w:</text>${RAMP.map((c, i) => `<rect x="${pad + 196 + i * 44}" y="${H - 19}" width="14" height="14" rx="2" fill="${c}"/><text x="${pad + 215 + i * 44}" y="${H - 8}">${i}</text>`).join("")}</g>`; base.count = count;
  fs.writeFileSync(path.join(FIG, "base.svg"), svg(W, H, body)); return tris.length;
}

/* ---- the stored sheet of figure 3 ---- */
const SH = JSON.parse(fs.readFileSync(path.join(here, "../../lab/sheets/circle_d4_8.json"), "utf8")), PT = SH.P, TR = SH.T;

/* ---- (b) the sheet seen along its three wide directions: across one of them, upright along w, to scale ---- */
function side() {
  const edges = new Set(); for (const [a, b, c] of TR) for (const [u, v] of [[a, b], [b, c], [c, a]]) edges.add(u < v ? u + "," + v : v + "," + u);
  const u = [1, 0, 0], un = Math.hypot(...u), hx = (p) => (p[0] * u[0] + p[1] * u[1] + p[2] * u[2]) / un;
  const xs = PT.map(hx), ws = PT.map((p) => p[3]), x0 = Math.min(...xs), x1 = Math.max(...xs), w0 = Math.min(...ws), w1 = Math.max(...ws);
  const W = 1040, pad = 46, k = (W - 2 * pad) / (x1 - x0), H = Math.round((w1 - w0) * k + 62), X = (x) => pad + (x - x0) * k, Y = (w) => 14 + (w1 - w) * k;
  let d = ""; for (const e of edges) { const [a, b] = e.split(",").map(Number); d += `M${f1(X(xs[a]))} ${f1(Y(ws[a]))}L${f1(X(xs[b]))} ${f1(Y(ws[b]))}`; }
  let body = `<path d="${d}" fill="none" stroke="${RAMP[3]}" stroke-width="0.3" stroke-opacity="0.3"/>`;
  const yb = Y(w0) + 14; body += `<g font-size="12" fill="${SOFT}" stroke="none"><line x1="${X(x0)}" y1="${yb}" x2="${X(x1)}" y2="${yb}" stroke="${SOFT}" stroke-width="1"/><text x="${(X(x0) + X(x1)) / 2}" y="${yb + 16}" text-anchor="middle">${f1(x1 - x0)} edge lengths across</text>`;
  body += `<line x1="${X(x0) - 12}" y1="${Y(w0)}" x2="${X(x0) - 12}" y2="${Y(w1)}" stroke="${SOFT}" stroke-width="1"/><text x="${X(x0) - 18}" y="${(Y(w0) + Y(w1)) / 2 + 4}" text-anchor="end">${f2(w1 - w0)}</text><text x="${X(x1) + 8}" y="${(Y(w0) + Y(w1)) / 2 + 4}">w</text></g>`;
  return { svg: svg(W, H, body), W, H, edges: edges.size };
}

/* ---- (c) the copies of one triangle over one place: heights, and the same magnified ---- */
function stack() {
  const cen = TR.map((t) => [0, 1, 2, 3].map((k) => (PT[t[0]][k] + PT[t[1]][k] + PT[t[2]][k]) / 3)), cell = new Map();
  cen.forEach((c, i) => { const key = c.slice(0, 3).map((x) => Math.round(x / 0.2)).join(","); if (!cell.has(key)) cell.set(key, []); cell.get(key).push(i); });
  let best = []; for (const g of cell.values()) { const tight = g.filter((i) => Math.hypot(...[0, 1, 2].map((k) => cen[i][k] - cen[g[0]][k])) < 0.1); if (tight.length > best.length) best = tight; }
  const h = best.map((i) => cen[i][3]).sort((a, b) => a - b), lo = h[0], span = h[h.length - 1] - lo, gaps = h.slice(1).map((x, i) => x - h[i]), gmin = Math.min(...gaps), jmin = gaps.indexOf(gmin);
  const W = 430, H = 470, top = 34, bot = H - 46, Y = (x) => bot - ((x - lo) / span) * (bot - top), xa = 96, xb = 300;
  let body = `<g font-size="12" fill="${SOFT}"><text x="${xa}" y="18" text-anchor="middle">height along w</text><text x="${xb}" y="18" text-anchor="middle">the closest two, × 100</text>`;
  for (const t of [0, 0.04, 0.08, 0.12]) if (t <= span) body += `<line x1="${xa - 46}" y1="${Y(lo + t)}" x2="${xa + 46}" y2="${Y(lo + t)}" stroke="${GRID}" stroke-width="1"/><text x="${xa - 52}" y="${Y(lo + t) + 4}" text-anchor="end">${t.toFixed(2)}</text>`;
  body += `</g>` + h.map((x) => `<line x1="${xa - 34}" y1="${f2(Y(x))}" x2="${xa + 34}" y2="${f2(Y(x))}" stroke="${S1}" stroke-width="1.6" stroke-linecap="round"/>`).join("");
  // the magnified pair: a window 100 times finer about the closest two
  const mid = (h[jmin] + h[jmin + 1]) / 2, win = span / 100, Y2 = (x) => (top + bot) / 2 - ((x - mid) / win) * (bot - top);
  body += `<rect x="${xb - 60}" y="${top}" width="120" height="${bot - top}" fill="none" stroke="${GRID}" stroke-width="1" rx="4"/>`;
  body += h.filter((x) => Math.abs(x - mid) < win / 2).map((x) => `<line x1="${xb - 44}" y1="${f2(Y2(x))}" x2="${xb + 44}" y2="${f2(Y2(x))}" stroke="${S1}" stroke-width="1.6" stroke-linecap="round"/>`).join("");
  body += `<path d="M${xa + 40} ${f2(Y(mid))}L${xb - 60} ${top}M${xa + 40} ${f2(Y(mid))}L${xb - 60} ${bot}" stroke="${SOFT}" stroke-width="0.7" stroke-dasharray="3 3" fill="none"/>`;
  body += `<g font-size="12" fill="${SOFT}"><text x="${xb + 50}" y="${f2(Y2(h[jmin]) + 16)}" text-anchor="start">${gmin.toFixed(5)}</text><text x="${xb + 50}" y="${f2(Y2(h[jmin]) + 31)}">apart</text><text x="${W / 2}" y="${H - 10}" text-anchor="middle">${h.length} copies of one triangle, in a band ${span.toFixed(3)} tall</text></g>`;
  fs.writeFileSync(path.join(FIG, "stack.svg"), svg(W, H, body)); return { copies: h.length, span, gmin };
}

/* ---- figure 2: closest approach against layers ---- */
function clearance() {
  const W = 760, H = 430, L = 62, R = 190, T = 22, B = 46, n0 = 2, n1 = 20, y0 = -6, y1 = 0.15;
  const X = (n) => L + ((n - n0) / (n1 - n0)) * (W - L - R), Y = (c) => T + ((y1 - Math.log10(c)) / (y1 - y0)) * (H - T - B);
  let body = `<g font-size="12" fill="${SOFT}">`;
  for (let e = 0; e >= -6; e--) body += `<line x1="${L}" y1="${Y(10 ** e)}" x2="${W - R}" y2="${Y(10 ** e)}" stroke="${GRID}" stroke-width="1"/><text x="${L - 8}" y="${Y(10 ** e) + 4}" text-anchor="end">${e === 0 ? "1" : "10" + String(e).replace("-", "⁻").replace(/\d/g, (c) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[c])}</text>`;
  for (let n = n0; n <= n1; n += 2) body += `<text x="${X(n)}" y="${H - B + 18}" text-anchor="middle">${n}</text>`;
  body += `<text x="${(L + W - R) / 2}" y="${H - 8}" text-anchor="middle">layers</text><text x="14" y="${T - 6}">closest approach of two parts that share no corner, in edge lengths</text></g>`;
  const line = (pts, col, dash) => `<path d="M${pts.map(([n, c]) => f1(X(n)) + " " + f1(Y(c))).join("L")}" fill="none" stroke="${col}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"${dash ? ` stroke-dasharray="${dash}"` : ""}/>`;
  const dots = (pts, col) => pts.map(([n, c]) => `<circle cx="${f1(X(n))}" cy="${f1(Y(c))}" r="4.5" fill="${col}" stroke="#ffffff" stroke-width="2"/>`).join("");
  const ceil = (d) => Array.from({ length: n1 - n0 + 1 }, (_, i) => [n0 + i, ceiling(d, n0 + i - 1)]);   // for triangles: the corner bound one layer in
  body += line(ceil(4), SOFT, "5 4") + line(ceil(3), SOFT, "2 4");
  for (const [pts, col] of [[SERIES.r3, S1], [SERIES.r4, S2], [SERIES.page, S3]]) body += line(pts, col) + dots(pts, col);
  let lx = L + 14; const ly = Y(1e-4);
  for (const [t, col] of [["grown in R³ (stops at seven layers so far)", S1], ["grown in R⁴, gap held at 0.35", S2], ["the staircase of figure 3, in R⁴", S3]]) { body += `<g font-size="12"><rect x="${X(10)}" y="${ly + lx - L - 24}" width="12" height="12" rx="2" fill="${col}"/><text x="${X(10) + 19}" y="${ly + lx - L - 14}" fill="${INK}">${t}</text></g>`; lx += 20; }
  body += `<g font-size="12" fill="${SOFT}"><text x="${X(20) + 8}" y="${Y(ceiling(4, 20)) - 2}">ceiling in R⁴</text><text x="${X(20) + 8}" y="${Y(ceiling(3, 20)) + 12}">ceiling in R³</text><text x="${X(20) + 8}" y="${Y(ceiling(3, 20)) + 27}">(Proposition 2)</text></g>`;
  fs.writeFileSync(path.join(FIG, "clearance.svg"), svg(W, H, body));
}

// ---- pictures taken from the page itself (../../index.html), so the paper and the viewer show the same thing.
// Each is [file, hash, script to run first, yaw, pitch, zoom, width as a share of height].
const shown = (n) => `(() => { const e = document.getElementById('shown'); e.value = ${n}; e.dispatchEvent(new Event('input')); })()`;
const SHOTS = [
  ["r3-1.png", "#t=ends&m=free", shown(1), 0.6, 0.95, 1.25, 1], ["r3-3.png", "#t=ends&m=free", shown(3), 0.6, 0.6, 1.45, 1], ["r3-7.png", "#t=ends&m=free", "", 0.6, 0.4, 1.5, 1],
  ["plan.png", "#t=four&m=stair&v=plan", "", null, 0, 1.0, 1],
  ["ramp-1.png", "#t=four&m=stair&v=ramp&k=1&c=8&l=20", "", 2.1, 0.1, 1.05, 0.5], ["ramp-3.png", "#t=four&m=stair&v=ramp&k=3&c=8&l=20", "", 0.5, 0.1, 1.05, 0.5], ["ramp-6.png", "#t=four&m=stair&v=ramp&k=6&c=8&l=30", "", 0.5, 0.1, 1.05, 0.5],
  ["sheet-4.png", "#t=four&m=stair&v=sheet&n=4", "", null, 0, 1.3, 1], ["sheet-6.png", "#t=four&m=stair&v=sheet&n=6", "", null, 0, 1.3, 1], ["sheet-8.png", "#t=four&m=stair&v=sheet&n=8", "", null, 0, 1.3, 1],
];
async function shots(chromium) {
  const root = path.join(here, "..", ".."), types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json" };
  const http = await import("node:http");
  const server = http.createServer((req, res) => {
    const f = path.join(root, decodeURIComponent(req.url.split("?")[0]).replace(/^\/+/, "") || "index.html");
    if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { "content-type": types[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(res);
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const url = `http://127.0.0.1:${server.address().port}/index.html`, said = [];
  const br = await chromium.launch({ args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  for (const [file, hash, js, yaw, pitch, zoom, share] of SHOTS) {
    const pg = await br.newPage({ viewport: { width: 1040, height: 660 }, deviceScaleFactor: 2 });
    await pg.goto(url + hash);
    await pg.addStyleTag({ content: ":root{--stage:#ffffff!important} #hint,#verdict{display:none!important}" });
    await pg.waitForFunction(() => window.__seven && window.__seven.scene.tris.length > 0, null, { timeout: 60000 });
    if (js) { await pg.evaluate(js); await pg.waitForTimeout(500); }
    await pg.evaluate(([y, p, z]) => { const s = window.__seven; s.state.spin = false; if (y !== null) { s.cam.yaw = y; s.cam.pitch = p; } s.cam.zoom = z; }, [yaw, pitch, zoom]);
    await pg.waitForTimeout(1800);
    const box = await pg.locator("#gl").boundingBox(), h = Math.min(box.height, box.width), w = h * share;
    await pg.screenshot({ path: path.join(FIG, file), clip: { x: box.x + (box.width - w) / 2, y: box.y + (box.height - h) / 2, width: w, height: h } });
    said.push(`${file}: ${await pg.evaluate(() => document.getElementById("verdict").textContent)}`);
    await pg.close();
  }
  await br.close(); server.close();
  return said;
}

const nb = base(), st = stack(), sd = side(); clearance();
const { chromium } = (await import("node:module")).createRequire(import.meta.url)("playwright");   // the browser is found through NODE_PATH, which only require() reads
const br = await chromium.launch(), pg = await br.newPage({ viewport: { width: sd.W, height: sd.H }, deviceScaleFactor: 2 });
await pg.setContent(`<body style="margin:0">${sd.svg}</body>`); await pg.screenshot({ path: path.join(FIG, "side.png"), clip: { x: 0, y: 0, width: sd.W, height: sd.H } }); await br.close();
console.error(`base: ${nb} triangles, by corners on the upper level ${base.count}; side: ${sd.edges} edges, ${sd.W}x${sd.H}; stack: ${st.copies} copies in ${st.span.toFixed(4)}, least step ${st.gmin.toExponential(2)}`);
for (const line of await shots(chromium)) console.error("  " + line);
