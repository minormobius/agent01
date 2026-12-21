import load from "../vendor/mujoco.js";
import { Workbench, clamp, tip, base, step } from "./sim.mjs";
import { studio } from "./studio.mjs";
const $ = (id) => document.getElementById(id),
  $$$ = (q) => [...document.querySelectorAll(q)];
const label = (id, t) => ($(id).textContent = t);
const shapes = {
  teach: "M6 3h12v18l-6-4-6 4zM9 9h6m-3-3v6",
  pause: "M8 5v14M16 5v14",
  play: "M6 4l13 8-13 8Z",
  reset: "M3 11a9 9 0 1 1 2 7M3 4v7h7",
  save: "M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4",
  info: "M12 11v6m0-11v1M3 12a9 9 0 1 1 18 0 9 9 0 1 1-18 0",
  close: "M5 5l14 14M5 19 19 5",
  joints:
    "M4 7h3m4 0h9M4 17h9m4 0h3M7 7a2 2 0 1 0 4 0 2 2 0 1 0-4 0m6 10a2 2 0 1 0 4 0 2 2 0 1 0-4 0",
  move: "M2 12h20M12 2v20M5 9l-3 3 3 3m14-6 3 3-3 3M9 5l3-3 3 3M9 19l3 3 3-3",
  test: "M3 19h18M6 15v-4m6 4V4m6 11V8",
};
const icon = (k) =>
  '<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="' +
  (k === "pause" ? 4 : 1.9) +
  '" fill="' +
  (k === "play" ? "currentColor" : "none") +
  '"><path d="' +
  shapes[k] +
  '"/></svg>';
$$$("i[data-icon]").forEach((i) => (i.innerHTML = icon(i.dataset.icon)));
$("info").onclick = () => $("notes").showModal();
$("close").onclick = () => $("notes").close();
$("notes").onclick = (e) => {
  if (e.target === $("notes") && e.clientX < $("notes").getBoundingClientRect().left)
    $("notes").close();
};
const get = async (p) => {
  const r = await fetch("./assets/" + p);
  if (!r.ok) throw Error(p);
  return r;
};
let bench,
  view,
  side = "right",
  tab = "move",
  group = "Arm",
  camera = "Orbit",
  slow = false,
  paused = false,
  done = "",
  last = 0,
  credit = 0,
  redraw = true,
  marker = 0,
  rows = [],
  records = [];
const fmt = (x, p = 1) => x.toFixed(p),
  mm = (x) => fmt(x) + " mm",
  names = [
    "Shoulder pitch",
    "Shoulder roll",
    "Shoulder yaw",
    "Elbow",
    "Wrist roll",
    "Wrist pitch",
    "Wrist yaw",
    "Thumb base",
    "Thumb pivot",
    "Thumb tip",
    "Middle base",
    "Middle tip",
    "Index base",
    "Index tip",
  ];
function mark(attr, value) {
  $$$("[data-" + attr + "]").forEach((b) =>
    b.setAttribute("aria-pressed", String(b.dataset[attr] === value)),
  );
}
function pause(p) {
  paused = p;
  redraw = true;
  label("state", p ? "Paused" : "Live");
  let b = $("pause");
  b.innerHTML = icon(p ? "play" : "pause");
  b.title = p ? "Resume" : "Pause";
  b.setAttribute("aria-label", b.title);
}
function select(s) {
  side = s;
  mark("side", s);
  redraw = true;
  $("run").innerHTML = icon("play") + (side === "right" ? "Press plunger" : "Sweep block");
  if (camera === "Hand") view.setView(camera, s);
  buildJoints();
  syncHeight();
}
function syncHeight() {
  const z = Math.round(1000 * bench.targets[side][2] + 45);
  $("z").value = z;
  label("height", z + " mm");
}
function buildJoints() {
  const offset = base[side],
    dest = $("angles");
  rows = [];
  dest.replaceChildren();
  const ids = {
    Arm: [0, 1, 2, 3],
    Wrist: [4, 5, 6],
    Hand: [7, 8, 9, 10, 11, 12, 13],
    Waist: [0, 1, 2],
  }[group];
  for (let id of ids) {
    const waist = group === "Waist",
      name = waist ? ["Twist", "Lean", "Bend"][id] : names[id];
    const i = waist ? id : offset + id,
      [lo, hi] = bench.joints[i].range;
    const l = document.createElement("label");
    l.className = "line";
    l.innerHTML =
      "<span>" +
      name +
      '</span><output></output><input type="range" step="1" aria-label="' +
      name +
      '"><span class="motor"><b></b></span>';
    let input = l.querySelector("input");
    input.min = Math.ceil((lo * 180) / Math.PI);
    input.max = Math.floor((hi * 180) / Math.PI);
    input.oninput = () => {
      manual();
      bench.setJoint(i, (+input.value * Math.PI) / 180);
      syncHeight();
    };
    dest.append(l);
    rows.push({ i, input, out: l.querySelector("output"), bar: l.querySelector("b") });
  }
}
function manual() {
  if (bench.cycle) {
    bench.cycle = null;
    buildLocks();
  }
  if (done) {
    done = "";
    bench.trace = [];
    bench.peak = bench.travel;
    bench.distance = Math.hypot(bench.block[0] - 0.415, bench.block[1] - 0.175) * 1000;
  }
  pause(false);
  marker = performance.now() + 1900;
  redraw = true;
}
function buildLocks() {
  list();
  $("tempo").disabled = !!bench.cycle;
  for (let id of ["off", "depth", "k", "default", "miss"]) $(id).disabled = !!bench.cycle;
  $("trial").innerHTML =
    icon(bench.cycle ? "reset" : "play") + (bench.cycle ? "Stop trial" : "Run press");
}
function run(which) {
  marker = 0;
  noticeUntil = 0;
  done = "";
  select(which === "press" ? "right" : "left");
  pause(false);
  bench.start(which);
  buildLocks();
  syncHeight();
  redraw = true;
}
function reset() {
  bench.reset();
  done = "";
  marker = 0;
  pause(false);
  syncHeight();
  buildLocks();
}
const storeKey = "stride.bench.v1";
let poses = [],
  noticeUntil = 0,
  notice = "";
function notify(msg) {
  noticeUntil = performance.now() + 1600;
  notice = msg;
  redraw = true;
}
function save() {
  try {
    localStorage.setItem(storeKey, JSON.stringify(poses));
    return true;
  } catch {
    return false;
  }
}
function list() {
  $("poses").replaceChildren();
  $("playSeq").disabled = $("export").disabled = !poses.length;
  $("playSeq").textContent = bench.cycle ? "Stop motion" : "Play sequence";
  $("savePose").setAttribute("title", "Save pose (" + poses.length + "/32)");
  $("add").disabled = $("savePose").disabled = poses.length >= 32 || !!bench.cycle;
  if (!poses.length) label("poses", "No poses yet.");
  poses.forEach((angles, i) => {
    const row = document.createElement("div");
    row.className = "row";
    const btn = (t, f, name) => {
      const el = document.createElement("button");
      el.textContent = t;
      el.onclick = f;
      el.disabled = !!bench.cycle;
      el.setAttribute("aria-label", name + " pose " + (i + 1));
      row.append(el);
      return el;
    };
    btn(
      "Pose " + (i + 1),
      () => {
        manual();
        bench.pose(angles);
        syncHeight();
      },
      "Recall",
    );
    const up = btn(
      "↑",
      () => {
        [poses[i], poses[i - 1]] = [poses[i - 1], poses[i]];
        save();
        list();
      },
      "Raise",
    );
    up.disabled ||= i === 0;
    btn(
      "×",
      () => {
        poses.splice(i, 1);
        save();
        list();
      },
      "Remove",
    );
    $("poses").append(row);
  });
}
function initTeach() {
  try {
    const p = JSON.parse(localStorage.getItem(storeKey) || "[]");
    if (
      Array.isArray(p) &&
      p.length <= 32 &&
      p.every(
        (a) =>
          Array.isArray(a) &&
          a.length === 31 &&
          a.every(
            (v, i) =>
              Number.isFinite(v) && v >= bench.joints[i].range[0] && v <= bench.joints[i].range[1],
          ),
      )
    )
      poses = p;
  } catch {}
  $("savePose").onclick = $("add").onclick = () => {
    if (poses.length >= 32 || bench.cycle) return;
    poses.push(Array.from(bench.goal));
    notify("Pose " + poses.length + (save() ? " saved" : " saved for this tab"));
    list();
  };
  $("playSeq").onclick = () => {
    if (bench.cycle) {
      reset();
      return;
    }
    marker = 0;
    noticeUntil = 0;
    done = "";
    pause(false);
    bench.sequence(poses, +$("tempo").value);
    buildLocks();
  };
  $("tempo").oninput = () => label("tempoOut", fmt(+$("tempo").value) + " s");
  $("export").onclick = () => {
    const content = JSON.stringify(
      {
        model: "Stride fixed G1 v1",
        units: "rad",
        secondsPerMove: +$("tempo").value,
        joints: bench.joints.map((j) => j.name),
        poses,
      },
      null,
      2,
    );
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([content], { type: "application/json" }));
    a.download = "stride-poses.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
  };
  list();
}
function init() {
  $("pause").onclick = () => pause(!paused);
  $("speed").onclick = () => {
    slow = !slow;
    $("speed").setAttribute("aria-pressed", slow);
  };
  $("reset").onclick = reset;
  $("run").onclick = () => run(side === "right" ? "press" : "sweep");
  $("trial").onclick = () => {
    if (bench.cycle) reset();
    else run("press");
  };
  $("default").onclick = () => {
    for (let k of ["off", "depth", "k"]) $(k).value = $(k).defaultValue;
    settings();
  };
  $("miss").onclick = () => {
    $("off").value = 45;
    settings();
    run("press");
  };
  function settings() {
    bench.offset = +$("off").value;
    bench.depth = +$("depth").value;
    bench.k = +$("k").value;
    label("offOut", bench.offset + " mm");
    label("depthOut", bench.depth + " mm");
    label("kOut", bench.k + " N/m");
    reset();
  }
  for (let id of ["off", "depth", "k"]) $(id).oninput = settings;
  $$$("[data-tab]").forEach(
    (b) =>
      (b.onclick = () => {
        tab = b.dataset.tab;
        mark("tab", tab);
        for (let id of ["move", "joints", "test", "teach"]) $(id).hidden = tab !== id;
        $("select").hidden = tab === "test" || tab === "teach";
        $("sheet").scrollTop = 0;
        if (tab === "test" && !bench.cycle) select("right");
        redraw = true;
      }),
  );
  $$$("[data-side]").forEach((b) => (b.onclick = () => select(b.dataset.side)));
  $$$("[data-view]").forEach(
    (b) =>
      (b.onclick = () => {
        camera = b.dataset.view;
        mark("view", camera);
        view.setView(camera, side);
      }),
  );
  $$$("[data-j]").forEach(
    (b) =>
      (b.onclick = () => {
        group = b.dataset.j;
        mark("j", group);
        buildJoints();
        redraw = true;
      }),
  );
  $("z").oninput = () => {
    manual();
    const [x, y] = bench.targets[side];
    bench.reach(side, [x, y, +$("z").value * 0.001 - 0.045]);
    syncHeight();
  };
  const pad = $("plane");
  const aim = (x, y) => {
    manual();
    bench.reach(side, [clamp(x, 0.18, 0.59), clamp(y, -0.39, 0.39), bench.targets[side][2]]);
  };
  function point(e) {
    const r = pad.getBoundingClientRect();
    aim(
      0.18 + (0.41 * (e.clientY - r.top)) / r.height,
      -0.39 + (0.78 * (e.clientX - r.left)) / r.width,
    );
  }
  pad.onpointerdown = (e) => {
    pad.setPointerCapture(e.pointerId);
    point(e);
  };
  pad.onpointermove = (e) => {
    if (pad.hasPointerCapture(e.pointerId)) point(e);
  };
  pad.onkeydown = (e) => {
    const [x, y] = bench.targets[side],
      a = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowDown: [1, 0], ArrowUp: [-1, 0] }[e.key];
    if (a) {
      e.preventDefault();
      let d = e.shiftKey ? 0.01 : 0.001;
      aim(x + d * a[0], y + d * a[1]);
    }
  };
  $("csv").onclick = () => {
    const columns =
      "time_s,travel_mm,spring_N,work_J,peak_block_shift_mm,peak_joint_fraction,right_x_m,right_y_m,right_z_m,left_x_m,left_y_m,left_z_m,block_x_m,block_y_m,block_z_m,offset_mm,depth_mm,stiffness_N_m";
    const csv =
      columns +
      "\n" +
      bench.trace
        .map((r) => [...r.map((x) => fmt(x, 6)), bench.offset, bench.depth, bench.k].join(","))
        .join("\n") +
      "\n";
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = "stride-bench.csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
  };
  initTeach();
  settings();
  select("right");
  mark("view", camera);
  mark("tab", tab);
  mark("j", group);
  new ResizeObserver(() => (redraw = true)).observe($("sheet"));
}
function canvas(id) {
  const el = $(id),
    w = el.clientWidth,
    h = el.clientHeight;
  const ctx = el.getContext("2d");
  if (el.width !== w * 2 || el.height !== h * 2) {
    el.width = w * 2;
    el.height = h * 2;
  }
  ctx.setTransform(2, 0, 0, 2, 0, 0);
  ctx.clearRect(0, 0, w, h);
  return [ctx, w, h];
}
function line(c, x, y, u, v, color, t = 1) {
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(u, v);
  c.strokeStyle = color;
  c.lineWidth = t;
  c.stroke();
}
function grid(now) {
  const [c, w, h] = canvas("pad");
  const xy = ([x, y]) => [((y + 0.39) * w) / 0.78, ((x - 0.18) * h) / 0.41];
  for (let i = -350; i <= 350; i += 50) {
    let x = xy([0, i / 1000])[0];
    line(c, x, 0, x, h, i === 0 ? "#9baede" : "#d6def5");
  }
  for (let i = 200; i <= 590; i += 50) {
    let y = xy([i / 1000, 0])[1];
    line(c, 0, y, w, y, "#d6def5");
  }
  function dot(x, y, r, col) {
    c.fillStyle = col;
    c.beginPath();
    c.arc(x, y, r, 0, 2 * Math.PI);
    c.fill();
  }
  const [u, v] = xy([0.415, -0.175]),
    [i, j] = xy(bench.block);
  dot(u, v, (0.025 * w) / 0.78, "#ff7e47");
  c.fillStyle = "#5579f3";
  c.fillRect(i - (0.03 * w) / 0.78, j - (0.03 * h) / 0.41, (0.06 * w) / 0.78, (0.06 * h) / 0.41);
  const [x, y] = xy(now),
    [a, b] = xy(bench.targets[side]);
  line(c, a, b, x, y, "#3756fc", 1.5);
  for (let col of ["white", "#1b43ff"]) {
    let t = col === "white" ? 5 : 2;
    line(c, a - 14, b, a + 14, b, col, t);
    line(c, a, b - 14, a, b + 14, col, t);
  }
  dot(x, y, 6, "white");
  dot(x, y, 4, "#152341");
}
function plot(left) {
  const [c, w, h] = canvas("trace"),
    t = bench.trace;
  const scale = left ? 250 : 24,
    col = left ? "#2954f8" : "#f16529";
  c.font = "10px Plex,monospace";
  c.fillStyle = "#64779b";
  const y = (x) => h - 6 - Math.min(1, x / scale) * (h - 15);
  for (let i = 0; i <= 4; i++) {
    const x = 28 + ((w - 28) * i) / 4;
    line(c, x, 6, x, h - 5, "#e7edfa");
  }
  for (let i = 0; i <= 2; i++) {
    let f = (scale * i) / 2;
    c.fillText(f, 0, y(f) + 3);
    line(c, 27, y(f), w, y(f), "#d7dfef");
  }
  if (!left) {
    c.setLineDash([4, 4]);
    line(c, 28, y(20), w, y(20), "#f7b397");
    c.setLineDash([]);
  }
  c.beginPath();
  t.slice(-200).forEach((r, i) => {
    const f = left ? Math.hypot(r[12] - 0.415, r[13] - 0.175) * 1000 : r[1];
    c.lineTo(28 + (i / 199) * (w - 29), y(f));
  });
  c.lineWidth = 2;
  c.strokeStyle = col;
  c.stroke();
}
function refresh() {
  const b = bench,
    d = b.d,
    p = tip(d, side),
    err = Math.hypot(...p.map((v, i) => v - b.targets[side][i])) * 1000;
  const left = side === "left" && tab !== "test";
  const amount = left ? Math.hypot(b.block[0] - 0.415, b.block[1] - 0.175) * 1000 : b.travel;
  label("clock", fmt(b.ticks * step, 2) + " s");
  label(
    "state",
    paused
      ? "Paused"
      : b.cycle === "press"
        ? "Press"
        : b.cycle === "sequence"
          ? "Teach"
          : b.cycle
            ? "Sweep"
            : "Live",
  );
  $("led").style.background = paused ? "#91a1bb" : b.cycle ? "#ff6719" : "#00ac7d";
  syncHeight();
  if (tab === "move") {
    grid(p);
    label("err", mm(err) + " error");
  } else if (tab === "joints") {
    rows.forEach(({ i, input, out, bar }) => {
      const deg = (a) => Math.round((a * 180) / Math.PI);
      input.value = deg(b.goal[i]);
      out.textContent = deg(b.goal[i]) + "° / " + deg(d.qpos[i]) + "°";
      const t = Math.abs(d.actuator_force[i]) / b.joints[i].limit;
      bar.style.width = 100 * t + "%";
      bar.style.background = t > 0.98 ? "#ff5e1e" : "";
    });
  }
  label("traceTitle", left ? "Block" : "Plunger");
  label("m1", left ? "Shift" : "Travel");
  label("m2", left ? "Work" : "Spring");
  label("travel", mm(amount));
  label("force", left ? fmt(b.work) + " J" : fmt(b.spring) + " N");
  label("peak", mm(left ? b.distance : b.peak));
  $("csv").disabled = !b.trace.length;
  plot(left);
  let msg = left
    ? "Try sweeping the blue block toward the center."
    : "The orange cap has 20 mm of travel. Try moving off center in Trials.";
  if (b.cycle) msg = "Running " + b.cycle + "…";
  else if (done === "press")
    msg =
      (b.peak < 0.1
        ? "Missed the cap."
        : b.peak >= 19.9
          ? "Reached the stop."
          : "Partial stroke.") +
      " Peak travel was " +
      mm(b.peak) +
      ".";
  else if (done === "drop") msg = "Block off the table. Reset to try again.";
  else if (done === "sequence")
    msg = "Sequence complete. Change the time per move to compare the outcome.";
  else if (done) msg = "The block moved up to " + mm(b.distance) + " from its starting point.";
  label("result", msg);
}
function flash(t) {
  let s = "";
  if (t < noticeUntil) s = notice;
  else if (bench.cycle === "sequence")
    s =
      "Pose " +
      Math.min(poses.length, Math.floor((bench.ticks * step) / bench.interval) + 1) +
      " / " +
      poses.length;
  else if (done === "drop") s = "Block dropped · Reset";
  else if (bench.cycle === "press" || bench.travel > 0.05)
    s = mm(bench.travel) + "  ·  " + fmt(bench.spring) + " N";
  else if (done === "press") s = bench.peak < 0.1 ? "Miss · 0 mm" : "Peak " + mm(bench.peak);
  else if (bench.cycle === "sweep" || done === "sweep") s = mm(bench.distance) + " shift";
  else if (done === "sequence") s = "Sequence complete";
  $("flash").hidden = !s;
  if ($("flash").textContent !== s) label("flash", s);
}
let lastUI = 0,
  still = 0;
function frame(t) {
  credit += Math.min(0.06, (t - last) / 1000) * (slow ? 0.25 : 1);
  last = t;
  let steps = 0;
  while (credit >= step && !paused) {
    let cycle = bench.cycle;
    bench.tick();
    steps++;
    credit -= step;
    if (cycle && !bench.cycle) {
      done = cycle;
      buildLocks();
      if (cycle === "press") {
        records.unshift([bench.offset, bench.depth, bench.k, bench.peak]);
        records.length = Math.min(records.length, 5);
        $("history").innerHTML = records
          .map(
            ([o, d, k, v]) => "<p>" + o + " mm · " + d + " mm · " + k + " N/m → " + mm(v) + "</p>",
          )
          .join("");
      }
      pause(true);
    }
    if (bench.block[2] < -1) {
      pause(true);
      done = "drop";
      bench.cycle = null;
      buildLocks();
      break;
    }
  }
  if (paused) credit = 0;
  const active = t < marker && tab === "move";
  if (steps) still = bench.d.qvel.some((v) => Math.abs(v) > 0.0001) ? 0 : still + 1;
  view.draw(side, active, redraw || (steps > 0 && still < 4));
  if (redraw || t - lastUI > 58) {
    if (redraw || !paused) refresh();
    flash(t);
    lastUI = t;
  }
  redraw = false;
  requestAnimationFrame(frame);
}
async function boot() {
  const [mj, xml, data, bin] = await Promise.all([
    load(),
    get("bench.xml").then((r) => r.text()),
    get("forms.json").then((r) => r.json()),
    get("forms.bin").then((r) => r.arrayBuffer()),
  ]);
  bench = new Workbench(mj, xml, data);
  view = studio($("scene"), bench, data, bin);
  init();
  $("load").hidden = true;
  last = performance.now();
  requestAnimationFrame(frame);
}
boot().catch((e) => {
  console.error(e);
  label("load", "Could not start the bench. Enable WebGL 2 and reload.");
});
