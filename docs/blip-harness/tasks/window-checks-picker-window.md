---
status: todo # todo | doing | done
step: H # follow-up of window-picker-window
depends: [window-picker-window]
pr:
---

# `window-checks-picker-window`: the other window checks see a `PickerWindow`

**Problem.** `window-picker-window` made C-WINDOW-1 read a `PickerWindow` as a window of its
own (`WINDOWS` and `owned()` in `cli/validate/helpers.ts`). The other checks that name
`Window` still read everything below it as the outer window's, so a stacked window's parts
count for the menu under it (found by the PR's cleanup review):

| Check                                                                 | What goes wrong                                                                                            |
| --------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `menu-back-item`                                                      | A menu whose `PickerWindow` holds a `Form` is skipped as a form (missed fault)                             |
| `window-legend`                                                       | The `PickerWindow`'s `Legend` counts for the outer window, and its input asks the outer one for a `Legend` |
| `window-nested` (C-WINDOW-7)                                          | A `Window` inside a `PickerWindow` is not reported                                                         |
| `button-in-actions`, `bitmap-text-in-window`, `picker-named-by-title` | A `PickerWindow` outside any `Window` is not checked                                                       |

**Outcome.** Each reads its window's own parts with `owned(context, win, ...WINDOWS)` and
checks a `PickerWindow` like a `Window` where the rule holds for it, with a fixture per case.
Open: does a `PickerWindow` need its own `Legend` (C-WINDOW-6)? The pick-then-edit example
gives it one.

Also open from the same review: `exclusive()` knows only `cond ? a : b`; `{x && <Picker />}`
beside `{!x && <Form />}` still counts as both.
