---
status: done # todo | doing | done
step: N
depends: [four-arm]
pr: 583
---

# `ladder`: Which part of the docs does the work

**Problem.** [`four-arm`](four-arm.md) compared bundles: the CLI, a docs line, a reviewer. It can't say which
part of what the kit ships helps a coding agent: the docs pages, the rules, the types or the Blip starter
screens the template has. Its no-cli runs also had a README that sent the agent to a CLI it didn't have
(seven `pnpm exec blip` lines), which is the likely reason Sonnet 5.6 kept trying it.

**Outcome.** One run on four-arm's 40 tasks in five setups, each but the first taking one part away, read by
the rule below. The result is published either way.

Planned in the Claude Doc "Blip UI eval: where the gain comes from" (Parts 1–4b) and reviewed twice there and
once on PR #583. Nothing below changes once the first paid run has started.

## The setups

All five are in `CONFIGS` (`evals/blip/run-lib.mjs`). None has the CLI, the plugin, the hook or a reviewer.
Every one keeps the `CLAUDE.md` line naming `@sebald/blip-ui`, and every one has the package README cleaned of
the CLI, naming only the docs that setup has (`readmeFor`, `lib/docs-setup.mjs`).

| Setup           | Docs pages and examples                                 | Rules                                           | Starter screens (camp, party)          |
| --------------- | ------------------------------------------------------- | ----------------------------------------------- | -------------------------------------- |
| `pages`         | As shipped, with CLI references rewritten as paths      | `rules.json` and the rule lines in the pages    | Blip's                                 |
| `no-rules`      | As `pages`, with every rule, rule id and "When not" out | None                                            | Blip's                                 |
| `rules-only`    | None, no manifest                                       | `rules.json` as shipped (text, when not, fixes) | Blip's                                 |
| `types-only`    | None                                                    | None                                            | Blip's                                 |
| `hand-starters` | As `pages`                                              | As `pages`                                      | Hand-built, no Blip (`starters-hand/`) |

- **`pages` is the baseline**, the docs as shipped without the CLI. The pages name each other and the
  examples by the CLI (`blip docs picker`, 229 places); in all five setups those point at the files instead
  (`docs/pages/picker.md`), so no setup is sent looking for a command it doesn't have. So `pages` is neither
  the package as packed nor four-arm's `no-cli`, and no ladder score is compared with a four-arm score.
  `no-cli` itself stays what four-arm ran.
- **`no-rules`** removes the rules by id wherever they stand, the "When not" lists and labels, the headings
  left empty, and six sentences that leaned on a rule (`DANGLING`). A run refuses to start if a rule id or a
  rule's text is left in a page or the manifest. `rules-only` keeps the "When not" items in `rules.json`.
- **`hand-starters`** compares Blip starter screens with simple hand-built ones, not with none. The two
  screens follow `pack.tsx`: a window key listener, arrows only, a `> ` cursor, Blip's `--bui-*` colours. They
  do less than Blip's Picker (no W/S, Space, hover, sound or accessible name; party shows HP and MP on every
  row), kept so on the owner's decision (2026-12-23): the pair measures Blip starters against a typical
  hand-built codebase, not only "Blip code to copy".
- **Pinned** in `LADDER_RULE` (`lib/rule.mjs`) and checked by `run.mjs` before any run, `--dry` included:
  the agent's model (`claude-sonnet-5-6`), Claude Code 2.1.353, four-arm-5-6's kit tarball, a hash of what
  each setup reads of the docs (README and `docs/`, built from that tarball), the starter screens by hash, and
  all five setups in one call.

## The rule

- **Runs:** 5 setups × 40 tasks × 3 = 600, label `ladder`, in five interleaved batches (each `run.mjs` call
  names all five setups), all or none. Tasks, rubrics and tickets are four-arm's, unchanged. Judge
  `claude-opus-5-5` on Claude Code 2.1.353, as four-arm.
- **Measure:** statement share (`statementShare`): a run's kit statements passed over those judged, a timeout
  counts 0. No gates: a setup is read on what its runs got right, not on what stopped them.
- **Decided:** `pages` against each of `no-rules`, `rules-only`, `types-only`, `hand-starters`, Holm across the
  four at 5% (`ladderVerdict`). Each pair's difference `pages` minus the other is bootstrapped over tasks,
  then runs (`against()`, 10,000 samples, seed 1). The pairs are taken in the order of their bootstrap p, the
  share of draws with no lead for `pages`. The first is read at 98.75%, the next at 98.33%, then 97.5%, then
  95%. Holm reads the intervals alone: a pair passes when its interval's lower end is above 0, and the first
  that doesn't stops the rest. All of it is read on the corrected verdicts (see the checks below). No minimum
  lead; a shown lead under 3 pp is called small.
- **Nothing is read** while a run of any of the five setups is missing or unjudged, the second reading or its
  settling is unfinished, the cold round is unfinished or trips, or when the rubrics, tickets, scorer or
  statement tags changed since this rule (each by hash).
- **Reported, never decided,** each at 95%: every pair's interval, corrected and on the verdicts as they
  came, and how many verdicts the owner's answers changed; the statement share over the statements
  tagged `does`, `avoids` and `both` (`ladder-statements.json`); the decision read on the runs that use the
  kit only (a part counts when the run's lines add it or sit inside it); the decision without the runs that
  left their folder; `no-rules` without the 70 statements that cite a rule the docs pages cover only partly
  or not at all, and without the 15 that rest on such rules alone; the 2×2 main effects of docs pages and
  rules and their interaction (`contrast()`); kit share, the feature and `validate`; cost and time per run. The largest lead is named as an estimate with its interval, never as decided.

**The odds** (simulated on four-arm-5-6's runs resampled per task, each task's drop spread by τ = 5 pp, 200
rounds of 500 bootstrap samples, about ±3 pp of noise; Holm across four):

| Scenario (drop in pp)               | `no-rules` | `rules-only` | `types-only` | `hand-starters` |
| ----------------------------------- | ---------- | ------------ | ------------ | --------------- |
| Additive, 3 each (both 6)           | 31%        | 36%          | 81%          | 37%             |
| Additive, 5 each (both 10)          | 76%        | 79%          | 100%         | 77%             |
| Additive, 7 each (both 14)          | 96%        | 97%          | 100%         | 97%             |
| Substitutes: either alone 0, both 8 | 1%         | 0%           | 94%          | 1%              |
| Only rules matter: rules 6, pages 0 | 84%        | 0%           | 78%          | 0%              |
| Nothing                             | 0%         | 0%           | 0%           | 0%              |

Without verdict mistakes each pair reaches 80% at about 5–6 pp on its interval. On corrected verdicts (below)
it is about 6–7 pp: a 5 pp lead is shown in about 60% of rounds at 98.33%. That assumes the second reader
catches 80% of the mistakes; measured, it caught 38% of code's, so the run can reliably show about 8 pp (see
the note under Limits). The interaction is shown in at most 3% of rounds, so it is reported only.

**On corrected verdicts** (one pair, four-arm-5-6's `full` runs resampled per task as both setups, one of them
dropped by the given amount; code wrong on 6% of its passes and 24% of its fails, the judge on 3.5% of its
passes, as in four-arm's hand rounds; the second reader catches 80% of those mistakes and the owner fixes them,
the rest stay; the cold round trips at more than 4 of 40; 200 rounds each, about ±3–4 pp of noise):

| Drop | 98.75% | 98.33% | 95% |
| ---- | ------ | ------ | --- |
| 3 pp | 22%    | 26%    | 49% |
| 4 pp | 35%    | 40%    | 56% |
| 5 pp | 58%    | 60%    | 78% |
| 7 pp | 92%    | 93%    | 99% |

With no mistakes at all a 5 pp lead is shown in about 78% of rounds at 98.33%: the mistakes left after
correcting shrink a lead, since a wrong pass in the dropped setup hides part of its drop. With a second reader
that catches only half, a 5 pp lead is shown in 36% and a 7 pp one in 59% at 98.33%, and the cold round trips
in 2–3% of rounds. The check fixes below lower code's mistakes, so these are cautious. Bounding the mistakes
instead (the checks planned before) showed a 5 pp lead in 6–10 of 100 rounds.

**What may be said**, fixed now. "Shown" means it passes Holm on the corrected verdicts; when nothing is read,
the write-up says why.

| `types-only` | `no-rules` | `rules-only` | What we say                                                                                       |
| ------------ | ---------- | ------------ | ------------------------------------------------------------------------------------------------- |
| Shown        | Shown      | Shown        | The docs help, and each form adds to the other                                                    |
| Shown        | Shown      | –            | The docs help; the rules add to the docs pages. We could not show that the pages add to the rules |
| Shown        | –          | Shown        | The docs help; the docs pages add to the rules. We could not show that the rules add to the pages |
| Shown        | –          | –            | The docs help. We could not show that both forms are needed; either may do                        |
| –            | any        | any          | A shown pair is read as stated, but we could not show that the docs help at all                   |
| –            | –          | –            | We could not show that the docs, the rules or the pages help on this measure, at this size        |

`hand-starters` is read on its own: shown, "Blip starter screens help against hand-built ones"; not shown,
"we could not show a difference between Blip and hand-built starter screens". Neither says anything about a
project with no starter screens. A reported number that contradicts a shown pair is named beside it, never
used to overturn it. "Not shown" means the run couldn't tell at this size, never that there is no difference.

## The checks, fixed before the runs

The decision is read on corrected verdicts, not checked against bounds on the verdicts' mistakes
(`correctedRuns`, `ladderVerdict`):

- **The second reading** (`labels.mjs second`) reads every kit verdict of every run, code's and the judge's,
  passes and fails, in all five setups: about 3,000 questions, about $36 at four-arm-5-6's rate. Both
  directions and every setup, since a correction read in one direction or some setups only would bias the
  decision.
- **Settling:** the owner answers each disagreement blind in `labels/ladder/settle/`, and that answer
  replaces the verdict. Blind means the settle page (`labels.mjs serve --settle`) shows neither the setup nor
  the run's name (the file is named by task, statement and a hash of the run), and both readings in an order
  set by a hash, not which reader said which. The JSON file itself names the run, so settling goes through the
  page. Ladder has one label and one model, so there is nothing else to hide. A verdict the second reader
  agreed with stays. At four-arm's rates (the second reader against the judge on 3.3–4.2% of passes; code wrong on 2–4 of 52 passes and 11–12 of 48 fails in the hand
  rounds, before the check fixes) that would be 200–300 settles. With the fixes about 100–200: 60–90 of
  code's passes, 10–20 of its fails, 20–25 of the judge's passes and 15–30 of its fails (the judge's fails
  were never read a second time in four-arm, so that last is a guess).
- **The cold round:** 40 statements, 8 per setup, answered by the owner before any verdict or disagreement is
  seen. More than 4 of the 40 against the corrected verdicts and nothing is read (`LADDER_RULE.cold`).
- **Why not bound the mistakes, as four-arm does:** with every verdict read a second time there is no sample
  to bound; the mistakes found are all there are to find, so they are fixed. Bounding them stopped almost every
  pair in simulation: at four-arm's rates code is wrong on about 6% of its passes and 24% of its fails, and
  with about 50 code fails per setup the bound on that rate is about ±15 points wide, against the 2–4% at
  which a 5–7 pp lead tips. Comparing the rate between the two setups of a pair didn't help (a 5 pp lead
  stood in 6–10 of 100 rounds).
- **The cold round looking bad:** more than 4 of 40 against the corrected verdicts and nothing is read. The
  write-up then names the statements, and the second reading is not trusted for this label; a new reader or a
  larger hand round is a new rule, written before it is run.
- **Code's checks fixed before the freeze** (`lib/checks.mjs`, logged in `scoring-log.json`): where code
  can't tell, it hands the statement to the judge. Every code verdict the owner overruled in four-arm's hand
  rounds and cold rounds (27 in 12 statements, beside `text-max`'s, fixed before) now goes to the judge:
  - `on-off-setting`: values from the game's data (`setting.values`), which code can't read
  - `row-parts`: a value in another kit row (`LedgerRow`), or a state in brackets after the name (`(hired)`);
    a value run into the name with `·`, `—`, `|` or `:` still fails
  - `stage-lengths`: CSS units only on text's size or a frame's line; a box sized in `px` still fails
  - `unavailable`: a `PickerItem` that takes its attributes by a spread (`{...offer(plot)}`)
  - `form-submit`, `field-error`: a pass (whether the values are read from `onSubmit`, whether the error says
    the right thing while it is so); their fails stay code's
  - `one-accent-at-most`: any accent row (whether it marks the next step or what is chosen); two fixed accent
    rows or yellow of the run's own still fail

  On four-arm's 960 runs that moves 358 code verdicts to the judge; every owner-labelled verdict code still
  decides agrees with the owner. Four-arm keeps its numbers.

- **Known limit:** where code (or the judge) and the second reader are wrong in the same way, nothing fixes
  it. The cold round is the only measure of that, and 40 answers can't rule out a shared rate of 1–3%
  (none wrong of 40 bounds it at about 7%). It catches a second reader that misses a lot, nothing finer.

## Limits, named in the write-up

- **Circularity:** 200 of 201 kit statements cite a rule, so the setups with rules are read against a list
  close to the one they were given. The claim is "the rules help the agent pass checks written from the
  rules", never "rules are a better format than docs pages".
- **The floor:** 15 of the 201 statements only forbid something, so a run passes them by leaving the part out
  (91–100% in every setup in four-arm). They are tagged and reported apart.
- **The docs pages' gaps:** 64 rules are covered only partly (49) or not at all (15) by the pages; 70
  statements cite one. `no-rules` is reported again without them.
- **Type comments in `dist`:** about 74k characters, the same in every setup, with no rule text and one rule
  id (`C-STAMP-2`) and a mention of `blip validate` in code comments.
- **The label's `.base`** holds the full docs. An agent that leaves its folder could read them; that is
  flagged, not prevented, as in four-arm. Such runs count as they are, and the decision is reported once more
  without them.
- **Docs left as shipped:** three places where the pages contradict each other, the missing motion page, and
  five links into a Storybook that isn't there.
- **The check fixes are in-sample:** code's checks were fixed on the very verdicts the owner overruled in
  four-arm, so "every owner-labelled verdict code still decides agrees with the owner" holds by construction.
  How often code is wrong on new runs is unknown; the cold round is the only check out of sample.
- **The power assumes a catch rate:** the odds on corrected verdicts assume the second reader catches 80% of
  the mistakes (an assumption, not a condition); at 50% a 5 pp lead is shown in about 36% of rounds. The rate on code's verdicts is measured
  once on four-arm's 200 owner-answered code verdicts before the freeze.

  Note 2026-12-23 (docs only, before the freeze, with both reviewers): measured, the second reader caught 11
  of code's 29 mistakes (38%, 95% range 23–56%): 4 of 6 wrong passes, 7 of 23 wrong fails, and it flagged 5
  of the 171 verdicts code got right. The run can reliably show a lead of about 8 pp, not 5–6 pp. Nothing
  else changes for it:

  - **Missed mistakes can fall on one setup.** Code's checks look for typical patterns, so a setup with fewer
    docs (`types-only`, `hand-starters`) that writes less typical code may get more wrong fails, which makes
    `pages` look better. A reviewer's extreme simulation made a false lead of 2.7 pp, shown in 15% of rounds,
    and the cold round's 8 answers per setup can't see it. So the report gives, per setup, the share of kit
    verdicts the second reading changed and how many of them were code's fails. Where a pair's setup other
    than `pages` has more of them, with a 95% interval for the difference that excludes zero, a warning
    stands beside that pair's result. A shown lead under 5 pp is reported with this warning, never as a
    clear win.
  - **`on-off` stays a blind spot.** Whether a setting is on or off comes from the game's data, not the diff.
    It caused 12 of the 18 misses. After the fixes it goes to the judge, which reads the same diff and may
    miss it the same way. It is 2 of the 201 kit statements (accessibility, lantern), so at most about 1 pp,
    and it should hit every setup alike.

- **`text-max`** now accepts `LETTER.max` (for write-home), and so also in signpost, which asks for 32.

## Runs and their failures

As four-arm's: every run counts once. A run is run again only for a reason outside the agent (a crashed
machine, an API error before the first edit, the subscription's limit), named in the results with its cause.
`results.json` records the model's id, Claude Code's version, each batch's dates and the tarball's hash.

## Steps, each asked for before it costs

1. Freeze: this file, `LADDER_RULE` and the code merged into `blip-harness`, tagged `ladder-frozen`.
2. The 600 runs, five batches, after the owner's yes.
3. Collect and judge (`collect.mjs --judge`), then the cold round, the second reading and the settling, then
   the decision.

## The run

Ran 2026-12-23 to 2026-12-25: all 600 done, none failed or timed out in the end. Every run used Claude Code
2.1.353 and the model `claude-sonnet-5-6`, in all five batches.

| Batch | Started (UTC)    | Ended (UTC)      | Redone | Cost   |
| ----- | ---------------- | ---------------- | ------ | ------ |
| 1     | 2026-12-23 17:27 | 2026-12-23 20:45 | 0      | $49.74 |
| 2     | 2026-12-23 22:38 | 2026-12-24 01:59 | 0      | $46.15 |
| 3     | 2026-12-24 05:51 | 2026-12-24 09:00 | 81     | $45.45 |
| 4     | 2026-12-24 09:14 | 2026-12-24 11:53 | 0      | $43.80 |
| 5     | 2026-12-24 23:09 | 2026-12-25 02:44 | 0      | $50.66 |

- **Versions:** harness `c7aa9542` (`ladder-frozen`). The kit's tarball is four-arm-5-6's, packed from
  `abccb92b` (`four-arm-frozen`); `label.json` has no commit for it, only its hash.
- **Redone:** in batch 3 Claude Code's own cleanup deleted 2.1.353 while the batch used it. In 81 runs the
  agent never started (`could not start claude`, no cost). The same file was restored from a backup, its hash
  and signature checked, and exactly those 81 were run again. The 39 finished runs stayed as they were. Later
  batches, the judge and the second reading used a copy outside the folder Claude Code cleans.
- **`cc-plugin-easel`** (see `four-arm.md`) loaded in 149 of 600 runs: `pages` 29, `no-rules` 31,
  `rules-only` 35, `types-only` 26, `hand-starters` 28. No run called it. This label's baseline was recorded
  with it, so `run.mjs` refused most starts. The owner allowed `--accept-baseline` for batches 4 and 5; both
  starts matched the baseline, so nothing was accepted.
- **Judge:** 1,943 answers from `claude-opus-5-5`, none missing, $45.99.
- **Second reading:** all 3,015 kit verdicts by `claude-sonnet-5-5`, the frozen code's default
  (`labels.mjs`; this file didn't name it), $44.89. One question got no usable answer and was asked again.
  The readings agreed on 2,748.
- **Cost:** about $327 in total, by Claude Code's estimate.

## Result

Read 2026-12-25 by `LADDER_RULE` on the corrected verdicts
(`evals/blip/results/2026-12-25-ladder/summary.md`). The lead is `pages` minus the other setup, in points of
statement share.

| `pages` against | Lead  | Interval                  | Tasks better / same / worse | Outcome       |
| --------------- | ----- | ------------------------- | --------------------------- | ------------- |
| `types-only`    | +14.3 | 7.1 to 22.0 (98.75%)      | 28 / 10 / 2                 | **Shown**     |
| `no-rules`      | +5.0  | -0.7 to 10.7 (98.33%)     | 17 / 18 / 5                 | **Not shown** |
| `hand-starters` | +0.9  | -1.9 to 4.0 (95%, report) | 6 / 28 / 6                  | **Not shown** |
| `rules-only`    | +0.1  | -3.5 to 4.0 (95%, report) | 7 / 22 / 11                 | **Not shown** |

Holm stopped at `no-rules`, so the last two were not read at their own level. "Not shown" means the run
couldn't tell at this size, never that there is no difference.

- **The checks:** the owner's cold answers go against the corrected verdicts on 2 of 40 (limit 4). The owner
  settled all 267 disagreements, which changed 75 verdicts.
- **What may be said:** with the docs pages and the rules the agent passes more of the kit's checks than with
  the types alone. Which of the two does it, this run doesn't show.
- **Reported, not decided:** rules and docs pages seem to overlap. In the 2x2 the rules add 9.6 points (5.5 to
  13.8), the docs pages 4.7 (1.5 to 8.2), and each adds less when the other is there (interaction -9.1, -15.1
  to -3.3). On the runs that use the kit, `pages` leads `no-rules` by 6.2 (2.7 to 9.8).

**Warning beside `types-only`** (the limit noted on 2026-12-23). The second reading corrected more of code's
fails there than in `pages`: 10 against 1. The difference is 0.2 to 3.0% of the kit verdicts at 95%, from a
bootstrap over tasks. The second reader misses many of code's wrong fails, so some are probably left and the
lead is probably somewhat too large. At 14.3 points it is well above the 5 points under which a lead isn't
called a clear win. The other setups have no such difference.

| Setup           | Corrected of 603 | Code's fails | Code's passes | Judge's fails | Judge's passes |
| --------------- | ---------------- | ------------ | ------------- | ------------- | -------------- |
| `pages`         | 12 (2.0%)        | 1            | 5             | 5             | 1              |
| `no-rules`      | 16 (2.7%)        | 0            | 11            | 4             | 1              |
| `rules-only`    | 13 (2.2%)        | 1            | 8             | 4             | 0              |
| `types-only`    | 22 (3.6%)        | 10           | 7             | 3             | 2              |
| `hand-starters` | 12 (2.0%)        | 0            | 5             | 4             | 3              |

The owner's reasons for the grey cases, with the rubric gaps they name, are in
`evals/blip/labels/ladder-cold-reasons.md` and `ladder-settle-reasons.md`. The rubrics stay frozen. No
follow-up run is planned.
