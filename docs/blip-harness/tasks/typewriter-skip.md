---
status: todo # todo | doing | done
step: H # follow-up of eval-scorer-fixes
depends: [eval-scorer-fixes]
pr:
---

# `typewriter-skip`: the kit takes the press or tap that skips a line

**Problem.** C-TYPEWRITER-2 asks for "a press or a tap" to skip the typing, and the kit has no
part for either: a game wraps the line in a `<div onClick>` and writes its own `useKeys({ Enter })`.
`eval-scorer-fixes` taught the scorer and `no-own-arrow-keys` to let both pass when they hold
or sit beside a `Typewriter`, by the names they wrap and render rather than by what they do. A
button dressed as a typing line still passes, and a new dialogue surface needs another name in
the scorer's list (found by the PR's altitude review).

**Outcome.** The kit owns it, for example an `onSkip` (or `onAdvance`) on `Line` or a dialogue
pattern that takes the press, the tap and Enter/Space, with its docs, a story, a spec and a
changeset. Then the tap-surface list in `evals/blip/lib/tree.mjs` and the `Typewriter` case in
`no-own-arrow-keys` go, and the `talk` task's runs are read by the kit's own part.
