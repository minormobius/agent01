// Numerical reference for the scalar Rattle exports. Also usable in browsers
// with a WebAssembly restriction. Normal deployments load terrain.wasm.
export const reference = {
  column: (x, west, step) => (x - west) / step,
  row: (y, north, step) => (north - y) / step,
  ramp: (value, min, max) => Math.min(1, Math.max(0, (value - min) / (max - min))),
  haversine: (a, b, c, d) => Math.min(1, Math.max(0, a * a + b * b * c * d)),
  kilometers: (angle) => angle * 1560.8,
};

export async function loadMath() {
  try {
    const response = await fetch('/terrain.wasm');
    if (!response.ok) throw Error(response.statusText);
    const { instance } = await WebAssembly.instantiate(await response.arrayBuffer());
    return instance.exports;
  } catch (e) {
    console.warn('WebAssembly unavailable. Using reference calculations.', e);
    return reference;
  }
}
