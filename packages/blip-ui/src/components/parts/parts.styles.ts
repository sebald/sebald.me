import { cva } from '../../utils/styles';
import { text } from '../text/text.styles';

/**
 * How a column of form rows places them, `Content`'s and a `Form`'s
 * (inside a `Content`) alike, so a form's rows look as the window's own
 */
export const rows = [
  // Every row spans the columns; a field and a readout take them over
  // (below), the rest is a row of its own across them
  '*:col-span-full',
  // Form rows start 8 in, a cursor column as a Picker's and Actions':
  // a focused field's cursor has room left of its label, and the
  // names line up with a menu's labels and the buttons
  '*:data-[slot=field]:ml-cursor-column *:data-[slot=readout]:ml-cursor-column *:data-[slot=ledger]:ml-cursor-column *:data-[slot=meter]:ml-cursor-column',
  // A readout's name in the label column, its number where the controls
  // start, as a field's value; upright, its number at the row's end
  'not-tall:*:data-[slot=readout]:grid not-tall:*:data-[slot=readout]:grid-cols-subgrid',
  'tall:*:data-[slot=readout]:flex tall:*:data-[slot=readout]:justify-between',
  // A field in it has its label in the column, the words under the
  // control after it, a stepper's as a text field's: every description
  // and error in a window starts on one edge, the control column's. These
  // areas override the `Field`'s own stepper areas by source order (the two
  // selectors weigh the same). On a tall stage a text field stays stacked,
  // as anywhere; a stepper's field takes the same areas where the container
  // has the columns (`tallSteppers`, `contentSteppers`).
  // The label spans the rows and a last row takes what a label on two
  // lines adds, so the words stay right under the control
  'not-tall:*:data-[slot=field]:grid-cols-subgrid',
  "not-tall:*:data-[slot=field]:[grid-template-areas:'label_control_control'_'label_description_count'_'label_error_count'_'label_._.']",
  'not-tall:*:data-[slot=field]:grid-rows-[auto_auto_auto_minmax(0,1fr)]',
  'not-tall:*:data-[slot=field]:*:data-[slot=field-label]:mb-0',
  // A row of buttons after the rows is a section's room below them (the
  // gap and as much again): what can be done reads apart from the rows,
  // not as one more of them
  '*:data-[slot=actions]:has-[>[data-slot=button]]:not-first:mt-regular',
];

/**
 * A tall stage has no label column for a text field, whose label goes
 * above it, but a stepper's field keeps one: its value right after the
 * longest label, as a `PickerSetting`'s, and not at the window's edge. So
 * a `Content` that holds a stepper has its columns on a tall stage too
 * (`content`), and the containers in it that pass them on (`Form`,
 * `FormPages`, a page) take them by subgrid, only in such a `Content`
 * (`group/content`): a stepper's field there has the same areas as on a
 * wide stage, its words in the control column. A tall `Form` outside a
 * `Content` has no columns, and its steppers keep the value at the row's end
 */
/** The stepper's field in a `Content` of its own: its columns are the `Content`'s */
export const contentSteppers = [
  'tall:has-[[data-slot=stepper]]:grid-cols-[max-content_minmax(0,1fr)_max-content]',
  'tall:has-[[data-slot=stepper]]:*:data-[slot=field]:has-[>[data-slot=stepper]]:grid-cols-subgrid',
  "tall:has-[[data-slot=stepper]]:*:data-[slot=field]:has-[>[data-slot=stepper]]:[grid-template-areas:'label_control_control'_'label_description_count'_'label_error_count'_'label_._.']",
  'tall:has-[[data-slot=stepper]]:*:data-[slot=field]:has-[>[data-slot=stepper]]:grid-rows-[auto_auto_auto_minmax(0,1fr)]',
];
/** The same in a container inside such a `Content`: it passes its columns on too */
export const tallSteppers = [
  'tall:group-has-[[data-slot=stepper]]/content:grid-cols-subgrid',
  'tall:group-has-[[data-slot=stepper]]/content:*:data-[slot=field]:has-[>[data-slot=stepper]]:grid-cols-subgrid',
  "tall:group-has-[[data-slot=stepper]]/content:*:data-[slot=field]:has-[>[data-slot=stepper]]:[grid-template-areas:'label_control_control'_'label_description_count'_'label_error_count'_'label_._.']",
  'tall:group-has-[[data-slot=stepper]]/content:*:data-[slot=field]:has-[>[data-slot=stepper]]:grid-rows-[auto_auto_auto_minmax(0,1fr)]',
];

/** The parts' own look; where they sit is the container's */
export const parts = {
  /** A heading's look */
  title: cva({
    base: [
      text.heading(),
      // A tag after the name (a turn, a state) has its room here, as in a
      // menu row or a tab
      '*:data-[slot=tag]:ml-related',
    ],
  }),
  /**
   * Three columns the rows in it share (a `Field` and a `Readout` take
   * them over by subgrid): the labels, as wide as the longest; the
   * controls right after them, 4 stage pixels on; what is left at the end
   * of a line (a field's count). So a value sits by its name and the
   * window is as wide as its rows. On a wide stage it is as wide as its
   * rows too, not as the window (a legend can make that wider): a text
   * field's line, which fills its cell, ends where the rows need it to,
   * its count under that end. Not on a tall stage, where there is no
   * room for a column: a text field's label goes above it. A stepper's
   * field keeps the columns there (`contentSteppers`). Its children are
   * rows, 4 stage pixels apart: the one gap every screen would otherwise
   * spell for itself
   */
  content: cva({
    base: [
      'group/content m-0 grid gap-regular not-tall:grid-cols-[max-content_minmax(0,1fr)_max-content] not-tall:self-start',
      ...contentSteppers,
      ...rows,
    ],
  }),
  /**
   * Side by side 12 stage pixels apart, the room a focused `Button`'s
   * cursor needs between two (`foundations/focus.mdx`): 3 seen from its
   * button, at least twice that from the one before; buttons wrapped
   * onto a second line 4 under the first. Its parent puts a section (8)
   * above it when rows come before it. Holding buttons, it starts 8 in,
   * a cursor column like a `Picker`'s: the first button's cursor has
   * room, and the buttons line up with a menu's labels
   */
  actions: cva({
    base: [
      'flex flex-wrap items-center gap-x-cursor-apart gap-y-regular',
      // Holding a menu, a column that may get less room than the menu's
      // rows (a window in a `Screen`): the menu takes the cut and scrolls,
      // the rest of the window keeps its size. The menu is as wide as its
      // rows, so a setting's value sits by its name even where the legend
      // makes the window wider; held upright it spans the width, so a tap
      // anywhere on a row reaches it. A button beside it keeps its own
      'has-[>[data-slot=picker]]:min-h-0 has-[>[data-slot=picker]]:flex-col has-[>[data-slot=picker]]:items-start tall:*:data-[slot=picker]:self-stretch',
      // A list with its position takes all the room it is given, high and
      // wide: narrowed, it keeps its size, the rows after it and its
      // values' columns staying where they were
      'has-[>[data-positioned]]:flex-1 *:data-positioned:flex-1 *:data-positioned:self-stretch',
      'has-[>[data-slot=button]]:pl-cursor-column',
    ],
  }),
};
