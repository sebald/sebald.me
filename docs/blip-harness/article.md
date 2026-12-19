# Blip UI harness: the article

Preparation for a note about the work on `blip-harness`. The journal ([`journal.md`](journal.md))
is the thread of what happened; this file is what the post will claim, what backs each claim,
and what is still open. Updated as the work goes on.

## The goal

**As first stated (owner, 2026-12-15):** improve the output of an agent (Claude) with a harness
that knows and adheres to the rules of a given design system (Blip UI).

**As the spec stated it (2026-11-13):** find out what makes a design system easy and reliable
for a coding agent to use, and write about it.

**What the work showed about the first wording:**

- _"Improve the output" is too broad._ Agents build working features with or without the
  harness: builds 100% in every label, features 94 to 98% in `eval-design`. They differ on
  following the design system's rules. The eval had to learn this the hard way: three
  definitions of "better" (`doneRight`, `doneRightAnyColour`, `kitShare`).
- _The harness doesn't "adhere" to the rules; the agent does._ The harness makes the rules
  findable (docs, `blip search`, `blip rules`), checkable (`blip validate`) and, still to come,
  enforced during the work (the per-edit hook, the reviewer).
- _"Knows the rules" hides half the work._ The rules didn't exist in a form an agent could use:
  313 rules had to be researched, written one requirement per rule, put in sidecars, and only
  about 15% can be checked by code.
- _It reads as a result, and the evidence doesn't back it yet._ `eval-power` (no win, +19 pp,
  −2 to +43), `eval-design` (no win, −1 pp), `eval-design-2` (+12 pp on 40 of 100 runs, not read).

**Decided (owner, 2026-12-15):** the post asks this question:

> Can a harness make a coding agent use a design system the way its rules say, and how would
> you know?

Two halves, both of which the work covers: the lever (rules, CLI, `validate`, plan skill, later
the hook and reviewer) and the measurement (an eval honest enough to say "no"). It stays true
whatever `eval-design-2` decides. A shorter title-sized version: _Teaching an agent a design
system, and measuring whether it learned._

Alternatives, if the post should take a side once the numbers are in:

- **If the CLI wins:** "Docs aren't enough: a design system needs a checker an agent can run."
- **If it doesn't:** "The design system is the harness: what an agent gets wrong is what your
  kit doesn't teach yet." The pilot's six statements that failed in every setup, and day zero's
  invented components, back this one already.

## What the post can claim today

| Claim                                                                                                    | Evidence                                                                                                                                                                                                                                                                                                                                                                      | Confidence                                            |
| -------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| Agents compose a design system well where it has a part, and hand-build the same things where it doesn't | Day zero: screen frame hand-built in 21 of 24, a two-line item in 12 of 12, two time formatters in 6 of 6; pause composed correctly 6 of 6 ([`invented.md`](../../evals/blip/results/2026-11-20-day-zero/invented.md))                                                                                                                                                        | High                                                  |
| Repeated inventions are a backlog for the design system                                                  | Four components proposed from day zero and built (`Screen`, `Readout`, picker item parts, `useTimeReadout`)                                                                                                                                                                                                                                                                   | High                                                  |
| A docs folder in `node_modules` plus readable types carries most of the way                              | Ceiling in `plan-skill`; `Stage.Center` (on no docs page) found by 3 runs through the `.d.ts`                                                                                                                                                                                                                                                                                 | Medium                                                |
| A CLI changes how agents look things up before it changes what they build                                | Day zero: 0 against 9 `blip` calls a run, Tailwind classes 6 of 18 against 0 of 18, nothing else apart                                                                                                                                                                                                                                                                        | High (for day zero)                                   |
| Agents miss rules the kit only states in prose                                                           | Pilot: six statements failed in every run of every setup                                                                                                                                                                                                                                                                                                                      | Medium (6 statements, 60 runs)                        |
| An eval that wants a result finds one                                                                    | Every audit finding flattered the CLI: the template's faults, timeouts dropped, the `no-cli` leak, `usesKit` fooled; a simulated 37 to 41% false "win"                                                                                                                                                                                                                        | High                                                  |
| LLM-as-judge is the weak link, and hand labels don't scale to one person                                 | 77% and 82% first-pass agreement against a 90% bar; labels corrected toward the judge aren't a check. Moving structural statements to code checks (58 of 105) and a second model's reading with the owner settling disagreements gave 97% on eval-design-2, 99% on eval-design-3. That is agreement between two Claude models after settling; errors they share are not in it | Medium until the spot labels are in                   |
| Agents given a CLI do check their work, and still break rules the checker can't see                      | eval-design-3: 50 of 50 cli runs called `blip validate` and none ended with an error, yet 42 of 50 failed a kit statement, 37 of them with no `validate` finding at all (`node evals/blip/calls.mjs`; `results.json`)                                                                                                                                                         | High (that they check); the cause of the rest is open |
| The CLI makes agents use the kit more correctly                                                          | Not shown: no win in three decided rounds (eval-power +19 pp, eval-design −1, eval-design-3 +10, every interval across 0)                                                                                                                                                                                                                                                     | Not shown; the intervals are too wide to rule it out  |

## What the harness is, built and not

| Piece                                                                             | Status                                       | Where                                                                              |
| --------------------------------------------------------------------------------- | -------------------------------------------- | ---------------------------------------------------------------------------------- |
| Rules in sidecars (313), rendered on Storybook pages                              | Built                                        | `packages/blip-ui/src/**/*.blip-rules.yaml`                                        |
| Docs, props, examples generated at pack time                                      | Built                                        | `packages/blip-ui/cli/build/`                                                      |
| `blip` CLI: `search`, `docs`, `examples`, `rules`, `init`                         | Built                                        | `packages/blip-ui/cli/`                                                            |
| `blip validate` (53 checks), `--changed-since`                                    | Built                                        | `packages/blip-ui/cli/validate/`                                                   |
| Plan skill, copied by `blip init`                                                 | Built, measured once (`plan-skill`, ceiling) | `packages/blip-ui/plugin/skills/plan/`                                             |
| `validate --compiler`                                                             | Todo                                         | [`validate-compiler`](tasks/validate-compiler.md)                                  |
| Per-edit hook: `blip validate --hook`, `blip init --hook`, the `cli-hook` setup   | Built (#353), not measured                   | `packages/blip-ui/cli/validate/`, [`edit-hook`](tasks/edit-hook.md)                |
| Reviewer at the end of a turn                                                     | Todo                                         | [`reviewer`](tasks/reviewer.md), [`reviewer-rendered`](tasks/reviewer-rendered.md) |
| Gap drafts                                                                        | Cut                                          | [`gap-drafts`](tasks/gap-drafts.md)                                                |
| The eval: runner, collector, rendered pass, judge, skeptic, labels, decision rule | Built                                        | `evals/blip/`                                                                      |

Of the pieces expected to move "uses the kit correctly" most, the hook is built (#353) but not
measured, and the reviewer isn't built. The hook runs `blip validate` on each edited file and
hands its findings to the agent (exit 2); it checks the whole file, not only the changed lines,
and has no attempt limit yet (see [`edit-hook`](tasks/edit-hook.md)).

## The eval rounds

| Label               | Date  |      Runs | Setups            | Question                                                      | Answer                                                                                                               |
| ------------------- | ----- | --------: | ----------------- | ------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `day-zero`          | 11-20 |        36 | no-cli, cli       | Baseline; what do agents invent?                              | Same on every measure but lookups; four missing components                                                           |
| `plan-skill`        | 12-06 |        54 | + plan            | Does the plan skill change anything?                          | Ceiling: the tasks were too easy                                                                                     |
| `own-scope-2`       | 12-06 |        75 | no-cli, cli, plan | Exploratory, after the audits                                 | Which tasks sit at a ceiling or floor                                                                                |
| `eval-power`        | 12-07 |       200 | no-cli, cli       | Does the CLI help (`doneRightAnyColour`)?                     | No win: +19 pp (−2 to +43)                                                                                           |
| `eval-design-pilot` | 12-14 |        60 | + cli-no-validate | Can the new measure decide?                                   | `usedRight` no (1 in 60); `kitShare` yes                                                                             |
| `eval-design`       | 12-14 |       100 | no-cli, cli       | Does the CLI help agents use the kit right (`kitShare`)?      | No win: −1 pp (−21 to +19); judge check unmet (77%)                                                                  |
| `eval-design-2`     | 12-15 | 40 of 100 | no-cli, cli       | The same, rubrics frozen                                      | +12 pp (−19 to +41), not read; hand labels 82%, second reading 97% (met). Stopped at 40, superseded by eval-design-3 |
| `eval-design-3`     | 12-15 |       100 | no-cli, cli       | The same, under `DESIGN_RULE_3` (code checks, second reading) | No win: +10 pp (−18 to +38); judge right on 93 of 94 (99%) by the second reading                                     |

About $81 of agent runs and $94 of judging in all (estimates; the runs go on the subscription).

## The outline (decided 2026-12-15)

About 3,500 words, 5 or 6 figures. The method in full lives in the public repo
(`evals/blip/README.md`, `lib/rule.mjs`); the post links to it instead of carrying an appendix.

1. **The question.** Opens on the talk that started it: Katie Dill (Stripe) said an MCP over
   their design docs gave "three people, three results", and a CLI harness on the design system
   made the AI "far more obedient" (see "The origin" below). That is a claim from a talk, not a
   measurement. The existing writing shows how to hand a design system to an agent; it rarely
   measures whether the agent then follows it. Can a harness make it, and how would you know?
2. **Blip, and why it is a hard test.** Its rules often contradict web conventions: focus is a
   cursor, not an outline; yellow only means "look here"; a window is one of four shapes; list
   navigation never moves. An agent trained on the web builds it "wrong" by default, so
   following the rules can't happen by accident. Day zero (invented components that became
   kit parts) and the rules written first (313, about 15% checkable by code) belong here too.
3. **The harness.** Rules as data, the CLI, `validate`, the per-edit hook and the reviewer.
   The turn in the story: agents given a CLI look things up and check (50 of 50 ran `validate`,
   none ended with an error), and 42 of 50 still broke a rule of the kit. The gap is what a
   check can't see, which is the case for the reviewer more than for the hook. Why there is no
   MCP arm, in one line: it changes the channel to the docs, not what the agent does with them.
4. **Sidebar: how it was built** (about 150 words). Agents did the tasks in worktrees,
   fresh-context reviewers checked their pull requests, the author decided taste, spend and the
   decision rules.
5. **How to know.** What "done right" means, the judge and the hand labels, decision rules
   committed before the runs.
6. **The audits.** The agents that built the eval also made its bugs, and every bug flattered
   the CLI. In the main text, because it is the "how would you know" half.
7. **The results.** The forest plot by round, the ladder (`no-cli` → `cli` → `cli-hook` →
   `full`), rules that contradict web defaults against rules that match them.
8. **What agents still get wrong**, and what that says about the kit. Ends on
   Dill's own caveat, after Christopher Alexander: a system can satisfy every rule and still be
   dead. Passing every rule is the floor, not the goal; that is why the rubric keeps what checks
   can see apart from what only judgement can.
   The story layer (Jarvis Moore, zeroheight) is the frame for that ending: good documentation
   gives the rule, a reason, and the story behind it. A check can enforce a rule; only the reason
   can carry an agent into a case nobody wrote a rule for. Blip's rules have no reasons yet, so
   the post says what that left out (and, if it is tested before the sweep, what a reason did).
9. **The takeaway.** One paragraph that works for every reader.

## Decided (owner, 2026-12-15)

- **The goal** is the question above.
- **One post.** The design-system story, the eval story and how it was built go into one
  article. Writing on "design systems for agents" already exists, so the post covers only what
  that writing hasn't; what it has covered is a reference to build on, not something to repeat
  ([`research/prior-art.md`](research/prior-art.md)).
- **Written once the harness is done and proven or disproven**: see "The plan to done" below.
  Until then this file and the journal keep up with the work.

- **Standalone.** The post names no employer, no other design system the author works on and
  no internal study, and doesn't call the work a prototype: Blip UI is the design system, the
  work is the author's own. Earlier work at the author's day job is read for ideas and numbers
  in `internal/` (git-ignored, never committed); only the general form of
  a point may reach the post, and only where Blip's own work or a public source can back it.

## How the article is written (decided 2026-12-15)

- **Reader**: a design-system maintainer or frontend lead who has already handed their design
  system to an agent (MCP, a rules file, a skill) and wants to know whether it worked. People
  who build evals and developers who use agents for UI work should still get the gist: each
  technical term gets one plain sentence the first time (bootstrap interval, decision rule),
  and the takeaway works for all three. No statistics primer, no "what is a design system", no
  setup guide.
- **The build process**: a sidebar, not a section. The eval audits go in the main text.
- **Blip's own design work**: only as the setting and where it explains agent behaviour, told
  through one angle: Blip contradicts web defaults. In: the rules written first (313, about 15%
  checkable) and day zero. Out: the forms milestone, the patterns one by one, token design,
  Storybook. The angle also limits the claim: a kit closer to web defaults may show a smaller
  gap.
- **Length and form**: about 3,500 words, method in the repo (see the outline).

## The plan to "done and proven or disproven" (decided 2026-12-15)

### Scope, frozen once the sweep starts

1. **eval-design-3** (in [`tasks/eval-design.md`](tasks/eval-design.md)): structural
   statements in code checks, a second model's reading, the owner settles disagreements (all
   built). eval-design-2 stopped at 40 runs (other rubrics, don't count). eval-design-3 is
   done (2026-12-15): judge check met (93 of 94), no win. Left: the spot labels below.
2. **validate-compiler**: small, and an input to the reviewer.
3. **edit-hook**: enforcement while the agent writes. Built (#353) as `cli-hook` (`cli` plus
   the hook, no plan skill), so against `cli` it measures the hook alone. No round of
   its own (owner, 2026-12-16): cli runs already run `validate` and end without errors, so the
   hook is only a step of the sweep's ladder. No MCP arm (reasons in [`tasks/eval-design.md`](tasks/eval-design.md)).
4. **reviewer**: the next piece to build after validate-compiler; it can read for what
   `validate` can't see, which is where eval-design-3's cli runs still fail.
5. **gap-drafts**: cut (2026-12-17). What the kit doesn't teach yet is read from the sweep's failed
   runs instead.
6. **sweep**: the final run; the post's numbers come from it.

Plus two tasks for the post: [`web-tags`](tasks/web-tags.md) (below) and
[`sweep-tasks`](tasks/sweep-tasks.md) (the 30 new tasks, before the reviewer is tuned).
[`sweep`](tasks/sweep.md) carries the size and rule decided here. Out of scope for the post: reviewer-rendered,
examples-validate, typewriter-skip, window-checks-picker-window. No new harness piece once the
sweep starts; ideas go into a "what's next" paragraph.

### The decision

- **Primary, one decision**: `full` (CLI, hook and reviewer) against `no-cli` on the measure
  eval-design-3 leaves trusted, the same bootstrap as now; a win is the interval's lower end
  above 0 and at least +10 pp. Committed in `lib/rule.mjs` before the sweep. "Disproven" is
  an interval that includes 0; a narrow one is a finding, a wide one means too few runs.
- **The ladder, descriptive**: `no-cli` → `cli` → `cli-hook` → `full` in the same sweep, shown
  as a chart, on the 20 tasks all four ran. Nothing is claimed from a step unless its own interval excludes zero, and the post
  says so.
- **Secondary, committed but not decisions**: the web-tag split; the spread between
  repetitions of one task per configuration (Dill's "three people, three results": does the
  harness make runs agree, not only pass?); cost and turns per configuration; the false-positive rate of `validate` and the hook, read by hand on a sample.

### If the judge misses 90% again

Since this was decided, eval-design-2's judge check passed on the new method: 58 of 105
statements moved to code checks, and on the rest a second model's reading plus the owner
settling disagreements put the judge right on 91 of 94 (97%). The fallback stays committed for
eval-design-3 and the sweep. Committed now, before eval-design-3 runs. The primary measure counts only what doesn't rest on
the judge's taste: code checks (validate, AST), the rendered checks (`escapes`, axe, cursor
room), and the judge's statements that reach 90% agreement as a group of their own. Statements
below it are reported as secondary, with their agreement shown. One attempt: if even the
narrowed measure misses, the judge leaves the primary measure and the post says so. Either way
the post can say how many of the 313 rules code can check, a judge can grade and only a person
can.

### Spot labels: errors both models share

The second reading is another Claude model, and the owner sees only the statements the two
disagree on, so an error both make counts as "judge right". The 97% and 99% are agreement after
settling, not accuracy. The check for it exists: `labels.mjs spot` (random passes, labelled cold)
and `spot --split` (passes and fails of statements where the runs split).

- **So far, under older rubrics:** random passes 53 of 54 right (eval-power) and 6 of 6
  (eval-design); split spots 4 of 6 right (eval-design), both misses wrong fails.
- **eval-design-3:** about 30 spots, half random, half split. Its decision is already read and
  stands; the spots say how far to trust the judge.
- **The sweep:** the same, with the limit on misses written into its rule before the runs.
- **Not covered:** a statement that fails in every run is in neither sample. Read a few by hand.

### Web tags

Every rule gets `web: contradicts | aligns | neutral` in its sidecar (one agent task; the owner
decides the borderline cases; the tags are frozen before any analysis). The prediction,
committed before looking: without the harness, the pass rate is lower on `contradicts` than on
`aligns`, and the harness's gain is larger on `contradicts`. Read on the existing runs first,
then on the sweep; reported per group, never per rule.

**On the existing runs (2026-12-16) the prediction is not supported**: without the CLI
`contradicts` passed no less often than `aligns` in any label (`eval-design-3`: 73% against 65%),
and the CLI's gain was no larger on it. Too few `aligns` statements to rule it out; the post can't
claim it unless the sweep shows it ([`tasks/web-tags.md`](tasks/web-tags.md)).

### Size and budget (changed by the power check, owner, 2026-12-16)

- **The sweep, 300 runs**: `no-cli` and `full` on the 30 new tasks × 3 repetitions (180 runs)
  and on the 10 old ones × 2 (40); `cli` and `cli-hook` on 20 of the new tasks × 2 (80 runs),
  for the ladder only. It was 4 configurations × 20 tasks × 3.
- **Only the 30 new tasks decide** (owner, later the same day). The docs and rubrics were changed
  after reading why runs failed on the ten old ones, so a gain there partly shows that we fixed
  what we tested; they are reported apart. At 30 × 2 a true lead of +20 pp is found in 55% of
  rounds, at 30 × 3 in 63%; it is three (owner, 2026-12-17), with a newer estimate in
  [`tasks/sweep-tasks.md`](tasks/sweep-tasks.md). The numbers below are for all 40.
- **Why**: the spread sits between tasks (eval-design-3: `mute` +80 pp, `rename` −77). From its
  data (`node evals/blip/power.mjs`), 20 × 3 gives about ±21 pp and finds a true lead of +20 pp
  in 45% of rounds; 40 × 2 gives about ±16 pp and finds it in 74%, a lead of +25 pp in 87%.
- **What it can't find**: a true lead of +10 to +15 pp reads as "no win" more often than not (28
  and 46%). The post says so next to the result.
- **Rough, so checked again**: the estimate rests on 10 tasks and on `cli`, not `full`. After the
  new tasks' pilot it runs again, read for the spread only, not for who leads; then the count is
  final and goes into the rule, before the runs, never after.
- **The 30 new tasks** lean towards rules that contradict web defaults, and are written and
  frozen before the reviewer is tuned. The post says so, with the table of how far they lean, and
  shows the three groups beside the overall score
  ([`sweep`](tasks/sweep.md), "What a win means").
- **First**: read eval-design-3's `rename` runs. 77 pp behind is either docs that mislead or a
  rubric that is off, and both matter before 30 more rubrics are written. Read (2026-12-16): the
  cli agents cut the `blip` index before the pattern they needed, fixed in #356, and the rubric
  counted that miss twice, fixed for the next label.
- **Ceiling**: about $250 of judging at API prices from now to the end of the sweep,
  eval-design-3 included (so far about $0.14 a run and $0.17 a run judged; runs come from the
  subscription). At the ceiling the post reports what exists; "too few runs to tell" is an
  honest result.
- **Hand labels**: about 2 hours per round.

## To measure in Blip before the post

Points the post wants to make that Blip's own runs don't back yet. Each is cheap: most read the
transcripts and results already kept.

- **Which route agents take.** Given the docs in `node_modules`, the CLI and (later) the hook,
  what do they call, how often, and in what output format (`--json` or text)? Read from the
  kept transcripts.
- **Naming `validate`.** How often `validate` runs with the `CLAUDE.md` line and without it.
  One small arm.
- **`validate`'s false positives.** Every `validate` error and a sample of warnings across the
  committed labels, read by hand: real fault, wrong rule or wrong check. A rule's count is only a
  measure once this is known; a check that misfires makes agents rewrite correct code.
- **What a lookup returns, against what the agent uses.** The share of a `blip docs` page's
  props and exports that appear in the code written after it.
- **Examples are copied.** How often a run's code repeats an example file line for line, and
  whether a fault in an example shows up in the runs.
- **A skill against one line in `CLAUDE.md`.** The plan skill fired how often (`planSkill`)?
  Report it as a rate; compare `plan` with `cli`, which differs only by the skill.
- **The hook's time.** Under about 2 s per edit, or it gets switched off. Measure it in the
  `cli-hook` configuration.
- **Compliant but dull.** A run can pass every rule and still be a poor screen. Keep the
  rubric's split between what a check can see and what only judgement can (pattern choice,
  content, empty states), and say in the post which side each number is on.
- **Rules that never fire.** List the rules no run ever broke and no check ever reported; a rule
  whose removal changes no score is a candidate to drop.

## Evidence

### The ledger

Every task in the plan adds its rows when it finishes; that is part of its "done". Chosen files
are small (WebP screenshots, transcript excerpts) and committed to
[`evidence/`](evidence/); `~/.cache/blip-eval` stays untouched until the post is out.

| claim                                                                                                                                                                                            | source (file, run, number)                                                          | status                                         |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------- | ---------------------------------------------- |
| Agents hand-build what the kit lacks (frame 21 of 24, two-line item 12 of 12, time formatters 6 of 6) and compose well where it has a part (pause 6 of 6)                                        | `evals/blip/results/2026-11-20-day-zero/invented.md`                                | kept                                           |
| Four components came out of day zero (`Screen`, `Readout`, picker item parts, `useTimeReadout`)                                                                                                  | `invented.md`, "Proposed"; journal 2026-11-20 onwards                               | kept                                           |
| 313 rules in 49 sidecars; about 15% have a check, 77% are checked nowhere                                                                                                                        | journal, the rule audit (`journal.md` "Of 313 rules")                               | kept; recount on the final kit before the post |
| eval-power: no win, +19 pp (−2 to +43), 10 tasks × 10 repetitions                                                                                                                                | `evals/blip/results/2026-12-07-eval-power/summary.md`                               | kept                                           |
| eval-design: no win, −1 pp (−21 to +19)                                                                                                                                                          | `evals/blip/results/2026-12-14-eval-design/summary.md`                              | kept                                           |
| Six statements fail in every run of every setup (e.g. `travel/escape-back` 6 of 6)                                                                                                               | `evals/blip/results/2026-12-14-eval-design-pilot/summary.md`, "Failed in many runs" | kept                                           |
| Judge agreement 77% (eval-design), 82% (eval-design-2, hand labels), 97% (91 of 94, second reading, settled)                                                                                     | `tasks/eval-design.md`; PR #351; `evals/blip/labels/eval-design-2/`                 | kept                                           |
| Figure 7, one audit bug: `clean` counted `validate` findings on template lines, so the CLI arm looked cleaner; fixed by `ownFindings`                                                            | commit `9ec3b7fd` (#308); the no-cli leak `ba8e95ad` (#307) as a second             | kept (diff in git); excerpt to cut             |
| Figure 8, one judge disagreement: was the search named in the list window's `Title`? One reading pass, one fail; the owner settled fail (the `Title` sits on the screen, the list has no window) | `evals/blip/labels/eval-design-2/settle/bestiary.search-said.cli-bestiary-1.json`   | kept                                           |
| Agents given a CLI run `validate`: 283 of 283 cli runs since it exists, across seven rounds; 50 of 50 in eval-design-3                                                                           | `node evals/blip/calls.mjs`                                                         | kept                                           |
| The earlier count, 1 of the first 20 cli runs, was wrong: those 20 all called it, mostly in the same command that wrote the file                                                                 | eval-design-3's transcripts; corrected 2026-12-16                                   | superseded                                     |
| 42 of 50 cli runs fail a kit statement, 37 with no `validate` finding (no-cli: 47 and 21)                                                                                                        | `evals/blip/results/2026-12-15-eval-design-3/results.json`                          | kept                                           |
| eval-design-3: no win, +10 pp (−18 to +38); judge 93 of 94                                                                                                                                       | `evals/blip/results/2026-12-15-eval-design-3/summary.md` (#354)                     | kept                                           |
| The judge on cold spots: random passes 53 of 54 and 6 of 6, split 4 of 6                                                                                                                         | `evals/blip/labels/{eval-power,eval-design}/spot/`, `labels.mjs compare`            | kept; eval-design-3 and sweep todo             |
| Figure 2, web default against Blip: a hand-built frame or outline focus beside the kit's part                                                                                                    | `~/.cache/blip-eval/day-zero/.screenshots/` (wide and phone)                        | todo: pick, look, copy WebP to `evidence/`     |
| Figure 1, one rule's path: sidecar → `validate` finding → hook message → the agent's fix                                                                                                         | a `cli-hook` transcript from the sweep                                              | todo: from the sweep                           |
| Dill's quotes ("three people, three results", "far more obedient", Alexander)                                                                                                                    | the talk, second-hand summary only                                                  | todo: owner rewatches, notes timestamps        |
| Spend so far: about $81 of runs, $94 of judging                                                                                                                                                  | results summaries per label                                                         | kept; update after each round                  |

Status is `kept`, `todo` or `superseded`.

### The figures (8 candidates, the post uses 5 or 6)

1. **One rule's path**: sidecar YAML → `validate` finding → the hook's message → the agent's
   fix, from a real transcript.
2. **Web default against Blip**: what an agent without the harness built (an outline focus, a
   yellow button) beside the kit's way; day-zero screenshots, more from the sweep.
3. **The forest plot by round**, eval-power to the sweep.
4. **The ladder** with intervals.
5. **Contradicts, aligns, neutral**: pass rates per group and configuration.
6. **Who can check what**: code, judge, person, across the 313 rules.
7. **One audit bug** that flattered the CLI, a diff excerpt.
8. **One judge disagreement**: the hand label and the judge's answer, both reasons.

Cost and turns go in a table, not a figure.

## What open-source code already does (2026-12-15)

From [`research/harnesses-oss.md`](research/harnesses-oss.md), public repos read, not run. It
narrows what the post can call new:

- **Not new: a validator that returns a fix per finding, and a per-edit hook.** At least eight
  open-source linters do the first (`@shadcn/lint` the largest, most others since August 2026);
  designsnitch and agentic-design-system wire hooks and an end-of-turn hold. The post presents
  `validate` and the hook as the expected parts, cites them, and doesn't sell them.
- **Close to Blip and worth citing:** shadcn's lint eval has a "rules text, no diagnostics"
  control (150+ runs claimed, no judge calibration or intervals); varde-design-system froze tasks
  and arms before running and published a null (18/20 in both arms); ai-design-system tests that
  the agent records a gap instead of building around it; Adobe's spectrum-design-data keeps rules
  as a YAML catalog with ids and severity, for tokens, not agent-written UI.
- **Still thin, so the post's weight goes here:** rules kept as data that also render the agent's
  docs; a reviewer subagent that is measured; gaps counted across runs into a backlog; an eval
  with a calibrated judge, intervals and a pre-committed rule; and the web-defaults split, which
  no repo looks at.
- **Before quoting:** jev-lint's numbers (violations per task roughly halved with an LLM-checking
  hook) come from a search snippet and its README, not the notebook behind them.

## The origin

**Katie Dill (Stripe), "Raise the ceiling"**, Lenny and Friends Summit, 10 September 2026:
https://www.youtube.com/watch?v=GLvFTMtw4Jk. The talk that started the work. What it says, from a
second-hand summary, **to check against the video with timestamps before anything is quoted**:

- An MCP over the design docs underperformed: it knew the docs but wasn't specific enough; three
  people with the same prompt got three different results.
- A CLI harness on the design system made the AI "far more obedient": it runs where builders
  build and feeds docs at the right time and place, avoiding context rot.
- The system grew from components to templates and flows; "the old system scaled consistency,
  the new one has to scale intent".
- After Christopher Alexander: a system can satisfy every rule and still be dead; an editor
  still judges the result.

Its place in the post: the opening claim (CLI → obedience) is what Blip measures; "three
results" is a secondary measure (spread between repetitions); the Alexander caveat closes
section 8. Also in [`research/prior-art.md`](research/prior-art.md).

## Sources to cite in the post

- Good documentation as the post holds it up: Jarvis Moore, "Why your design system needs a
  story layer" (zeroheight, 2026-12-09), https://zeroheight.com/blog/why-your-design-system-needs-a-story-layer/
  (notes in [`research/prior-art.md`](research/prior-art.md) §3.1)
- Spec and decisions: [`spec.md`](spec.md), [`open-questions.md`](open-questions.md)
- Rounds: [`tasks/eval-power.md`](tasks/eval-power.md), [`tasks/eval-design.md`](tasks/eval-design.md),
  [`tasks/eval-audit.md`](tasks/eval-audit.md), [`tasks/eval-fixes.md`](tasks/eval-fixes.md),
  `evals/blip/results/*/summary.md`
- Day zero's inventions: `evals/blip/results/2026-11-20-day-zero/invented.md`
- Research: `packages/blip-ui/research/` (catalog, candidates, conflicts),
  [`research/forms-and-navigation.md`](research/forms-and-navigation.md)
