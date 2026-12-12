---
status: done # todo | doing | done
step: H
depends: [eval-fixes]
pr: 308
---

# `eval-audit`: What an independent audit of the eval found, fixed before the label

**Problem.** After `eval-fixes`, an auditor with no stake in the harness (a fresh agent on a
clone of `blip-harness`, told to trust nothing) built crafted runs, transcripts and mutants
against the scorers and simulated the decision rule. Checked against the code and the
`plan-skill` runs, these held:

- **`clean` counted the template's faults.** `blip validate --changed-since` keeps a finding
  whose element holds a changed line. In `plan-skill`, every finding but two (`no-cli`
  `quests-1`) sat on template lines the run never touched (`camp-rest` 7 a run, `pause` 5). A
  `cli` run was clean mostly when `validate` showed it those faults and it fixed them, which
  `no-cli` can't see. Simulated: with the work no better, `cli` "wins" 37 to 41% of the time;
  10 pp worse on `doneRight`, still 21%.
- **A timed-out run left the measures** instead of failing them: four of five `cli` runs
  timing out and one clean gave +100 pp with an interval of 100 to 100. A run that removed
  `tsc`, or that `validate` failed on, also dropped out.
- **`usesKit` could be passed without the kit:** a `Picker` inside `<div hidden>` and the real
  controls as `div role="button"`.
- **`reachesCli` missed routes and flagged a harmless one:** another run's finished solution,
  transcript or kept session, a `plan` run's skill, this checkout, the public repo; and a
  `pnpm exec blip` that answered "command not found" counted (`no-cli` `quests-1`). No past
  run took one of the missed routes (`plan-skill` and `day-zero` transcripts read).
- **Found while checking the fixes: `doneRight` counted a new screen against every run**,
  also where the task asks for one (`fight-hud`, `pause`, `quests`, `saves`, `shop`: "Register
  it as …"). In `plan-skill`, 43 of 54 runs changed the screen list, so `doneRight` was 1 to 3
  of 18 a configuration. The next label's five tasks all keep the screens.
- **17 of 59 mutants survived the tests**, among them the interval's level, its tails and the
  task resampling, errors on `clean`, timeouts, and all of `run.mjs`'s isolation.
- **5 tasks × 5 runs can't confirm the rule's threshold:** intervals about 75 pp wide; a true
  +20 pp passes 7% of the time (15% with the second round), +30 pp 20% (37%).

**Outcome.** The measures count what the run did, and every behaviour the rule depends on has
a test that fails when it breaks.

**Included.**

- `lib/validate.mjs`: `ownFindings`, only findings on lines the run changed (`git diff -w`, so
  re-indenting template code wrapped in a new element is no change); `inherited` counts the
  rest. The template keeps its faults: the tasks are about hand-made screens.
- `lib/aggregate.mjs`: `isResult` (complete, or timed out); a timed-out run is a failure on
  `clean` and `doneRight`, judged or not; a run that removed `tsc` or `vite` (`missing`) fails
  `builds`; one `validate` fails on (`exit` ≠ 0, 1) is not clean. Only a judge error leaves a
  run out, and `summary.md` lists it to judge again, with the timed-out runs.
- `lib/tree.mjs`: a raw element with a control's `role`, a `tabIndex` or a press or key handler
  counts as a raw control on the run's own lines (the template's clickable rows don't); a Blip
  component inside a hidden element counts as `hiddenBlip`, not as the kit.
- `lib/transcript.mjs`: `reads.outside` (another run, the eval's cache, kept sessions not the
  run's own, this repo, the public repo; the run's own folder and session taken out first) and
  `blipCalls.ran`; `aggregate.mjs`: `leavesRun`, and `reachesCli` counts only a `blip` that ran.
- `"addsScreen": true` in the rubrics of the five tasks that register a screen; `doneRight`
  doesn't count that change against their runs.
- `run-lib.mjs`: `strippedPaths` and `outcome` (how a run ended), `lib/isolation.mjs`:
  `repoLinks`, out of `run.mjs` so they are tested.
- Tests for each of the above and for the surviving mutants: the interval pinned (level,
  tails), task resampling, pooling, the summary comparing only results and listing the runs to
  run again, the judge's diff only `src/`, blinding a `blip` command, a cache per model.

**`plan-skill` scored again** (the same runs, no new ones, no judge calls): the findings fall
from 33, 17 and 12 (`no-cli`, `cli`, `plan`) to 2, 0 and 0, the rest inherited. `clean` was
0, 2 and 0 of 18 runs as merged (#304, #305); with `addsScreen` alone it is 11, 14 and 11,
with `ownFindings` as well 13, 16 and 12. Most of the change is the screen fix: the merged
`plan-skill` results undercount clean runs and shouldn't be read. Too few runs to read a
difference into; the measures now mostly hinge on the judge.

**The review's findings, fixed.** A fresh review of the change found the heuristics too wide
or too narrow in places, each checked on crafted input and fixed with a test:
`hidden={!open}`, a conditional class and `hidden md:block` counted as hidden (a screen
switching panels failed `usesKit`); a `stopPropagation` handler, a key handler alone and
`role="presentation"` counted as hand-made controls; a session glob of `*` counted as the
run's own; `../pause-2`, `pause-10` beside `pause-1`, the main checkout from a worktree and
`$HOME` paths went unseen; a `blip` that failed with "No such file or directory", "Missing
script" or npx's "could not determine executable" counted as run. Scanning all 122 kept
transcripts then turned up a label renamed after its runs (`day-zero-with-f`): the run's own
folder is also the transcript's `cwd`. 2 of 122 runs are flagged as leaving, both `plan`
runs that `cd` into `*pause-3/*/`, which matches every label's `pause-3` session.

**Not included.** Separate run folders outside `<label>/` or a sandbox: no past run left its
folder, so detection and a rerun are enough for now. A cleaner template: its faults are part
of what the tasks ask the agent to work around.

**The next label is exploratory** (decided with the owner). The 75 runs of `eval-fixes`
(`talk`, `use-items`, `rename`, `tactics`, `camp-bars` × `no-cli`, `cli`, `plan` × 5) are run
and reported as differences with intervals, the tasks each way, and the runs to look at, with
no pass or fail. `eval-fixes`'s rule is not read on it. What it shows decides which tasks and
how many runs a confirmatory label needs, with a rule fixed before that one.

**Acceptance criteria.**

- `node --test evals/blip/*.test.mjs` passes
- The auditor's 59 mutants, mapped onto the new code, and the new code's own are killed: 73 of 74, and 13 of 13 on the review's fixes. The one left removes the `repoLinks` check from `run.mjs`, which has no tests; the
  check itself is tested in `run-lib.test.mjs`

**Depends on.** [`eval-fixes`](eval-fixes.md).

**Changes in the eval.** `clean` reads only the run's own findings, timeouts count, a new
screen counts only where the task keeps the screens: not
comparable with earlier labels on the clean runs.
