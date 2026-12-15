import load from "./vendor/mujoco.js";
import { Walker, defaults } from "./walker.mjs";
import { studio } from "./studio.mjs";

const $ = (id) => document.getElementById(id);
const presets = {
  Walk: defaults,
  Hurry: { ...defaults, speed: 1, period: 0.64 },
  Arc: { ...defaults, speed: 0.35, turn: 0.55 },
  Ice: { ...defaults, grip: 0.16 },
};
const fmt = {
  speed: " m/s",
  turn: " rad/s",
  period: " s",
  grip: " μ",
  when: " s",
};
const btns = ["test", "push", "reset", "toggle", "slow", "csv", "defaults"];
const disabled = (flag) => btns.forEach((id) => ($(id).disabled = flag));
disabled(true);
$("about").onclick = () => $("notes").showModal();
const resource = async (f, type) => {
  const r = await fetch("./assets/" + f);
  if (!r.ok) throw Error(f + " unavailable");
  return r[type]();
};
async function start() {
  const [mj, xml, coeff, parts, geo] = await Promise.all([
    load(),
    resource("g1.xml", "text"),
    resource("stride.f32", "arrayBuffer"),
    resource("forms.json", "json"),
    resource("forms.bin", "arrayBuffer"),
  ]);
  $("engine").textContent = "MUJOCO " + mj.mj_versionString();
  const s = new Walker(mj, xml, coeff),
    stage = studio($("view"), parts, geo, s);
  let play = !matchMedia("(prefers-reduced-motion: reduce)").matches,
    slow = false;
  let tag = "Walk",
    testing = false,
    complete = false,
    history = [],
    lastRun = "",
    carry = 0,
    rows = [];
  const columns =
    "t_s,x_m,y_m,pelvis_m,travel_m,speed_m_s,abs_work_j,left_contact,right_contact,cmd_m_s,cmd_rad_s,period_s,friction,push_N";
  let when = 2;
  const inputs = [...document.querySelectorAll("input[type=range]")];
  function controls() {
    for (const el of inputs) {
      const k = el.id;
      el.value = k === "when" ? when : s.param[k];
      el.style.setProperty(
        "--fill",
        (100 * (el.value - el.min)) / (el.max - el.min) + "%",
      );
      el.previousElementSibling.textContent = (+el.value).toFixed(2) + fmt[k];
      el.disabled = testing;
    }
    for (const el of document.querySelectorAll("[data-p]"))
      el.classList.toggle("active", tag === el.dataset.p);
    const state = s.fell
      ? "FALL"
      : complete
        ? "PASSED"
        : !play
          ? "PAUSED"
          : testing
            ? "TESTING"
            : "LIVE";
    $("mode").textContent = state;
    $("mode").className =
      "mono " + (s.fell ? "fell" : play || complete ? "live" : "");
    $("toggle")
      .querySelector("use")
      .setAttribute("href", play ? "#i-stop" : "#i-go");
    $("toggle").setAttribute(
      "aria-label",
      play
        ? "Pause simulation"
        : s.fell || complete
          ? "Restart simulation"
          : "Resume simulation",
    );
    $("push").disabled = testing || s.fell || complete;
    $("test").innerHTML = testing
      ? "Cancel test <span>×</span>"
      : "Run test <span>→</span>";
    $("slow").setAttribute("aria-pressed", String(slow));
  }
  function reset(preset = null, trial = false) {
    $("trialclock")?.remove();
    if (preset) {
      Object.assign(s.param, presets[preset]);
      tag = preset;
    }
    play = true;
    testing = trial;
    complete = false;
    carry = 0;
    history = [];
    rows = [];
    s.reset();
    stage.reset();
    stage.draw();
    $("result").textContent = trial
      ? "Locked · push at " +
        when.toFixed(2) +
        " s · " +
        s.param.period.toFixed(2) +
        " s gait."
      : lastRun;
    controls();
    instruments();
  }
  function reveal() {
    if (matchMedia("(max-width:820px)").matches)
      $("view").scrollIntoView({ block: "start" });
  }
  inputs.forEach(
    (el) =>
      (el.oninput = () => {
        if (testing) return;
        if (el.id === "when") when = +el.value;
        else {
          s.param[el.id] = +el.value;
          tag = "custom";
        }
        controls();
      }),
  );
  for (const b of document.querySelectorAll("[data-p]"))
    b.onclick = () => {
      reset(b.dataset.p);
      reveal();
    };
  for (const b of document.querySelectorAll("[data-view]"))
    b.onclick = () => {
      document.querySelector(".views .active")?.classList.remove("active");
      b.classList.add("active");
      stage.setView(b.dataset.view);
    };
  $("defaults").onclick = () => {
    when = 2;
    reset("Walk");
  };
  $("reset").onclick = () => reset();
  $("toggle").onclick = () => {
    if (s.fell || complete) return reset();
    play = !play;
    controls();
  };
  $("push").onclick = () => {
    if (!testing && !s.fell && !complete) {
      play = true;
      s.nudge();
      controls();
      reveal();
    }
  };
  $("slow").onclick = () => {
    slow = !slow;
    controls();
  };
  $("test").onclick = () => {
    reset(null, !testing);
    if (testing) reveal();
  };
  $("csv").onclick = () => {
    const csv =
      columns +
      "\n" +
      rows
        .map((row) => row.map((v) => Number(v.toFixed(6))).join(","))
        .join("\n") +
      "\n";
    const url = URL.createObjectURL(
      new Blob([csv], { type: "text/csv;charset=utf-8" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "stride-" + (tag || "trial") + "-" + s.stepCount + ".csv";
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  };
  document.addEventListener("keydown", (e) => {
    if (
      $("notes").open ||
      e.altKey ||
      e.ctrlKey ||
      e.metaKey ||
      e.target.tagName === "BUTTON" ||
      e.target.tagName === "INPUT"
    )
      return;
    const id = { Space: "toggle", KeyR: "reset", KeyP: "push" }[e.code];
    if (id) {
      e.preventDefault();
      $(id).click();
    }
  });
  const tape = $("trace"),
    ctx = tape.getContext("2d");
  function instruments() {
    const t = s.stepCount / 500,
      pad = (n) => String(n).padStart(2, "0");
    $("timer").textContent =
      pad(Math.floor(t / 60)) +
      ":" +
      pad(Math.floor(t % 60)) +
      "." +
      pad(Math.floor(s.stepCount / 5) % 100);
    $("speedOut").textContent = s.speed.toFixed(2);
    $("distance").textContent = s.distance.toFixed(s.distance < 100 ? 2 : 1);
    $("height").textContent = s.data.qpos[2].toFixed(2);
    $("work").textContent =
      s.work >= 10000 ? (s.work / 1000).toFixed(1) + "k" : Math.round(s.work);
    const tlabel = $("trialclock");
    if (testing && !tlabel) {
      const badge = document.createElement("div");
      badge.id = "trialclock";
      badge.className = "mono";
      badge.textContent =
        s.param.period.toFixed(2) + " s gait · " + when.toFixed(2) + " s push";
      $("view").append(badge);
    } else if (!testing && tlabel) tlabel.remove();
    $("impact").hidden = !(s.frameForce || s.stepCount < s.pulseEnd);
    const w = tape.clientWidth,
      h = tape.clientHeight;
    if (tape.width !== 2 * w || tape.height !== 2 * h) {
      tape.width = 2 * w;
      tape.height = 2 * h;
      ctx.scale(2, 2);
    }
    ctx.clearRect(0, 0, w, h);
    for (let i = 0; i < 2; i++) {
      const y = i * (h / 2) + 2,
        ht = h / 2 - 4;
      ctx.fillStyle = "#eff2f7";
      ctx.fillRect(0, y, w, ht);
      ctx.fillStyle = i ? "#ee673b" : "#274bf0";
      history.forEach((a, j) => {
        if (a[i])
          ctx.fillRect(
            ((250 - history.length + j) * w) / 250,
            y,
            w / 250 + 0.4,
            ht,
          );
      });
    }
    ctx.fillStyle = "#182d5938";
    for (let k = 0; k < 6; k++)
      ctx.fillRect(Math.min(w - 1, (k * w) / 5), 0, 1, h);
    $("csv").disabled = !rows.length;
  }
  function step() {
    if (testing && s.stepCount === Math.round(when * 500)) s.nudge();
    s.tick();
    stage.stamp();
    history.push(s.contact);
    if (history.length > 250) history.shift();
    const q = s.data.qpos,
      p = s.param;
    rows.push([
      s.data.time,
      q[0],
      q[1],
      q[2],
      s.distance,
      s.speed,
      s.work,
      +s.contact[0],
      +s.contact[1],
      p.speed,
      p.turn,
      p.period,
      p.grip,
      s.frameForce,
    ]);
    if (rows.length > 6000) rows.shift();
    if (s.fell || (testing && s.stepCount >= 5000)) {
      play = false;
      complete = testing && !s.fell;
      if (testing)
        lastRun =
          "Last test · " +
          s.param.period.toFixed(2) +
          " s gait · push at " +
          when.toFixed(2) +
          " s · " +
          (s.fell
            ? "Fell at " + s.data.time.toFixed(2) + " s"
            : "Upright at 10 s") +
          " · " +
          s.distance.toFixed(2) +
          " m · " +
          Math.round(s.work) +
          " J";
      $("result").textContent = testing
        ? lastRun
        : "Pelvis below 0.33 m. Reset to try again.";
      testing = false;
      controls();
    }
  }
  // The overview is a lookup table from experiment.mjs. Each replay is freshly simulated.
  fetch("./timing.csv")
    .then((r) => (r.ok ? r.text() : ""))
    .then((csv) => {
      const all = csv
        .trim()
        .split("\n")
        .slice(1)
        .map((l) => l.split(","))
        .filter((a) => a[1] === "0.16" && a[3]);
      if (all.length !== 42) return;
      for (const period of [0.8, 0.82]) {
        const group = all.filter((a) => +a[0] === period);
        const row = document.createElement("div");
        row.className = "runrow";
        const label = document.createElement("span");
        label.textContent = period.toFixed(2) + " s";
        row.append(label);
        for (const a of group) {
          const btn = document.createElement("button");
          btn.className = +a[8] ? "stand" : "down";
          btn.title =
            period.toFixed(2) +
            " s period, push at " +
            a[3] +
            " s, " +
            (+a[8] ? "stayed up" : "fell at " + a[7] + " s");
          btn.setAttribute("aria-label", "Rerun " + btn.title);
          btn.onclick = () => {
            when = +a[3];
            Object.assign(s.param, presets.Ice, { period });
            tag = period === 0.8 ? "Ice" : "custom";
            reset(null, true);
            $("view").scrollIntoView({ block: "start" });
          };
          row.append(btn);
        }
        const total = document.createElement("span");
        total.textContent = group.filter((a) => +a[8]).length + "/21";
        row.append(total);
        $("chart").append(row);
      }
      $("survey").hidden = false;
    })
    .catch(() => {});
  disabled(false);
  $("load").remove();
  controls();
  stage.draw();
  instruments();
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.1, Math.max(0, (now - last) / 1000));
    last = now;
    if (play) carry += dt * (slow ? 0.25 : 1);
    while (play && carry >= 0.02) {
      step();
      carry -= 0.02;
    }
    stage.draw();
    instruments();
    requestAnimationFrame(frame);
  }
  document.addEventListener("visibilitychange", () => {
    last = performance.now();
  });
  requestAnimationFrame(frame);
}
start().catch((e) => {
  console.error(e);
  $("load").textContent =
    "Unable to start. Use a current WebGL 2 browser over HTTP. " +
    String(e.message || e).slice(0, 90);
});
