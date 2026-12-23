import type { Kit } from './kit';

/** Three by five, a row an octal digit: only what the props say */
const FONT: Record<string, string> = {
  0: '75557',
  1: '26227',
  2: '71747',
  3: '71317',
  4: '55711',
  5: '74717',
  6: '74757',
  7: '71122',
  8: '75757',
  9: '75717',
  '%': '51245',
  P: '75744',
  X: '55255',
  O: '75557',
  F: '74644',
  ' ': '00000',
};

/** Words smaller than the kit's text, two art pixels a dot */
export const tiny = (
  box: Kit['box'],
  text: string,
  x: number,
  y: number,
  colour: string,
) => {
  for (const [i, letter] of [...text].entries())
    for (const [j, row] of [...FONT[letter]!].entries())
      for (let dot = 0; dot < 3; dot++)
        if ((Number(row) >> (2 - dot)) & 1)
          box(x + i * 8 + dot * 2, y + j * 2, 2, 2, colour);
};
