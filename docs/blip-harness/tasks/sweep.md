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

**Outcome.** `evals/blip/results/<date>-sweep/`: 300 runs: `no-cli` and
`full` on [`sweep-tasks`](sweep-tasks.md)'s 30 tasks × three repetitions and on `eval-design`'s 10 ×
two, `cli` and `cli-hook` on 20 of the new ones × two, the 20 named in the rule before the runs.
One tarball, with the comparison of each configuration to the one before
it and my reading of the failed runs. Decided for the article on 2026-12-15, resized on 2026-12-16
([`../article.md`](../article.md), "The plan to done"), replacing six configurations × six tasks
× five repetitions (**Q13**).

**The rule, committed in `lib/rule.mjs` before the sweep runs** (`SWEEP_RULE`, 2026-12-17; the
ladder's 20 tasks and the limit on wrong spot labels are still to be added). One decision: `full` against
`no-cli` on the measure `eval-design-3` leaves trusted; a win is the 95% interval's lower end
above 0 and at least +10 pp, under the judge check of `eval-design-3` (and its fallback, in
[`eval-design.md`](eval-design.md)). The steps between are a ladder, reported, never claimed
unless their own interval excludes zero. The power
check on `eval-design-3` (`node evals/blip/power.mjs`) put 20 × 3 at about ±21 pp and 40 × 2 at
about ±16 pp, so the sweep has 40 tasks. It ran again on the new tasks' pilot, for the spread
only; the count is final. The ladder is read on the 20 tasks all four ran.

**The 30 new tasks decide; the ten old ones are reported apart** (owner, 2026-12-16). Blip's docs
and the rubrics were changed after reading why runs failed on the ten, and two of the new
examples have the structure of `use-items` and `talk`. A gain there partly shows that we fixed
what we tested. So the decision and the ladder's 20 read only `sweep-tasks`' tasks, and the ten
stand in a table of their own, no win claimed from them. The price is certainty: simulated from
`eval-design-3`'s spread, a true +20 pp lead is found in 55% of rounds at 30 × 2 and 63% at
30 × 3, against 72% at 40 × 2 with all of them. The new tasks get three repetitions (owner,
2026-12-17); the newer estimate and what the pilot could not say are in
[`sweep-tasks`](sweep-tasks.md).

**What a win means, fixed before any result** (owner, 2026-12-16). The 30 tasks lean towards rules
that go against web habits, on purpose. Both sides get the same tickets and rubrics, so the lean
favours neither by itself, but it limits the claim: the harness helps on tasks that lean towards
Blip's unusual rules, not "by this much on any screen".

|                                                           | `contradicts` | `aligns` | `neutral` |
| --------------------------------------------------------- | ------------: | -------: | --------: |
| Blip's rules (318)                                        |           18% |      26% |       56% |
| Kit statements of the 30 tasks (207, frozen 2026-12-17)   |           53% |      28% |       19% |
| Kit statements of the 16 older tasks (91, 5 name no rule) |           40% |      11% |       44% |

A statement counts as `contradicts` when any rule it names is, so the 53% runs a bit high. And the
rules' shares say how many are written down, not how often a screen meets them; nothing here
measures that.

1. **The three groups always stand beside the overall score**, wherever it is reported:
   `contradicts`, `aligns` and `neutral`, each with its interval. A gain that shows only in
   `contradicts` is said in the post's main claim, not in a footnote.
2. **A second overall figure weights the groups by their share of the rules** (57, 83 and 178 of
   318): `full`'s gain over `no-cli` on each group's kit statements, summed with those weights, with
   its interval from the same bootstrap. For information, deciding nothing. It leaves out the gates
   of the deciding measure, so it stands beside the groups' gains, not against the deciding number.
   `web-tags.mjs` can't compute it yet; that is written before the sweep runs.
3. **The post says how the tasks were chosen** and shows the table above, counted again on the
   frozen rubrics.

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

- The overall score never stands without the three groups' gains, the weighted figure is reported
  as deciding nothing, and the post has the table of how the tasks lean
- The rule names the 30 tasks that decide, the ten reported apart, the ladder's 20 and the limit on wrong spot labels, before the runs
- All configurations share one tarball hash, one model and one collector version
- Every change to what scores a run since the freeze is in `evals/blip/scoring-log.json`, none after the
  first run started
- Every claimed gain is larger than the spread between repetitions, or is called unclear
- A gain of `hook` or `reviewer` is claimed only on measure 3 or 4; their measure 2 is reported
  beside it as expected, since `validate` both steers and grades them
- Every failed run was read; the judge's agreement with me on a sample is stated
- The write-up names the piece with the best gain per dollar and the one with the worst
- Tasks with and without a matching pattern are reported apart, and so are the ten old tasks

**Depends on.** [`day-zero`](day-zero.md), [`eval-rendered`](eval-rendered.md), [`eval-judge`](eval-judge.md), [`gap-drafts`](gap-drafts.md), [`patterns`](patterns.md), [`sweep-tasks`](sweep-tasks.md), [`web-tags`](web-tags.md).

**Changes in the eval.** The first full result. Input for the writing.

## Notes

Filled in while the task is worked on: what changed, decisions, numbers.
