---
status: done # todo | doing | done
step: N+ # design decision D9 (owner): settings too wide, labels too far from their controls
depends: [window-edge]
pr: 293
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

**Before and after (pause menu, `Music` 7).** Before, the value ended at the window's content edge,
the width of the window away from its name on a phone's stage. Now it starts 4 stage pixels (the
`regular` gap) after the longest name, `Messages`, on both stages (`picker-settings.spec.ts` measures
it). Tall `Stepper` rows in a `Content` (stepper, form-pages, text-field and mood-board stories) moved
from the row's end to the control column the same way.

**Included.** `picker.styles.ts`/`picker.tsx`, `parts.styles.ts`, `form.styles.ts`,
`form-pages.styles.ts`; the pages and rules of window, setting, stepper and picker.

**Not included, follow-ups.**

- A label-column contract every row container offers (`Content`, `Picker`, `Form`), instead of each
  one doing it its own way
- Tall text fields aligned to the column (they stay stacked, label above)
- A `Picker` in columns keeps a setting's value at the row's end (the columns are its own)
- A `Form` outside a `Content`: no label column, a stepper's value stays at the row's end
- A `Readout`'s number (it only reads, it stays at the row's end on a tall stage); new baselines,
  which `pnpm vrt:update:ci` makes after asking

**Acceptance criteria.**

- The value of a `PickerSetting` and of a `Stepper` sits after the label column on the wide and the
  tall stage; no cursor, focus or layout check fails
- A menu that mixes settings, Back and plain items looks right
- `pnpm blip:check`, `pnpm blip:spec`, `pnpm test` pass

**Follow-up (seen in the baselines).** On the tall stage a `Stepper`'s hint ("How fast lines are
written out.") now wraps inside the value column, three lines, where it used to span the window.
Let a hint span both columns (`col-span-full` under the row) in its own task.
