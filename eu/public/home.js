const sky = document.querySelector('#sky');
const ctx = sky.getContext('2d');
function stars() {
  const w = (sky.width = sky.clientWidth * 2),
    h = (sky.height = sky.clientHeight * 2);
  let seed = 299;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  ctx.fillStyle = '#fff';
  for (let i = 0; i < (w * h) / 4400; i++) {
    ctx.beginPath();
    ctx.globalAlpha = random() * 0.53 + 0.08;
    ctx.arc(w * random(), h * random(), random() ** 4 * 1.4 + 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
}
stars();
window.addEventListener('resize', stars);
const cards = document.querySelector('#cards');
for (const [id, name, coords] of [
  ['pwyll', 'Pwyll Crater', '25.2° S   88.6° E'],
  ['conamara', 'Conamara Chaos', '8.8° N   86.5° E'],
  ['rhad', 'Rhadamanthys', '35.5° N   134.2° E'],
  ['yelland', 'Yelland Ridges', '16.8° S   163.1° E'],
  ['cilix', 'Cilix Crater', '2.6° N   178.1° E'],
  ['agenor', 'Agenor Linea', '43.6° S   141.8° E'],
  ['dark', 'Dark Spot', '1.5° S   134.6° E'],
  ['powys', 'Powys', '30.8° N   218.3° E'],
]) {
  cards.insertAdjacentHTML(
    'beforeend',
    `<a class="card" href="/map/?site=${id}"><img src="${id}.webp" alt=""><svg><use href="#up"/></svg><b>${name}</b><span class="mono">${coords.replace('   ', ' &nbsp; / &nbsp; ')}</span></a>`,
  );
}
function move(dir) {
  let x = cards.scrollLeft + dir * (cards.children[1].offsetLeft - cards.firstChild.offsetLeft);
  if (x < -2) x = cards.scrollWidth;
  else if (x + cards.clientWidth > cards.scrollWidth + 2) x = 0;
  cards.scrollTo({
    left: x,
    behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'instant' : 'smooth',
  });
}
document.querySelector('#prev').onclick = () => move(-1);
document.querySelector('#next').onclick = () => move(1);
