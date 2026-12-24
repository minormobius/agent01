/* titlecard.js: a typographic title card for a paper that has no thumbnail, drawn on a canvas in the browser.

   1200×630 (1.91:1, the card ratio link previews use), PNG, a few tens of kilobytes: well inside the paper
   lexicon's `thumbnail` (png/jpeg/webp, ≤1,000,000 bytes). It is a stopgap, not a figure: a card that shows what
   the paper found travels further than one that repeats its title. The author attaches it; this site never writes
   to anyone's repository. */

export const W = 1200, H = 630;

const SUP = { 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹", "+": "⁺", "-": "⁻", n: "ⁿ" };
const SUB = { 0: "₀", 1: "₁", 2: "₂", 3: "₃", 4: "₄", 5: "₅", 6: "₆", 7: "₇", 8: "₈", 9: "₉", "+": "₊", "-": "₋", n: "ₙ" };
const BB = { R: "ℝ", N: "ℕ", Z: "ℤ", Q: "ℚ", C: "ℂ" };
const GREEK = Object.fromEntries("alpha α beta β gamma γ delta δ epsilon ε zeta ζ eta η theta θ kappa κ lambda λ mu μ nu ν xi ξ pi π rho ρ sigma σ tau τ phi φ chi χ psi ψ omega ω Gamma Γ Delta Δ Theta Θ Lambda Λ Pi Π Sigma Σ Phi Φ Psi Ψ Omega Ω infty ∞ times × cdot · leq ≤ geq ≥ neq ≠ to →".split(" ").reduce((a, x, i, all) => (i % 2 ? a : [...a, [x, all[i + 1]]]), []));
// a title as plain text: TeX in $…$ loses its dollars and backslashes, Markdown its marks
export function plainTitle(t) {
  return String(t || "")
    .replace(/\$([^$]*)\$/g, (_, m) => m
      .replace(/\\(mathrm|mathbf|mathit|mathbb|mathcal|mathsf|text|operatorname)\{([^}]*)\}/g, (_, f, x) => (f === "mathbb" ? [...x].map((c) => BB[c] || c).join("") : x))
      .replace(/([\^_])\{?([0-9+\-n]+)\}?/g, (_, k, d) => [...d].map((c) => (k === "^" ? SUP : SUB)[c] || c).join(""))
      .replace(/\\([A-Za-z]+)/g, (_, w) => GREEK[w] || w).replace(/[{}]/g, ""))
    .replace(/[*_`]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

// greedy line breaking by measured width; null if the words do not fit in maxLines
function wrap(ctx, text, width, maxLines) {
  const words = text.split(" "), lines = [];
  let line = "";
  for (const w of words) {
    const t = line ? line + " " + w : w;
    if (ctx.measureText(t).width <= width) { line = t; continue; }
    if (!line || lines.length + 1 >= maxLines) return null;
    lines.push(line); line = w;
    if (ctx.measureText(line).width > width) return null;
  }
  if (line) lines.push(line);
  return lines.length <= maxLines ? lines : null;
}

/* o: { title, authors: [names], series, handle, slug, hue } */
export function drawTitleCard(canvas, o) {
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext("2d");
  const hue = Number.isFinite(o.hue) ? o.hue : 220;
  const serif = 'Georgia, "Times New Roman", "Noto Serif", serif', sans = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';

  ctx.fillStyle = "#fbfaf6"; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = `hsl(${hue} 38% 42%)`; ctx.fillRect(0, 0, 18, H);
  ctx.fillStyle = `hsl(${hue} 30% 92%)`; ctx.fillRect(18, H - 96, W - 18, 96);

  const x = 86, width = W - x - 80;
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = `hsl(${hue} 30% 38%)`;
  ctx.font = `600 26px ${sans}`;
  ctx.fillText((o.series ? o.series : "rxiv").toUpperCase().slice(0, 60), x, 96);

  // the largest size at which the title fits in four lines (down to 38px, then it is cut)
  const title = plainTitle(o.title) || "Untitled";
  let size = 76, lines = null;
  for (; size >= 38 && !lines; size -= 4) { ctx.font = `700 ${size}px ${serif}`; lines = wrap(ctx, title, width, 4); }
  if (!lines) {
    size = 38; ctx.font = `700 ${size}px ${serif}`;
    lines = []; let rest = title;
    while (rest && lines.length < 4) {
      let n = rest.length; while (n > 1 && ctx.measureText(rest.slice(0, n)).width > width) n--;
      lines.push(rest.slice(0, n)); rest = rest.slice(n).trim();
    }
    if (rest) lines[3] = lines[3].replace(/.{0,2}$/, "…");
  } else size += 4;
  ctx.font = `700 ${size}px ${serif}`;
  ctx.fillStyle = "#1d1c1a";
  const lh = Math.round(size * 1.16);
  let y = 150 + size;
  for (const l of lines) { ctx.fillText(l, x, y); y += lh; }

  const by = (o.authors || []).filter(Boolean).join(" · ");
  if (by) {
    ctx.font = `400 30px ${serif}`; ctx.fillStyle = "#55524c";
    let s = by; while (s.length > 1 && ctx.measureText(s).width > width) s = s.slice(0, -2).trimEnd() + "…";
    ctx.fillText(s, x, Math.min(y + 22, H - 130));
  }

  ctx.font = `600 28px ${serif}`; ctx.fillStyle = "#1d1c1a";
  ctx.fillText("rxiv", x, H - 38);
  ctx.font = `400 24px ${sans}`; ctx.fillStyle = "#55524c";
  const where = `rxiv.mino.mobi/${o.handle || ""}${o.slug ? "/" + o.slug : ""}`;
  ctx.fillText(where.length > 70 ? where.slice(0, 69) + "…" : where, x + 74, H - 38);
  return canvas;
}

export const toPng = (canvas) => new Promise((ok, no) => canvas.toBlob((b) => (b ? ok(b) : no(new Error("canvas gave no PNG"))), "image/png"));
