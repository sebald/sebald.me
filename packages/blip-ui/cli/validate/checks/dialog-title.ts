import type { Check } from '../check.ts';

/** C-DIALOG-1: a `Dialog` without a `Title` inside it */
export default {
  name: 'dialog-title',
  run: ({ elements, descendants }) =>
    elements
      .filter(el => el.blip && el.name === 'Dialog')
      .filter(el => !descendants(el).some(d => d.blip && d.name === 'Title'))
      .map(el => ({
        anchor: el.node,
        at: el.node.openingElement,
        message: 'This Dialog has no Title: a screen reader names it by one.',
      })),
} satisfies Check;
