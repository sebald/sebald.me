import type { Check } from '../check.ts';
import { classFaults, styleFaults } from '../helpers.ts';

const PALETTE =
  'slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose';
const PROPERTY =
  'bg|text|border(?:-[xytrblse])?|outline|ring|ring-offset|fill|stroke|from|via|to|shadow|decoration|divide|accent|caret|placeholder';

/** A colour of its own in a class: `bg-red-500`, `text-white`, `border-[#f00]` */
const ownColour = (utility: string) =>
  new RegExp(
    `^(?:${PROPERTY})-(?:(?:${PALETTE})-\\d{2,3}|white|black|\\[(?:#|rgba?\\(|hsla?\\(|oklch\\(|oklab\\(|lab\\(|lch\\(|color\\()[^\\]]*\\])(?:/\\d+)?$`,
  ).test(utility);

/** A colour value in a style: hex, a colour function or a named colour */
const COLOUR_VALUE =
  /#[\da-f]{3,8}\b|\b(?:rgba?|hsla?|oklch|oklab|lab|lch|color)\(|^(?:white|black|red|green|blue|yellow|orange|purple|pink|gray|grey|gold)$/i;
const COLOUR_KEY =
  /^(?:color|background|backgroundColor|border(?:Top|Right|Bottom|Left)?(?:Color)?|outline(?:Color)?|fill|stroke|boxShadow|textShadow|caretColor|accentColor)$/;

/** F-COLOUR-1: a colour value of the game's own instead of a `--bui-*` token */
export default {
  name: 'colour-from-tokens',
  run: context => [
    ...classFaults(
      context,
      (_, utility) => ownColour(utility),
      token =>
        `${token} is a colour of its own: take it from a --bui-* role (bg-bui-surface, text-bui-muted).`,
    ),
    ...styleFaults(
      context,
      (key, value) =>
        COLOUR_KEY.test(key) &&
        typeof value === 'string' &&
        COLOUR_VALUE.test(value),
      (key, value) =>
        `${key}: '${value}' is a colour of its own: take it from a --bui-* role (var(--bui-primary)).`,
    ),
  ],
} satisfies Check;
