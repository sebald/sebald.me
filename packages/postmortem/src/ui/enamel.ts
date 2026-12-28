/**
 * Cream enamel, lit from the upper left, with a small shadow: the X and the
 * signs on the faces, by the letters they are drawn with. The outline is
 * brown, not the ink of the board's small marks
 */
export const ENAMEL = {
  o: '#33231f',
  w: '#ffffff',
  c: '#f8f1e0',
  m: '#e2d3b8',
  s: '#d3c0a4',
  '~': '#261c425f',
} as const;

/** The muted text's blue at full strength: it lies on hair and hats */
export const ENAMEL_BLUE = {
  o: '#1b2036',
  w: '#c9cfee',
  c: '#a9b0dc',
  m: '#8890c0',
  s: '#747cad',
  '~': ENAMEL['~'],
} as const satisfies Record<keyof typeof ENAMEL, string>;
