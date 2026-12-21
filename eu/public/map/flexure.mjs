// Basal thickness perturbations beneath a uniform surface plate. The lateral
// operator is a spherical Laplacian, not a membrane or a full shell model.
export const elasticOptions = [0, 1, 2, 5, 10]; // effective thickness, km
export const defaultElastic = 2;
export const radius = 1560800,
  gravity = 1.315,
  rhoWater = 1000,
  rhoIce = 917;
export const young = 9e9,
  poisson = 0.33;
const circle = 2 * Math.PI;
export function rigidity(te) {
  if (!Number.isFinite(te) || te < 0) throw RangeError('Invalid elastic thickness');
  return (young * (te * 1000) ** 3) / (12 * (1 - poisson ** 2));
}
export const halfWave = (te) => (circle * (rigidity(te) / (rhoWater * gravity)) ** 0.25) / 1000;
export function fraction(te, wavelengthKm) {
  if (!(wavelengthKm > 0)) throw RangeError('Invalid wavelength');
  return 1 / (1 + (halfWave(te) / wavelengthKm) ** 4);
}

// Mixed-radix row FFT. Reuse the same factorization for all latitude rings.
function transform(width) {
  const cos = Float64Array.from({ length: width }, (_, i) => Math.cos((circle * i) / width));
  const sin = Float64Array.from({ length: width }, (_, i) => Math.sin((circle * i) / width));
  const u = new Float64Array(width),
    v = new Float64Array(width);
  function stage(n) {
    let radix = 2;
    while (n % radix) ++radix;
    const m = n / radix,
      step = width / n,
      child = m > 1 ? stage(m) : null;
    return function fft(re, im, offset, stride, sign) {
      if (child) for (let b = 0; b < radix; b++) child(re, im, offset + b * stride, stride * radix, sign);
      for (let k = 0; k < n; k++) {
        let x = 0,
          y = 0;
        for (let b = 0; b < radix; b++) {
          const i = offset + (b + (k % m) * radix) * stride,
            j = (b * k * step) % width;
          const c = cos[j],
            s = sign * sin[j];
          x += re[i] * c - im[i] * s;
          y += re[i] * s + im[i] * c;
        }
        u[k] = x;
        v[k] = y;
      }
      for (let k = 0; k < n; k++) {
        re[offset + k * stride] = u[k];
        im[offset + k * stride] = v[k];
      }
    };
  }
  const fft = stage(width);
  return (re, im, sign) => {
    for (let i = 0; i < re.length; i += width) fft(re, im, i, 1, sign);
  };
}

// A = -Laplace-Beltrami. On this cell-centred grid the meridional flux
// vanishes at both poles. Area weighting makes A self-adjoint. For each
// Fourier mode in longitude solve (I + i b A)(I - i b A) z = freeboard,
// where b^2 = D/(rho_w g). No padding or longitude seam.
export function plate(width = 540) {
  if (!Number.isInteger(width) || width < 4 || width % 2) throw RangeError('Invalid grid width');
  const h = width / 2,
    size = h * width,
    step = circle / width;
  const fft = transform(width);
  const row = () => new Float64Array(h);
  const north = row(),
    south = row(),
    east = row(),
    upperR = row(),
    upperI = row();
  const k = 1 / (radius * step) ** 2;
  for (let j = 0; j < h; j++) {
    const c = Math.sin(step * (j + 0.5));
    north[j] = j === 0 ? 0 : (k * Math.sin(step * j)) / c;
    south[j] = j === h - 1 ? 0 : (k * Math.sin(step * (j + 1))) / c;
    east[j] = k / (c * c);
  }
  function solve(re, im, b) {
    for (let m = 0; m < width; m++) {
      const wave = 4 * Math.sin((Math.PI * Math.min(m, width - m)) / width) ** 2;
      // Thomas elimination of one complex tridiagonal system.
      for (let j = 0, i = m; j < h; j++, i += width) {
        const lo = -b * north[j],
          hi = -b * south[j];
        const d = b * (east[j] * wave + south[j] + north[j]);
        const a = j ? 1 + lo * upperI[j - 1] : 1,
          c = j ? d - lo * upperR[j - 1] : d;
        const x = j ? re[i] + lo * im[i - width] : re[i],
          y = j ? im[i] - lo * re[i - width] : im[i];
        const inv = 1 / (a * a + c * c);
        re[i] = (x * a + y * c) * inv;
        im[i] = (y * a - x * c) * inv;
        upperR[j] = hi * c * inv;
        upperI[j] = hi * a * inv;
      }
      for (let j = h - 2, i = m + j * width; j >= 0; j--, i -= width) {
        re[i] -= upperR[j] * re[i + width] - upperI[j] * im[i + width];
        im[i] -= upperR[j] * im[i + width] + upperI[j] * re[i + width];
      }
    }
  }
  return function responses(freeboard, choices) {
    if (freeboard.length !== size) throw RangeError('Unexpected grid size');
    const real = Float64Array.from(freeboard),
      imaginary = new Float64Array(size);
    fft(real, imaginary, -1);
    return choices.map((te) => {
      if (te === 0) return Float64Array.from(freeboard);
      const re = real.slice(),
        im = imaginary.slice();
      const b = Math.sqrt(rigidity(te) / (rhoWater * gravity));
      solve(re, im, b);
      solve(re, im, -b);
      fft(re, im, 1);
      for (let i = 0; i < size; i++) re[i] /= width;
      return re;
    });
  };
}

// Preserve prescribed thickness. Both boundaries move outward by z, the
// bed stays fixed. The control ocean and measured stereo grids stay intact.
export function columns(grid, z) {
  const n = grid.freeboard.length;
  if (z.length !== n) throw RangeError('Unexpected plate size');
  const flex = Float32Array.from(z);
  const change = new Float32Array(n),
    flexBase = new Float32Array(n),
    flexOcean = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    change[i] = z[i] - grid.freeboard[i];
    flexBase[i] = 1000 * grid.roof[i] + z[i];
    flexOcean[i] = grid.ocean[i] + z[i] / 1000;
  }
  return { flex, change, flexBase, flexOcean };
}
