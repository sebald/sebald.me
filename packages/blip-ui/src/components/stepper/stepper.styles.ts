import { cva } from '../../utils/styles';

/**
 * A value between its step arrows, the control of a `Field`. It takes the
 * control's whole cell, so a tap anywhere on the row reaches it. The
 * arrows show only where Left and Right work: while it has the keys'
 * focus (bright, the `Field`'s cursor at the label in yellow) or the
 * pointer, so a window of steppers reads as names and values, not a
 * column of arrows. Their room is kept, so nothing shifts. Under a
 * finger there is no cursor: the arrows stay, dim, as the sign that a
 * tap steps it. The value stays bright. Nothing moves: a value changes
 * at once, as list navigation does
 */
export const stepper = {
  root: cva({
    base: [
      // On the value's baseline, so it lines up with the label beside it
      'group/stepper flex min-w-0 cursor-pointer items-baseline justify-start gap-regular outline-none select-none',
      'text-(--bui-dim) focus-visible:text-(--bui-text-bright)',
      // A thumb's target, 44 CSS pixels high, half of what the line lacks
      // (`--s-reach`) above it and half below. It reaches into the gap
      // around the row, and the row makes up what the gap lacks, so the
      // targets of two steppers meet and never overlap: each keeps its 44.
      // The words under it start where its target ends
      'relative [--s-reach:max(0px,calc((2.75rem-1lh)/2))]',
      'touch:my-[max(0px,calc(var(--s-reach)-(--theme(--spacing-regular))/2))]',
      'touch:not-last:mb-[max(0px,calc(var(--s-reach)-(--theme(--spacing-joined))))]',
      "touch:before:absolute touch:before:inset-x-0 touch:before:-inset-y-(--s-reach) touch:before:content-['']",
      // Disabled, it ignores the pointer too: no arrows on hover
      'aria-disabled:pointer-events-none aria-disabled:bui-disabled',
    ],
  }),
  /** The step arrows, centred on the line, either side of the value. Hidden at rest where there is a pointer */
  step: cva({
    base: [
      'self-center',
      '[@media(hover:hover),(pointer:fine)]:opacity-0',
      'group-hover/stepper:opacity-100 group-focus-visible/stepper:opacity-100',
    ],
  }),
  /**
   * The value, centred in the room of the longest of its values
   * (`--bui-value-chars`), so the arrows stay put as it changes and stand
   * by it. It starts right after its label, in a window's control
   * column, where a text field's line starts. The stepper itself still
   * takes the whole column, so a tap anywhere on the row reaches it
   */
  value: cva({
    base: 'min-w-[calc(var(--bui-value-chars,6)*1ch)] text-center text-(--bui-text-bright)',
  }),
};
