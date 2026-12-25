import type { Check } from '../check.ts';
import { at, classFaults, styleFaults } from '../helpers.ts';

/**
 * A weight class: `font-bold`, `font-[600]`, `font-[weight:700]`,
 * `font-(--my-weight)`. Not `font-normal`: it only takes a weight off, a
 * browser's own from an `<h2>` say
 */
const WEIGHT =
  /^font-(?:thin|extralight|light|medium|semibold|bold|extrabold|black|\[(?:\d+|(?:number|weight):[^\]]*)\]|\((?:(?:number|weight):)?--[^)]*\))$/;

/** What the browser draws bold or slanted by itself */
const BOLD = new Set(['b', 'strong']);
const SLANTED = new Set(['i', 'em']);

const INSTEAD =
  'the weight comes with the part (a Heading for a name or a heading, a Tag for a mark) and nothing is italic. A word inside a sentence stays plain.';

/** F-TEXT-3: bold or italic of the game's own instead of a part that has it */
export default {
  name: 'text-own-weight',
  run: context => [
    ...classFaults(
      context,
      (_, utility) => WEIGHT.test(utility) || utility === 'italic',
      token =>
        `${token} sets ${token.endsWith('italic') ? 'a slant' : 'a weight'} of its own: ${INSTEAD}`,
    ),
    ...styleFaults(
      context,
      (key, value) =>
        (key === 'fontWeight' &&
          !['inherit', 'normal', '400'].includes(String(value))) ||
        (key === 'fontStyle' && /^(?:italic|oblique)/.test(String(value))),
      (key, value) =>
        `${key}: ${JSON.stringify(value)} sets ${key === 'fontStyle' ? 'a slant' : 'a weight'} of its own: ${INSTEAD}`,
    ),
    ...context.elements
      // An empty `<i>` is an icon, not a word
      .filter(
        el =>
          !el.blip &&
          (BOLD.has(el.name) || SLANTED.has(el.name)) &&
          el.node.children.length > 0,
      )
      .map(el =>
        at(
          el,
          `<${el.name}> makes its words ${BOLD.has(el.name) ? 'bold' : 'italic'}: ${INSTEAD}`,
        ),
      ),
  ],
} satisfies Check;
