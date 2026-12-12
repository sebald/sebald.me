---
status: done # todo | doing | done
step: H # follow-up of window-picker-window
depends: [window-picker-window]
pr: 313
---

# `menus-forms-pattern-links`: menus and forms leads to the pattern pages

**Problem.** In `own-scope-2`, `cli` built rename and tactics with a `PickerWindow` in 3 of
10 runs, `plan` in 10 of 10, `no-cli` in 9 of 10. Nearly every `cli` run read
`blip docs menus-and-forms`, whose "Screens in steps" named "Pick, then edit" without its
page and offered "two steps, or two windows side by side" for a list and one item's values.
The 7 `cli` runs without it built exactly that (3 split, 3 in two steps, 1 `Dialog`); the 3
with it opened `pick-then-edit` by chance. Not caused by the false C-WINDOW-1: in their transcripts none of
the 7 got it from `blip validate` (counted, not inferred).

**Outcome.** Each pattern in "Screens in steps" links to its page (`blip docs <id>` in the
CLI), and pick then edit says the form window stacks over the menu as a `PickerWindow`.
Whether `cli` now picks the pattern needs a new eval label (paid, ask first).
