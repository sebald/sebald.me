---
status: todo # todo | doing | done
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
  that doesn't stops the rest. Each pair Holm passes is then checked by itself at its level; one whose check
  fails is not read, and the others keep their result, so a check can only take results away. No minimum
  lead; a shown lead under 3 pp is called small.
- **Nothing is read** while a run of any of the five setups is missing or unjudged, or when the rubrics,
  tickets, scorer or statement tags changed since this rule (each by hash).
- **Reported, never decided,** each at 95%: every pair's interval; the statement share over the statements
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

Each pair reaches 80% at about 5–6 pp on its interval. The interaction is shown in at most 3% of rounds, so it
is reported only.

**With both checks** (one pair, four-arm-5-6's `full` runs resampled per task as both setups, one of them
dropped by the given amount, the second reader agreeing with every verdict; 24 rounds each, so about ±10 pp
of noise):

| Drop | Level  | Interval shown | Shown after both checks | Median lowest tipping rate |
| ---- | ------ | -------------- | ----------------------- | -------------------------- |
| 0 pp | 98.33% | 0 of 24        | 0                       | –                          |
| 3 pp | 98.33% | 5              | 3                       | 0.9%                       |
| 4 pp | 98.33% | 15             | 10                      | 1.2%                       |
| 5 pp | 98.33% | 21             | 19                      | 2.2%                       |
| 7 pp | 98.33% | 21             | 20                      | 3.2%                       |
| 5 pp | 98.75% | 18             | 16                      | 2.4%                       |
| 7 pp | 98.75% | 23             | 23                      | 3.3%                       |

The checks cost little from 5 pp; under that, the pair's own code fails (about 50 per setup, a bound near 6%
with none wrong) stop some leads the interval shows. With the 36-pick code round planned before, none of
these leads could have been read (bound 8%).

**What may be said**, fixed now. "Shown" means it passes Holm and its hand checks; a pair not read counts as
not shown here, and the write-up says which check failed.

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

As four-arm's (`lib/bounds.mjs`), for every pair the rule reads, with `pages` in `full`'s place and computed at
the level the pair is read at:

- **The second reading** (`labels.mjs second`) reads every judge pass of every run, every code pass in
  `pages` and every code fail in the four pairs (about 2,200 questions to the second reader, about $26 at
  four-arm-5-6's rate). The owner settles each disagreement blind in `labels/ladder/settle/`; a verdict the
  second reader agreed with counts as right.
- **Code's verdicts** (`secondCodeCheck`): in each of the two cells, code's passes in `pages` and its fails in
  the pair, the exact one-sided 95% upper bound on code's wrong rate over all its verdicts must be below the
  cell's tipping rate. With none wrong of about 460 the bound is about 0.7%. No sampled code round: with 36
  picks the bound could not drop below 8%, while a 5–7 pp lead tips at 2–4%, so no such lead could have been
  read.
- **The judge:** the upper bound on how much more often the judge passes wrongly in `pages` than in the other
  setup must be below the tipping rate of `pages`' judge passes.
- Either check leaves its pair not read when a verdict it needs wasn't read a second time.
- **A 40-statement cold round** first, to measure agreement on statements not picked for a disagreement.
- **Known limit:** where code (or the judge) and the second reader are wrong in the same way, nothing catches
  it. The cold round is the only measure of that.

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
- **`text-max`** now accepts `LETTER.max` (for write-home), and so also in signpost, which asks for 32.

## Runs and their failures

As four-arm's: every run counts once. A run is run again only for a reason outside the agent (a crashed
machine, an API error before the first edit, the subscription's limit), named in the results with its cause.
`results.json` records the model's id, Claude Code's version, each batch's dates and the tarball's hash.

## Steps, each asked for before it costs

1. Freeze: this file, `LADDER_RULE` and the code merged into `blip-harness`, tagged `ladder-frozen`.
2. The 600 runs, five batches, after the owner's yes.
3. Collect and judge (`collect.mjs --judge`), then the second reading, the cold round and the settling, then
   the decision.
