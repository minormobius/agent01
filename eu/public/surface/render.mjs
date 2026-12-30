import { buildRig } from './rig.mjs';
import { rad } from './world.mjs';

// IAU nominal solar radius and astronomical unit in km. Use the same
// representative distance as the frost model's equinox irradiance.
export const solarRadius = Math.asin(695700 / (5.2 * 149597870.7));

const skyVertex = `#version 300 es
out vec2 v;
void main(){
 v=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2))*2.-1.;
 gl_Position=vec4(v,1.,1.);
}`;

const depthVertex = `#version 300 es
layout(location=0) in vec3 pos;
uniform vec3 lightCenter;
uniform mat3 light;
uniform float radius;
void main(){
 vec3 p=(pos-lightCenter)*light;
 gl_Position=vec4(p.xy/radius,-p.z/4096.,1.);
}`;

export function basis(az, el) {
  const a = az * rad,
    b = el * rad,
    s = Math.sin(a),
    c = Math.cos(a),
    u = Math.sin(b),
    v = Math.cos(b);
  return [c, 0, s, -s * u, v, c * u, s * v, u, -c * v];
}
// Half spaces in world coordinates. For a perspective view the bounds
// widen with depth. Sunlight uses a separate parallel, square projection.
export function planes(axes, origin, lens, radius = 0) {
  const result = [];
  for (let i = 0; i < 2; i++)
    for (const sign of [-1, 1]) {
      const normal = [0, 1, 2].map((k) => axes[3 * i + k] * sign + (radius ? 0 : axes[6 + k] * lens[i]));
      const offset = radius - normal.reduce((s, n, k) => s + n * origin[k], 0);
      result.push([...normal, offset]);
    }
  return result;
}
// Reject a tile only when its most favourable corner is outside one
// plane. Pack the surviving index ranges into one draw, also on phones
// without WEBGL_multi_draw. The vertex buffer stays resident during turns.
export function selectTiles(tiles, indices, bounds, visible) {
  let count = 0;
  next: for (let i = 0; i < tiles.length; i += 8) {
    for (const p of bounds) {
      const x = tiles[i + (p[0] < 0 ? 2 : 5)],
        y = tiles[i + (p[1] < 0 ? 3 : 6)],
        z = tiles[i + (p[2] < 0 ? 4 : 7)];
      if (p[0] * x + p[1] * y + p[2] * z + p[3] < -0.05) continue next;
    }
    visible.set(indices.subarray(tiles[i], tiles[i + 1]), count);
    count += tiles[i + 1] - tiles[i];
  }
  return count;
}
const shader = async (file) => {
  const r = await fetch(new URL(file, import.meta.url));
  if (!r.ok) throw Error('Missing shader: ' + file);
  return r.text();
};
export async function createRenderer(canvas, orbit, driving = false) {
  const gl = canvas.getContext('webgl2', {
    alpha: false,
    antialias: !driving,
    powerPreference: 'high-performance',
  });
  if (!gl)
    throw Error(
      'WebGL 2 is required to draw the surface. Enable hardware acceleration or open on another device.',
    );
  function program(v, f) {
    const p = gl.createProgram();
    for (const [type, src] of [
      [gl.VERTEX_SHADER, v],
      [gl.FRAGMENT_SHADER, f],
    ]) {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(sh));
      gl.attachShader(p, sh);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p));
    const uniforms = new Map();
    return (params) => {
      gl.useProgram(p);
      for (const key in params) {
        if (!uniforms.has(key)) uniforms.set(key, gl.getUniformLocation(p, key));
        const addr = uniforms.get(key),
          value = params[key];
        if (typeof value === 'number') gl.uniform1f(addr, value);
        else if (value.length === 9) gl.uniformMatrix3fv(addr, false, value);
        else if (value.length === 1) gl.uniform1i(addr, value[0]);
        else gl['uniform' + value.length + 'fv'](addr, value);
      }
    };
  }
  function texture(unit) {
    const tex = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, tex);
  }
  async function photo(unit, url) {
    const img = new Image();
    img.src = url;
    await img.decode();
    let source = img;
    const max = Math.min(4096, gl.getParameter(gl.MAX_TEXTURE_SIZE));
    if (Math.max(img.width, img.height) > max) {
      const ratio = max / Math.max(img.width, img.height);
      source = await createImageBitmap(img, {
        resizeWidth: Math.floor(img.width * ratio),
        resizeHeight: Math.floor(img.height * ratio),
      });
    }
    texture(unit);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.generateMipmap(gl.TEXTURE_2D);
    const ext = gl.getExtension('EXT_texture_filter_anisotropic');
    if (ext && !driving && unit < 3) gl.texParameterf(gl.TEXTURE_2D, ext.TEXTURE_MAX_ANISOTROPY_EXT, 4);
  }
  const [vert, frag, skyFrag] = await Promise.all([
    shader('ground.vert'),
    shader('shade.frag'),
    shader('sky.frag'),
    photo(0, 'slab.jpg'),
    photo(1, 'veins.jpg'),
    photo(2, 'frost.jpg'),
    photo(3, 'jupiter.jpg'),
    photo(4, orbit.url),
  ]);
  const ground = program(vert, frag),
    sky = program(skyVertex, skyFrag);
  const depth = program(depthVertex, '#version 300 es\nprecision highp float;void main(){}');
  const rig = driving ? buildRig(gl, program) : null;
  const size = driving || innerWidth < 720 ? 1024 : 2048;
  function shadowTexture(unit, size) {
    const fb = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    texture(unit);
    const tex = gl.getParameter(gl.TEXTURE_BINDING_2D);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.DEPTH_COMPONENT24,
      size,
      size,
      0,
      gl.DEPTH_COMPONENT,
      gl.UNSIGNED_INT,
      null,
    );
    for (const [name, val] of [
      ['MIN_FILTER', 'LINEAR'],
      ['MAG_FILTER', 'LINEAR'],
      ['WRAP_S', 'CLAMP_TO_EDGE'],
      ['WRAP_T', 'CLAMP_TO_EDGE'],
      ['COMPARE_MODE', 'COMPARE_REF_TO_TEXTURE'],
      ['COMPARE_FUNC', 'LEQUAL'],
    ]) {
      gl.texParameteri(gl.TEXTURE_2D, gl['TEXTURE_' + name], gl[val]);
    }
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, tex, 0);
    gl.drawBuffers([gl.NONE]);
    gl.readBuffer(gl.NONE);
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE)
      throw Error('Shadow buffer unavailable');
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return fb;
  }
  const nearSize = driving ? 512 : size;
  const shadows = [shadowTexture(5, nearSize), shadowTexture(6, size)];
  texture(7);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  let skinGrid;
  function setSkin(colors = new Uint8Array(4), span = 1, x = 0, z = 0, spacing = 1) {
    gl.activeTexture(gl.TEXTURE7);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, span, span, 0, gl.RGBA, gl.UNSIGNED_BYTE, colors);
    skinGrid = [x, z, 1 / (spacing * span), span > 1 ? 1 : 0];
  }
  setSkin();
  const vertexBuffer = gl.createBuffer(),
    indexBuffer = gl.createBuffer(),
    pieceBuffer = gl.createBuffer();
  function vertices(buffer) {
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    const surface = buffer === vertexBuffer;
    if (surface) {
      gl.enableVertexAttribArray(3);
      gl.vertexAttribPointer(3, 2, gl.FLOAT, false, 40, 32);
    } else {
      gl.disableVertexAttribArray(3);
      gl.vertexAttrib2f(3, 0, 0);
    }
    for (let k = 0; k < 3; k++) {
      gl.enableVertexAttribArray(k);
      gl.vertexAttribPointer(k, k === 2 ? 2 : 3, gl.FLOAT, false, surface ? 40 : 32, k * 12);
    }
  }
  let n = 0,
    pieces = 0,
    needsDepth = true,
    lightCenter,
    farCenter,
    tiles,
    source,
    visible,
    light,
    lastSun;
  function draw(bounds) {
    vertices(vertexBuffer);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
    if (driving) {
      const count = selectTiles(tiles, source, bounds, visible);
      if (count) {
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, visible, gl.STREAM_DRAW, 0, count);
        gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0);
      }
      return;
    }
    gl.drawElements(gl.TRIANGLES, n, gl.UNSIGNED_INT, 0);
    vertices(pieceBuffer);
    gl.drawArrays(gl.TRIANGLES, 0, pieces);
  }
  function update({ vertex, indices, tiles: patches, pieces: blocks, cx, cz, reset }, y) {
    gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, vertex, gl.STATIC_DRAW);
    if (driving) {
      tiles = patches;
      source = indices;
      if (!visible || visible.length < indices.length) visible = new Uint16Array(indices.length);
      if (reset) farCenter = null;
    } else {
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, pieceBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, blocks, gl.STATIC_DRAW);
    }
    n = indices.length;
    pieces = blocks.length / 8;
    lightCenter = [cx, y, cz];
    needsDepth = true;
  }
  let movingPixels = 620000,
    wasMoving = false,
    frames = 0;
  function render(state, eye, moving, dt) {
    if (!n) return;
    const { heading, pitch, fov, sunEl, sunAz } = state;
    const ratio = canvas.clientWidth / canvas.clientHeight;
    // Spend fewer fragments while panning on slower devices. Render a
    // fresh full-resolution frame once movement stops.
    if (driving && moving && wasMoving && dt > 0.085) {
      movingPixels = Math.max(148000, movingPixels * 0.6);
    } else if (moving && wasMoving && ++frames % 8 === 0) {
      if (dt > 0.052) movingPixels = Math.max(driving ? 148000 : 195000, movingPixels * 0.65);
      else if (dt < 0.023) movingPixels = Math.min(900000, movingPixels * 1.25);
    }
    wasMoving = moving;
    const dpr = Math.min(
      Math.max(window.devicePixelRatio || 1, driving && !moving ? 1.25 : 1),
      Math.sqrt((moving ? movingPixels : 2450000) / (canvas.clientWidth * canvas.clientHeight)),
    );
    const w = Math.round(canvas.clientWidth * dpr),
      h = Math.round(canvas.clientHeight * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    const camera = basis(heading, pitch),
      lens = projection(ratio, fov);
    gl.enable(gl.DEPTH_TEST);
    const changed = lastSun !== sunAz + sunEl * 1000;
    if (needsDepth || changed) {
      light = basis(sunAz, sunEl);
      lastSun = sunAz + sunEl * 1000;

      gl.enable(gl.POLYGON_OFFSET_FILL);
      gl.polygonOffset(1.35, 2);
      shadows.forEach((fb, i) => {
        // The broad shadow field moves slowly. Reuse it across nearby
        // mesh shifts, but invalidate on a world reset or sun movement.
        if (
          i &&
          driving &&
          !changed &&
          farCenter &&
          Math.hypot(...lightCenter.map((v, k) => v - farCenter[k])) < 165
        )
          return;
        if (i) farCenter = lightCenter;
        const radius = i ? 1650 : 55;
        const span = i ? size : nearSize;
        gl.viewport(0, 0, span, span);
        gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
        gl.clear(gl.DEPTH_BUFFER_BIT);
        depth({ light, lightCenter, radius });
        draw(driving && planes(light, lightCenter, null, radius));
      });
      gl.disable(gl.POLYGON_OFFSET_FILL);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      needsDepth = false;
    }
    gl.viewport(0, 0, w, h);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    const sun = light.slice(6);
    ground({
      camera,
      lens,
      eye,
      sun,
      light,
      lightCenter,
      farCenter,
      skinGrid,
      skinMap: [7],
      beam: state.beam,
      nearDepth: [5],
      farDepth: [6],
      slab: [0],
      veins: [1],
      frost: [2],
      orbit: [4],
      photoUV: orbit.uv,
      uvOffset: state.uvOffset,
      screen: [w, h],
      rigPos: state.rig
        ? [state.pos[0], state.pos[2], state.rig.heading * rad, state.rig.clearance]
        : [0, 0, 0, -1],
      traverse: Number(driving && moving),
      grain: 0.022,
    });
    draw(driving && planes(camera, eye, lens));
    // Let the ice depth reject hidden sky fragments before shading.
    gl.depthFunc(gl.LEQUAL);
    sky({
      camera,
      lens,
      sun,
      sunRadius: solarRadius,
      beam: state.beam,
      clouds: [3],
      axis: state.sky.axis,
      jupiter: state.sky.jupiter,
    });
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.depthFunc(gl.LESS);
    if (state.rig && !state.hood) rig(state.rig, state.pos, eye, camera, lens, sun, state.beam);
  }
  return { update, render, setSkin };
}
export function projection(ratio, fov) {
  const t = Math.tan((rad * fov) / 2);
  return [t * Math.max(1, ratio / 1.55), t / Math.min(1.55, ratio)];
}
export function direction(state, canvas, clientX, clientY) {
  const r = canvas.getBoundingClientRect(),
    lens = projection(r.width / r.height, state.fov);
  const x = ((2 * (clientX - r.left)) / r.width - 1) * lens[0],
    y = (1 - (2 * (clientY - r.top)) / r.height) * lens[1];
  const basis0 = basis(state.heading, state.pitch);
  return [0, 1, 2].map((i) => basis0[i] * x + basis0[i + 3] * y + basis0[i + 6]);
}
