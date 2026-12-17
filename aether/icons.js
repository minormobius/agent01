const paths = {
  seal: 'M12 1l2.7 6.3L21 4l-3 6 5 2-5 2 3 6-6.3-3.3L12 23l-2.7-6.3L3 20l3-6-5-2 5-2-3-6 6.3 3.3z M12 9l3 3-3 3-3-3z',
  quote: 'M4 6h6v6l-4 6H3l3-6H4zM14 6h6v6l-4 6h-3l3-6h-2z',
  flask: 'M8 3h8M10 3v6l-7 11q0 1 2 1h14q2 0 2-1L14 9V3M7 14q3-2 5 0t5 0M10 17h.4m3 1h.4',
  play: 'm7 4 12 8-12 8z',
  pause: 'M8 5v14M16 5v14',
  scroll:
    'M5 3h13a3 3 0 0 1 3 3v2h-4M5 3a3 3 0 0 0-3 3v2h4V5a2 2 0 0 0-1-2ZM6 8v8m11-8v10a3 3 0 0 0 3 3H6a3 3 0 0 1-3-3v-2h14M9 8h5M9 12h5',
  search: 'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0ZM16 16l5 5',
  bookmark: 'M5 21V4q0-1 1-1h12q1 0 1 1v17l-7-5z',
  quill: 'M2 22 15 9M5 19c-1-8 5-16 17-17l-2 7-5 2h4c-2 5-8 8-14 8Z',
  mute: 'M11 3 6 8H2v8h4l5 5zM16 9l6 6m0-6-6 6',
  volume: 'M11 3 6 8H2v8h4l5 5zM16 8q4 4 0 8M19 5q7 7 0 14',
  full: 'M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5',
  exit: 'M9 4v5H4m16 0h-5V4M4 15h5v5m6 0v-5h5',
  sky: 'M12 11C10 7 5 2 2 2 0 2 1 9 1.5 11 2 13 5 14 8 13 1 15 4 19 8 21 10 22 12 18 12 16 12 18 14 22 16 21 20 19 23 15 16 13 19 14 22 13 22.5 11 23 9 24 2 22 2 19 2 14 7 12 11Z',
  left: 'm15 5-7 7 7 7',
  right: 'm9 5 7 7-7 7',
  down: 'm5 9 7 7 7-7',
  x: 'M5 5l14 14M5 19 19 5',
  reply: 'M21.5 11.5a9.5 8.5 0 0 1-12 8.2L3 21l1.7-4A9.5 8.5 0 1 1 21.5 11.5Z',
  repost: 'M2 10l4-4 4 4M6 6v10a2 2 0 0 0 2 2h5M22 14l-4 4-4-4m4 4V8a2 2 0 0 0-2-2h-5',
  heart: 'M12 21 4 13C-2 6 6 0 12 6c6-6 14 0 8 7Z',
  share: 'M5 12v8h14v-8M12 15V2M7 7l5-5 5 5',
  refresh: 'M20 10a8.3 8.3 0 1 0 0 5M20 4v6h-6',
  mouse: 'M5.5 9a6.5 6.5 0 0 1 13 0v6a6.5 6.5 0 0 1-13 0ZM12 6v4',
  back: 'M21 12H3m8-8-8 8 8 8',
  next: 'M3 12h18m-8-8 8 8-8 8',
  photo: 'M3 4h18v16H3zM3 16l6-6 6 6 3-3 3 3M16 8a1 1 0 1 1-2 0 1 1 0 1 1 2 0',
  user: 'M17 7a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM3 21q1-7 9-7t9 7',
  book: 'M12 6Q7 3 2 4v15q6-1 10 2 4-3 10-2V4q-5-1-10 2v15',
  compass: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM17 7l-3 7-7 3 3-7Z',
  link: 'M13 4h7v7m0-7L9 15M9 5H4v15h15v-5',
};
export const icon = (name) =>
  `<svg viewBox="0 0 24 24" class="icon" aria-hidden="true" fill="${name === 'sky' ? 'currentColor' : 'none'}" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="${name === 'sky' ? 0 : 1.65}"><path d="${paths[name]}"/></svg>`;
export function rose() {
  const ticks = Array.from(
    { length: 72 },
    (_, i) => `<path transform="rotate(${5 * i})" d="M0-42v${i % 3 ? 3 : 6}"/>`,
  ).join('');
  const points = Array.from(
    { length: 8 },
    (_, i) =>
      `<g transform="rotate(${i * 45}) scale(${i % 2 ? 0.65 : 1})"><path d="M-6-6 0-48 6-6 0 0Z" fill="#2e2a1f"/><path d="M-6-6 0-48V0Z" fill="currentColor"/></g>`,
  ).join('');
  return `<svg viewBox="-52 -52 104 104" stroke="currentColor" fill="none"><circle r="44"/><circle r="33"/><circle r="29" opacity=".6"/>${ticks}${points}<circle r="7" fill="#463a20"/><circle r="4" fill="currentColor"/></svg>`;
}
