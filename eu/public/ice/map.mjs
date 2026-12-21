const tau = 2 * Math.PI;
const ramp = ['#1e465d', '#285974', '#32738c', '#4195a6', '#5eb2bc', '#80c6ca', '#a8dbd6', '#dfede3'];
function arrow(c, x, y, u, v, selected) {
  const len = Math.hypot(u, v);
  if (len < 0.35) return;
  c.save();
  c.translate(x, y);
  c.rotate(Math.atan2(v, u));
  const tip = Math.min(0.96, len * 0.48);
  c.strokeStyle = '#071720b0';
  c.lineWidth = 0.53;
  c.beginPath();
  c.moveTo(0, 0);
  c.lineTo(len, 0);
  c.stroke();
  c.lineWidth = selected ? 0.3 : 0.18;
  c.strokeStyle = c.fillStyle = selected ? '#fff6bc' : '#ffa272';
  c.beginPath();
  c.moveTo(0, 0);
  c.lineTo(len, 0);
  c.stroke();
  c.beginPath();
  c.moveTo(len + 0.25, 0);
  c.lineTo(len - tip, tip * 0.6);
  c.lineTo(len - tip, -tip * 0.6);
  c.fill();
  c.restore();
}
export function map(canvas, result, fraction, selected, layer = 'distance') {
  const c = canvas.getContext('2d'),
    w = canvas.width;
  const ice = result.plates;
  c.setTransform(w / 110, 0, 0, w / 110, w / 2, w / 2);
  c.fillStyle = '#071925';
  c.fillRect(-55, -55, 110, 110);
  c.lineWidth = 0.1;
  c.strokeStyle = '#90bfdb32';
  c.beginPath();
  for (let z = -50; z <= 50; z += 10) {
    c.moveTo(z, -50);
    c.lineTo(z, 50);
    c.moveTo(-50, z);
    c.lineTo(50, z);
  }
  c.stroke();
  let seed = 42;
  function rand() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const centers = [];
  for (let i = 0; i < ice.length; i++) {
    const b = ice[i],
      m = result.motions[i],
      r = result.blocks[i].r;
    const x = b.x - (1 - fraction) * b.dx,
      y = -b.y + (1 - fraction) * b.dy;
    centers.push([x, y]);
    const color = layer !== 'rotation' ? Math.min(1, m.distance / 5) : Math.min(1, Math.abs(m.rotation) / 35);
    c.save();
    c.translate(x, y);
    c.rotate(-b.turn * fraction);
    const outline = new Path2D();
    const n = 6 + Math.round(rand() * 3);
    for (let k = 0; k < n; k++) {
      const a = ((k + 0.42 * rand()) * tau) / n,
        radius = (0.74 + 0.53 * rand()) * r;
      outline.lineTo(radius * Math.cos(a), radius * Math.sin(a));
    }
    outline.closePath();
    c.fillStyle = ramp[Math.floor(color * (ramp.length - 1))];
    c.fill(outline);
    c.strokeStyle = i === selected ? '#ff8e59' : '#97e2e997';
    c.lineWidth = i === selected ? 0.47 : 0.1;
    c.stroke(outline);
    c.clip(outline);
    c.rotate(-1.21 + rand() * 0.2);
    for (let j = -6; j < 6; j += 0.24 + 0.46 * rand()) {
      c.fillStyle = rand() > 0.5 ? '#08243f38' : '#a6fcff30';
      c.fillRect(-5, j, 10, 0.07 + 0.2 * rand());
    }
    c.fillStyle = '#e4ffffc0';
    c.fillRect(-5, -0.12, 10, 0.17);
    c.restore();
  }
  if (layer === 'region') {
    c.save();
    c.lineWidth = 0.3;
    c.strokeStyle = '#ecffffdd';
    c.setLineDash([1.2, 0.9]);
    for (const r of [25, 40]) {
      c.beginPath();
      c.arc(0, 0, r, 0, tau);
      c.stroke();
    }
    c.restore();
  }
  for (let i = 0; i < ice.length; i++) {
    const b = ice[i],
      [x, y] = centers[i];
    if (layer === 'distance') arrow(c, x - b.dx * fraction, y + b.dy * fraction, b.dx, b.dy, i === selected);
    else if (layer === 'region') {
      const len = Math.hypot(b.dx, b.dy);
      if (len >= 0.5) arrow(c, x, y, (3.8 * b.dx) / len, (-3.8 * b.dy) / len, i === selected);
    } else {
      c.save();
      c.translate(x, y);
      c.strokeStyle = b.turn < 0 ? '#ff9361' : '#ffedaa';
      c.lineWidth = 0.24;
      c.beginPath();
      c.moveTo(0, 0);
      c.arc(0, 0, 2.45, -1.21, -1.21 - b.turn, b.turn > 0);
      c.stroke();
      c.restore();
    }
  }
  if (selected >= 0) {
    const [x, y] = centers[selected];
    c.beginPath();
    c.arc(x, y, 4.6, 0, tau);
    c.lineWidth = 0.28;
    c.strokeStyle = '#ff9867';
    c.stroke();
  }
  return centers;
}
