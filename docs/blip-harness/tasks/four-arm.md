---
status: todo # todo | doing | done
step: N
depends: [sweep]
pr:
---

# `four-arm`: Four setups on fresh tasks, with the checks fixed before the runs

**Problem.** The [`sweep`](sweep.md) found `full` ahead of `no-cli` (kit share +17.0, 6.9 to 27.9), but its
decision stays not read (Option B): the tasks were tuned on a pilot, the hand checks of the judge and of code
were designed after the results, and `full` is a bundle. Nothing in it says whether the docs alone would do,
which matters because `validate`, the hook and the reviewer cost the most to build and keep. The review of
PR #186 (2026-12-19) adds that `full` might only win by looking twice.

**Outcome.** One run on 30 tasks nobody has run an agent on, in four setups, read by a rule written here first,
with the hand checks of the judge and of code planned before any run and their sizes fixed in advance. The
result is published either way.

Decided 2026-12-20 with the owner; nothing below changes once the first paid run has started.

## The setups

All four exist in `CONFIGS` (`evals/blip/run-lib.mjs`); nothing new is built for them.

| Setup             | What the agent has                                                                        | What it answers                               |
| ----------------- | ----------------------------------------------------------------------------------------- | --------------------------------------------- |
| `no-cli`          | The kit and its code; no CLI, no line about the docs                                      | The baseline                                  |
| `cli-no-validate` | The CLI's docs, examples and rules (`blip`), without `validate`, the hook or the reviewer | Do the docs alone make the code more correct? |
| `no-cli-review`   | `no-cli` plus a plain reviewer that knows only the request and the package's docs         | Does a second look alone do it?               |
| `full`            | The CLI, `validate`, the edit hook and Blip's reviewer                                    | The whole harness, as the sweep ran it        |

`cli-no-validate` stands in for "the docs alone": a CLI that only looks things up is cheap to keep, `validate`
is not. A docs-only arm without the CLI (the package's docs as files, one line in `CLAUDE.md` pointing at them)
would answer a narrower question and has to be built; it is left out.

## The tasks

- **30 fresh tasks**, written by a subagent that is shown the template, the kit's docs, the ticket style of
  [`sweep-tasks`](sweep-tasks.md) and the README's "Writing a statement", and never any result, transcript,
  label or setup name of an earlier round. Its brief is committed with the tasks.
- **Rubrics** are read against the eight rules of "Writing a statement" and reviewed by the owner, line by
  line, before they are frozen. The kit statements use the existing checks of `lib/checks.mjs` where one
  fits; a new check is written and tested before the freeze, never after a run.
- **No agent pilot.** Each task's start is built once (`template`, typecheck and build, no agent) to prove
  it opens. What the sweep's pilot tuned, nothing tunes here.
- Frozen together: tasks, rubrics, tickets, the kit's tarball, the scorer (`scoring-log.json`), the judge's
  prompt and model, in one hash in `lib/rule.mjs` (`FOUR_ARM_RULE`) and a git tag `four-arm-frozen`.

## The rule

- **Size:** 30 tasks × 3 repetitions × 4 setups = 360 runs, the label `four-arm`. From the sweep's spread
  (`node evals/blip/power.mjs sweep full`, 2026-12-20), 30 × 3 gives `full` against `no-cli` an interval of
  about ±11 pp and a win in 41% of rounds at a true +10 pp, 78% at +15 and 97% at +20. The sweep's +17 is
  likely high (it was the lead that got noticed), so a miss here is possible without the harness being
  useless. The comparisons beside the decision look for smaller leads at the same size and will often read
  "not shown". The size is the owner's to change before the first run, never after.
- **One decision:** `full` against `no-cli` on kit share (statements of kind `kit`, the claim "uses the right
  part"). A win is the 95% interval's lower end above 0 and the lead at least +10 pp, as in the sweep.
- **Three comparisons beside it,** each read only by its own 95% interval, Holm-adjusted across the three:
  `cli-no-validate` against `no-cli` (docs alone), `full` against `cli-no-validate` (what `validate`, the hook
  and the reviewer add to the docs), `full` against `no-cli-review` (more than a second look). An interval
  that includes 0 is "not shown", never "no difference".
- **Reported beside every result:** fully right; both measures on the statements that ever failed in this run
  as well as on all; the cost and time per run of each setup.

| Result                                 | What may be said                                               |
| -------------------------------------- | -------------------------------------------------------------- |
| `full` beats `no-cli`                  | The harness makes the code use the right parts more often      |
| … and `cli-no-validate` beats `no-cli` | The docs alone already do part of it                           |
| … and `full` beats `cli-no-validate`   | `validate`, the hook and the reviewer add to the docs          |
| … and `full` beats `no-cli-review`     | Blip's tools add something a plain second look doesn't         |
| `full` doesn't beat `no-cli`           | The sweep's lead didn't hold on fresh tasks; the odds stand by |

## The checks, fixed before the runs

Both checks of the sweep, now planned in advance, on the label page as it is since 2026-12-19 (no setup, no
`validate` findings, hashed names).

- **Code's verdicts:** after collect, a tipping run (`tipping.mjs`, as in `2026-12-19-code-check`) names the
  cells whose wrong verdicts could move the decision; the round is 100 picks weighted to those, by the same
  hash. The decision stands if the one-sided 95% bound on code's wrong rate in the cell that tips stays below
  the rate that would bring the lower end to 0. One round, no second.
- **The judge:** a second reading by another Claude model of every judge pass (`labels.mjs second`), its
  disagreements settled by the owner blind; the decision stands if the upper bound on how much more often the
  judge passes wrongly in `full` than in `no-cli` stays below the rate that tips.
- **The owner's own round:** 40 statements by hash across setups, answered cold before either check, so
  agreement with the judge and with code is measured on statements not picked for a disagreement.
- If a check fails, the decision is "not read", and the write-up says so with the numbers.

## Runs and their failures

- Every run counts once. A run is run again only when it failed for a reason outside the agent (a crashed
  machine, an API error before the first edit, the subscription's limit), each named in the results with its
  cause. No run is dropped for what the agent did.
- **Provenance in `results.json`:** the model's id, Claude Code's version, the dates of the first and last
  run, the tarball's and the rule's hash.

## Steps, each asked for before it costs

1. **Free:** this document; the subagent writes the tasks and rubrics; the owner reviews them; the freeze,
   the power check and the tag.
2. **Priced with `--dry` and asked:** the 360 runs.
3. **Priced and asked:** the judge's answers and the second reading.
4. **Free:** the owner's rounds, the result, the write-up.
