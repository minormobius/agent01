// MAP TOOLS: boxes. A WebGL2 renderer for maps made of boxes (blocks, cars, junctions, beams for lines): one instanced
// draw per layer, however many boxes. Every box is cut by the section from maptools.js in the fragment shader, and a
// solid layer shows the cut face filled ("capped"): where the front of a box has been cut away you see the inside of
// its back, and the shader paints that flat in a cap colour. This works for any closed convex solid, which a box is.
// Outlines are drawn in the same shader (darkened near a face's edges), so there are no separate line draws.
//
// Instance layout: 10 floats a box: centre (3), half-size (3), colour rgba (4).

import { viewProj, frame } from './maptools.js';

const VS = `#version 300 es
layout(location=0) in vec3 aV; layout(location=1) in vec3 aN;
layout(location=2) in vec3 aC; layout(location=3) in vec3 aH; layout(location=4) in vec4 aCol;
uniform mat4 uVP;
out vec3 vP; out vec3 vN; out vec3 vQ; out vec3 vH; out vec4 vCol;
void main() { vec3 p = aC + aH * aV; vP = p; vN = aN; vQ = aV; vH = aH; vCol = aCol; gl_Position = uVP * vec4(p, 1.0); }`;

const FS = `#version 300 es
precision highp float;
in vec3 vP; in vec3 vN; in vec3 vQ; in vec3 vH; in vec4 vCol;
uniform int uMode; uniform vec3 uN; uniform float uC; uniform float uHalf;
uniform int uClip; uniform int uCap; uniform float uEdge; uniform vec3 uEye; uniform vec3 uFog; uniform float uFogD;
out vec4 o;
void main() {
  if (uClip == 1 && uMode > 0) { float s = dot(uN, vP) - uC; if (uMode == 1 ? s > 0.0 : abs(s) > uHalf) discard; }
  vec3 L = normalize(vec3(0.35, -0.45, 0.82));
  vec3 col = vCol.rgb; float a = vCol.a;
  if (!gl_FrontFacing) {
    if (uCap == 0) discard;
    // the cut face: flat, a little lighter, with a faint hatch so it reads as cut
    float h = step(0.5, fract((vP.x + vP.y + vP.z) * 0.15));
    col = mix(col, vec3(0.92, 0.88, 0.8), 0.28) * (0.92 + 0.08 * h); a = 1.0;
  } else {
    float k = 0.55 + 0.5 * max(0.0, dot(vN, L)) + 0.08 * vN.z;
    col *= k;
    // outline: distance to the face's nearest edge, in metres
    vec3 q = (1.0 - abs(vQ)) * vH; vec3 n = abs(vN);
    float e = n.x > 0.5 ? min(q.y, q.z) : n.y > 0.5 ? min(q.x, q.z) : min(q.x, q.y);
    if (uEdge > 0.0) col *= mix(0.55, 1.0, smoothstep(uEdge * 0.4, uEdge, e));
  }
  float f = uFogD > 0.0 ? clamp((length(vP - uEye) - uFogD) / (uFogD * 1.5), 0.0, 0.6) : 0.0;
  o = vec4(mix(col, uFog, f), a);
}`;

// a unit cube [-1, 1]³: 36 vertices with face normals
function cube() {
  const F = [[0, 1], [0, -1], [1, 1], [1, -1], [2, 1], [2, -1]], v = [], n = [];
  for (const [ax, s] of F) {
    const u = (ax + 1) % 3, w = (ax + 2) % 3, corner = (a, b) => { const p = [0, 0, 0]; p[ax] = s; p[u] = a; p[w] = b; return p; };
    const quad = s > 0 ? [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]] : [[-1, -1], [1, 1], [1, -1], [-1, -1], [-1, 1], [1, 1]];
    for (const [a, b] of quad) { v.push(...corner(a, b)); const nn = [0, 0, 0]; nn[ax] = s; n.push(...nn); }
  }
  return { v: new Float32Array(v), n: new Float32Array(n) };
}

export function createBoxes(canvas) {
  const gl = canvas.getContext('webgl2', { antialias: true, premultipliedAlpha: false });
  if (!gl) return null;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  const prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
  const U = {}; for (const k of ['uVP', 'uMode', 'uN', 'uC', 'uHalf', 'uClip', 'uCap', 'uEdge', 'uEye', 'uFog', 'uFogD']) U[k] = gl.getUniformLocation(prog, k);
  const geo = cube(), gb = (data) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); return b; };
  const vb = gb(geo.v), nb = gb(geo.n);

  /** A layer: a set of boxes drawn together. opts: { alpha: translucent, clip: cut by the section, cap: fill cuts,
   *  edge: outline width in metres (0 for none) }. `set(data, count)` replaces its boxes. */
  function layer(opts = {}) {
    const vao = gl.createVertexArray(), ib = gl.createBuffer(); let count = 0, cap = 0;
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, nb); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, ib);
    for (const [loc, size, off] of [[2, 3, 0], [3, 3, 12], [4, 4, 24]]) { gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 40, off); gl.vertexAttribDivisor(loc, 1); }
    gl.bindVertexArray(null);
    return {
      opts: { alpha: false, clip: true, cap: false, edge: 0, ...opts },
      set(data, n) { count = n; gl.bindBuffer(gl.ARRAY_BUFFER, ib); if (data.length > cap) { cap = data.length; gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW); } else gl.bufferSubData(gl.ARRAY_BUFFER, 0, data, 0, n * 10); },
      get count() { return count; }, vao,
    };
  }

  /** Draw the layers (solid ones first, then translucent) for a camera, an extent (scene radius) and a section. */
  function draw(cam, layers, ext, sec, bg = [0.027, 0.031, 0.047], edgeScale = 1) {
    const W = canvas.width, H = canvas.height;
    gl.viewport(0, 0, W, H); gl.clearColor(bg[0], bg[1], bg[2], 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(prog); gl.enable(gl.DEPTH_TEST);
    gl.uniformMatrix4fv(U.uVP, false, viewProj(cam, W, H, ext));
    const mode = !sec || sec.mode === 'off' ? 0 : sec.mode === 'plane' ? 1 : 2;
    gl.uniform1i(U.uMode, mode); gl.uniform3fv(U.uN, sec ? sec.n : [0, 0, 1]); gl.uniform1f(U.uC, sec ? sec.c : 0); gl.uniform1f(U.uHalf, sec ? sec.h : 0);
    gl.uniform3fv(U.uEye, frame(cam).eye); gl.uniform3fv(U.uFog, bg); gl.uniform1f(U.uFogD, cam.d + ext * 0.6);
    for (const pass of [false, true]) for (const L of layers) {
      if (L.opts.alpha !== pass || !L.count) continue;
      const capping = !pass && L.opts.cap && L.opts.clip && mode > 0;
      gl.uniform1i(U.uClip, L.opts.clip ? 1 : 0); gl.uniform1i(U.uCap, capping ? 1 : 0); gl.uniform1f(U.uEdge, L.opts.edge * edgeScale);
      if (capping) gl.disable(gl.CULL_FACE); else { gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK); }
      if (pass) { gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); } else { gl.disable(gl.BLEND); gl.depthMask(true); }
      gl.bindVertexArray(L.vao); gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, L.count);
    }
    gl.bindVertexArray(null); gl.depthMask(true); gl.disable(gl.BLEND);
  }
  return { gl, layer, draw };
}

/** A growable instance array: push boxes, then hand `data`/`n` to a layer. */
export function boxList() {
  let data = new Float32Array(1024), n = 0;
  return {
    clear() { n = 0; },
    /** a box from its corners lo, hi and a colour [r, g, b, a] in 0–1 */
    box(lo, hi, c) { this.cbox((lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2, (hi[0] - lo[0]) / 2, (hi[1] - lo[1]) / 2, (hi[2] - lo[2]) / 2, c); },
    cbox(x, y, z, hx, hy, hz, c) {
      if ((n + 1) * 10 > data.length) { const d = new Float32Array(data.length * 2); d.set(data); data = d; }
      const o = n * 10; data[o] = x; data[o + 1] = y; data[o + 2] = z; data[o + 3] = hx; data[o + 4] = hy; data[o + 5] = hz; data[o + 6] = c[0]; data[o + 7] = c[1]; data[o + 8] = c[2]; data[o + 9] = c[3] ?? 1; n++;
    },
    /** a beam from a to b, `w` across (a line the depth test understands) */
    beam(a, b, w, c) { const lo = [0, 1, 2].map((k) => Math.min(a[k], b[k]) - w / 2), hi = [0, 1, 2].map((k) => Math.max(a[k], b[k]) + w / 2); this.box(lo, hi, c); },
    get data() { return data; }, get n() { return n; },
  };
}
