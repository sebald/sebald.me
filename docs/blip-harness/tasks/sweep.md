---
status: todo # todo | doing | done
step: L
depends:
  [
    day-zero,
    eval-rendered,
    eval-judge,
    gap-drafts,
    patterns,
    sweep-tasks,
    web-tags,
  ]
pr:
---

# `sweep`: Run the configurations on one Blip version and write up what each piece does

**Problem.** Each piece was tried as it landed, on different Blip versions. That says it runs,
not what it adds.

**Outcome.** `evals/blip/results/<date>-sweep/`: 240 runs: `no-cli` and
`full` on 40 tasks ([`sweep-tasks`](sweep-tasks.md)'s 30 plus `eval-design`'s 10) × two
repetitions, `cli` and `cli-hook` on 20 of them × two, the 20 named in the rule before the runs.
One tarball, with the comparison of each configuration to the one before
it and my reading of the failed runs. Decided for the article on 2026-12-15, resized on 2026-12-16
([`../article.md`](../article.md), "The plan to done"), replacing six configurations × six tasks
× five repetitions (**Q13**).

**The rule, committed in `lib/rule.mjs` before the sweep runs.** One decision: `full` against
`no-cli` on the measure `eval-design-3` leaves trusted; a win is the 95% interval's lower end
above 0 and at least +10 pp, under the judge check of `eval-design-3` (and its fallback, in
[`eval-design.md`](eval-design.md)). The steps between are a ladder, reported, never claimed
unless their own interval excludes zero. The power
check on `eval-design-3` (`node evals/blip/power.mjs`) put 20 × 3 at about ±21 pp and 40 × 2 at
about ±16 pp, so the sweep has 40 tasks. It runs again on the new tasks' pilot, for the spread
only; then the count is final. The ladder is read on the 20 tasks all four ran.

**Budget.** About $250 of judging at API prices from 2026-12-15 to the end of the sweep,
`eval-design-3` included; about 2 hours of the owner's settling per round. At the ceiling the
write-up reports what exists. No harness piece changes once the sweep starts.

**Included.** The run. `summary.md` with the measures of spec 3.6 per step. The cost of each
gain. What did not help, said as plainly as what did. The secondary measures: the
[`web-tags`](web-tags.md) split, the spread between repetitions per configuration, cost and
turns, and the false-positive rate of `validate` and the hook on a sample read by hand.

**Not included.** Changes to the harness. The later experiments (docs from a URL, Storybook's
MCP).

**Acceptance criteria.**

- The rule names the 40 tasks, the ladder's 20 and the limit on wrong spot labels, before the runs
- All configurations share one tarball hash, one model and one collector version
- Every claimed gain is larger than the spread between repetitions, or is called unclear
- A gain of `hook` or `reviewer` is claimed only on measure 3 or 4; their measure 2 is reported
  beside it as expected, since `validate` both steers and grades them
- Every failed run was read; the judge's agreement with me on a sample is stated
- The write-up names the piece with the best gain per dollar and the one with the worst
- Tasks with and without a matching pattern are reported apart

**Depends on.** [`day-zero`](day-zero.md), [`eval-rendered`](eval-rendered.md), [`eval-judge`](eval-judge.md), [`gap-drafts`](gap-drafts.md), [`patterns`](patterns.md), [`sweep-tasks`](sweep-tasks.md), [`web-tags`](web-tags.md).

**Changes in the eval.** The first full result. Input for the writing.

## Notes

Filled in while the task is worked on: what changed, decisions, numbers.
