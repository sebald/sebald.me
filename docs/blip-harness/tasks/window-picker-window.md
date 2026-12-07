---
status: done # todo | doing | done
step: H # found by the eval own-scope-2
depends: [validate, validate-own-lines]
pr: 312
---

# `window-picker-window`: C-WINDOW-1 reads a `PickerWindow` as a window of its own

**Problem.** `window-menu-or-form` (C-WINDOW-1) counted what lies inside a `PickerWindow` as
the enclosing `Window`'s: a `Form` in the stacked window made the menu "a menu and a form",
a `Picker` in it made "2 Pickers". The `pick-then-edit` pattern is exactly that shape, so
Blip's own example got the warning once its imports name the package. In the eval
`own-scope-2` it was 13 of `plan`'s 27 warnings (every `rename` and `tactics` run, which
follow the pattern) and 10 of `no-cli`'s; agents with the CLI were told to undo the pattern
the docs teach. Nothing caught it because the examples import by relative path, so the
validator sees none of the kit in them and they pass unchecked.

The same run showed a second false positive: an `Empty`'s Picker and the list's Picker on
the two branches of `items.length === 0 ? … : …` (the shape `empty`'s rules ask for) counted
as two Pickers.

**Outcome.** The check runs on `Window` and `PickerWindow`, each counting only what is its
own: `owned()` takes names that bound it besides the container's own. A `PickerWindow` that
is a menu and a form at once is reported (the message names which window). Parts on the two
branches of one `cond ? a : b` never render together and don't count against each other.
With the fixed CLI no run of `own-scope-2` has a C-WINDOW-1 left.

**Included.**

- `cli/validate/helpers.ts`: `owned(context, container, ...bounds)`.
- `cli/validate/helpers.ts`: `exclusive(context, a, b)`, two elements on a ternary's two
  branches.
- `cli/validate/checks/window-menu-or-form.ts`: both windows, bounded by each other, and
  only parts that can render together.
- Fixtures: pick-then-edit with a form and with a menu stacked over the item, an `Empty`'s
  Picker or the list's (clean), a
  `PickerWindow` with a Picker and a Form (fault).
- `cli/validate/examples.test.ts`: every example, imports rewritten as the pack step does,
  through `blip validate`. Eight examples had findings; they are listed in the test
  (`KNOWN`), which fails on any other and on a listed one gone. Sorting them out is
  `examples-validate`.
- `cli/validate/test-context.ts`: the rules and manifest the validator's tests share.

**Not included.** The eight examples' findings (`examples-validate`). Re-collecting
`own-scope-2` with the fixed CLI: free, after merge.
