import { interior } from './model.mjs';
import { makeFigure } from './cutaway.mjs';

const cut = document.getElementById('cut');
const observer = new IntersectionObserver(async (entries) => {
  if (!entries.some((e) => e.isIntersecting)) return;
  observer.disconnect();
  const image = new Image();
  image.src = '/interior/hemispheres.jpg';
  await image.decode().catch(() => {});
  const figure = makeFigure(document.createElement('canvas'), image);
  figure.setModel(interior(), true);
  cut.getContext('2d').drawImage(figure.base, 6, 18, 1200, 1200, 0, 0, 420, 420);
});
observer.observe(cut);
