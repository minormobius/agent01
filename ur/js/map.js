// The ground. Slopes are baked; the light is not, so you can move it, which is how tablets are read.
import { land } from './store.js';
export const calm = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), merc = (lat) => Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360)), B = [25.3125, 19.31114, 61.875, 43.06889], Y1 = merc(B[3]), K = (B[2] - B[0]) * Math.PI / 180, RATIO = (Y1 - merc(B[1])) / K;
// longitude, latitude → map units: 0..1 across, 0..RATIO down
export const unit = (lon, lat) => [(lon - B[0]) / (B[2] - B[0]), (Y1 - merc(lat)) / K];
export const onMap = (lon, lat) => lon > B[0] && lon < B[2] && lat > B[1] && lat < B[3];
const VS = `#version 300 es
void main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.);}`, FS = `#version 300 es
precision highp float; uniform sampler2D uSlope,uHigh,uMask; uniform vec2 uRes; uniform vec3 uCam; uniform vec3 uSun; uniform float uRatio; out vec4 o;
float hash(vec2 p){p=fract(p*vec2(.1031,.1137));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
void main(){ vec2 px=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y); vec2 w=uCam.xy+(px-.5*uRes)/uCam.z, t=vec2(w.x,w.y/uRatio);
  vec2 e=min(t,1.-t); float edge=smoothstep(0.,.045,min(e.x,e.y)); vec3 ground=vec3(.060,.098,.235);
  if(edge<=0.){o=vec4(ground,1.);return;}
  float y=clamp(t.y,.001,.999)*.5; vec2 s=vec2(texture(uSlope,vec2(t.x,y)).r,texture(uSlope,vec2(t.x,y+.5)).r)*2.-1.004;
  float h=texture(uHigh,t).r, m=smoothstep(.42,.58,texture(uMask,t).r);
  vec3 n=normalize(vec3(-s*1.9,1.)); float d=dot(n,uSun), flatlit=uSun.z; float l=.5+(d-flatlit)*.78;
  vec3 low=vec3(.735,.565,.415), mid=vec3(.700,.520,.375), top=vec3(.830,.715,.580); vec3 clay=mix(mix(low,mid,smoothstep(.12,.34,h)),top,smoothstep(.45,.85,h));
  vec3 dark=vec3(.155,.098,.082), lit=vec3(1.,.935,.825); vec3 c=l<.5?mix(dark,clay,smoothstep(-.12,.5,l)):mix(clay,lit,smoothstep(.5,1.18,l));
  c*=1.+(hash(floor(px*.75))-.5)*.05;
  vec3 sea=mix(vec3(.078,.130,.330),vec3(.105,.175,.420),smoothstep(0.,1.,t.y)); c=mix(sea,c,m);
  o=vec4(mix(ground,c,edge),1.); }`;
export class Ground {
  constructor(gl, over) { Object.assign(this, { c: gl, over, x: .5, y: .5, s: 900, pad: [0, 0, 0, 0], sun: [225, 24], dirty: true, paint: () => {}, trip: null }); this.g = over.getContext('2d'); const fit = () => this.size(); new ResizeObserver(fit).observe(gl.parentElement); addEventListener('resize', fit); this.size(); requestAnimationFrame((t) => this.tick(t)); }
  async load() {
    this.L = await land(); const gl = this.gl = this.c.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'low-power' }); if (!gl) { this.flat = true; this.dirty = true; return; }
    const at = new URL('../data/', import.meta.url), pic = async (n) => { const i = new Image(); i.crossOrigin = ''; i.src = new URL(n, at); await i.decode(); return i; }, [slope, high] = await Promise.all([pic('slope.webp'), pic('height.webp')]);
    const mask = document.createElement('canvas'); mask.width = 4096; mask.height = Math.round(4096 * RATIO); const m = mask.getContext('2d'); m.fillStyle = '#000'; m.fillRect(0, 0, mask.width, mask.height); const ring = (rs, f) => { m.fillStyle = f; m.beginPath(); for (const r of rs) { for (let i = 0; i < r.length; i += 2) { const [x, y] = unit(r[i], r[i + 1]); m[i ? 'lineTo' : 'moveTo'](x * 4096, y * 4096); } m.closePath(); } m.fill('evenodd'); }; for (const p of this.L.land) ring(p, '#fff'); for (const p of this.L.lakes) ring(p, '#000');
    const p = gl.createProgram(); for (const [k, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const h = gl.createShader(k); gl.shaderSource(h, s); gl.compileShader(h); gl.attachShader(p, h); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || 'map shader'); gl.useProgram(p); this.u = Object.fromEntries(['uSlope', 'uHigh', 'uMask', 'uRes', 'uCam', 'uSun', 'uRatio'].map((n) => [n, gl.getUniformLocation(p, n)]));
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); [slope, high, mask].forEach((im, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); gl.uniform1i(this.u[['uSlope', 'uHigh', 'uMask'][i]], i); });
    this.river = this.L.rivers.map(([n, r, c]) => { const q = []; for (let i = 0; i < c.length; i += 2) q.push(...unit(c[i], c[i + 1])); return [n, r, q]; }); this.coast = this.L.land.flat().map((c) => { const q = []; for (let i = 0; i < c.length; i += 2) q.push(...unit(c[i], c[i + 1])); return q; }); this.ready = this.dirty = true;
  }
  // Watch the box, not the window: a phone's toolbars can slide away without a resize event, and the picture would stretch to fill.
  size() { const r = this.c.parentElement.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); if (!r.width || !r.height || (r.width === this.w && r.height === this.h && d === this.d)) return; Object.assign(this, { w: r.width, h: r.height, d }); for (const c of [this.c, this.over]) { c.width = Math.round(r.width * d); c.height = Math.round(r.height * d); } this.onSize?.(); if (this.home) this.look(...this.home, true); this.dirty = true; if (this.ready && !this.off) { this.dirty = false; this.draw(); } }
  // the middle of what the panels leave free
  mid() { const [t, r, b, l] = this.pad; return [l + (this.w - l - r) / 2, t + (this.h - t - b) / 2]; }
  put(x, y) { const [a, b] = this.mid(); return [(x - this.x) * this.s + a, (y - this.y) * this.s + b]; }
  under(px, py) { const [a, b] = this.mid(); return [(px - a) / this.s + this.x, (py - b) / this.s + this.y]; }
  least() { return Math.max(this.w, this.h / RATIO) * (this.w < 760 ? .4 : .5); }
  hold() { this.s = clamp(this.s, this.least(), 26000); this.x = clamp(this.x, .02, .98); this.y = clamp(this.y, .02, RATIO - .02); this.dirty = true; }
  pan(dx, dy) { this.x -= dx / this.s; this.y -= dy / this.s; this.hold(); }
  zoom(f, px, py) { const [a, b] = this.under(px, py); this.s *= f; this.hold(); const [c, d] = this.under(px, py); this.x += a - c; this.y += b - d; this.hold(); }
  // show a box of longitudes and latitudes
  look(box, now, keep = true) { if (typeof now !== 'boolean') now = false; const [a, b] = unit(box[0], box[3]), [c, d] = unit(box[2], box[1]), [t, r, bt, l] = this.pad, s = Math.min((this.w - l - r) / (c - a), (this.h - t - bt) / (d - b)); if (keep) this.home = [box]; this.go((a + c) / 2, (b + d) / 2, s, now); }
  go(x, y, s, now) { s = clamp(s, this.least(), 26000); if (now || calm.matches || !this.ready) { Object.assign(this, { x, y, s, trip: null }); this.hold(); return; } this.trip = { a: [this.x, this.y, Math.log(this.s)], b: [x, y, Math.log(s)], k: 0 }; }
  shine(az, el, now) { if (now || calm.matches) { this.sun = [az, el]; this.dirty = true; } else this.turn = { a: this.sun.slice(), b: [az, el], k: 0 }; }
  tick(t) {
    requestAnimationFrame((n) => this.tick(n)); const dt = Math.min(.05, (t - (this.was || t)) / 1000); this.was = t; const ease = (k) => k * k * (3 - 2 * k);
    if (this.trip) { const q = this.trip; q.k = Math.min(1, q.k + dt / .9); const e = ease(q.k); this.x = q.a[0] + (q.b[0] - q.a[0]) * e; this.y = q.a[1] + (q.b[1] - q.a[1]) * e; this.s = Math.exp(q.a[2] + (q.b[2] - q.a[2]) * e); this.dirty = true; if (q.k >= 1) this.trip = null; }
    if (this.turn) { const q = this.turn; q.k = Math.min(1, q.k + dt / 1.8); const e = ease(q.k); this.sun = q.a.map((v, i) => v + (q.b[i] - v) * e); this.dirty = true; this.onSun?.(); if (q.k >= 1) this.turn = null; }
    if (this.onTick?.(dt)) this.dirty = true; if (this.dirty && !document.hidden && !this.off) { this.dirty = false; this.draw(); }
  }
  draw() {
    const { gl, d, g } = this; if (gl && this.ready) { const [a, b] = this.mid(), az = this.sun[0] * Math.PI / 180, el = this.sun[1] * Math.PI / 180; gl.viewport(0, 0, this.c.width, this.c.height); gl.uniform2f(this.u.uRes, this.c.width, this.c.height); gl.uniform3f(this.u.uCam, this.x + (this.w / 2 - a) / this.s, this.y + (this.h / 2 - b) / this.s, this.s * d); gl.uniform3f(this.u.uSun, Math.cos(az) * Math.cos(el), Math.sin(az) * Math.cos(el), Math.sin(el)); gl.uniform1f(this.u.uRatio, RATIO); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, this.w, this.h); if (!this.ready) return; g.lineJoin = g.lineCap = 'round';
    const line = (q) => { g.beginPath(); let on = false; for (let i = 0; i < q.length; i += 2) { const [x, y] = this.put(q[i], q[i + 1]); g[on ? 'lineTo' : 'moveTo'](x, y); on = true; } g.stroke(); }, z = clamp(Math.sqrt(this.s / 1400), .7, 2.6);
    for (const [n, r, q] of this.river) { if (r > 7 && this.s < 1600) continue; const big = /^(Tigris|Euphrates|Nile|Shatt al-Arab)/.test(n); g.strokeStyle = big ? '#233c86' : 'rgba(35,60,134,.62)'; g.lineWidth = (big ? 1.9 : .8) * z; line(q); } g.strokeStyle = 'rgba(28,20,18,.55)'; g.lineWidth = .8; for (const q of this.coast) line(q); this.paint(g, this);
  }
}
// drag, pinch, wheel, arrows
export function hands(M, el, tap) {
  const P = new Map(); let moved = 0, gap = 0;
  el.addEventListener('pointerdown', (e) => { if (e.button) return; el.setPointerCapture(e.pointerId); P.set(e.pointerId, [e.clientX, e.clientY]); if (P.size === 1) moved = 0; gap = 0; M.trip = null; });
  el.addEventListener('pointermove', (e) => { const r = el.getBoundingClientRect(); if (!P.has(e.pointerId)) { if (e.pointerType === 'mouse') tap('over', e.clientX - r.left, e.clientY - r.top); return; } const [x, y] = P.get(e.pointerId), dx = e.clientX - x, dy = e.clientY - y; P.set(e.pointerId, [e.clientX, e.clientY]); moved += Math.hypot(dx, dy); if (P.size === 1) { if (moved > 5) { M.home = null; M.pan(dx, dy); } } else { const [a, b] = [...P.values()], n = Math.hypot(a[0] - b[0], a[1] - b[1]); M.home = null; if (gap) M.zoom(n / gap, (a[0] + b[0]) / 2 - r.left, (a[1] + b[1]) / 2 - r.top); M.pan(dx / 2, dy / 2); gap = n; } });
  const up = (e) => { if (!P.delete(e.pointerId)) return; gap = 0; if (!P.size && moved <= 5 && e.type === 'pointerup') { const r = el.getBoundingClientRect(); tap('tap', e.clientX - r.left, e.clientY - r.top, e.pointerType === 'mouse' ? 8 : 20); } }; el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('pointerleave', () => tap('over', -99, -99));
  el.addEventListener('wheel', (e) => { e.preventDefault(); const r = el.getBoundingClientRect(); M.home = null; M.trip = null; M.zoom(Math.exp(-e.deltaY * (e.ctrlKey ? .01 : e.deltaMode ? .06 : .0016)), e.clientX - r.left, e.clientY - r.top); }, { passive: false });
  el.addEventListener('keydown', (e) => { const k = { ArrowLeft: [60, 0], ArrowRight: [-60, 0], ArrowUp: [0, 60], ArrowDown: [0, -60] }[e.key]; if (k) { M.home = null; M.pan(...k); e.preventDefault(); } else if ('+=-_'.includes(e.key)) { const [a, b] = M.mid(); M.home = null; M.zoom('+='.includes(e.key) ? 1.3 : 1 / 1.3, a, b); e.preventDefault(); } });
}
