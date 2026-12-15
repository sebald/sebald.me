---
status: todo # todo | doing | done
step: H # for the article (2026-12-15)
depends: [eval-design]
pr:
---

# `sweep-tasks`: Ten new eval tasks for the sweep, written and frozen before any harness piece is tuned

**Problem.** The eval has 16 tasks, and the rounds so far use 10. The interval is a bootstrap
over tasks, so its width comes from the number of tasks, not repetitions: `eval-power` had 10
tasks × 10 repetitions and still spanned 45 pp. The sweep needs 20 tasks. Tasks written after
the hook and the reviewer are tuned could be fitted to them.

**Outcome.** Ten new tasks in `evals/blip/tasks/<name>/` (`task.md`, `rubric.json`), each a
change to _Ford_ like the existing ones, committed and frozen before `edit-hook` is tuned. With
the 10 of `eval-design`, 20 tasks for the sweep.

**Included.**

- Ten tasks that lean towards rules tagged `web: contradicts` ([`web-tags`](web-tags.md)): a
  focus that a web default would draw as an outline, a choice that tempts a yellow button, a
  list in a window, motion on navigation. Still features a player asks for, not rule quizzes.
- Rubrics written the way `eval-design` left them: structural statements as code checks
  (`check: <id>` in `lib/checks.mjs`), the rest for the judge.
- A pilot: each task once with `no-cli` and once with `cli`, to catch a broken template or an
  unreadable task. Pilot runs are not part of any decision.
- The freeze: the rubrics' hash recorded in the sweep's rule.

**Not included.** Changing the existing 10 tasks. Tuning a task after it is frozen (a broken
one is replaced and the replacement recorded, before the sweep runs).

**Acceptance criteria.**

- Ten tasks, each with a passing pilot run that builds
- At least six touch a rule tagged `contradicts`
- Each new code check has a unit test
- The commit that freezes them comes before the first commit of `edit-hook`'s tuning

**Depends on.** [`eval-design`](eval-design.md) (the rubric format with code checks).

**Changes in the eval.** The sweep's task set ([`sweep`](sweep.md)).

## Notes

Filled in while the task is worked on: what changed, decisions, numbers.
