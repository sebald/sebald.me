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

| Claim                                                                                                    | Evidence                                                                                                                                                                                                               | Confidence                     |
| -------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------ |
| Agents compose a design system well where it has a part, and hand-build the same things where it doesn't | Day zero: screen frame hand-built in 21 of 24, a two-line item in 12 of 12, two time formatters in 6 of 6; pause composed correctly 6 of 6 ([`invented.md`](../../evals/blip/results/2026-11-20-day-zero/invented.md)) | High                           |
| Repeated inventions are a backlog for the design system                                                  | Four components proposed from day zero and built (`Screen`, `Readout`, picker item parts, `useTimeReadout`)                                                                                                            | High                           |
| A docs folder in `node_modules` plus readable types carries most of the way                              | Ceiling in `plan-skill`; `Stage.Center` (on no docs page) found by 3 runs through the `.d.ts`                                                                                                                          | Medium                         |
| A CLI changes how agents look things up before it changes what they build                                | Day zero: 0 against 9 `blip` calls a run, Tailwind classes 6 of 18 against 0 of 18, nothing else apart                                                                                                                 | High (for day zero)            |
| Agents miss rules the kit only states in prose                                                           | Pilot: six statements failed in every run of every setup                                                                                                                                                               | Medium (6 statements, 60 runs) |
| An eval that wants a result finds one                                                                    | Every audit finding flattered the CLI: the template's faults, timeouts dropped, the `no-cli` leak, `usesKit` fooled; a simulated 37 to 41% false "win"                                                                 | High                           |
| LLM-as-judge is the weak link, and hand labels don't scale to one person                                 | 77% and 82% first-pass agreement against a 90% bar; labels corrected toward the judge aren't a check                                                                                                                   | High                           |
| The CLI makes agents use the kit more correctly                                                          | Not yet: no win twice, one open round                                                                                                                                                                                  | Open                           |

## What the harness is, built and not

| Piece                                                                             | Status                                       | Where                                                                              |
| --------------------------------------------------------------------------------- | -------------------------------------------- | ---------------------------------------------------------------------------------- |
| Rules in sidecars (313), rendered on Storybook pages                              | Built                                        | `packages/blip-ui/src/**/*.blip-rules.yaml`                                        |
| Docs, props, examples generated at pack time                                      | Built                                        | `packages/blip-ui/cli/build/`                                                      |
| `blip` CLI: `search`, `docs`, `examples`, `rules`, `init`                         | Built                                        | `packages/blip-ui/cli/`                                                            |
| `blip validate` (53 checks), `--changed-since`                                    | Built                                        | `packages/blip-ui/cli/validate/`                                                   |
| Plan skill, copied by `blip init`                                                 | Built, measured once (`plan-skill`, ceiling) | `packages/blip-ui/plugin/skills/plan/`                                             |
| `validate --compiler`                                                             | Todo                                         | [`validate-compiler`](tasks/validate-compiler.md)                                  |
| Per-edit hook                                                                     | Todo                                         | [`edit-hook`](tasks/edit-hook.md)                                                  |
| Reviewer at the end of a turn                                                     | Todo                                         | [`reviewer`](tasks/reviewer.md), [`reviewer-rendered`](tasks/reviewer-rendered.md) |
| Gap drafts                                                                        | Todo                                         | [`gap-drafts`](tasks/gap-drafts.md)                                                |
| The eval: runner, collector, rendered pass, judge, skeptic, labels, decision rule | Built                                        | `evals/blip/`                                                                      |

The pieces expected to move "uses the kit correctly" most, the hook and the reviewer, aren't
built yet. A post written now is about the lookup and check layer and about measuring it.

## The eval rounds

| Label               | Date  |      Runs | Setups            | Question                                                 | Answer                                                     |
| ------------------- | ----- | --------: | ----------------- | -------------------------------------------------------- | ---------------------------------------------------------- |
| `day-zero`          | 11-20 |        36 | no-cli, cli       | Baseline; what do agents invent?                         | Same on every measure but lookups; four missing components |
| `plan-skill`        | 12-06 |        54 | + plan            | Does the plan skill change anything?                     | Ceiling: the tasks were too easy                           |
| `own-scope-2`       | 12-06 |        75 | no-cli, cli, plan | Exploratory, after the audits                            | Which tasks sit at a ceiling or floor                      |
| `eval-power`        | 12-07 |       200 | no-cli, cli       | Does the CLI help (`doneRightAnyColour`)?                | No win: +19 pp (−2 to +43)                                 |
| `eval-design-pilot` | 12-14 |        60 | + cli-no-validate | Can the new measure decide?                              | `usedRight` no (1 in 60); `kitShare` yes                   |
| `eval-design`       | 12-14 |       100 | no-cli, cli       | Does the CLI help agents use the kit right (`kitShare`)? | No win: −1 pp (−21 to +19); judge check unmet (77%)        |
| `eval-design-2`     | 12-15 | 40 of 100 | no-cli, cli       | The same, rubrics frozen                                 | +12 pp (−19 to +41), not read; judge 82%                   |

About $81 of agent runs and $94 of judging in all (estimates; the runs go on the subscription).

## A draft arc

1. **The question.** Design systems are written for people. Agents now write most of the UI
   code. What would a design system need to give an agent, and can you tell if it worked?
2. **A playground.** Blip UI, the lab's pixel-game design system, stands in for a real one,
   so everything can be built and shown in public. _Ford_, a made-up game, is the test bed.
3. **Day zero.** Agents do fine where there's a part, and invent the same pieces where there
   isn't. Those inventions became the backlog.
4. **Writing the rules down.** Research from game UX and web UX, 313 rules, one requirement each,
   in sidecars; what a check can and can't see (15%).
5. **The harness.** Docs where the code is, a CLI to search and read them, a checker with a fix
   and a reference per finding, a plan skill. (The hook and the reviewer, if built by then.)
6. **Measuring it, and getting it wrong.** The ceiling, the leak, the audits, every bug
   flattering the CLI. Decision rules committed before the runs.
7. **"No win", and what "better" means.** From "it works" to "it follows the kit's rules".
8. **The judge.** Hand labels, 77% and 82%, and why the answer is code checks and a skeptic, not
   more labelling.
9. **What we learned.** Whatever `eval-design-2` (or `-3`) says, plus the claims above.
10. **How it was built.** Agents in worktrees doing the tasks, fresh-context reviewers, side
    agents catching mistakes, the human for decisions, taste and anything that costs. (Maybe a
    post of its own.)

## Decided (owner, 2026-12-15)

- **The goal** is the question above.
- **One post.** The design-system story, the eval story and how it was built go into one
  article. Writing on "design systems for agents" already exists, so the post covers only what
  that writing hasn't; what it has covered is a reference to build on, not something to repeat
  ([`research/prior-art.md`](research/prior-art.md)).
- **Written once the harness is done and proven or disproven**: the per-edit hook, the reviewer
  and gap drafts built, each measured by its configuration, and a decision read under a rule
  committed before its runs. Until then the work is planned up to that point; this file and the
  journal keep up with it.

- **Standalone.** The post names no employer, no other design system the author works on and
  no internal study, and doesn't call the work a prototype: Blip UI is the design system, the
  work is the author's own. Earlier work at the author's day job (Jira epic DST-1912) is read
  for ideas and numbers in `internal/` (git-ignored, never committed); only the general form of
  a point may reach the post, and only where Blip's own work or a public source can back it.

## Still open

- **How much of Blip's design work goes in**: the forms milestone, the mood board and the
  patterns are most of the 153 pull requests but only indirectly about agents.
- **Audience**: design-system maintainers (what to ship for agents), or people building evals
  (how not to fool yourself), or both through one story.
- **How the article is written**: process, resources, structure (to discuss).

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
  `hook` configuration.
- **Compliant but dull.** A run can pass every rule and still be a poor screen. Keep the
  rubric's split between what a check can see and what only judgement can (pattern choice,
  content, empty states), and say in the post which side each number is on.
- **Rules that never fire.** List the rules no run ever broke and no check ever reported; a rule
  whose removal changes no score is a candidate to drop.

## Sources to cite in the post

- Spec and decisions: [`spec.md`](spec.md), [`open-questions.md`](open-questions.md)
- Rounds: [`tasks/eval-power.md`](tasks/eval-power.md), [`tasks/eval-design.md`](tasks/eval-design.md),
  [`tasks/eval-audit.md`](tasks/eval-audit.md), [`tasks/eval-fixes.md`](tasks/eval-fixes.md),
  `evals/blip/results/*/summary.md`
- Day zero's inventions: `evals/blip/results/2026-11-20-day-zero/invented.md`
- Research: `packages/blip-ui/research/` (catalog, candidates, conflicts),
  [`research/forms-and-navigation.md`](research/forms-and-navigation.md)
