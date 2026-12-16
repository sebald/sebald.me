---
status: done # todo | doing | done
step: J
depends: [validate]
pr:
---

# `own-controls`: Report a plain button or input where Blip has a part

**Problem.** `blip validate` said nothing about a screen built from `<button>` and `<input>`,
and no rule said not to. Systomic's `replaces` contracts (raw element to component) gave the idea.

**Outcome.** Two rules, `C-BUTTON-6` and `C-TEXT-FIELD-4`, with the checks `no-own-button` and
`no-own-input`.

**Not included.** A `<div onClick>`, `<select>`, `<textarea>`, `<dialog>`. Contracts as data.

## Notes

- **What counts as a button of its own:** one with words or a `PixelIcon` on it. One that holds an
  `img`, an `svg` or a component of the game's is a tile of its art, and one with nothing on it an
  area to tap; Pushback has both (the role picker, the stage's Continue). So an icon drawn by hand
  as an `svg` in a plain button is not reported, nor is one with words beside a component of the
  game's (`Sell <Badge />`): it can't be told from a tile with its name
- **Warnings, not errors.** `kitShare` is 0 for a run with a `validate` error, and only setups with
  the CLI can see one before they finish. A warning is reported and decides nothing
- **Checked on the code of past runs** (`~/.cache/blip-eval`, no new runs): 22 of 382 `no-cli` runs
  have one, 0 of 364 `cli` runs. Every one reported has a Blip part that does the job. The rules
  were written after seeing these runs, so this is no evidence for the sweep
- Pushback has one finding, the glossary's tabs, built by hand before `Tabs`
