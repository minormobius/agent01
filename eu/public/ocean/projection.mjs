// Project temperature-driven transport onto the closed, nondivergent
// subspace on a sphere. Vertices at the poles collapse to single nodes.
// Sum w_ij * ((psi_i-psi_j) - k_ij (T_i-T_j))^2 over all edges.
// The least-squares normal equations separate in longitude. Real periodic
// Fourier modes leave a tridiagonal problem in latitude for each wave.
export function sphereProjector(W, H) {
  const size = (H + 1) * W;
  const zonal = new Float64Array(H + 1),
    meridian = new Float64Array(H);
  const mat = new Float64Array(W * W),
    inv = new Float64Array(W * W);
  const D = new Float64Array(size),
    S = new Float64Array(size);
  for (let j = 0; j < H; j++) {
    if (j) zonal[j] = 1 / Math.sin((j * Math.PI) / H);
    meridian[j] = Math.sin(((j + 0.5) * Math.PI) / H);
  }
  for (let m = 0; m < W; m++) {
    const k = Math.ceil(m / 2);
    const factor = (k === 0 || k === W / 2 ? 1 : 2) / W;
    for (let x = 0; x < W; x++) {
      const p = (2 * Math.PI * k * x) / W,
        b = m % 2 ? Math.cos(p) : Math.sin(p);
      mat[m * W + x] = m === 0 ? 1 : b;
      inv[x * W + m] = mat[m * W + x] * factor;
    }
    const mu = 4 * Math.sin((Math.PI * k) / W) ** 2;
    for (let j = 1; j < H; j++) {
      const i = j * W + m;
      D[i] = 1 / (meridian[j] + meridian[j - 1] + mu * zonal[j] - meridian[j - 1] ** 2 * D[i - W]);
    }
  }
  const rhs = new Float64Array(size),
    dc = new Float64Array(H + 1);
  function project(t, coeff, out) {
    rhs.fill(0);
    dc[0] = 0;
    for (let j = 0; j <= H; j++) {
      let total = 0;
      for (let x = 0, i = j * W; x < W; x++, i++) {
        if (j > 0 && j < H) {
          const east = x === W - 1 ? i + 1 - W : i + 1;
          const q = 0.5 * (coeff[i] + coeff[east]) * (t[i] - t[east]) * zonal[j];
          rhs[i] += q;
          rhs[east] -= q;
        }
        if (j < H) {
          const q = 0.5 * (coeff[i] + coeff[i + W]) * (t[i] - t[i + W]);
          total += q;
          rhs[i] += meridian[j] * q;
          rhs[i + W] -= meridian[j] * q;
        }
      }
      // Mean meridional gradient can be matched exactly. North pole fixes gauge.
      if (j < H) dc[j + 1] = dc[j] - total;
    }
    for (let j = 1; j < H; j++) {
      const base = j * W;
      for (let m = 1; m < W; m++) {
        let sum = 0;
        for (let x = 0, off = m * W; x < W; x++) sum += mat[off + x] * rhs[base + x];
        S[base + m] = (sum + meridian[j - 1] * S[base - W + m]) * D[base + m];
      }
      S[base] = dc[j];
    }
    out.fill(0, 0, W);
    out.fill(dc[H] / W, H * W);
    for (let j = H - 1; j > 0; j--) {
      const base = j * W;
      for (let m = 1; m < W; m++) S[base + m] += meridian[j] * S[base + W + m] * D[base + m];
      for (let x = 0; x < W; x++) {
        let sum = 0;
        for (let m = 0, off = x * W; m < W; m++) sum += inv[off + m] * S[base + m];
        out[base + x] = sum;
      }
    }
  }
  return project;
}
