const $ = (id) => document.getElementById(id);
const pages = Array.from($('pages').children);
const links = Array.from(document.querySelectorAll('#chapters a'));
const anchors = links.map((a) => $(a.dataset.text));
const bar = document.querySelector('.toolbar');
const scroller = $('scroller');
const mobile = matchMedia('(max-width:850px)');
let page = 0,
  flow = false;
const zoom = [1, 1];
const limits = () => (flow ? [0.85, 1.5] : [mobile.matches ? 1 : 0.75, 2.5]);
function update() {
  const top = mobile.matches
    ? Math.max(0, bar.getBoundingClientRect().bottom)
    : scroller.getBoundingClientRect().top;
  const progress = top + Math.min(210, window.innerHeight * 0.19);
  const items = flow ? anchors : pages;
  page = Math.max(
    0,
    items.findLastIndex((x) => x.getBoundingClientRect().top <= progress),
  );
  if (!mobile.matches && scroller.scrollHeight - scroller.clientHeight - scroller.scrollTop < 3)
    page = links.length - 1;
  links.forEach((a, i) => {
    if (i === page) a.setAttribute('aria-current', 'location');
    else a.removeAttribute('aria-current');
  });
  if ($('number').textContent !== String(page + 1)) $('number').textContent = page + 1;
  $('prev').disabled = page === 0;
  $('next').disabled = page === pages.length - 1;
}
function scale(factor) {
  const [lo, hi] = limits();
  const val = Math.min(hi, Math.max(lo, +factor.toFixed(2)));
  zoom[Number(flow)] = val;
  document.querySelector('.reader').style.setProperty('--scale', val);
  $('fit').textContent = Math.round(val * 100) + '%';
  $('less').disabled = val === lo;
  $('more').disabled = val === hi;
}
function format(text) {
  flow = text;
  $('text').hidden = !text;
  $('pages').hidden = text;
  $('flow').setAttribute('aria-pressed', text);
  $('proof').setAttribute('aria-pressed', !text);
  document.querySelector('.stepper').hidden = text;
  document.querySelector('.open-source').hidden = !text;
  links.forEach((a, i) => (a.href = '#' + (text ? anchors : pages)[i].id));
  scale(zoom[Number(text)]);
}
function goto(target, push = true) {
  if (!target) return;
  if (push && location.hash !== '#' + target.id) history.pushState(null, '', '#' + target.id);
  scroller.scrollLeft = 0;
  target.scrollIntoView({ block: 'start', inline: 'nearest' });
  update();
}
function route() {
  if (/^#draw-/.test(location.hash)) return;
  const target = $(location.hash.slice(1));
  format(Boolean(target && $('text').contains(target)));
  if (target) goto(target, false);
  update();
}
function switchTo(text) {
  if (text === flow) return;
  const pos = page;
  format(text);
  goto((flow ? anchors : pages)[pos]);
}
function rescale(val) {
  const item = (flow ? anchors : pages)[page];
  const viewport = mobile.matches ? document.documentElement : scroller;
  const origin = bar.getBoundingClientRect().bottom;
  const relative = (origin - item.getBoundingClientRect().top) / item.offsetHeight;
  scale(val);
  const gap = item.getBoundingClientRect().top - origin + relative * item.offsetHeight;
  viewport.scrollTop += gap;
  update();
}
$('more').onclick = () => rescale(zoom[Number(flow)] + (flow ? 0.1 : 0.25));
$('less').onclick = () => rescale(zoom[Number(flow)] - (flow ? 0.1 : 0.25));
$('fit').onclick = () => rescale(1);
$('prev').onclick = () => goto(pages[page - 1]);
$('next').onclick = () => goto(pages[page + 1]);
$('proof').onclick = () => switchTo(false);
$('flow').onclick = () => switchTo(true);
document.addEventListener('keydown', (e) => {
  if ($('draw').open || e.altKey || e.ctrlKey || e.metaKey || flow || zoom[0] > 1) return;
  if (e.key === 'ArrowRight') goto(pages[page + 1]);
  if (e.key === 'ArrowLeft') goto(pages[page - 1]);
});
let queued = false;
function track() {
  if (!queued)
    requestAnimationFrame(() => {
      update();
      queued = false;
    });
  queued = true;
}
window.addEventListener('hashchange', route);
for (const node of [window, scroller]) node.addEventListener('scroll', track, { passive: true });
window.addEventListener('resize', track);
mobile.addEventListener('change', () => scale(zoom[Number(flow)]));
route();
