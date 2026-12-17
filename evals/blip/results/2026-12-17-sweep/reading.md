# The sweep, read

`full` (the CLI, the hook and the reviewer) against `no-cli` (the plain package), 30 tasks × 3 runs each,
180 runs. One tarball, one model, one version of Claude Code. The numbers are in [`summary.md`](summary.md).

## The gist

**By its own rule the sweep is not read, so no win is claimed.** The rule allowed at most 3 of the owner's
30 cold answers to go against the judge; 6 did. Everything below is exploratory.

What it shows: with the harness the kit was used correctly more often.

| 90 runs each                                | `no-cli` | `full` |    Difference (95%) |
| ------------------------------------------- | -------: | -----: | ------------------: |
| Kit share (the decision's measure)          |      73% |    90% |  +17 pp (+7 to +28) |
| Used right: every kit statement and gate    |      29% |    72% | +43 pp (+28 to +59) |
| Kit statements, rules against web habits    |      79% |    95% |  +16 pp (+9 to +23) |
| Kit statements, rules that match web habits |      85% |    96% |  +11 pp (+2 to +23) |
| Kit statements, neither                     |      75% |    97% |  +22 pp (+9 to +37) |

Kit share is better in 25 tasks, the same in 3, worse in 2. The gain is not only in the rules that go
against web habits; that it would be largest there was our prediction, and it is not shown.

The tasks lean towards Blip's unusual rules on purpose, so this is a lead on such tasks, not on any screen.
A run cost about $0.26 instead of $0.15 and took about 1.1 minutes instead of 0.5.

## The check on the judge

- **Second reading:** 166 statements, 4 disagreements. The owner settled 3 for the judge and calls all 4
  very close. The judge is right on 165 of 166.
- **The owner's cold answers:** 15 of 15 random and 9 of 15 split ones match, after the blind second look
  (11 of 15 before it). The limit was 3 wrong, so the rule is not read.
- **Seen with the judge's answers**, the owner took the judge's side on all 6
  ([`reviewed.md`](../../labels/sweep/reviewed.md)). Not blind, so it doesn't count. The check may have
  measured how easily the claims are misread more than how often the judge is wrong.

The lead with the disputed answers changed:

| Scored with                                                   |     Kit share, lead (95%) |
| ------------------------------------------------------------- | ------------------------: |
| The judge's answers                                           |  +17.0 pp (+6.8 to +27.5) |
| The owner's cold answers on the 6                             |  +15.8 pp (+5.6 to +26.4) |
| The same, and all 4 settled ones decided against `full`       |  +15.7 pp (+5.5 to +26.3) |
| The judge's, without `drop-items` (the largest gain, +100 pp) |  +14.1 pp (+5.4 to +23.1) |
| The judge's, without the gates that score a run 0             | +16.6 pp (+10.5 to +23.5) |

This says nothing about verdicts nobody checked.

## Runs that scored 0

`no-cli`, 11 runs:

- `drop-items` 1 to 3: buttons made by hand. They also fail the same three kit statements each.
- `fishing` 1 to 3: a `validate` error and colours of their own.
- `learn-skills` 2 and 3: a skill's cost isn't shown; in 2 the row's note also covers another one.
- `brewing` 1 and `fight-orders` 1: a `validate` error; the second also leaves the stage.
- `camp-chest` 1: two cursors at once.

`full`, 6 runs:

- `marching-order` 1 and 2: the mark for who is in front is there, in the right part, but not seen in the
  screenshot. In 1 the row's note lies where it would be; 2 has the same build.
- `learn-skills` 3: one skill's cost isn't shown.
- `fishing` 2: a button made by hand. `fishing` 3: parts leave the stage.
- `snake-ambush` 3: the seconds leave the stage on a phone, by 18 px.

## What did not help

- `marching-order` (−42 pp) and `snake-ambush` (−19 pp) are worse with the harness, for the reasons above.
- `snake-ambush/screen` fails in all 6 runs of both setups: the `Screen` doesn't start with a `ScreenTitle`.
- `campfire/token-colours` fails in 3 of 3 and 2 of 3, `fishing/stepped` in 3 of 3 and 2 of 3.

**For Blip UI itself:** a row's note can cover what stands beside it: a value of the same list
(`marching-order`, `learn-skills`) or the next window (`camp-chest`).

## What this can't say

- **Which piece does it.** Only the whole was run. A second look at the code without Blip might do as well;
  `no-cli-review` was meant to tell, and was planned only after a win.
- **How steady it is.** Between a task's three runs the kit share moves by 25 points on average without the
  harness and by 19 with it.

## Odds and ends

- One run, `full/camp-ways-3`, loaded an extra plugin of Claude Code's that adds a chart tool. It didn't use
  it. Kept.
- A later collect took the screenshots again, one of a moving fire came out different, and the judge was
  asked about it again (the same answer). `results.json` holds the first answers; `summary.md` was written
  from it and the labels.
- The page for settling shows each run's setup in its name, so those 4 answers were not blind to it.
- Cost, as estimated at API prices: $36.92 for the runs, $11.98 for the judge, $2.04 for the second reading.
