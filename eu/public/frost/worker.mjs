import { terrain } from '../surface/world.mjs';
import { elevations, patch, context } from './patch.mjs';
import { globe } from './globe.mjs';

self.onmessage = async ({ data }) => {
  try {
    const { origin, site, plates, style, seed, x, z, opts, paint } = data;
    const model = terrain(origin, site, seed, style, plates);
    const [lat, lon] = model.frame.coords(x, z);
    const p = data.ctx ?? context(await globe(opts.eclipse), lat, lon, opts);
    const grid = elevations(model, x, z, opts.spacing);
    if (!paint) self.postMessage({ grid });
    const out = patch(grid, p, (value) => self.postMessage({ value }));
    if (paint) {
      const colors = new Uint8Array(4 * out.fresh.length);
      for (let i = 0; i < out.fresh.length; i++) {
        // Recent frost, crystal order, residue enrichment and grain bonding proxy.
        colors.set(
          [out.fresh[i], out.crystal[i], Math.max(0, (out.salt[i] - 0.02) / 0.23), out.neck[i]].map((v) =>
            Math.round(v * 255),
          ),
          4 * i,
        );
      }
      self.postMessage({ colors, ctx: p, span: out.span }, [colors.buffer]);
    } else
      self.postMessage(
        { out },
        Object.values(out)
          .filter((v) => v.buffer)
          .map((v) => v.buffer),
      );
  } catch (e) {
    self.postMessage({ error: e.message });
  }
};
