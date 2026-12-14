---
status: todo # todo | doing | done
step: H # follow-up of eval-power and its three reviews (2026-12-14)
depends: [eval-power]
---

# `eval-design`: the next round measures whether the kit is used correctly

**Problem.** Three independent reviews of `eval-power` (scoring, rule coverage, labelling)
found that the harness measures whether a feature works far more than whether Blip UI is used
correctly, and that it never isolates what the CLI adds:

- **The decision measure ignores the rules.** `rule.mjs` reads `doneRightAnyColour`: builds,
  every statement passes, `usesKit`, no new screen. No `validate` finding counts, so none of
  the 47 mechanical checks decides anything. `usesKit` only asks that a kit part is there and
  no raw control is, not that the part is used right.
- **Most rules are unchecked.** Of 312 rules in 52 `*.blip-rules.yaml`, about 15% have a
  check, and those count only in `clean`. About 77% are checked nowhere, among them yellow
  only for "look here", one cursor per screen, one primary `Button`, Escape as Back, the
  reduced-motion fade, 44 px touch targets, contrast, a disabled control saying why, and the
  hooks (`useKeys`, `useTimeReadout`, `useFeedback`).
- **The statements are mostly about features.** Of 88 statements, about 23% depend on using
  the kit right, 36% are visible results plain HTML could meet too, and 41% are game logic
  only.
- **The labelling checked only the judge on those statements.** 54 random spots bound how
  often the judge passes wrongly. Three of the owner's fails were changed to pass after the
  assistant explained the code, which breaks "labelled cold": cold, 50 of 54 agree (wrong
  passes at most about 16%), not 53 of 54 (8.5%). The bound says nothing about the judge's
  fails, about the contested statements, or about cli and no-cli apart.
- **Result.** `eval-power` is "No win": +19 pp on `doneRightAnyColour` (interval −2 to
  +43 pp), +14 pp on `clean`, +9 pp on `doneRight`. One model, ten tasks, five better, four
  the same, one worse (`travel`, 40% against 70%).

**What the round sets out to show.** Blip is the design system, so using it as its rules
say is what "correct" means here. The claim is that **the CLI makes an agent use Blip more
correctly** than the docs alone (`cli` against `no-cli`). The measures below are built so
that "more correct" means following the kit's rules, not only a working feature.

**Outcome.** The next label decides on design-system use, with feature statements only where
the kit decides them, and its labelling is fixed in size and blind.

## 1. The decision measure counts design-system use

- A new measure, `usedRight`: builds, `usesKit`, no new screen, the task's **feature
  statement** passes (the feature exists at all: the kit used right for something that
  doesn't work is not correct use), every **kit statement** passes (part 2), and **no
  `validate` error**. Warnings are reported, not decisive.
- Beside it, always: `usedRight` without the `validate` errors. The cli agent can run
  `validate` before it finishes and no-cli can't, so in `eval-power` about a third of the
  gap came from `validate` alone (`clean` +14 pp, the same without `validate` +9 pp;
  camp-bars 0% against 50% with it, 100% both without). A win only with `validate` counted
  is reported as coming from `validate`.
- `blip validate` gains the rules that can be checked from code:
  - its own `keydown`/`addEventListener` for keys instead of `useKeys` (C-HOOKS-5), in the
    style of `no-own-arrow-keys`
  - two primary `Button`s on one screen (C-BUTTON-3)
  - a raw time shown (seconds, an ISO string) instead of `useTimeReadout` (C-HOOKS-6)
    These are CLI changes and help every game, not only the eval (changesets for Blip UI).
- The rendered pass gains, and the measure counts: touch targets of at least 44 px on the
  phone, one cursor per screen, and its existing escapes and cut text.
- `rule.mjs` gets the new label, measure, tasks and threshold, committed before any run
  (README, "decision rule"). `doneRightAnyColour` stays as a reading measure, so the new
  label can be set beside `eval-power`.

## 2. Rubrics: a statement stays only if correct kit use decides it

Per task, three kinds. Each statement says which it is, `"kind": "feature"` or
`"kind": "kit"`: `doneRight` counts both, `usedRight` gates on the feature statement and
counts every kit statement, and the summary says which kind a run failed on. `feature`
asks whether the feature exists or works, whatever it is built from; `kit` checks one of the
kit's rules, its parts, or its guidelines, writing and behaviour a hand-made element could
also meet included (a short sentence, no timer). Since `usedRight` needs both to pass, the
tag decides only how a fail is reported, not whether a run counts. The owner reviews the
borderline ones.

1. **Kit behaviour, kept:** what the kit gives when used right: a name a screen reader
   announces, `aria-pressed`, the cursor and keys, skipping a line, reduced motion.
2. **Design statements, new, judged from the diff:** the right part for the job; its own
   look, not restyled; spacing and colour by role; no hand-made stand-in for a kit part. One
   or two per task.
3. **Game logic, dropped:** except one statement that the feature exists at all.

Also `mute/tap-on-phone` asks for something that **looks like a button** to tap. Each task is
drafted and reviewed by the owner before anything is judged; mute and quest-notice first.

## 3. A fairer cli against no-cli

- `blip validate` in the cli agent's CLAUDE.md stays: checking its work is part of what the
  CLI is. The summary says so beside `clean`.
- **A third setup, `cli-no-validate`:** the CLI without `validate`, 10 runs per task like
  the others. The command says it isn't there (not only a line less in the agent's
  CLAUDE.md, which only mentions it: `pnpm exec blip` lists it). It shows how agents work
  without `validate`, which the measure without `validate` errors can't: running it likely
  makes them go over their code again and fix what the judge checks too. Read beside cli,
  never deciding.
- `no-cli`'s docs stop naming `blip` commands it doesn't have (README notes they "find
  nothing").
- **Tasks:** the ten of `eval-power` stay, so the new label can be set beside it. The docs
  were changed after `eval-power` on these tasks (#326 `useClock`, #328 `Typewriter`); the
  summary says so.
- **The template now shows a `Picker`** (the camp's list and the party's, so a row or an edit
  added to them can follow the kit's rules). Before, the screens agents edit showed only `Stage` and `useKeys`. Both setups
  start from it, so no-cli gets a working example in the file it edits, and the gap between
  cli and no-cli may narrow because of the template, not the CLI. That is the realistic
  case (a project that adopts Blip has Blip code in it), but the summary says so, and
  results are not compared with `eval-power`'s, which started from the hand-made list.

## 4. Labelling: fixed, blind, and only where the judge decides

Labels are still needed for whatever the judge decides (kit and design statements); the
mechanical checks need none, their tests cover them.

- **Hand labels** stay the gate: one run per task, at least 90% agreement.
- **Spots, fixed before the round:** 30 random passes, 15 per configuration, plus 10 of the
  judge's fails. One batch, no open-ended rounds.
- **Cold and frozen:** a label counts as given. The assistant explains nothing before it is
  set. A disagreement is recorded beside it, settled by playing the run, and reported apart
  ("adjudicated"); a statement that was read two ways gets a `note` or a sharper wording.
- `compare` reports the bound per configuration and says the spots cluster by statement.

## Order and cost

1. This plan, reviewed (free)
2. Rubrics drafted per task, reviewed (free)
3. `validate` checks, rendered-pass checks, the `kind` tags, `usedRight` and its
   counterpart without `validate`, and `cli-no-validate`, with tests (free; CI)
4. `rule.mjs` for the new label, committed (free)
5. The runs (paid: 10 tasks × 10 × 3 setups, half again `eval-power`'s 200 runs), then
   collect and judge (paid; about 9 statements per task against about 6 before), then hand
   labels and spots (free, the owner's time)

Steps 2 to 4 go in as few PRs as possible (Vercel). Nothing paid starts without asking.

## Decided (owner, 2026-12-14)

- The ten tasks of `eval-power` stay.
- Only `validate` **errors** decide; warnings are reported.
- 30 random passes (15 per configuration) plus 10 of the judge's fails.
- No `no-blip` setup: under this definition it scores zero on every kit measure by
  construction, so it can't be compared on `usedRight`.
- **The round is exploratory.** Most of the spread is between tasks (opening 100% in both
  setups, talk about 10%, travel worse with cli), so the interval narrows with tasks, not
  runs: about ±22 pp with 10, ±16 pp with 20, ±11 pp with 40. Ten tasks show the direction
  and which tasks gain; if it holds, a decisive round adds tasks (about 20).
- **`validate` errors are in the deciding measure**, with the same measure without them
  always beside it (part 1), and a `cli-no-validate` setup at 10 runs per task, read beside
  cli (part 3).
- **Every statement is tagged** `feature` or `kit`; the one feature statement per task
  stays and gates `usedRight` (part 2).
- **The rule is committed before any paid run**, with the rubrics in the same PR:

  | what                   | value                                                                                                                                                  |
  | ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
  | label                  | `eval-design`                                                                                                                                          |
  | measure                | `usedRight`                                                                                                                                            |
  | setups                 | `cli` against `no-cli`; `cli-no-validate` read beside                                                                                                  |
  | tasks                  | the ten, all in the pooled number (opening's and talk's rubrics were rewritten, and dropping tasks on old data is what fixing the rule first prevents) |
  | runs                   | 10 per task and setup                                                                                                                                  |
  | threshold              | 15 pp, the 95% interval's lower end above 0                                                                                                            |
  | judge agreement needed | 90%                                                                                                                                                    |
  | rubrics                | frozen at the commit the rule names                                                                                                                    |
  | timeouts               | a timed-out run fails                                                                                                                                  |
