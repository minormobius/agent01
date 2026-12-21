import { frame, mod, delta, rad, R, clamp, sample } from '../surface/world.mjs';
import { selectHistory } from '../ice/history.mjs';
import { inside, scenario, parameters } from '../ice/scene.mjs';
export const presets = {
  inset: ['Conamara Chaos', 8.981645, 85.720824],
  conamara: ['Conamara wide', 8.782698, 86.714289],
  pwyll: ['Pwyll Crater', -25.096117, 87.695407],
  manannan: ['Manannán Crater', 2.98462, 120.226989],
  cilix: ['Cilix Crater', 2.481303, 178.062723],
  yelland: ['Yelland Ridges', -16.789966, 163.104251],
  rhad: ['Rhadamanthys', 35.295924, 134.158959],
  agenor: ['Agenor Linea', -43.581448, 141.833787],
  dark: ['Dark Spot', -1.486729, 134.703688],
  powys: ['Powys · northern grid', 30.683088, 218.17286],
  tara: ['Tara Regio · synthetic', -10, 285],
  noon: ['Sub-Jovian point', 0, 0],
  hotspot: ['Dark equatorial ice', -7, 107],
};
const cache = new Map();
async function get(name, bin = false) {
  if (!cache.has(name))
    cache.set(
      name,
      fetch(name).then(async (r) => {
        if (!r.ok) throw Error('Could not read ' + name);
        return bin ? new Float32Array(await r.arrayBuffer()) : r.json();
      }),
    );
  return cache.get(name);
}
export async function locationModel(la, lo, q) {
  const sites = await get('/data/sites.json');
  const distance = (s) => {
    const [[bottom, left], [top, right]] = s.box;
    return (
      R *
      rad *
      Math.hypot(la - clamp(la, bottom, top), delta(lo - clamp(lo, left, right)) * Math.cos(la * rad))
    );
  };
  const nearby = sites.filter((s) => distance(s) < 16000).sort((a, b) => a.step - b.step);
  await Promise.all(
    nearby.map(async (s) => {
      s.data = await get('/data/' + s.id + '.bin', true);
    }),
  );
  const site =
    nearby.find((s) => s.id === q.site) ??
    nearby.find((s) => sample(s, la, lo) != null) ??
    nearby.sort((a, b) => distance(a) - distance(b))[0];
  const allowed = ['quiet', 'chaos', 'broken'];
  if (site) allowed.push('linear', 'smooth');
  let plates,
    experiment = {},
    drawFlux,
    edited;
  if (inside(la, lo)) {
    allowed.unshift('shear');
    const selection = selectHistory(await get('/ice/forcing.json'), new URLSearchParams(q));
    plates = scenario(selection).plates;
    experiment = parameters(selection);
    drawFlux = selection.world.flux;
    edited = !!selection.world.edits;
  }
  const style = allowed.includes(q.style) ? q.style : inside(la, lo) ? 'shear' : 'broken';
  const origin = [Math.round(la * 2) / 2, mod(Math.round(lo * 2) / 2)];
  const [x, z] = frame(...origin).local(la, lo);
  const seed = clamp(Math.floor(+q.seed) || 1, 1, 99999);
  return { x, z, origin, site, plates, seed, style, allowed, experiment, drawFlux, edited };
}
