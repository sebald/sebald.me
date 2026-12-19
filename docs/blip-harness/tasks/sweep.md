---
status: doing # todo | doing | done
step: L
depends: [day-zero, eval-rendered, eval-judge, patterns, sweep-tasks, web-tags]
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
ladder's 20 tasks are named only if step 3 is run). One decision: `full` against
`no-cli` on the measure `eval-design-3` leaves trusted; a win is the 95% interval's lower end
above 0 and at least +10 pp, under the judge check of `eval-design-3` (and its fallback, in
[`eval-design.md`](eval-design.md)). The steps between are a ladder, reported, never claimed
unless their own interval excludes zero. The power
check on `eval-design-3` (`node evals/blip/power.mjs`) put 20 × 3 at about ±21 pp and 40 × 2 at
about ±16 pp, so the sweep has 40 tasks. It ran again on the new tasks' pilot, for the spread
only; the count is final. The ladder is read on the 20 tasks all four ran.

**In steps, each paid for only when the one before calls for it** (owner, 2026-12-17). It replaces the
300 runs at once above; the label, the tarball and the model stay the same throughout.

1. **180 runs:** `no-cli` and `full` on the 30 tasks × 3. They alone decide. No win: stop, nothing is left
   to explain.
2. **After a win, 90 runs:** `no-cli-review` on the same 30 × 3: no CLI, and a plain reviewer that is held,
   started and told to report as Blip's is, but knows only the request and the package's docs
   (`evals/blip/plain-review/`). `full` gets a second look and `no-cli` none, so a win alone can't say
   how much of it is Blip's. `SWEEP_REVIEW_RULE`: any lead whose 95% interval is above 0.
3. **Only if a piece's own share is worth the price:** the ladder's `cli` and `cli-hook` (80) and the ten
   older tasks (40).

| Result                        | What may be said                                           |
| ----------------------------- | ---------------------------------------------------------- |
| `full` beats `no-cli`         | The whole Blip harness makes the code more correct         |
| It also beats `no-cli-review` | Blip's tools and rules add something a second look doesn't |
| It beats only `no-cli`        | The harness works; a plain review might do as well         |

The second lead is smaller by nature, and at 30 × 3 the interval is about ±14 to ±17 pp, so a true lead
of 10 pp will mostly read as unclear. Unclear is the third row, never "no difference". The cost per run
stands beside every result: `full` costs about twice a run without a reviewer.

**The result is published either way** (owner, 2026-12-17, before the sweep's first run). A win, no win, or
a rule that can't be read because the judge check failed: the write-up says which, with the numbers.

**What "no win" may be called, fixed before any result** (2026-12-17). The sweep can miss a real lead: from the
pilot's spread, 30 × 3 finds a true +10 pp in about 27% of rounds, +15 pp in 56% and +20 pp in 83%
(`node evals/blip/power.mjs sweep-pilot-judged cli`, rough: one run per task and setup). So "no win" never
stands alone and never reads as "Blip doesn't help". The lead, its 95% interval and these odds stand beside it, and
the interval picks the sentence:

| `full` against `no-cli`, no win                | What is said                                                      |
| ---------------------------------------------- | ----------------------------------------------------------------- |
| Interval above 0, lead under +10 pp            | Blip helps, by less than the bar we set                           |
| Interval includes 0 and reaches +10 pp or more | Unclear: we couldn't show a benefit, and can't rule one out       |
| Interval includes 0 and ends below +10 pp      | No benefit shown; one of 10 pp or more is unlikely on these tasks |
| Interval below 0                               | With Blip's tools the code was less correct on these tasks        |

**The hook stays as it is** (owner, 2026-12-17). Its open points, such as the cap of 5 findings per message,
wait until after the sweep: a change now would need its own test first.

**Not run: the package without its docs.** `no-cli` is the plain package as anyone installs it, its docs
in `node_modules` and no word about them. In the pilot 23 of 30 runs opened them. Taking the docs out
would make the win easier and say less: that a design system without docs is hard to use.

**The limit on wrong spot labels** (owner, 2026-12-17). The judge and the second reading are both Claude,
so they can be wrong alike. The owner answers at least 30 of the round's verdicts cold: 15 random passes
(`labels.mjs spot --count 15`) and 15 of statements where the runs split (`--split`). At most 3 of them may
go against the judge, or the rule is not read and no win is claimed. Answering more never raises the limit.
The split ones are the hard half: in `eval-design`, before code decided most statements, the judge had 4 of 6
right.

**A second look before a difference counts** (owner, 2026-12-17, before the sweep's first run). Tried on 15
split verdicts of the pilot, the owner's cold answers matched the judge on 7. Looking again at the other 8 with
the judge's answers shown, the owner took the judge's side on all 8: the claims had been misread, the judge was
not wrong. That second look was not blind, so it is no proof that the judge is right, only that a first
answer alone would mostly measure how the claims are read. In the sweep each difference is answered once more,
mixed with as many matches and not told which (`labels.mjs recheck`), and the second answer counts, for or
against the judge. The label page also says each statement in plain words (`evals/blip/explain.json`), some
of it written after the pilot showed where the claims are misread. They say what a claim is about and
where to look; those that settled a case of the pilot the judge's way were cut back to the claim. The limit stays at 3.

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
2. **The post says how the tasks were chosen** and shows the table above, counted again on the
   frozen rubrics.

Cut on 2026-12-17 (owner): a second overall figure, weighted by the groups' share of the rules. It
decided nothing, and the three groups already stand beside the score. Gap drafts too, so `full` is
the CLI, the hook and the reviewer: they tell the kit's owner what is missing and don't make a
screen more correct.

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

- The overall score never stands without the three groups' gains, and the post has the table of how the tasks lean
- The rule names the 30 tasks that decide, the ten reported apart, and the limit on wrong spot labels before the runs, and the ladder's 20 before the ladder's
- All configurations share one tarball hash, one model and one collector version
- Every change to what scores a run since the freeze is in `evals/blip/scoring-log.json`, none after the
  first run started
- Every claimed gain is larger than the spread between repetitions, or is called unclear
- A gain of `hook` or `reviewer` is claimed only on measure 3 or 4; their measure 2 is reported
  beside it as expected, since `validate` both steers and grades them
- Every failed run was read; the judge's agreement with me on a sample is stated
- The write-up names the piece with the best gain per dollar and the one with the worst
- Tasks with and without a matching pattern are reported apart, and so are the ten old tasks

**Depends on.** [`day-zero`](day-zero.md), [`eval-rendered`](eval-rendered.md), [`eval-judge`](eval-judge.md), [`patterns`](patterns.md), [`sweep-tasks`](sweep-tasks.md), [`web-tags`](web-tags.md).

**Changes in the eval.** The first full result. Input for the writing.

## Notes

- **Step 1 is run and read** (2026-12-17): 180 runs, `no-cli` and `full`. The decision is **not read**: 6 of
  the owner's 30 cold answers go against the judge, the limit is 3. No win is claimed and the limit stays.
  Exploratory: `full` leads by +17 pp on kit share (+7 to +28), and by about as much with the disputed answers
  changed. The reading: [`reading.md`](../../../evals/blip/results/2026-12-17-sweep/reading.md).
- **The lead, split** (2026-12-17, exploratory, no new runs): `full`'s code as it was before the reviewer,
  scored. Kit share 73% → 84% → 90%, `usedRight` 29% → 51% → 72%: the CLI, `validate` and the hook give most
  of the first, the reviewer half of the second. It stands in for the ladder's `cli-hook`, not for `cli`. The
  reading: [`reading.md`](../../../evals/blip/results/2026-12-17-sweep-before-review/reading.md).
- Open: whether to run `no-cli-review` although step 1 is no win. It would be a new decision, said as one.
- **Before the reviewer: the docs or `validate`?** (2026-12-17, exploratory, no new runs). Signs, not a
  measurement: about 2 pp of the first step's kit share is the scorer's own `validate` gate; the gain is larger
  on rules no `validate` check covers (+11.6 pp) than on those it does (+7.4 pp); `validate` flagged a kit rule
  in the agent's files in 9 of 90 runs. So the docs, reached through the CLI, look like most of it. Measuring
  it takes `cli-no-validate`. The reading:
  [`reading.md`](../../../evals/blip/results/2026-12-17-validate-share/reading.md).
- **Draft, not decided: a second judge check, as a sensitivity analysis** (2026-12-17, revised 2026-12-18).
  The first check failed (6 against, limit 3), and on a second look the owner took the judge's side on all six:
  the claims had been misread. The rules are strict, and the owner, who wrote them, can't always apply them by
  reading code; playing a run is easier. Proposed, to be agreed and committed (criteria and seed) before any
  answer is given:
  - **The decision stays not read.** The second check was designed after the results, after the first check
    failed and after the recount below; a check made then can't turn the pre-registered decision into read.
    The write-up keeps not read as the headline and reports this check beside it, dated, as a sensitivity
    analysis: how large a judge bias would have to be to undo the lead, and how large it can be. A clean read
    needs a confirming sweep with its judge check fixed in advance (paid, a decision of its own).
  - **What the judge can move** ([tipping.mjs](../../../evals/blip/results/2026-12-18-judge-check/tipping.mjs),
    the committed results, only the judge's verdicts turned, what code decides kept). With every judge verdict a
    pass, kit share still leads by +15.8 pp (+7.7 to +25.3), and fully right by +42.2 (+26.7 to +57.8): the lead is
    made by what code decides (the kit checks, `validate`, the rendered pass). The judge can make it two ways:
    by passing wrongly in `full` more than in `no-cli` (about 5 pp more brings kit share's lower end to 0,
    about 15 pp fully right's; the rows that turn a share at random are approximate), or by failing wrongly in
    `no-cli` (every one of its 24 fails there wrong leaves kit share +11.6, +0.7 to +22.7, fully right +33.3,
    +15.6 to +51.1). Until 2026-12-19 this said fully right "unchanged +43.3" and "+43.3": `tipping.mjs` turned
    verdicts without redoing the stated and unstated counts fully right reads; kit share was right. The judge doesn't see the
    configuration, but `full`'s code may read more like the kit, shaped by `validate` and the reviewer: that
    is the bias under test, not a reason to think it small. Kit share stays the measure.
  - **The owner's round, meant blind** (the label page shows no run name, the judge's answers stay hidden; but it
    showed `blip validate`'s findings, which a run with the CLI had fixed, so a page with findings was a `no-cli`
    run: not blind where there were findings, taken off the page on 2026-12-19):
    per configuration 10 kit and 5 feature statements the judge passed, at most one per run, spread over the
    tasks, none of the first 30; and the judge's 24 fails in `no-cli`, 7 of them answered in the first round
    already (counted from there), 17 new. Each answered by playing the run (the label page's Play link) and
    from the diff. Picked and committed before any answer: `labels.mjs round --label sweep --round round-2`
    wrote the 47 to `evals/blip/labels/sweep/round-2/` (by a hash, from the results' `decidedBy`, which keeps
    two fails a rubric check handed to the judge), outside what `collect` reads. Answered with
    `serve --spot --round round-2`; `recheck --round round-2` as before, both answers kept and reported, the
    second counting; `compare --round round-2` gives the wrong answers by configuration and verdict.
  - **A second model at scale, calibrated by the round:** `second` aimed at every judge pass (about 470) and the
    24 fails, where it differs from the judge the owner settles (seeing both readings, shuffled). The owner's
    round says how often the second model is right in each configuration. It reads the round's statements
    too, so the round also says how many of the judge's own mistakes it catches: the two read the same code
    and rules, and where they share a blind spot a mistake never reaches the owner. The bound is widened by
    what it misses, and said to come from a second model checked against the owner's answers, not proven.
    Priced with `--dry` before it runs.
  - **The round, answered** (2026-12-18, `compare --round round-2`, second answers counting): 46 of 47 agree
    with the judge (45 at first). `full` passes 0 wrong of 15 (at most 19%, 95% one-sided), `no-cli` passes 1 of
    15 (`brewing/told-short`, a close call), `no-cli` fails 0 of 17. The first round's 7 `no-cli` fails: 3
    against the judge on the answers on file (the owner later sided with it on all three); turned, kit share
    still leads by +15.8 (+5.8 to +26.5). Wrong fails in `no-cli` can't take the lead below the rule; wrong
    passes in `full` are bounded at 19% by hand, the second reading is for the rest. About 10 of 47 were close
    calls to the owner, the one disagreement among them
    ([notes](../../../evals/blip/labels/sweep/round-2-notes.md)). `second --round round-2 --dry`: 495
    questions to Sonnet (every judge pass, the round's and the first round's spots), up to 164 cached.
  - **The second reading, settled** (2026-12-19, `second --round round-2`, about $3.30 in two goes, the first
    stopped for a CLI not built in a fresh worktree;
    [`settled.mjs`](../../../evals/blip/results/2026-12-18-judge-check/settled.mjs)): Sonnet agrees with the
    judge on 474 of 495 statements. The owner settled the 21, not blind: a settle label's name held its run, setup
    included, and the page shows the name (hashed since 2026-12-19). 10 for the judge, 11 against it, all 11
    passes the judge should have failed. By configuration: `full` 4 of 242 judge passes wrong (1.7%, at most
    3.7%), `no-cli` 7 of 227 (3.1%). The judge passes wrongly no more often in `full` than in `no-cli`: at most
    2.3 pp more (each side's bound one-sided 95%), under the about 5 pp that would move the lead. With the
    settled verdicts, kit share +17.2 (+7.2 to +27.9), fully right +42.2 (+25.6 to +57.8). Sonnet caught the
    one judge mistake of the owner's round (`brewing/told-short`, `no-cli/brewing-1`): 1 of 1, so its misses
    are not bounded by data and the 2.3 pp holds only for what it catches. 10 of the 11 are one wording (3 in
    `full`, 7 in `no-cli`; until 2026-12-19 this said 7, the `no-cli` ones only), `told-short` (brewing in both configurations, provisions and healer in `no-cli`: "what is left when it
    matters" has no test); `send-cart/too-dear` ("the form says why") is the other `full` one. For the next
    sweep's rubrics (owner's review): a test for "when it matters"; `too-dear` worded alike on both tasks;
    `learn-skills/list` with level-locked skills. The decision stays not read (Option B); as a sensitivity
    analysis, nothing found points at the judge carrying the lead.
  - **What is reported:** the upper 95% bound on how much more often the judge passes wrongly in `full` than in
    `no-cli`, and on its wrong fails in `no-cli`, against the tipping values above (about 5 pp). Within them:
    the lead holds unless the judge is biased beyond what was measured. Beyond them: the lead may be the
    judge's.
  - **The code check, cold** (planned 2026-12-19, after the review of PR #186; written before any answer). Code
    decides 74% of kit statements and most of the extra fails in `no-cli`, and no one had checked a single one
    of its verdicts by hand: every check above was the judge's. What it can move
    ([tipping.mjs](../../../evals/blip/results/2026-12-19-code-check/tipping.mjs), code's verdicts turned at
    random, the judge's kept, mean of 20 draws): wrong fails in `no-cli` hardly at all (half of its 106 wrong
    still leaves kit share +11.2, +1.4 to +21.9); wrong passes in `full` quickly (10% of its 441 wrong brings
    kit share's lower end to about 0, fully right's too). So the round is weighted to `full`'s passes, with
    `no-cli`'s passes to compare them with and the fails of both, so that a page's look doesn't tell its
    verdict. 80 picks by a hash, spread over tasks and runs (`labels.mjs round --code --round code-check
    --label sweep`, `CODE_QUOTA` in `lib/labels.mjs`; the owner doesn't read the quota before answering), in
    `evals/blip/labels/sweep/code-check/`. Answered on the label page as the judge's round was, from the diff
    and by playing the run, now without `validate`'s findings; `recheck --round code-check` as before.
    Reported: wrong answers per configuration and verdict with one-sided 95% bounds; the upper bound on how
    much more often code passes wrongly in `full` than in `no-cli`, against the about 10% above; the lead with
    the owner's answers in place of code's on the picks. Six picks are on statements the review names
    (`snake-ambush/screen`, `night-watch`, `drop-items`), whose verdict the owner may know: reported with and
    without them, and with and without any the owner notes as recognised in
    [code-check-notes.md](../../../evals/blip/labels/sweep/code-check-notes.md). The decision stays not read.
  - **The code check's result** (answered 2026-12-19, second look 2026-12-20,
    [settled.mjs](../../../evals/blip/results/2026-12-19-code-check/settled.mjs)). The owner agrees with code on
    76 of 80, the second look changing none. Wrong by cell (one-sided 95% upper bounds): `full` passes 1 of 35
    (2.9%, at most 12.9%), `no-cli` passes 1 of 20 (5.0%, at most 21.6%), `full` fails 2 of 10 (at most 50.7%),
    `no-cli` fails 0 of 15 (at most 18.1%). Code passes wrongly no more often in `full` than in `no-cli`
    (−2.1 pp, at most +12.6 pp). The one wrong `full` pass is `send-cart/form`, a close call the owner marks
    ambiguous; without the three close calls `full` passes are 0 of 31 (at most 9.2%, the difference at most
    8.9 pp). The six review-named picks change nothing (none is wrong); no other was noted as recognised. Two of
    code's mistakes are fails in `full` (`brewing/values`, `camp-clock/time-readout`), which work against the
    lead. With each of code's verdicts turned at its cell's estimated rate, the lead is kit share +18.0
    (8.0 to 28.7), fully right +41.7 (25.1 to 57.3). Turning only the 4 picks themselves, as planned, would move
    4 of 919 code verdicts and says nothing, so the rates stand in for it. The worst the bounds allow, `full`'s
    passes wrong at 12.9% and every other verdict of code right, leaves kit share +8.5 (−1.5 to 19.4): so the
    round finds no sign that code carries the lead, but 35 picks can't rule out the about 10% that would tip
    it. Closing that needs about 30 more `full` passes with none wrong (1 of 65, at most 7.1%), or the rendered-screen checks.
    Rubric gaps from the owner's notes: `gate-toll/gold-readout` names only `Readout` (a `LedgerRow` is
    refused), `newcomer/bare-content` doesn't say whether a layout div in one row counts, `send-cart/form`
    doesn't say whether controlled state counts. The decision stays not read.
  - **The code check's second round** (planned 2026-12-20, written before any answer). Closes the first round's
    gap: wrong passes of code in `full` at most 12.9% on 35, against the about 10% that tips the lead. 45 new
    picks by the same hash, none of a statement labelled before in any folder (`labels.mjs round --code --round
    code-check-2 --label sweep`, `CODE_QUOTAS` in `lib/labels.mjs`): 30 of `full`'s passes, the other cells
    only so a page doesn't tell its verdict. Answered and rechecked as the first round. Read together with the
    first round's 35, so 65 of `full`'s passes: the gap counts as closed when at most 2 are wrong (at most 9.4%,
    one-sided 95%), still open at 3 (11.5%). Reported with and without the close calls the owner notes and the
    picks in the tasks the review named (four this time: `drop-items/asks-first`, `night-watch/form-window`,
    `night-watch/form`, `snake-ambush/no-own-keys`). Limit: the owner knows most picks are `full`'s passes, so
    "pass" is the likelier answer; each is answered from its claim alone. No third round: whatever 65 give is
    the result for this sweep. The decision stays not read.
  - **The second round's result** (answered and rechecked 2026-12-20,
    [settled.mjs](../../../evals/blip/results/2026-12-19-code-check/settled.mjs)). The owner agrees with code on
    43 of 45, the second look changing none. Both mistakes are passes code gave and the owner failed, each a
    close call the owner noted before the second look: `bess-thanks/one-call` in `full`, `fight-orders/window-size`
    in `no-cli`. Both rounds together: `full` passes 2 wrong of 65 (3.1%, at most 9.4%), `no-cli` passes 2 of 26
    (7.7%, at most 22.3%), `full` fails 2 of 14, `no-cli` fails 0 of 20; code passes wrongly no more often in
    `full` (−4.6 pp, at most +8.0 pp). By the rule set before, at most 2 wrong of 65, **the gap is closed**,
    narrowly. Without the ten picks in the review's tasks it is 2 of 59, at most 10.3%, on the line; without
    those and the close calls, 0 of 57 (at most 5.1%): every wrong `full` pass code gave is a claim the owner
    calls ambiguous. The lead with code's verdicts turned at the estimated rates: kit share +19.3 (9.4 to 29.8),
    fully right +43.3 (27.2 to 59.1). At the worst the bounds allow (`full`'s passes wrong at 9.4%, all else
    right): kit share +10.7 (+0.8 to 21.6), fully right +13.7 (−3.7 to 31.1). So code doesn't carry the kit share
    lead, with little room; fully right rests more on code's passes in `full` and isn't shown safe at that worst
    case. More rubric gaps from the close calls: `bess-thanks/one-call` (is a suggested pick a "next step"),
    `fight-orders/window-size` (a claim whose parts are missing), `fishing/stepped`, `night-watch/form-window`
    (an extra `Content` around a `Form`). The decision stays not read.
  - **The rubric gaps, as rules for the next tasks** (2026-12-20). The gaps above, and the owner's notes in
    `labels/sweep/`, are written up as rules for writing a statement in
    [README.md](../../../evals/blip/README.md) ("Writing a statement"), which the fresh tasks' rubrics are read
    against before they are frozen. The sweep's rubrics are not changed: its rule holds them by hash, and its
    results stay read on them.
