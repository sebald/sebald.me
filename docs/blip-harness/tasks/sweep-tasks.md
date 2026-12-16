---
status: todo # todo | doing | done
step: H # for the article (2026-12-15)
depends: [eval-design]
pr:
---

# `sweep-tasks`: Thirty new eval tasks for the sweep, written and frozen before the reviewer is tuned

**Problem.** The eval has 16 tasks, and the rounds so far use 10. The interval is a bootstrap
over tasks, so its width comes from the number of tasks, not repetitions: `eval-power` had 10
tasks × 10 repetitions and still spanned 45 pp. The sweep needs 40 tasks
(owner, 2026-12-16, after the power check: `node evals/blip/power.mjs`). Tasks written after the
reviewer is tuned could be fitted to them.

**Outcome.** Thirty new tasks in `evals/blip/tasks/<name>/` (`task.md`, `rubric.json`), each a
change to _Ford_ like the existing ones, committed and frozen before the reviewer is tuned. With
the 10 of `eval-design`, 40 tasks for the sweep.

**Included.**

- Before writing: why `rename` is 77 pp behind with the CLI in `eval-design-3`, docs that mislead
  or a rubric that is off.
- Thirty tasks that lean towards rules tagged `web: contradicts` ([`web-tags`](web-tags.md)): a
  focus that a web default would draw as an outline, a choice that tempts a yellow button, a
  list in a window, motion on navigation. Still features a player asks for, not rule quizzes.
- At least one kit statement on rules tagged `aligns` in most of them (owner, 2026-12-16). The past
  rounds had 11, in 6 of 10 tasks, too few to tell whether `contradicts` rules fail more or gain
  more ([`web-tags`](web-tags.md)). What counts is the group `web-tags.mjs --dry` puts it in: every
  rule the statement names is `aligns`.
- These 30 alone decide the sweep ([`sweep`](sweep.md)), so none is modelled on an example in
  Blip's docs, least of all the ones added after `eval-design-3` (`give-a-charm`,
  `pick-a-reply`). A task that comes out with an example's steps is replaced before the freeze.
- Rubrics written the way `eval-design` left them: structural statements as code checks
  (`check: <id>` in `lib/checks.mjs`), the rest for the judge.
- A pilot: each task once with `no-cli` and once with `cli`, to catch a broken template or an
  unreadable task. Pilot runs are not part of any decision.
- The power check again on the pilot, read for the spread only, not for who leads.
- The freeze: the rubrics' hash recorded in the sweep's rule.

**Not included.** Changing the existing 10 tasks. Tuning a task after it is frozen (a broken
one is replaced and the replacement recorded, before the sweep runs).

**Acceptance criteria.**

- Thirty tasks, each with a passing pilot run that builds
- At least 18 touch a rule tagged `contradicts`
- At least 20 have a kit statement grouped `aligns` (`node evals/blip/web-tags.mjs <label> --dry`)
- Each new code check has a unit test
- The commit that freezes them comes before the first commit of `reviewer`'s tuning

**Depends on.** [`eval-design`](eval-design.md) (the rubric format with code checks).

**Changes in the eval.** The sweep's task set ([`sweep`](sweep.md)).

## Notes

Filled in while the task is worked on: what changed, decisions, numbers.
