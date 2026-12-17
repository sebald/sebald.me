# Where the sweep's lead comes from: before the reviewer, and with it

The sweep compared the plain package (`no-cli`) with the whole harness (`full`: the CLI, the hook and the
reviewer). This splits its lead, without a new agent run: the code of all 90 `full` runs as it was when the
reviewer started, scored like the sweep. **Exploratory:** the question came after the sweep's results, and the
sweep itself is not read ([its reading](../2026-12-17-sweep/reading.md)).

## The gist

| 90 runs each                             | `no-cli` | before the reviewer | `full` |
| ---------------------------------------- | -------: | ------------------: | -----: |
| Kit share                                |      73% |                 84% |    90% |
| Used right: every kit statement and gate |      29% |                 51% |    72% |

| Step                             |          Kit share (95%) |          Used right (95%) |
| -------------------------------- | -----------------------: | ------------------------: |
| The CLI, `validate` and the hook | +11.0 pp (−0.2 to +22.5) |  +22.2 pp (+4.4 to +38.9) |
| The reviewer                     |  +6.0 pp (−0.8 to +12.7) |  +21.1 pp (+8.9 to +34.4) |
| Both, the sweep's lead           | +17.0 pp (+6.8 to +27.5) | +43.3 pp (+27.8 to +58.9) |

- **Most of the kit's rules are met before the reviewer.** It mostly takes a run from nearly right to right.
- On the kit share neither step is clear by itself; on `usedRight` both are.
- **The reviewer changed the code in 73 of 90 runs:** 25 score better, 47 the same, 1 worse (`fishing` 3, 75% to
  0: after its change parts leave the stage on a phone). Every statement that changed went from fail to pass,
  most often a refusal that wasn't explained, or a question not asked first.
- **`validate` and the hook** had a finding in a file the agent wrote in 11 of 90 runs before the reviewer. So
  the first step is probably mostly the docs, easier to reach. Not measured: that takes `cli-no-validate`.
- **The docs aren't new to `full`.** The plain package has them too, and 70 of the 90 `no-cli` runs opened them.
- **Cost:** by tokens, the reviewer and what follows it are about half of a `full` run's price. Up to there it
  costs about as much as a `no-cli` run.

## How

- [`rebuild.py`](rebuild.py) starts from each run's first commit and repeats the file changes its transcript
  holds. The state at the call of `blip-reviewer` is the version scored here. Repeated to the end, all 90 give
  exactly the run's saved `src/`.
- The 73 versions that differ from the final code were collected and judged as a label of their own, with the
  sweep's collector, judge and rubrics. `results.json` holds these. The other 17 are the same code, so they keep
  the sweep's scores.
- [`split.mjs`](split.mjs) puts the two together and prints the tables' numbers.
- Up to there nothing tells the agent that a review will come, only the list of its agents names
  `blip-reviewer`. None called it before the hook asked.
- The judge cost $4.96 (estimate at API prices).

In `results.json` and `summary.md` the transcript's numbers (cost, turns, `blip` calls) are those of the whole
run, reviewer included. And `summary.md` counts only the 73, so its shares aren't those above.

## What this can't say

- Whether a reviewer without Blip's tools does as well (`no-cli-review`).
- What the docs, `validate` and the hook each add.
- More about the judge than the sweep could: no one checked these verdicts by hand.
