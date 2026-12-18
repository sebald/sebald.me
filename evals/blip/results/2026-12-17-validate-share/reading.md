# Before the reviewer: the docs or `validate`?

[The split](../2026-12-17-sweep-before-review/reading.md) found that `full`'s code before the reviewer leads
`no-cli` by +11 pp kit share and +22 pp `usedRight`. That step holds the CLI's docs, `validate` and the hook.
This looks for signs of which one carries it, in the data already there: no new run, nothing paid.
**Exploratory:** asked after the sweep's results, and the sweep itself is not read. These are signs, not a
measurement; that would take a run without `validate` (`cli-no-validate`).

## The gist

The first step looks mostly like the docs, easier to reach, not `validate` catching mistakes.

1. **The scorer itself counts `validate`.** A `validate` error or colour finding is a failed gate, so the run
   scores 0. 5 of 90 `no-cli` runs had one, none before the reviewer. Not counting them, the kit share lead is
   +9.1 pp (−1.6 to +20.3) instead of +11.0 pp (−0.2 to +22.5); `usedRight` stays +22.2 pp. About 2 pp of the
   step is the gate.
2. **The gain is larger where `validate` can't look.** Kit statements, gates aside, by whether a `validate`
   check covers their rule (the rule id in the statement's note and in a check):

   | Kit statements                 | `no-cli` | before the reviewer |     Gain |
   | ------------------------------ | -------: | ------------------: | -------: |
   | A check covers the rule (63)   |    82.0% |               89.4% |  +7.4 pp |
   | No check covers the rule (144) |    78.2% |               89.8% | +11.6 pp |

3. **`validate` and the hook rarely spoke up about the kit.** Before the reviewer they had a finding in a file
   the agent wrote in 34 of 90 runs, but a rule of the kit's parts, access, props or colour in only 9; the rest
   were lengths and text sizes, which the rubrics hardly score. Those 9 lead `no-cli` on the same task by
   +17.6 pp, the other 81 by +10.2 pp. Every `full` run looked the docs up through the CLI before the reviewer
   (median 5 times, none without).
4. **The docs matter without the CLI too.** `no-cli` runs that opened the package's docs: 73, kit share 77.3%,
   `usedRight` 35.6%. Those that didn't: 17, 52.7% and 0%. Self-selected: a run that skips the docs may be
   weaker for other reasons. (The split's reading says 70 of 90; it counted only the docs folder, this counts
   `dist` too.)

**What it suggests:** a design system's docs, reachable at the moment they're needed, carry most of the first
step; `validate` adds a few points there. That matters because `validate` is the costly part to build and keep.

## What this can't say

- What `validate` is worth to the reviewer: it runs `validate` too, so the second step isn't split here.
- Whether the CLI's lookups beat the same docs in `node_modules`: both arms have the docs. The gap of points 2
  and 3 suggests so, but a run would have to show it.
- Whether a check would catch the not-covered rules: point 2 compares rules, and the two groups differ in kind.
- How `validate` steers the agent before it writes: a rule it knows to be checked may change what it reads.

## How

- [`share.mjs`](share.mjs) reads the sweep's `results.json` and the split's (the 73 changed versions plus the
  17 unchanged `full` runs) and prints the four points. `node evals/blip/results/2026-12-17-validate-share/share.mjs`
- Covered rules: the ids (`C-TABS-5` and the like) in the doc comments of `packages/blip-ui/cli/validate/`,
  matched against the ids in each kit statement's note.
- Findings before the reviewer: the run's `.blip/events.jsonl` up to `review-asked`, in files the agent changed
  or added under `src`. Needs the run folders in `~/.cache/blip-eval/sweep/full/`.
- The intervals are the sweep's: 95% bootstrap over the tasks, then the runs within each (`against` in `lib/compare.mjs`).
