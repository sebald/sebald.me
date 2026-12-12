---
status: done # todo | doing | done
step: H
depends: [eval-tasks, plan-skill]
pr: 306
---

# `eval-hard-tasks`: Tasks that can tell the configurations apart

**Problem.** On build `bbfba18b` (`results/2026-12-06-plan-skill`) `no-cli`, `cli` and `plan`
score the same on almost every measure: clean builds 18/18, no invented exports, no `validate`
errors, a median of 100% on the judged statements. That is a ceiling: five of the six tasks
build a new screen from an empty file, and the docs in `node_modules` are enough for that. The
one task that differed, `camp-rest`, is the only one that changes a screen built by hand
without Blip. And `no-cli` wasn't clean: it could read the package's `plugin/skills`.

**Outcome.** Three tasks that change an existing hand-made screen and need parts of the kit that
are rare or easy to get wrong, a `no-cli` with nothing of the harness but the docs, and a
decision rule written before the run.

**Included.**

- `talk` (changes `camp.tsx`): Maud's sentences typed out one at a time, a reply picked, her
  answer. Unstated: skipping the typing on a press, reduced motion, Maud named in words
  (`Typewriter` and `Line` leave all three to the screen: `C-TYPEWRITER-2`, `-3`,
  `A-LINE-1`).
- `use-items` (changes a new hand-made `pack.tsx`): an item, then a member, through
  `applyItem`. Unstated: the Rope shown as unusable on the list, a member at full HP refused and
  told why, the pack on a phone.
- `rename` (changes a new hand-made `party.tsx`): a member, then a name, through `rename`.
  Unstated: a real text input (a phone's keyboard, which the ticket no longer mentions), an empty name refused in words
  (`C-TEXT-FIELD-2`), the keys shown (`C-TEXT-FIELD-3`).
- The template: `NAME_MAX`, `MAUD_TALK`, an item's `restores`, the `healthy` fixture,
  `applyItem` and `rename` in `state.ts` (refusing with `full` and `name`), the two hand-made
  screens registered as `pack` and `party`.
- `run.mjs`: `no-cli` also removes the package's `plugin` and `dist/cli` (`NO_CLI_REMOVES`), so
  the command can't be run through `node` either.
- `aggregate.mjs`: the `allPassed` measure the decision rule reads, and `screensChanged` (from
  git, no judge): the runs that changed `src/screens/index.ts`, i.e. added a screen.

**Not included.** Running the label (it spends the subscription: by hand, after this is
merged). Changes to the six earlier tasks.

**Decision rule, fixed before the run** (replaced by [`eval-fixes`](eval-fixes.md) before it ran). Label on one build: the three new tasks × `no-cli`,
`cli`, `plan` × 5 repetitions (45 runs, about $7, judging about $5). Read from `summary.md`,
per task:

- **The measure** is `allPassed`: the runs with every statement passed, stated and unstated. A
  run with a judge error or a skipped statement is left out; it is judged again before the rule
  is read.
- **A configuration wins a task** when its `allPassed` is at least 2 runs above `no-cli`'s and
  it is not worse on that task: no lower `builds` share, no higher median of `validateErrors`,
  no higher median of `invented` (imports from Blip that are not exports), and no more runs
  with `screensChanged` (a new screen where the ticket says to change the one there).
- **`cli` and `plan` are read separately.** The CLI earns its place if the same one of them
  wins at least two of the three tasks.
- **A close result gets a second round, fixed now, not after the numbers.** If the best of
  `cli` and `plan` wins exactly one task, or wins two but one of them by exactly 2 runs, then
  that configuration and `no-cli` run 5 more repetitions on every task where its gap is 1 to 3
  runs (at most 30 runs, about $8 with judging). On those tasks the bar becomes 4 of 10. The
  rule is then read once more, with no further round.
- **Why the second round.** Five runs is few: if the CLI changed nothing, a 2-run gap would turn
  up by chance on about one task in four, and the rule as a whole would pass by luck about one
  time in five. The second round makes a lucky pass rarer, and makes a modest real gain less
  likely to be missed.
- **Otherwise** the harness's investment in the CLI stops, and the docs are what ships.

**Acceptance criteria.**

- No ticket names a Blip component, a rule or the CLI (checked against every export of
  `packages/blip-ui/src/index.ts`; `screen` is allowed, as in the earlier tickets)
- Each new task changes a screen that already exists and says so
- Every unstated statement is reachable through a fixture in the task's URLs or is judged from
  the diff, with a `note` where the judge needs the kit's behaviour
- Each rubric has 3 to 6 statements, none that the starter screen already passes
- The decision rule can be read from `summary.md` (`allPassed` and `screensChanged` per
  configuration and task)
- The template type-checks and builds against the packed kit; the two screens render wide and
  on a phone
- `node --test evals/blip/*.test.mjs` passes

**Depends on.** [`eval-tasks`](eval-tasks.md), [`plan-skill`](plan-skill.md).

**Changes in the eval.** Three tasks, and a `no-cli` without the plugin, so a label after this
one is not comparable with `plan-skill` on `no-cli`.

## Notes

- **Hand-made screens, not "starters without Blip".** The template had Blip only in its
  `Stage`; the five new-screen tasks were never copying Blip code. What `camp-rest` tests is
  changing a screen that exists, so all three new tasks do that.
- **`blip search` and `talk`.** The ticket's sentence about letters appearing finds `hooks`,
  `text`, `field`, `options`, neither `Typewriter` nor `Line`: a gap the run will show, left
  as it is (no pattern, like `quests` and `camp-rest`).
- **Tonic restores HP** (30), as its description says; no item restores MP, so `applyItem`
  has one effect.
- **"Same screen" is checked by git, not by the judge.** Each rubric had a statement that the
  work goes into the existing file and no screen is added. It was dropped to keep six
  statements: in `camp-rest` it passed 15 of 15 runs (`day-zero` and `plan-skill`), so as a
  judged statement it only raised scores. A run that adds a screen still must not pass
  unnoticed, so `screensChanged` counts it without the judge, and the rule reads it as a
  "not worse" condition. A helper file next to the screen is not a new screen and doesn't
  count.
