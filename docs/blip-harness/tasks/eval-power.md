---
status: done # todo | doing | done
step: H # follow-up of the own-scope-2 audit
depends: [eval-scorer-fixes]
pr: 315
---

# `eval-power`: a label large enough to decide, read by one measure fixed first

**Problem.** The audit of `own-scope-2` found that a label of 5 tasks × 5 runs can't confirm
a gain of 20 pp (the interval's lower end passed 0 in 2.5% of simulated labels), that the
measures it read were one signal picked after the results were in, and that the docs had been
tuned on the very tasks the label measured (#313's text names "rename a hero"). `tactics` sat
at the ceiling on every measure. `camp-bars` sat at the floor on every validator measure
(`F-LENGTH-3`: every run adds a `--px` gap beside the template's own).

**Outcome.**

- **Ten tasks, six new**: `opening`, `bestiary`, `travel`, `spoils`, `quest-notice` and `mute`,
  written after the docs were last tuned, beside `talk`, `use-items`, `rename` and `camp-bars`.
  `tactics` goes. The new ones reach parts no task used yet (`Notification`, `Ledger`,
  `IconToggle`/`Controls`, `Empty`, a `Picker` with rows not available yet) and four have no
  pattern that search finds (README, "Which task matches which pattern")
- **The template** gains what they need: six enemies with where they are found and the ones met,
  the places with their fares and the ones reached, each member's experience, a fight's spoils,
  quest news and a muted music; `travel`, `collectSpoils`, `readNews` and `newGame`. `tactics`
  and `setTactics` go
- **The rule in code** (`evals/blip/lib/rule.mjs`), read by `summary.md` for the `eval-power`
  label only: `cli` against `no-cli` on `doneRight`, every task × 10 repetitions, a win is the
  95% interval's lower end above 0 and a difference of at least +15 pp. `clean` and the
  validator's counts are reported and decide nothing. `camp-bars` stays: its floor was the
  validator's, which no longer decides
- **The judge checked first**: the rule counts only once `labels.mjs compare --label
  eval-power` says the judge agrees with my hand labels on at least 90% of the statements
  (one run per task, about 55 statements). Hand labels are now kept per label
  (`labels/<label>/`), day zero's moved to `labels/day-zero/`
- **Interleaved**: `run.mjs --config no-cli,cli` starts each task's runs of both side by side,
  the one that goes first turning, so neither runs in a block of its own
- **The "Against no-cli" table** of every label now reads its intervals at 5% together over
  the configurations compared (`familyLevel` in `lib/compare.mjs`): 95% for one, 97.5% for two
  as before

**Decision rule, fixed before the run.** Label `eval-power`, one tarball of Blip UI packed from
`blip-harness` once this is merged, `claude-sonnet-5-5`:

```bash
pnpm eval:blip --label eval-power --config no-cli,cli \
  --tasks bestiary,camp-bars,mute,opening,quest-notice,rename,spoils,talk,travel,use-items --reps 10
node evals/blip/collect.mjs --label eval-power --judge
node evals/blip/labels.mjs init --label eval-power   # then I label, then:
node evals/blip/labels.mjs judge --label eval-power && node evals/blip/labels.mjs compare --label eval-power
```

200 runs (about $30) and judging (about $36). Before reading:

- Every `no-cli` run with `reachesCli` is listed and run again; more than two and the label is
  void until the leak is closed
- A run with a judge error is judged again (`summary.md`'s Decision says "not read" until none
  is left and every cell has its 10 runs)
- The judge's agreement is at least 90%. Below that, the statements it and I disagree on are
  rewritten and judged again, and the label is read only after

Then `summary.md`'s **Decision** is the answer: a win, or no win. No second round, and no other
measure, task or threshold is read in its place. **No win** stops the harness's investment in the
CLI; the docs are what ships.

**What the rule can see** (`compare.mjs` simulated, `no-cli` at 20 to 60% `doneRight` per task,
300 labels each):

| True gain | 10 tasks × 5 | 10 tasks × 10 (this label) |
| --------- | -----------: | -------------------------: |
| 0 pp      |           0% |                         1% |
| 15 pp     |          15% |                        34% |
| 20 pp     |          27% |                        53% |
| 30 pp     |          68% |                        94% |

It almost never passes by chance. Five repetitions would find a gain of 20 pp only one time in
four, so the label runs ten: 20 pp about one time in two, 30 pp nearly always. The +15 pp floor never binds here; the interval does.

**Not evidence.** `own-scope-2`, re-scored or not, decides nothing; only this label does.

**Acceptance criteria.**

- No ticket names a Blip export or one of the words that point at one (checked against
  `packages/blip-ui/src/index.ts`)
- Each new rubric has 4 to 6 statements, at least one `unstated`, none the starter passes
- The template type-checks and builds against the packed kit, and `prettier --check` passes on
  its `src`
- `node --test evals/blip/*.test.mjs` passes, with tests for the rule (committed values, win,
  no win, not read) and for the interleaved order

**Changes in the eval.** Six new tasks, `tactics` gone, a new template: not comparable with
earlier labels.
