---
status: done # todo | doing | done
step: H # follow-up of the own-scope-2 audit
depends: [eval-fixes]
pr: 314
---

# `eval-scorer-fixes`: the scorer stops counting what the tasks ask for

**Problem.** The second audit of the eval (on `own-scope-2`) found scorer rules that mark a
run down for what its task asks, and noise from formatting:

- **A tap on a dialogue line counted as a hand-made control.** `talk` asks for a line the
  player moves on from, and the typewriter's rule asks for "a press or a tap" to skip
  (C-TYPEWRITER-2); the kit has no part for the tap. `<div onClick={advance}>` around the
  `Line` or `Window` failed `usesKit` in `plan/talk-1`, `-3`, `-5` and `no-cli/talk-1`.
- **A dialogue's Enter counted as the menu's.** `no-own-arrow-keys` (C-MENUS-AND-FORMS-1)
  read the whole file: `useKeys({ Enter })` in the component that types a line was flagged
  because the reply `Picker` is in another component of the same file.
- **`prettier --write` made template lines the run's own.** Four runs reformatted the screens
  (quote style), and every changed template line counted as theirs: the three `no-cli` runs
  with 20 to 22 warnings and `cli/camp-bars-5` with 19.
- **`results.json` didn't say which validator scored it.** The collector's version followed
  only `collect.mjs` and `lib/`, so a re-collect after #312 still said `3a91264e`.

`F-LENGTH-3` on `camp-bars` is not one of these: every run adds a spacing in `--px` beside the
template's own, which the kit's rule forbids. That makes `camp-bars` a floor task, for
`eval-power`, not a scorer fault.

**Not evidence.** These rules were picked after seeing which runs failed, and the false marks
fell mostly on `plan`. A re-score of `own-scope-2` checks the scorer, nothing more; only the
next label, scored by these rules from the start, counts.

**Outcome.**

- `lib/tree.mjs`: a press handler on a raw element whose children are only Blip `Window`,
  `Line` or `SpeechBubble` with a `Typewriter` inside is a wrapper, not a control; a role, a
  `tabIndex`, any other child or a `Line` that doesn't type still makes it one (tests)
- `no-own-arrow-keys`: the arrows anywhere in a file with a `Picker` or `Form`; Enter and Space
  too, except in a component that renders a `Typewriter` and no `Picker` or `Form` (fixtures,
  a screen's Enter around its menu component included)
- Both by names, not by what the handler does: `typewriter-skip` gives the kit the part
- `template/.prettierrc.json` in the template's style, `pack.tsx` formatted to it
  (`prettier --check` passes on `src`)
- `collectorVersion()` also follows `packages/blip-ui/cli` and `packages/blip-ui/src`
