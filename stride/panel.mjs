// Use the same controls and the same simulation state at every screen size.
const $ = (id) => document.getElementById(id);
const one = (selector) => document.querySelector(selector);
const pairs = {
  drive: {
    x: "turn",
    y: "speed",
    reverse: true,
    labels: ["Turn", "Speed", "Faster", "Left", "Right"],
  },
  gait: {
    x: "period",
    y: "grip",
    reverse: false,
    labels: ["Period", "Friction", "More grip", "Short", "Long"],
  },
};

export function mobilePanel(onChange) {
  const compact = matchMedia(
    "(max-width: 820px), (max-height: 500px) and (pointer: coarse)",
  );
  const pad = $("pad"),
    grid = $("grid"),
    sheets = $("sheets");
  const buttons = [...document.querySelectorAll("[data-panel]")];
  let pair = pairs.drive,
    pointer = null;
  // Move the existing nodes so sliders, hotkeys and chart histories survive rotation.
  const moves = [
    [one(".transport"), $("view")],
    [$("push"), $("values")],
    [one(".presets"), $("steer")],
    [$("csv"), one("#readings .row")],
    [one(".stats"), $("readings"), $("fine")],
    [one(".trace"), $("readings"), $("fine")],
    [one(".params"), $("fine")],
    [$("defaults"), $("fine")],
    [one(".trial"), $("trials")],
    [$("survey"), $("trials")],
    [one("footer"), sheets],
  ].map(([node, dest, before]) => {
    const home = document.createComment("desktop");
    node.before(home);
    return () =>
      compact.matches
        ? dest.insertBefore(node, before || null)
        : home.after(node);
  });

  const ratio = (el) => (el.value - el.min) / (el.max - el.min);
  function sync() {
    if (!compact.matches) return;
    const x = $(pair.x),
      y = $(pair.y);
    grid.style.setProperty(
      "--x",
      100 * (pair.reverse ? 1 - ratio(x) : ratio(x)) + "%",
    );
    grid.style.setProperty("--y", 100 * (1 - ratio(y)) + "%");
    $("xval").textContent = x.previousElementSibling.textContent;
    $("yval").textContent = y.previousElementSibling.textContent;
    pad.setAttribute("aria-disabled", String(x.disabled));
    pad.setAttribute(
      "aria-label",
      pair.labels[0] +
        " " +
        $("xval").textContent +
        ", " +
        pair.labels[1] +
        " " +
        $("yval").textContent,
    );
  }
  function select(key) {
    pair = pairs[key];
    ["xlabel", "ylabel", "north", "west", "east"].forEach(
      (id, i) => ($(id).textContent = pair.labels[i]),
    );
    sync();
  }
  function highlight() {
    const top = sheets.getBoundingClientRect().top + 10;
    const active =
      $("trials").getBoundingClientRect().top <= top
        ? "tests"
        : $("readings").getBoundingClientRect().top <= top
          ? "data"
          : pair === pairs.drive
            ? "drive"
            : "gait";
    for (const b of buttons)
      b.setAttribute("aria-pressed", String(active === b.dataset.panel));
  }
  for (const button of buttons) {
    button.onclick = () => {
      const key = button.dataset.panel;
      if (pairs[key]) select(key);
      const section =
        key === "tests"
          ? $("trials")
          : key === "data"
            ? $("readings")
            : $("steer");
      sheets.scrollTop = section.offsetTop;
      highlight();
    };
  }
  sheets.addEventListener("scroll", highlight, { passive: true });
  function layout() {
    for (const move of moves) move();
    select(pair === pairs.drive ? "drive" : "gait");
    if (compact.matches) highlight();
  }
  compact.addEventListener("change", layout);
  layout();

  // Both values go through the same range quantization as the desktop sliders.
  function change(x, y) {
    if ($(pair.x).disabled) return;
    const input = $(pair.x),
      other = $(pair.y);
    const a = input.value,
      b = other.value;
    input.value = x;
    other.value = y;
    if (a !== input.value || b !== other.value) onChange([input, other]);
  }
  function locate(e) {
    const r = grid.getBoundingClientRect();
    const horizontal = (e.clientX - r.left) / r.width;
    const vertical = (r.bottom - e.clientY) / r.height;
    const scale = (el, v) => Number(el.min) + v * (el.max - el.min);
    change(
      scale($(pair.x), pair.reverse ? 1 - horizontal : horizontal),
      scale($(pair.y), vertical),
    );
  }
  pad.onpointerdown = (e) => {
    if (e.button !== 0 || pointer !== null || $(pair.x).disabled) return;
    pointer = e.pointerId;
    pad.setPointerCapture(pointer);
    locate(e);
  };
  pad.onpointermove = (e) => {
    if (pointer === e.pointerId) locate(e);
  };
  pad.onlostpointercapture =
    pad.onpointercancel =
    pad.onpointerup =
      (e) => {
        if (pointer === e.pointerId) pointer = null;
      };
  pad.onkeydown = (e) => {
    const dx = Number(e.key === "ArrowRight") - Number(e.key === "ArrowLeft");
    const dy = Number(e.key === "ArrowUp") - Number(e.key === "ArrowDown");
    if (!dx && !dy) return;
    e.preventDefault();
    const x = $(pair.x),
      y = $(pair.y);
    change(
      +x.value + dx * x.step * (pair.reverse ? -1 : 1),
      +y.value + dy * y.step,
    );
  };
  return {
    sync,
    get mobile() {
      return compact.matches;
    },
  };
}
