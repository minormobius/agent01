// club/sample.js — the preview's sample book and notes. Invented readers on a
// public-domain book, so the reading view can be tried before Spaces carry real
// notes. Nothing here is anyone's real post, and the page says so.
export const SAMPLE_BOOK = {
  uri: 'sample:book/frankenstein',
  title: 'Frankenstein; or, The Modern Prometheus',
  author: 'Mary Shelley',
  chapters: 24,
};

export const SAMPLE_NOTES = [
  { author: 'sample:ada', name: 'sample reader Ada', chapter: null, text: 'Starting this week. The 1818 text or the 1831? I have the 1831 one.', createdAt: '2026-12-01T10:00:00Z' },
  { author: 'sample:ben', name: 'sample reader Ben', chapter: 1, text: 'I did not expect it to open with letters from a ship in the Arctic.', createdAt: '2026-12-01T12:00:00Z' },
  { author: 'sample:ada', name: 'sample reader Ada', chapter: 3, text: 'Victor reads alchemists as a boy and then a lecture sends him to modern chemistry. That swing feels important.', createdAt: '2026-12-02T09:00:00Z' },
  { author: 'sample:cy', name: 'sample reader Cy', chapter: 5, text: 'He works for two years and then runs away the moment it opens its eyes.', createdAt: '2026-12-03T20:00:00Z' },
  { author: 'sample:ben', name: 'sample reader Ben', chapter: 7, text: 'Justine. I am furious.', createdAt: '2026-12-04T08:00:00Z' },
  { author: 'sample:cy', name: 'sample reader Cy', chapter: 10, text: 'The meeting on the glacier. The creature is the most articulate person in the book.', createdAt: '2026-12-05T18:00:00Z' },
  { author: 'sample:ada', name: 'sample reader Ada', chapter: 13, text: 'He learns to read from a family through a chink in the wall. The whole middle of the novel is about learning language.', createdAt: '2026-12-06T11:00:00Z' },
  { author: 'sample:cy', name: 'sample reader Cy', chapter: 17, text: 'The bargain: make me a companion and I will leave. Hard to argue it is unreasonable.', createdAt: '2026-12-08T21:00:00Z' },
  { author: 'sample:ben', name: 'sample reader Ben', chapter: 20, text: 'He tears up the second creature in front of him. Everything after this is earned.', createdAt: '2026-12-10T07:30:00Z' },
  { author: 'sample:ada', name: 'sample reader Ada', chapter: 24, text: 'Back to the ice and the letters. The frame closes and the creature gets the last word.', createdAt: '2026-12-12T22:00:00Z' },
];

export const SAMPLE_PROGRESS = [
  { author: 'sample:ada', name: 'sample reader Ada', chapter: 24 },
  { author: 'sample:ben', name: 'sample reader Ben', chapter: 20 },
  { author: 'sample:cy', name: 'sample reader Cy', chapter: 17 },
];
