export const palette = ['#10152e', '#233d6b', '#247da3', '#5ec8c0', '#f3e9ad', '#ff9258', '#bb354c'];
const rgb = palette.map((c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)));
export function tile(values, n) {
  const base = document.createElement('canvas');
  base.width = base.height = n;
  const ctx = base.getContext('2d'),
    pixels = ctx.createImageData(n, n);
  values.forEach((v, k) => {
    const t = 2 * Math.min(3, Math.max(0, 3 + Math.log10(Math.max(1e-10, v))));
    const a = Math.min(5, Math.floor(t)),
      b = t - a;
    for (let i = 0; i < 3; i++) pixels.data[4 * k + i] = rgb[a][i] * (1 - b) + rgb[a + 1][i] * b;
    pixels.data[4 * k + 3] = 255;
  });
  ctx.putImageData(pixels, 0, 0);
  return base;
}
