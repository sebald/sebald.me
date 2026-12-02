---
status: doing # todo | doing | done
step: N+ # design decision D9 (owner): settings too wide, labels too far from their controls
depends: [window-edge]
---

# `setting-label-column`: A setting's value right after the label column

**Problem.** A `PickerSetting` row pushed its value to the row's end (`ml-auto`, `-mr-control`). On
the tall (phone) stage a `Screen` widens the window to the stage, so the value sat at the far edge,
far from its name (the pause menu: `Music` at the left, `7` 300 px away). A `Stepper` in a form kept
its value right after a label column, but only on the wide stage; on the tall one it went to the
row's end too.

**Outcome.** Decision D9: a setting's value sits right after the label column on both stages. The
`PickerSetting` rows of one `Picker` share a label column as wide as the longest name, the value
follows it (a `regular` gap, 4 stage pixels, from the name), and the window may still span the
phone. Rows around them (Back, a plain `PickerItem`, with or without a `PickerItemValue`) keep the
whole width.

**Mechanism.** The one `Content` already uses, subgrid. A menu with a setting in it
(`has-[[data-slot=setting]]`, `Picker`'s `menu`) gets four columns: the cursor's, the label's
(`minmax(0, max-content)`), the value's (auto) and the rest (`1fr`, which keeps a whole-row tap
target); menu, group, row and the row's button take them by subgrid, as a columned list already
does. A setting's wrapper spans the label column and the value's. A list in columns keeps its own
columns and the old placement. For the steppers, `Content` takes its three columns on a tall stage
too when it holds a stepper, and the `Form`, `FormPages` and `FormPage` between pass them on by
subgrid on both stages; a stepper's field takes the label column and the control column, its words
the row's width (a text field is still stacked on a tall stage).

**Before and after (screenshot pixels, pause menu, `Music` 7).** Wide (768 px shot): the value ended at the window's content edge (x 333) and now follows `Messages`, the longest label (x 300); tall (450 px shot): x 354 before, x 211 now. Tall `Stepper` rows (stepper, form-pages, text-field and
mood-board stories): the value was at the row's end, now after the label column.

**Included.** `picker.styles.ts`/`picker.tsx`, `parts.styles.ts`, `form.styles.ts`,
`form-pages.styles.ts`; the pages and rules of window, setting, stepper and picker.

**Not included.** A `Readout`'s number (it only reads, it stays at the row's end on a tall stage);
new baselines, which `pnpm vrt:update:ci` makes after asking.

**Acceptance criteria.**

- The value of a `PickerSetting` and of a `Stepper` sits after the label column on the wide and the
  tall stage; no cursor, focus or layout check fails
- A menu that mixes settings, Back and plain items looks right
- `pnpm blip:check`, `pnpm blip:spec`, `pnpm test` pass
