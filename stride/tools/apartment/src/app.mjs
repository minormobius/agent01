import { create } from "./view.mjs";
import { obstacles, space, stops } from "./path.mjs";
const $ = (id) => document.getElementById(id);
const icons = {
  eye: "M2 12q10-16 20 0-10 16-20 0ZM15 12a3 3 0 1 0-6 0 3 3 0 1 0 6 0Z",
  info: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v6m0-10v.4",
  box: "M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5M12 12v10",
  scan: "M3 8V3h5m8 0h5v5M3 16v5h5m8 0h5v-5M7 8h.1m5 0h.1m5 0h.1M7 12h.1m5 0h.1m5 0h.1M7 16h.1m5 0h.1m5 0h.1",
  home: "M8 3H3v5m13-5h5v5M3 16v5h5m8 0h5v-5M12 7v10m-5-5h10",
  top: "M3 3h18v18H3zM3 13h7v8M15 3v6h6",
  plus: "M5 12h14m-7-7v14",
  minus: "M5 12h14",
  undo: "M4 4v6h6M4 10a8.3 8.3 0 1 1 1.9 8.3",
  replay: "M4 4v6h6M4 10a8.3 8.3 0 1 1 1.9 8.3",
  play: "M6 4v16l13-8z",
  pause: "M6 5h3v14H6zM15 5h3v14h-3z",
  route:
    "M8 6a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0ZM16 18a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0ZM8 6h8a3 3 0 0 1 0 6H8a3 3 0 0 0 0 6h8",
  tape: "M2 16 16 2l6 6L8 22zM6 12l3 3m1-7 2 2m2-6 3 3",
  swap: "M3 8h17l-4-4M21 16H4l4 4",
  down: "M6 9l6 6 6-6",
  close: "M6 6l12 12M6 18 18 6",
};
function icon(k) {
  return (
    '<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.9" fill="' +
    (["play", "pause"].includes(k) ? "currentColor" : "none") +
    '"><path d="' +
    icons[k] +
    '"/></svg>'
  );
}
document.querySelectorAll("i[data-i]").forEach((e) => (e.innerHTML = icon(e.dataset.i)));
let view,
  boxes,
  map,
  path,
  scan = false,
  tape = false,
  pins = [],
  start = "Kitchen",
  goal = "Window",
  custom,
  shift = 0,
  diam = 42,
  time = 0,
  run = false,
  stamp = 0,
  timer,
  lock;
const label = (id, val) => {
  $(id).textContent = val;
};
const value = (k) => (k === "Pin" ? custom : stops[k]);
function fill(id) {
  const r = $(id);
  r.style.setProperty("--fill", (100 * (+r.value - r.min)) / (r.max - r.min) + "%");
}
function note(text) {
  clearTimeout(timer);
  label("msg", text);
  $("msg").hidden = false;
  timer = setTimeout(() => ($("msg").hidden = true), 2400);
}
function pressed(attr, val) {
  document
    .querySelectorAll("[data-" + attr + "]")
    .forEach((b) => b.setAttribute("aria-pressed", String(b.dataset[attr] === val)));
}
function switches() {
  for (let id of ["from", "to"]) {
    const opts = [...Object.keys(stops)];
    if (custom) opts.push("Pin");
    $(id).replaceChildren(...opts.map((k) => new Option(k, k)));
    $(id).value = id === "from" ? start : goal;
  }
}
function sync() {
  $("play").disabled = !path || diam > path.limit;
  $("play").classList.toggle("warn", !path || diam > path.limit);
  $("time").disabled = $("play").disabled;
  $("replay").disabled = $("play").disabled;
  const k = $("play").disabled ? "Blocked" : run ? "Pause" : time >= 1 ? "Replay" : "Walk";
  if (k !== $("play").dataset.k) {
    $("play").dataset.k = k;
    $("play").innerHTML =
      (k === "Blocked"
        ? ""
        : "<i>" + icon(k.toLowerCase() === "walk" ? "play" : k.toLowerCase()) + "</i>") +
      "<span>" +
      k +
      "</span>";
  }
  $("time").value = time * 1000;
  fill("time");
  label("clock", (((path?.length || 0) * time) / 0.55).toFixed(1) + " s");
  view.update(time);
}
function stop(reset = true) {
  run = false;
  if (reset) time = 0;
  sync();
}
function show() {
  const ok = path && diam <= path.limit;
  $("ride").disabled = !path;
  label("limit", path ? path.limit + " cm" : "—");
  label("length", path ? path.length.toFixed(2) + " m" : "—");
  label("pass", ok ? "Clear" : "Blocked");
  $("pass").classList.toggle("warn", !ok);
  $("fit").hidden = ok || !path || path.limit < 32;
  label("fit", "Try " + path?.limit + " cm");
  label(
    "hintTitle",
    ok ? (scan ? "The original layout" : "Try moving the coffee table") : "Too wide for this path",
  );
  label(
    "hint",
    ok
      ? scan
        ? "Lower the slice to look under the furniture. The route uses the original object boxes."
        : "Slide it toward the chairs. The path can switch sides. Tap open floor to choose a new destination."
      : "The orange line shows the path for a smaller footprint. Narrow the travel width, move the table or change the destination.",
  );
  if (!path) {
    label("hintTitle", "No path to this point");
    label("hint", "Choose another point on open floor, or reset the route.");
  }
  label("diamOut", diam + " cm");
  label(
    "shiftOut",
    !shift ? "As scanned" : Math.abs(shift) + " cm " + (shift < 0 ? "sofa" : "chairs"),
  );
  label("cutOut", +$("cut").value === 221 ? "Full height" : $("cut").value + " cm");
  for (let id of ["diam", "shift", "cut"]) fill(id);
  view.journey(path, diam);
  stop();
}
function make() {
  const off = scan ? 0 : shift / 100;
  view.setMap(scan, off, +$("cut").value / 100);
  map = space(obstacles(boxes, off));
  path = map.plan(value(start), value(goal));
  show();
}
function updateMap(s) {
  const retained = shift === 0 && scan !== s ? time : 0;
  scan = s;
  pressed("map", s ? "scan" : "model");
  $("tableSetting").hidden = s;
  $("cutSetting").hidden = !s;
  $("scale").hidden = false;
  if (scan && shift) note("Scan shows the original table position");
  make();
  if (retained && path) {
    time = retained;
    sync();
  }
}
function readings() {
  const cm = (x) => Math.round(100 * x) + " cm";
  const p = pins.length === 2 ? pins[0].clone().sub(pins[1]) : null;
  label(
    "measureTitle",
    ["Pick the first point", "Pick the second point", "Measured span"][pins.length],
  );
  label("flat", p ? cm(Math.hypot(p.x, p.y)) : "—");
  label("total", p ? cm(p.length()) : "—");
  label("high", p ? cm(Math.abs(p.z)) : "—");
  label(
    "advice",
    p
      ? "Tap again to start a new measurement."
      : "Tap two visible surfaces. Drag to orbit and pinch to zoom.",
  );
  $("undo").disabled = $("clear").disabled = !pins.length;
  view.tape(pins);
}
function tool(m) {
  tape = m;
  pressed("tool", m ? "measure" : "route");
  $("viewer").classList.toggle("tape", m);
  $("route").hidden = $("player").hidden = m;
  $("measure").hidden = !m;
  stop();
  view.tool(tape);
  readings();
}
function tap(p) {
  if (!p) {
    note("Pick a visible surface");
    return;
  }
  if (tape) {
    if (pins.length === 2) pins = [];
    pins.push(p);
    readings();
    return;
  }
  if (start === "Pin") {
    note("Swap endpoints to move the pin");
    return;
  }
  const t = [Math.round(p.x * 50) / 50, Math.round(p.y * 50) / 50];
  if (map.radius(...t) < 0.16) {
    note("Tap open floor away from furniture");
    return;
  }
  const r = map.plan(value(start), t);
  if (!r) {
    note("Choose a different floor point");
    return;
  }
  custom = t;
  goal = "Pin";
  switches();
  path = r;
  show();
}
function swap() {
  [start, goal] = [goal, start];
  switches();
  make();
}
function animate(t) {
  if (run) {
    time = Math.min(
      1,
      time + (Math.max(0, Math.min(0.18, (t - stamp) / 1000)) * 0.55) / path.length,
    );
    if (time >= 1) run = false;
    sync();
  }
  stamp = t;
  view.render();
  requestAnimationFrame(animate);
}
function reset() {
  time = 0;
  start = "Kitchen";
  goal = "Window";
  pins = [];
  shift = 0;
  diam = 42;
  custom = null;
  $("shift").value = 0;
  $("diam").value = 42;
  $("cut").value = 221;
  switches();
  updateMap(false);
  tool(false);
  view.home();
}
async function init() {
  $("about").onclick = () => {
    $("method").showModal();
    if (run) stop(false);
  };
  $("close").onclick = () => $("method").close();
  boxes = await (await fetch("assets/objects.json")).json();
  view = create(boxes, tap);
  view.scanReady.catch(() => {
    note("Scan could not load. Reload to retry.");
    document.querySelector('[data-map="scan"]').disabled = true;
  });
  switches();
  make();
  tool(false);
  requestAnimationFrame(animate);
  for (let b of document.querySelectorAll("[data-map]"))
    b.onclick = () => {
      if (scan !== (b.dataset.map === "scan")) updateMap(!scan);
    };
  for (let b of document.querySelectorAll("[data-tool]"))
    b.onclick = () => tool(b.dataset.tool === "measure");
  $("swap").onclick = swap;
  $("from").onchange = (e) => {
    if (e.target.value === goal) return swap();
    start = e.target.value;
    make();
  };
  $("to").onchange = (e) => {
    if (e.target.value === start) return swap();
    goal = e.target.value;
    make();
  };
  $("shift").oninput = (e) => {
    shift = +e.target.value;
    fill("shift");
    if (!lock)
      lock = requestAnimationFrame(() => {
        lock = 0;
        make();
      });
  };
  $("cut").oninput = (e) => {
    view.setMap(true, 0, +e.target.value / 100);
    fill("cut");
    label("cutOut", +e.target.value === 221 ? "Full height" : e.target.value + " cm");
  };
  $("diam").oninput = (e) => {
    diam = +e.target.value;
    show();
  };
  $("fit").onclick = () => {
    diam = Math.min(90, path.limit);
    $("diam").value = diam;
    show();
  };
  $("in").onclick = () => view.zoom(1.3);
  $("out").onclick = () => view.zoom(1 / 1.3);
  $("ride").onclick = () => {
    view.toggleRide();
    if ($("viewer").classList.contains("riding")) note("Drag to look around");
  };
  $("plan").onclick = () => view.top();
  $("home").onclick = () => view.home();
  $("play").onclick = () => {
    if (time >= 1) time = 0;
    run = !run;
    stamp = performance.now();
    sync();
  };
  $("time").oninput = (e) => {
    time = e.target.value / 1000;
    stop(false);
  };
  $("replay").onclick = () => stop();
  $("reset").onclick = reset;
  $("clear").onclick = () => {
    pins = [];
    readings();
  };
  $("undo").onclick = () => {
    pins.pop();
    readings();
  };
  await view.botReady;
  $("loader").hidden = true;
}
init().catch((e) => {
  console.error(e);
  label("loader", "The 3D view needs WebGL 2. Please reload in a current browser.");
});
