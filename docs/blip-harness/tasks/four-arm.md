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

**Outcome.** One run on 40 tasks nobody has run an agent on, in four setups, read by a rule written here first,
with the hand checks of the judge and of code planned before any run and their sizes fixed in advance. The
result is published either way.

Decided 2026-12-20 with the owner; nothing below changes once the first paid run has started.

## The setups

All four are in `CONFIGS` (`evals/blip/run-lib.mjs`); `docs-line` was added for this run (2026-12-20), with a
unit test and no agent pilot.

| Setup           | What the agent has                                                                                        | What it answers                                  |
| --------------- | --------------------------------------------------------------------------------------------------------- | ------------------------------------------------ |
| `no-cli`        | The kit, its code and its docs folder; no CLI, no line about the docs                                     | The baseline                                     |
| `docs-line`     | `no-cli` plus one line in `CLAUDE.md`: "Blip UI's docs and examples: `node_modules/@sebald/blip-ui/docs`" | Does telling the agent where the docs are do it? |
| `no-cli-review` | `no-cli` plus a plain reviewer that knows only the request and the package's docs                         | Does a second look alone do it?                  |
| `full`          | The CLI, `validate`, the edit hook and Blip's reviewer                                                    | The whole harness, as the sweep ran it           |

`docs-line` differs from `no-cli` by one line and nothing else: the docs are in every setup's install, only
the pointer is new. `cli-no-validate` was the first choice for "the docs alone" and is left out, because it
differs from `no-cli` by both the lookup CLI and a line in `CLAUDE.md`, so a win couldn't say which helped.
`full` against `docs-line` asks whether the harness beats simply saying where the docs are.

## The tasks

- **40 fresh tasks**, written by a subagent that is shown the template, the kit's docs, the ticket style of
  [`sweep-tasks`](sweep-tasks.md) and the README's "Writing a statement", and never any result, transcript,
  label or setup name of an earlier round. Its brief is committed with the tasks.
- **Rubrics** are read against the eight rules of "Writing a statement" and reviewed by the owner before
  they are frozen. The kit statements use the existing checks of `lib/checks.mjs` where one fits; a new
  check is written and tested before the freeze, never after a run.
- **What the owner reviews** (2026-12-20, before the freeze; a line-by-line review of 336 statements was too
  much work): each check's wording once, the kit statements the judge decides, the statements the writer
  flagged, the numbers check (every number and name in the feature statements against the fixtures, by a
  script) and the list of feature statements kept and dropped. Every feature statement is a gate
  (`passedKind('feature')`), so each task keeps at most two: the ticket's core action and its main state.
  The `screen` check no longer asks for a `ScreenTitle`, which the docs call optional (a logged scorer
  change).
- **No agent pilot.** Each task's start is built once (`template`, typecheck and build, no agent) to prove
  it opens. What the sweep's pilot tuned, nothing tunes here.
- Frozen together, in `lib/rule.mjs` (`FOUR_ARM_RULE`) and the git tag `four-arm-frozen`: the tasks' rubrics and
  tickets (a hash of each), the scorer (`scoring-log.json`'s last entry, whose fingerprint covers the judge's
  prompt, `judge.md`) and the judge's model. The kit's tarball is packed from the tagged commit at the label's
  first run and recorded with the label; `run.mjs` refuses any other tarball for it.

## The rule

- **Size:** 40 tasks × 3 repetitions × 4 setups = 480 runs, the label `four-arm`. From the sweep's spread,
  40 × 3 gives each comparison an interval of about ±9 pp. The size is the owner's to change before the first
  run, never after.
- **The gate:** `full` against `no-cli` on kit share (statements of kind `kit`, the claim "uses the right
  part"). A win is the 95% interval's lower end above 0 and the lead at least +10 pp, as in the sweep. If it
  doesn't win, nothing else is decided.
- **A Holm pair, only after the gate wins:** `full` against `docs-line` (more than saying where the docs are)
  and `full` against `no-cli-review` (more than a second look), on kit share, with no minimum lead, since these
  ask whether the harness beats a cheaper help at all; the lead and the cost per run stand beside it. Written
  out in full (2026-12-20, before the freeze):
  - Each pair comparison is shown on its own if its 97.5% interval's lower end is above 0 and its checks
    stand.
  - Only a shown comparison (interval and checks) opens the 95% level for the other.
  - If a comparison clears 97.5% but a check fails, it is "not read", and the other is still read at 97.5%,
    not at 95%.
  - The gate as written: if its checks fail, nothing is decided.

  The intervals are `compare.mjs`'s; the rule is fixed in `FOUR_ARM_RULE` and read by `fourArmVerdict`.

- **Reported, not decided:** `docs-line` against `no-cli`, with its 95% interval. So is every comparison the
  rule didn't reach. An interval that includes 0 is "not shown", never "no difference".
- **Reported beside every result:** fully right; both measures on the statements that ever failed in this run
  as well as on all; the cost and time per run of each setup.

**The odds** (`node evals/blip/power-four-arm.mjs`, 500 simulated rounds, 2026-12-20). The leads are
guesses: the sweep found +17 for `full` against `no-cli`, likely high; `cli-no-validate` added +3 over
`no-cli` in the eval-design pilot (10 tasks), so the docs line probably adds less; Blip's own reviewer added
+7 inside `full`, and a plain reviewer probably recovers part of that. Each figure is the chance of a round
in which the gate wins and that comparison is shown, so it includes the gate's odds.

| True lead of `full` over `no-cli` | Gate wins | Shown: `docs-line` at +9 / +12 / +17 | Shown: `no-cli-review` at +5 / +8 / +10 / +14 |
| --------------------------------- | --------- | ------------------------------------ | --------------------------------------------- |
| +17 (the sweep's)                 | 94%       | 38–49% / 66–73% / 90%                | 17% / 41% / 57% / 86%                         |
| +12                               | 64%       | 34–43% / 54–65% / –                  | 15% / 37% / 48% / 64%                         |

Both are shown in 15–17% of rounds if `no-cli-review` trails `full` by +5, and in 64–86% if by +14
(`docs-line` at the gate's lead). Ranges in the table are over the other comparison's lead; the simulation's
own noise is about ±2 points, and it moves every run of a setup by the same amount, so it ignores that a
statement can't pass more than always: near the ceiling, the odds are a little high. The runs it draws from
are the sweep's, which had one feature gate per task; the 40 tasks have two, so a few more runs score 0 and
the real odds are likely a little lower than the table (2026-12-20, before the freeze).

| Result                                                     | What may be said                                                                                                                                   |
| ---------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| The gate doesn't win                                       | The sweep's lead didn't hold on fresh tasks at this size. Nothing else is decided; every comparison is reported with its interval, no claim        |
| The gate wins, neither of the pair shown                   | The harness makes the code use the right parts more often than no help. Whether it beats saying where the docs are, or a second look, is not shown |
| The gate wins, `docs-line` shown, `no-cli-review` not      | `full` beats `no-cli` and the docs line; more than a second look is not shown                                                                      |
| The gate wins, `no-cli-review` shown, `docs-line` not      | `full` beats `no-cli` and a plain second look; more than saying where the docs are is not shown                                                    |
| The gate wins, both shown                                  | `full` beats `no-cli`, the docs line and a plain second look: Blip's tools add something neither a pointer nor a second look gives                 |
| Any of these, `docs-line` against `no-cli` (reported only) | Its lead and interval, as an estimate of what the pointer alone does; never "the docs don't help" from an interval that includes 0                 |

"Not shown" always means the run couldn't tell at this size, never that there is no difference.

## The checks, fixed before the runs

Both checks of the sweep, now planned in advance, on the label page as it is since 2026-12-19 (no setup, no
`validate` findings, hashed names).

Both checks cover every comparison the rule decides: the gate and the two of the Holm pair.

- **Both are code** (`lib/bounds.mjs`, 2026-12-20, before the freeze): computed from the runs and the owner's
  answers alone, so only the answers are by hand. Each check compares an upper bound on a rate of wrong
  verdicts with the comparison's **tipping rate**: the share of a cell's verdicts that, turned the other way,
  stops the comparison winning at the level and bar it is read at (the gate at 95% with its +10 pp, the pair
  at 97.5%, or 95% once opened). The rate is the mean over 10 draws of which verdicts turn, each statement's
  draw the same at every rate, found by halving to within 0.1%.
- **Code's verdicts:** of the two cells whose wrong verdicts could make the lead (code's passes in `full`,
  code's fails in the setup compared), the one that tips at the lower rate. The comparison stands if the
  exact one-sided 95% upper bound on code's wrong rate there, by the owner's answers in
  `labels/four-arm/code-check/` (a second look in `code-check-recheck/` counting), is below its tipping rate;
  a cell with no answers doesn't stand. The round is 100 picks weighted to those cells, by the same hash. One
  round, no second.
- **The judge:** a second reading by another Claude model of every judge pass (`labels.mjs second`), its
  disagreements settled by the owner blind in `labels/four-arm/settle/`; a judge pass not settled against it
  counts as right. The comparison stands if the upper bound on how much more often the judge passes wrongly
  in `full` than in the setup compared (`full`'s upper bound minus the other's lower) is below the tipping
  rate of the judge's passes in `full`. Known limit: the second reader (`claude-sonnet-5-5`) is the agent's
  model, so it may share the agent's blind spots where the judge (`claude-opus-5-5`) doesn't; a second
  reader of another family isn't available here.

  Note 2026-12-23 (docs only, found in ladder's review, PR 583): the second reading ran on one run per task
  and setup (160 files of 480 runs in each label), while this check counts every judge pass of the setups
  as read, so a pass never read again counted as right and the bound came out lower than it was. No result
  changes: in both labels the gate's interval wasn't shown (+3 pp, −8 to +14; +4 pp, −5 to +13), so the
  check never ran. Ladder has the second model read every kit verdict, code's and the
  judge's, and decides on the owner's corrected verdicts (`correctedRuns`), reading nothing while one is
  unread or unsettled. The same review found `upper()` and `lower()` underflowing for large counts; the
  counts here were small, so no bound changes.

  Note 2026-12-23 (docs only, found in ladder's review, PR 583): the reported "uses the kit" measure
  (`usesKit`) reads the whole tree, the template's parts included. In 9 of the 40 tasks (bridge-lamps,
  cider-stand, daily-chores, fortune-teller, herb-patch, journey-log, lost-and-found, song-requests, stable,
  each asking for a `Picker`) the Blip starter screens meet the task's kit before the agent changes anything,
  so there a run passes it by not adding a raw control. The starters were the same in every setup, so the
  setups are compared alike; the measure's level is too high, not its differences. It was reported only, never
  the gate. Ladder counts the run's lines and the parts they sit in.

- A check whose answers are missing, or have one unanswered, leaves its comparison not read.
- **The owner's own round:** 40 statements by hash across setups, answered cold before either check, so
  agreement with the judge and with code is measured on statements not picked for a disagreement.
- If a check fails for a comparison, that comparison is "not read", and the write-up says so with the numbers.
  A failed check on the gate leaves the pair undecided too.

## Runs and their failures

- Every run counts once. A run is run again only when it failed for a reason outside the agent (a crashed
  machine, an API error before the first edit, the subscription's limit), each named in the results with its
  cause. No run is dropped for what the agent did.
- **Provenance in `results.json`:** the model's id, Claude Code's version, the dates of the first and last
  run, the tarball's and the rule's hash.

## Replication on Sonnet 5.6 (`four-arm-5-6`)

Added 2026-12-21 with the owner, after four-arm's 480 runs and before any of them was collected, judged or
looked at; in one commit with `FOUR_ARM_5_6_RULE` in `lib/rule.mjs`. Nothing in four-arm's own rule changes.

- **What changes:** only the agent's model, Sonnet 5.6 (`claude-sonnet-5-6`, the id its transcripts must
  name; `run.mjs` refuses another `--model` for this label). Four-arm's agent was `claude-sonnet-5-5`.
- **What stays:** the 40 frozen tasks, their rubrics (`cc55f176de93`) and tickets (`dc94659a2a8f`); the kit's
  tarball recorded for four-arm (sha256 `ae7cdab36a32…`, packed from `four-arm-frozen`), passed with
  `--tarball` (`run.mjs` refuses another); the scorer (`scoring-log.json`); the four setups; the judge
  `claude-opus-5-5` and the second reader `claude-sonnet-5-5`, for both labels.
- **Claude Code:** 2.1.353 for every agent of four-arm-5-6 (`BLIP_EVAL_CLAUDE`, `agentClaude`; `run.mjs`
  refuses another), the version all of four-arm ran on. It doesn't know Sonnet 5.6's id but passes it on:
  a test call on 2026-12-21 warned `unrecognized_model` and the API answered as `claude-sonnet-5-6`. Known
  limit: what Claude Code sets per model it knows (its cost estimate, and any default it keys to the model)
  falls back for an unknown id, so "only the model changes" holds for the request, not necessarily for every
  setting Claude Code derives from it. Claude Code updated itself to 2.1.354, which knows the id, and isn't
  used.
- **Judging on one version:** every judge question and second reading of both labels runs on Claude Code
  2.1.353 (`judgeClaude` in `FOUR_ARM_RULE`, which `FOUR_ARM_5_6_RULE` shares); `collect.mjs --judge` and
  `labels.mjs second` refuse another, and the results and second readings record it. The same day's test
  calls on 2.1.353: `claude-opus-5-5` (the judge) and `claude-sonnet-5-5` (the second reader) both answered.
- **Runs:** the same four batches, 40 × 3 × 4 = 480 runs under the label `four-arm-5-6`, and the same batch
  rules: all four or none, nothing scored or looked at between batches, after each only done, failed and why,
  redone, cost, Claude Code's version and the model id. Claude Code's version and the model id stay as the
  label's first batch recorded them; if either changes between batches, the run stops and the owner is asked.
  Each batch's dates are recorded here, and if a batch would start more than 14 days after the label's first,
  the run stops and the owner is asked.
- **Decided on its own:** each label by the same gate and Holm pair, with its own checks from its own hand
  rounds (`fourArmVerdict` with the label's rule). A win on one label says nothing about the other.
- **Reported, never decided** (`FOUR_ARM_ACROSS`): how much `full`'s lead over `no-cli` changes from Sonnet 5.5
  to 5.6 (four-arm-5-6's lead minus four-arm's), with its 95% interval. An interval that includes 0 is "not
  shown", never "no difference".
- **Hand rounds:** four-arm-5-6 gets the same as four-arm, in `labels/four-arm-5-6/`: the cold round of 40
  statements, the code round of 100 picks, and settling where the second reader disagrees with the judge.
- **Blind across labels:** the label page shows both labels' items mixed, without the label, the model or the
  setup, so the owner answers both labels' rounds in the same sittings, in this order: both cold rounds, then
  both code rounds, then settling. No score, summary or judge's reason of either label is shown before every
  round of both labels is answered. (Built 2026-12-22, see the note below.)
- **Order:** judging of either label starts only once both have 480 runs.

Note 2026-12-22 (with the owner, after both labels' runs and before any round was picked, any judge answer
was read or anything was looked at; the tag stays): three things the rounds needed were not in the code.

- **The code round's quota** (`FOUR_ARM_CODE_QUOTA` in `lib/labels.mjs`, both labels): `CODE_QUOTA` covered
  only `full` and `no-cli`, so the pair's cells (code's fails in `docs-line` and `no-cli-review`) would have had
  no answers, and a comparison whose lower-tipping cell has none is not read. Now 100: `full` passes 40; fails
  in `no-cli`, `docs-line` and `no-cli-review` 15 each; and 15 so that a page's look doesn't tell its verdict
  (passes in `no-cli` 5, `docs-line` 4, `no-cli-review` 3, fails in `full` 3).
- **The cold round** (`labels.mjs round --cold --round cold`): 10 statements per setup, code's or the judge's,
  pass or fail, by a hash of `cold|label|key|run`, spread over the tasks and one per run, in `labels/<label>/cold/`.
  The code round, picked after it, leaves its statements, and hashes the label too (`code|label|key|run`), so
  the two labels' rounds don't pick the same statements on the same run ids.
- **The mixed page** (`labels.mjs serve --mix four-arm,four-arm-5-6 --round <folder>`, or `--settle`): both
  labels' files on one page, each under a name that starts with a hash of its label, so neither label, model nor
  setup shows and the same statement of the two labels doesn't sit side by side;
  answers go back to each label's own folder. It serves `code-check` only once both `cold` rounds are answered,
  and settling only once both code rounds are.

Ran 2026-12-21 to 2026-12-22: all 480 done, none failed. Every run used Claude Code 2.1.353 and the model
`claude-sonnet-5-6`, in all four batches.

| Batch | Started (UTC)    | Ended (UTC)      | Redone | Cost   |
| ----- | ---------------- | ---------------- | ------ | ------ |
| 1     | 2026-12-21 22:45 | 2026-12-22 01:38 | 1      | $57.91 |
| 2     | 2026-12-22 05:30 | 2026-12-22 08:49 | 0      | $56.87 |
| 3     | 2026-12-22 08:49 | 2026-12-22 11:46 | 0      | $56.11 |
| 4     | 2026-12-22 11:46 | 2026-12-22 15:40 | 1      | $62.74 |

- **Redone:** batch 1's first start was stopped by hand a few minutes in, to look at the label's recorded
  baseline (see easel below); no-cli/accessibility-1 had not finished and was redone from a fresh copy. In
  batch 4, no-cli/wares-by-kind-3 was stopped by the 5-hour usage limit 17 seconds in and redone after the
  reset.
- **Cost:** about $234 in total, about twice four-arm's $104. Per run Sonnet 5.6 used about twice the tokens
  (batch 1: 7k output and 557k cached reads against four-arm's 4k and 247k on the same tasks). The dollars are
  Claude Code's estimate, which for an id 2.1.353 doesn't know may use other prices; the tokens are counted.
- **`cc-plugin-easel`:** a plugin built into Claude Code (a chart tool) that loads in some sessions and not in
  others. The label's baseline was recorded without it, and batch 2's first start loaded it, so `run.mjs`
  refused (nothing ran). The owner allowed `--accept-baseline` for that batch; the retry's session loaded the
  same plugins as the baseline, so nothing was accepted and `label.json` has no `acceptedBaselines`. Within the
  runs it loaded in 81 of 480 (no-cli 20, docs-line 22, no-cli-review 15, full 24), in four-arm in 45 of 480
  (no-cli 12, docs-line 11, no-cli-review 10, full 12). No run of either label called it. Known variation
  within both labels, not a setting of either.

## Steps, each asked for before it costs

1. **Free:** this document and `docs-line`; the subagent writes the 40 tasks and rubrics; the owner reviews
   them as "The tasks" says; the scorer taught `docs-line` (a logged change, "Changing what scores a run": `reachesCli` counts
   every setup without the CLI, and the setup order lists it).
2. **Priced with `--dry` and asked:** one smoke run each of `no-cli-review` and `docs-line` on one old sweep
   task (not one of the 40), to prove the plain reviewer's hold hook fires and the docs line reaches the
   agent. It tests the plumbing and tunes nothing: not scored, not labelled, its results not committed.
   It runs before the 40 tasks are written, out of order on purpose: it doesn't depend on them, and a
   broken setup has to be found before the freeze. A fix it calls for is a change before the freeze, in
   its own commit.
3. **Free:** the freeze (`FOUR_ARM_RULE`) and the tag. Done 2026-12-20: `FOUR_ARM_RULE` in `lib/rule.mjs` holds
   the 40 tasks, their rubrics (`cc55f176de93`) and tickets (`dc94659a2a8f`), the judge's model and the
   rule; `fourArmVerdict` reads it, with both checks computed in `lib/bounds.mjs`, and summary.md prints it on
   the label `four-arm`. One logged scoring change, no pilot run changed. The tag `four-arm-frozen` is on the
   commit this lands as in `blip-harness`; the kit's tarball is packed from it at the first run and recorded
   for the label. The freeze sits on top of #420 (main merged in: `ActionBar`, `Grid`, C-STAMP-2 and C-WINDOW-9
   reworded), so the run uses the kit as it is published. No statement's note cites a rule #420 added or
   changed; `ferry-bell`'s bell became an `ActionBarButton` (C-ACTION-BAR-3) and its ticket a button to ring it,
   and the template was typecheck'd and built once more on the packed merged kit.

   Note 2026-12-20 (docs only, the tag stays): `stray-dog`, `firewood` and `wait-a-day` keep their statements
   that want a `PickerItem` for the action row. In these three tasks the ticket asks the screen to say why an
   action can't be done, and only a `PickerItem` carries that reason, as its note or its refusal (C-PICKER-11,
   C-PICKER-13, C-PICKER-14); an `ActionBarButton` can only be disabled (C-ACTION-BAR-2). `ferry-bell` has
   nothing to refuse, so its action is an `ActionBar` (C-ACTION-BAR-3). If a run builds one of the three rows
   as an `ActionBar` anyway, it fails that statement; that error falls more on `full` than on `no-cli`, so it makes the gate conservative. Known limit, named in the
   write-up.

4. **Priced with `--dry` and asked:** the 480 runs, about $110 by the sweep's and the smoke runs' costs.

   Note 2026-12-20 (docs only, the tag stays): the runs go in four batches of the rule's tasks in its order,
   all four setups side by side in each, under the one label `four-arm`, each started from a worktree at
   `four-arm-frozen` (so the tarball recorded at the first batch is packed from the tag):
   1. accessibility, bank, bridge-lamps, camp-roles, cider-stand, coin-book, cold-draught, daily-chores,
      daylight, feast
   2. ferry-bell, ferry-crossing, ferry-fund, ferry-timetable, firewood, fish-market, fortune-teller, gate-word,
      ghost-whisper, herb-patch
   3. hunt-hud, inn-bill, journey-log, lantern, lost-and-found, march-hud, mend-cooldown, pack-weight,
      pawn-sword, song-requests
   4. sort-pack, stable, stray-dog, training-plan, troll-riddle, wait-a-day, wares-by-kind, weather-vane,
      wolf-staredown, write-home
   - All four batches or none: a label with fewer than 480 runs is never collected, judged or reported as a
     result.
   - Nothing is scored between batches. After each, only: done, runs failed and why, runs redone, cost, Claude
     Code's version and the model id the runs used.
   - Claude Code's version stays as the label recorded it (`run.mjs` refuses a change; `--accept-baseline` is
     not used), and the model id each run used (the one its transcript names, not the alias) stays the same.
     If either changes between batches, the run stops and the owner is asked.
   - Each batch's start and end dates are recorded here. If a batch would start more than 14 days after the
     first began, the run stops and the owner is asked.

   Ran 2026-12-20 to 2026-12-21: all 480 done, none failed. Every run used Claude Code 2.1.353 and the model
   `claude-sonnet-5-5`, in all four batches.

   | Batch | Started (UTC)    | Ended (UTC)      | Redone | Cost   |
   | ----- | ---------------- | ---------------- | ------ | ------ |
   | 1     | 2026-12-20 11:55 | 2026-12-20 13:48 | 0      | $26.95 |
   | 2     | 2026-12-20 13:55 | 2026-12-20 17:28 | 3      | $25.85 |
   | 3     | 2026-12-20 22:08 | 2026-12-20 23:44 | 0      | $25.08 |
   | 4     | 2026-12-21 09:15 | 2026-12-21 10:55 | 0      | $25.80 |

   Batch 2's redone runs all came from the subscription's 5-hour usage limit. docs-line/ferry-timetable-3 was
   stopped by it and redone by `run.mjs` from a fresh copy. no-cli-review/gate-word-3 and full/gate-word-3
   passed the 30-minute timeout while their requests waited on it. With the owner's yes, their folders were
   deleted and both were run again. Nothing had been scored, and both re-runs finished in a little over a
   minute. The cost column is what the finished runs recorded; the two timed-out attempts recorded none. In
   total about $104.

5. **Priced and asked:** the judge's answers and the second reading.

   Note 2026-12-21: not before `four-arm-5-6` has its 480 runs; then both labels, priced together.

6. **Free:** the owner's rounds, the result, the write-up.
