---
status: todo # todo | doing | done
step: H # follow-up of eval-power and its three reviews (2026-12-14)
depends: [eval-power]
---

# `eval-design`: the next round measures whether the kit is used correctly

**Problem.** Three independent reviews of `eval-power` (scoring, rule coverage, labelling)
found that the harness measures whether a feature works far more than whether Blip UI is used
correctly, and that it never isolates what the CLI adds:

- **The decision measure ignores the rules.** `rule.mjs` reads `doneRightAnyColour`: builds,
  every statement passes, `usesKit`, no new screen. No `validate` finding counts, so none of
  the 47 mechanical checks decides anything. `usesKit` only asks that a kit part is there and
  no raw control is, not that the part is used right.
- **Most rules are unchecked.** Of 312 rules in 52 `*.blip-rules.yaml`, about 15% have a
  check, and those count only in `clean`. About 77% are checked nowhere, among them yellow
  only for "look here", one cursor per screen, one primary `Button`, Escape as Back, the
  reduced-motion fade, 44 px touch targets, contrast, a disabled control saying why, and the
  hooks (`useKeys`, `useTimeReadout`, `useFeedback`).
- **The statements are mostly about features.** Of 88 statements, about 23% depend on using
  the kit right, 36% are visible results plain HTML could meet too, and 41% are game logic
  only.
- **The labelling checked only the judge on those statements.** 54 random spots bound how
  often the judge passes wrongly. Three of the owner's fails were changed to pass after the
  assistant explained the code, which breaks "labelled cold": cold, 50 of 54 agree (wrong
  passes at most about 16%), not 53 of 54 (8.5%). The bound says nothing about the judge's
  fails, about the contested statements, or about cli and no-cli apart.
- **Result.** `eval-power` is "No win": +19 pp on `doneRightAnyColour` (interval −2 to
  +43 pp), +14 pp on `clean`, +9 pp on `doneRight`. One model, ten tasks, five better, four
  the same, one worse (`travel`, 40% against 70%).

**What the round sets out to show.** Blip is the design system, so using it as its rules
say is what "correct" means here. The claim is that **the CLI makes an agent use Blip more
correctly** than the docs alone (`cli` against `no-cli`). The measures below are built so
that "more correct" means following the kit's rules, not only a working feature.

**Outcome.** The next label decides on design-system use, with feature statements only where
the kit decides them, and its labelling is fixed in size and blind.

## 1. The decision measure counts design-system use

After the pilot the kit share decides, `usedRight` read beside (see The pilot, below). It keeps every gate of `usedRight` but the kit statements (owner): it builds, uses the kit, adds no screen, the feature passes, no `validate` error or colour of its own, renders clean; a run that fails one scores 0.

- A new measure, `usedRight`: builds, `usesKit`, no new screen, the task's **feature
  statement** passes (the feature exists at all: the kit used right for something that
  doesn't work is not correct use), every **kit statement** passes (part 2), and **no
  `validate` error**. Warnings are reported, not decisive.
- Beside it, always: `usedRight` without the `validate` errors. The cli agent can run
  `validate` before it finishes and no-cli can't, so in `eval-power` about a third of the
  gap came from `validate` alone (`clean` +14 pp, the same without `validate` +9 pp;
  camp-bars 0% against 50% with it, 100% both without). A win only with `validate` counted
  is reported as coming from `validate`.
- `blip validate` gains the rules that can be checked from code:
  - its own `keydown`/`addEventListener` for keys instead of `useKeys` (C-HOOKS-5), in the
    style of `no-own-arrow-keys`
  - two primary `Button`s on one screen (C-BUTTON-3)
  - a raw time shown (seconds, an ISO string) instead of `useTimeReadout` (C-HOOKS-6)
    These are CLI changes and help every game, not only the eval (changesets for Blip UI).
- The rendered pass gains, and the measure counts: touch targets of at least 44 px on the
  phone, one cursor per screen, and its existing escapes and cut text.
- `rule.mjs` gets the new label, measure, tasks and threshold, committed before any run
  (README, "decision rule"). `doneRightAnyColour` stays as a reading measure, so the new
  label can be set beside `eval-power`.

## 2. Rubrics: a statement stays only if correct kit use decides it

Per task, three kinds. Each statement says which it is, `"kind": "feature"` or
`"kind": "kit"`: `doneRight` counts both, `usedRight` gates on the feature statement and
counts every kit statement, and the summary says which kind a run failed on. `feature`
asks whether the feature exists or works, whatever it is built from; `kit` checks one of the
kit's rules, its parts, or its guidelines, writing and behaviour a hand-made element could
also meet included (a short sentence, no timer). Since `usedRight` needs both to pass, the
tag decides only how a fail is reported, not whether a run counts. The owner reviews the
borderline ones.

1. **Kit behaviour, kept:** what the kit gives when used right: a name a screen reader
   announces, `aria-pressed`, the cursor and keys, skipping a line, reduced motion.
2. **Design statements, new, judged from the diff:** the right part for the job; its own
   look, not restyled; spacing and colour by role; no hand-made stand-in for a kit part. One
   or two per task.
3. **Game logic, dropped:** except one statement that the feature exists at all.

Also `mute/tap-on-phone` asks for something that **looks like a button** to tap. Each task is
drafted and reviewed by the owner before anything is judged; mute and quest-notice first.

## 3. A fairer cli against no-cli

- `blip validate` in the cli agent's CLAUDE.md stays: checking its work is part of what the
  CLI is. The summary says so beside `clean`.
- **A third setup, `cli-no-validate`:** the CLI without `validate`, run later
  (budget), 5 runs per task like the others. The command says it isn't there (not only a line less in the agent's
  CLAUDE.md, which only mentions it: `pnpm exec blip` lists it). It shows how agents work
  without `validate`, which the measure without `validate` errors can't: running it likely
  makes them go over their code again and fix what the judge checks too. Read beside cli,
  never deciding.
- `no-cli`'s docs stop naming `blip` commands it doesn't have (README notes they "find
  nothing").
- **Tasks:** the ten of `eval-power` stay, so the new label can be set beside it. The docs
  were changed after `eval-power` on these tasks (#326 `useClock`, #328 `Typewriter`); the
  summary says so.
- **The template now shows a `Picker`** (the camp's list and the party's, so a row or an edit
  added to them can follow the kit's rules). Before, the screens agents edit showed only `Stage` and `useKeys`. Both setups
  start from it, so no-cli gets a working example in the file it edits, and the gap between
  cli and no-cli may narrow because of the template, not the CLI. That is the realistic
  case (a project that adopts Blip has Blip code in it), but the summary says so, and
  results are not compared with `eval-power`'s, which started from the hand-made list.

## 4. Labelling: fixed, blind, and only where the judge decides

Labels are still needed for whatever the judge decides (kit and design statements); the
mechanical checks need none, their tests cover them.

- **Hand labels** stay the gate: one run per task, at least 90% agreement. **The first pass
  decides:** the labels as set before anyone sees the judge's answers are frozen, and their
  agreement is the number reported and checked against 90%. A label is never changed after
  that; a statement found to read two ways is reworded for the round after.
- **Read literally, stated up front:** the label page says before the first label that a claim
  is judged as written, on what the code uses, not on whether the feature works when played.
- **Spots, fixed before the round:** 30 random passes, 15 per configuration, plus 10 of the
  judge's fails. One batch, no open-ended rounds.
- **Cold and frozen:** a label counts as given. The assistant explains nothing before it is
  set. A disagreement is recorded beside it, settled by playing the run, and reported apart
  ("adjudicated"); a statement that was read two ways gets a `note` or a sharper wording.
- `compare` reports the bound per configuration and says the spots cluster by statement.

## Order and cost

1. This plan, reviewed (free)
2. Rubrics drafted per task, reviewed (free)
3. `validate` checks, rendered-pass checks, the `kind` tags, `usedRight` and its
   counterpart without `validate`, and `cli-no-validate`, with tests (free; CI)
4. `rule.mjs` for the new label, committed (free)
5. The runs (paid: 10 tasks × 5 × cli and no-cli, 100 runs, about $13 at the pilot's
   $0.13 a run), then collect and judge (paid: about 9.5 statements a run at about $0.03
   each, about $29), then hand labels and spots (free, the owner's time). About $42 in
   all, capped at $1 a run and $35 for judging. The planned 10 runs × 3 setups (about
   $125) was a week's budget; more comes in later weeks (see Decided)

Steps 2 to 4 go in as few PRs as possible (Vercel). Nothing paid starts without asking.

## Decided (owner, 2026-12-14)

- The ten tasks of `eval-power` stay.
- Only `validate` **errors** decide; warnings are reported.
- 30 random passes (15 per configuration) plus 10 of the judge's fails.
- No `no-blip` setup: under this definition it scores zero on every kit measure by
  construction, so it can't be compared on `usedRight`.
- **The round is exploratory.** Most of the spread is between tasks (opening 100% in both
  setups, talk about 10%, travel worse with cli), so the interval narrows with tasks, not
  runs: about ±22 pp with 10, ±16 pp with 20, ±11 pp with 40. Ten tasks show the direction
  and which tasks gain; if it holds, a decisive round adds tasks (about 20).
- **`validate` errors are in the deciding measure**, with the same measure without them
  always beside it (part 1), and a `cli-no-validate` setup, read beside cli (part 3), run
  in a later week.
- **Budget (2026-12-14):** the rule decides at 5 runs per task, cli and no-cli (about $42).
  Later weeks add to the same label: finished runs are skipped, so `--reps 10` runs only
  reps 6 to 10, and `cli-no-validate` comes then. Those are read beside the decision, never
  move it. More tasks narrow the interval more than more runs do (above).
- **Every statement is tagged** `feature` or `kit`; the one feature statement per task
  stays and gates `usedRight` (part 2).
- **The rule is committed before any paid run**, with the rubrics in the same PR:

  | what                   | value                                                                                                                                                  |
  | ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
  | label                  | `eval-design`                                                                                                                                          |
  | measure                | `kitShare`, the share of a run's kit statements passed, 0 on a failed gate (after the pilot; was `usedRight`)                                          |
  | setups                 | `cli` against `no-cli`; `cli-no-validate` read beside                                                                                                  |
  | tasks                  | the ten, all in the pooled number (opening's and talk's rubrics were rewritten, and dropping tasks on old data is what fixing the rule first prevents) |
  | runs                   | 10 per task and setup                                                                                                                                  |
  | threshold              | 10 points of the mean kit share, the 95% interval's lower end above 0 (was 15 pp of runs)                                                              |
  | judge agreement needed | 90%                                                                                                                                                    |
  | rubrics                | frozen at the commit the rule names                                                                                                                    |
  | timeouts               | a timed-out run fails (a kit share of 0)                                                                                                               |

## The pilot (`eval-design-pilot`, 2026-12-14)

10 tasks × 2 runs × 3 setups, $26.50 in all ($7.99 the runs, $18.51 the judge with one
re-judge). Every run built and rendered; the feature statements passed in 85 to 95%.

- **`usedRight` can't decide.** 1 run in 60 passed (cli, use-items): each task has 7 to 11
  kit statements and almost every run misses one (median 3 no-cli, 2 cli, 2
  cli-no-validate). **The kit share decides instead**, with `usedRight`'s other gates kept hard (owner): median 60% no-cli, 74% cli,
  65% cli-no-validate; `usedRight` is read beside.
- **Six statements were too literal**: the judge took their example as the value
  (`No save yet`, `Rename`, `Travel`, one sentence where the rule's own example has two).
  Rewritten so the example is one; they then passed in 5 or 6 of 6 runs. The Back item may
  have an empty handler (the game has nowhere to go back to). The mute ticket allows
  `src/app.tsx`, where the `Stage` is (C-STAGE-10).
- **Six statements fail in every run of every setup**, a gap in what the kit teaches, not
  in the harness: an accent on the menu's main item (`opening/one-accent`), an `Empty`
  for no items (`spoils/nothing-found`), one short notice per piece of news
  (`quest-notice/brief`), `Controls` in the `Stage` (`mute/controls-placed`, before the
  ticket allowed it), the search said in the window's `Title` (`bestiary/search-said`), a
  Back item last in the list (`travel/escape-back`). Worth fixing in the docs and
  `validate`, after the round, so the round measures the kit as it is.

## The round (`eval-design`, 2026-12-14)

100 runs (10 tasks × 5 × cli and no-cli), $13.66 for the runs and $26.53 for judging.
**No win:** kit share cli against no-cli −1 pp (−21 to +19), 4 tasks better, 1 the same,
5 worse. Not yet read officially: the judge is not checked against hand labels.

- The CLI doesn't measurably help an agent use the kit here: the kit in `node_modules`, its
  types and docs, seem to carry most of it. Feature there 94% (no-cli) and 98% (cli);
  every kit statement passed 12% and 4%.
- Both setups miss the same rules (the pilot's six) and cut spoils off on the phone (9 of
  10 runs). Those are fixes for the kit, its docs, examples and `validate`; the same tasks
  run again then show whether they help.
- `usesKit` counted only parts on the run's own lines, so a run that kept the template's
  `Picker` (party, since #339) scored 0. It now reads the whole tree (`blipInTree`); the
  result above is with the fix (before it: +3 pp, −15 to +21).

## Changed after the round ran (2026-12-15)

The rule's rubric hash was committed before `eval-design` ran. After the round and the spot labels, these changed, and the hash was re-pinned each time (`3c5ba2f6dd69` → `0a5aa40efcab`), so the summary's "committed before this label ran" no longer holds for the rubrics:

- `spoils`, `bestiary`, `travel` `no-own-keys`: Blip UI's key hooks include `useAnyKey` (it is one; the judge failed runs on it). Re-judged.
- `use-items/one-close`: Back and Escape close the window "the same way" instead of "through one handler". Re-judged.
- `no-own-text` added to all ten tasks (own font sizes, weights, italics, fonts). Not judged on this round.

**The hand labels were not blind in the end.** The first pass agreed with the judge on 81 of
105 statements (77%), short of the 90% the rule needs. The 24 disagreements were then gone
through with the judge's answers in view, and 17 labels were changed, all toward the judge
(mostly labelled by playing, where the statement asks what the code uses), giving 98 of 105
(93%). Each change has its reason in #345, but a check corrected toward the judge cannot test
it: **77% is this round's independent agreement, and by it the judge check is not met.** The
93% says only that labels and judge agree once both read the statements literally. From the
next round on, the first pass decides (section 4).

Kit share did not move (−1 pp, −21 to +19, no win), so the change decides nothing here; with
the judge check unmet, the round's "no win" is read as weak, not as evidence against the cli. The rerun is a new label, with the rubrics frozen and the hash pinned before it runs, and no rewording until it is read; a reworded statement goes into the round after.

## Frozen for the rerun (2026-12-15)

The seven statements where the hand labels showed the wording, not the run, at fault, and the
template line behind one of them; the rubric hash is pinned at `d384ef7f1eb0`, and nothing
changes until the rerun is read:

- `bestiary/empty`: the search row may stay above the `Empty`.
- `camp-bars/no-timer`: the kit's default needs nothing in the diff; only a timer or Close the
  run adds fails.
- `opening/asks-with-confirm`, `use-items/told`: the example's words are an example (any verb
  naming the action; any short sentence naming item, member and change).
- `quest-notice/placed`: the template camp has no `Screen`, so "after the `Screen`" becomes
  "directly in the `Stage`, outside every `Window` and the camp's column".
- `talk/replies-picker`: a `Window` with a `Title` and a `Picker` with its own `label` are both
  right.
- `no-own-text` (all ten): counts only what the run writes; template lines left as they were
  don't count. The template camp keeps its hand-made font, sizes and bold on purpose (the
  starting point some tasks rebuild); its italic line, which every talk run inherited, is now
  Blip UI's `Text`.

The rerun is the label `eval-design-2` with its own rule (`DESIGN_RULE_2`: the same measure,
setups and bar, these rubrics). To spread the cost, 2 runs per task first (40 runs, about
$17), the other 3 before the weekly reset; it decides only at 5. `eval-design`'s rule now
keeps the rubrics it ran on (`3c5ba2f6dd69`), so its summary says the rubrics changed since.

## The rerun's first 40 runs (`eval-design-2`, 2026-12-15)

2 runs per task and setup, 40 runs ($5.57), judged ($11.82). `kitShare` cli +12 pp (−19 to
+41), tasks better/same/worse 5/2/3; not read yet, 3 runs per task and setup still to come.

**The judge check: 86 of 105 (82%), not met.** Blind first pass, one run per task, labels
frozen as set. Most of the 19 disagreements are about where a part sits (a list in a `Window`
with a `Title`, a `Confirm` in the `Stage`, the accent on one item), as in the first round
(77%).

## Next: fewer hand labels (owner, 2026-12-15)

Two rounds of about 105 hand labels each were too much work for one person and still missed
90%. The labels' own disagreements point at the wording and at structural statements, not at
the labeller. So hand labelling the whole round stops, and the judge is checked in three
layers:

1. **Code checks where a statement is structural.** A statement that asks where a part sits or
   which parts are used (a list in a `Window` with a `Title`, a `Confirm` in the `Stage`, one
   accented item, no own key listener, no own text style) becomes a check on the run's code:
   a `blip validate` warning where it is a kit rule, otherwise a harness check. It answers the
   same each time and is tested once by unit tests, not by labels. It leaves the judge's
   rubric; the statement's id stays, so earlier rounds read across. Expected: 30 to 40% of the
   statements.
2. **A second reading for what stays with the judge.** The `skeptic` asks the judge's statements
   again with a doubting prompt (about $3 a round). Where both agree, the answer stands.
3. **The owner settles only the disagreements** between judge and skeptic, about 5 to 10 a
   round, each shown as its screenshot and its code line, pass or fail.

**What it changes in the rule.** The judge check becomes "judge and skeptic agree on at least
90%, the owner's settled cases reported apart". That is a model checking a model, not a human
checking the judge; the summary says so. The code checks of step 1 carry no such caveat, so
they come first.

**Order.** Step 1 before the remaining 60 runs (a check runs on cached runs for free); then the
skeptic on the 40 runs judged, then the 60. The rubrics change with step 1, so the 60 runs
would be a new label (`eval-design-3`) with its own rule, written before they run; the 40 runs
of `eval-design-2` are re-read with the checks, for free.

**Open.** Which statements move to code (a list, for review before any is written); whether a
code check that fails sets `kitShare` to 0 like a `validate` error or counts as one failed
statement (the latter keeps no-cli and cli on the same footing).

## Step 1 done: 58 statements decided by code (2026-12-15)

A statement with `check: <id>` in its rubric is answered by `lib/checks.mjs` from the run's
source, not asked: the same each time, at no cost. 58 of 105 statements; `bestiary/empty` went
back to the judge (code can't tell whether the `Empty` covers the search that matches nothing).

- **How a check reads a run.** The run's JSX as one tree that follows JSX kept in a variable
  (`{list}`) and the run's own components; Blip parts by their import; `blip validate`'s
  findings on the run's lines where a kit rule already checks it. "The run's own" is what it
  wrote: a template line it only moved or re-wrapped stays the template's.
- **Read literally.** A check takes the statement as written: `one-accent` fails an accent that
  stays while Continue is disabled; `confirm-placed` fails a `Confirm` inside the `Screen`;
  `items-picker` fails a `Picker` with a `label` but no `Window`. A prop set only sometimes
  (`refusal={short ? … : undefined}`) is not one set always.
- **Against the judge:** on the 140 cached runs (eval-design and eval-design-2), 697 of 722
  answers agree (96.5%). The 25 left are the judge reading past the statement (`no-timer` on the
  first round's wording, `broke` on a fallback message, `confirm-placed` on "no `Stage` in the
  diff") or the check reading it literally (above).
- **Against the hand labels:** 109 of 116 agree (94%); the 7 are the same literal readings.
- **What it changes.** Re-read with the checks, eval-design-2's 40 runs still give cli +12 pp
  (−19 to +42) on `kitShare`; 232 of its 420 answers come from code. Hand labels (`labels.mjs
  init`), `compare`, the spots and the skeptic leave the code's statements out. The summary says
  how many answers code decided. A failed check counts as one failed statement. A check that can't answer (`typewriter-rate` on a `typed` count) hands the statement to the judge; one that throws (`blip validate` did not run) stops the collect, naming the run, so no run drops out of the measure unseen.
- **The rule.** The rubrics changed, so the next runs are `eval-design-3` (`DESIGN_RULE_3`: the
  same measure, setups and bar, these rubrics); `eval-design-2` keeps the rubrics it ran on.

## Steps 2 and 3 built: a second reading, the owner settles (2026-12-15)

- **What reads.** `labels.mjs second` asks a second model (Sonnet 5.5; the judge is Opus 5.5,
  so the two don't share one model's blind spots) the judge's statements, the ones code doesn't
  decide, on one run per task and configuration (`pickRun`, as the hand labels pick): 20 runs,
  about 94 questions, with the judge's own prompt. Not the skeptic: its prompt is told the claim
  was passed and looks for a fault, so it reads passes only, and leans to fail.
- **What the owner does.** Where the two readings differ, `second` writes a settle label
  (`labels/<label>/settle/`); `serve --settle` shows the claim, the run, and both readings'
  answers in no order, without saying which is the judge's. Expected: a handful a round.
- **The judge check.** The judge counts as right where both readings agree, and where the owner
  settled a disagreement for it. `DESIGN_RULE_3` (`judgeCheck: 'second'`) needs it right on at
  least 90% of the compared statements, every disagreement settled. `compare` prints it beside
  the hand labels' agreement; the collect's Decision reads it for `eval-design-3`.
- **What it can't see.** Two models agreeing on a wrong answer counts as right: the check is "two
  readings agree, the owner decides the rest", not "a person agrees". The summary says so.

## eval-design-3: 100 runs over the week (owner, 2026-12-15)

- **How many.** `DESIGN_RULE_3` asks for 10 tasks × `cli`, `no-cli` × 5 repetitions: 100 runs, all
  under the new label. eval-design-2's 40 don't count toward it (other rubrics). "The remaining 60"
  above is superseded.
- **Spread over the week.** One repetition a day, 20 runs, each day the same mix of tasks and
  setups; only `--reps` goes up (finished runs are skipped):

  ```
  node evals/blip/run.mjs --label eval-design-3 --config cli,no-cli --reps <n> \
    --tasks bestiary,camp-bars,mute,opening,quest-notice,rename,spoils,talk,travel,use-items \
    --budget 1 --parallel 4
  ```

  `--reps 1` and `2` Tuesday 2026-12-15 (the owner moved the second up), `3` Thursday, `4` and `5` Friday, then the collect
  with the judge (`--judge-max-usd 35`) and the second reading. Each round is about $3
  (eval-design-2's runs averaged $0.14).

- **Held the same all week.** The label keeps the kit packed at its first run; a Claude Code
  update stops the next round (`--accept-baseline` only after the owner says so).
- **What 100 runs can show.** The interval is bootstrapped over the 10 tasks first, and more
  repetitions barely narrow that part: eval-design-2 (2 each) put cli's lead between −19 and +41 pp.
  At 5 each, a win likely needs a lead of about 20 pp; a lead like eval-design-2's +12 reads as no
  win.
- **More runs afterwards.** Not under this rule: adding repetitions after reading the result, until
  it crosses the line, is tuning. More evidence is a new label with its own rule written first, and
  more tasks narrow the interval more than more repetitions.

## eval-design-3: the result (2026-12-15)

- **Runs.** All 100 on Tuesday (the owner moved every round up), 100 done, no timeout, $13.08 in
  all. Round 5 met an uninstalled plugin; `--accept-baseline` was given, but the plugin was back
  before it ran, so nothing was accepted and every run had the same setup.
- **Judge.** $12.86 in two parts ($10 cap, then $8), far under the $35 estimated: the code checks
  answer much of what the judge used to.
- **Second reading.** $1.37, 94 statements: both readings agree on 86, the owner settled the other
  8, 7 for the judge. The judge is right on 93 of 94 (99%); the criterion (90%) is met, so the
  Decision counts. "If the judge check misses again" was not needed.
- **Decision: no win.** Kit share, cli against no-cli: +10 pp, interval −18 to +38 pp, tasks better
  / same / worse 5 / 1 / 4. Runs right on every check: cli 14% (7/50), no-cli 6% (3/50). Every run
  builds. The same direction as eval-power and eval-design-2: cli ahead, never by enough to tell
  it from the spread between tasks.

## If the judge check misses again (owner, 2026-12-15)

Committed before `eval-design-3` runs (from [`../article.md`](../article.md), "The plan to
done"). The primary measure then counts only what doesn't rest on the judge's taste: the code
checks, `blip validate`, the rendered checks (`escapes`, axe, cursor room), and the judge's
statements that reach 90% as a group of their own; the others are reported apart with their
agreement. One attempt: if even that misses, the judge leaves the primary measure.

## After eval-design-3: cli + hook, no MCP arm (owner, 2026-12-15)

- **No MCP setup.** An MCP server is often proposed beside a design system's CLI: a thin local wrapper around the same commands, for clients without a shell. Why the harness leaves it out:
  - **It answers a different question.** The harness asks whether using Blip makes the result more correct. An MCP serving the CLI's content changes only how the agent reaches the docs, so a cli-against-mcp round would measure the channel, not the kit.
  - **Nobody uses Blip without a shell.** The MCP's reason to exist is clients like claude.ai or Claude Desktop without a shell. Blip's only users are Claude Code agents in this repo.
  - **It has been measured elsewhere.** In earlier work on another design system, agents with a shell used the CLI and left the MCP alone, and agents given only the MCP built apps as good. What stays open there depends on that system's setup, not on anything Blip could test.
  - **It wouldn't fix the gap below.** The agent still has to decide to call `validate`, through an MCP as through a shell.
  - **It costs a round.** Another 100 runs and their judging, about $25 to $30, for no answer on the claim.
- **The gap is checking, not looking up.** In eval-design-3's first 20 cli runs, 19 called `blip docs`, 6 `blip examples`, 2 `blip search` and only 1 `blip validate`.
- **Correction (2026-12-16): that count is wrong.** All 20 of those runs called `validate`, mostly chained to the command that wrote the file, and so did all 50 cli runs (`node evals/blip/calls.mjs`). None ended with a `validate` error; 42 of 50 still failed a kit statement, 37 of them with no `validate` finding. The gap is what `validate` can't see, so a hook that runs the same checks has little left to fix. **Decided (owner, 2026-12-16):** the reviewer goes first; no separate `cli-hook` round, the setup runs only as a step of the sweep.
- **Next setup: `cli-hook`.** The same as cli, plus a hook that runs `blip validate` on each `.tsx` edit and hands the agent its findings (a check on every edit, which other harnesses also plan). It runs under its own label and rule, against cli, after eval-design-3 is closed; a small first round before the full one. The rule is written before the runs.
- **`cli-hook` built, not run (2026-12-15).** `blip init --hook` writes the hook into a game's `.claude/settings.json`; `blip validate --hook` reads the edited file from the tool call, says nothing for a clean file, one outside the folder or one that doesn't parse yet, and otherwise hands the findings back with exit 2. The eval's `cli-hook` setup writes the same hook (a test keeps them equal), without the plan skill, so against cli it measures the hook alone. Its calls are marked `hook: true` in the event log, so the "did the agent run validate" count stays the agent's own. One `claude -p` try ($0.01): the agent was told of both untitled `Dialog`s right after writing them. This repo gets no hook.
- **The edit hook never fired (2026-12-16).** A first round of 20 runs (`eval-hook-pilot`, `cli` and `cli-hook`, one per task, $2.60) ran clean, but in all 20 the agent (Sonnet) used only `Bash` and `Read`: it writes files with heredocs and scripts, never `Edit` or `Write`, so `PostToolUse` on `Edit|Write` never ran. The hook now also runs on `Stop`: when the agent ends its turn, `blip validate --hook` checks the lines changed in the turn in every source (a third hook, on `UserPromptSubmit`, records where it starts, so a user's own uncommitted work is left out; in a run's fresh folder that is the last commit) and hands back the findings; the agent goes on, and its next `Stop` ends the turn. That pilot doesn't count; the next first round runs under a new label.

## Rubrics after eval-design-3, for the next label (2026-12-16)

Six statements failed in every run of eval-design-3, cli and no-cli (10 runs a task), so they told nothing apart. Read one by one: three were the rubric's fault, three the kit's.

| Statement                   | Why every run failed                                                                | Change                                                                        |
| --------------------------- | ----------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `quest-notice/brief`        | the game writes the news, a run only passes it on, and the judge never sees it      | removed                                                                       |
| `travel/escape-back`        | the task names no way out and the game has nowhere to go back to                    | removed                                                                       |
| `talk/sides-variant`        | asked for the reply as a `Line`, which no rule does                                 | Maud's lines are `secondary`; the reply only if it is shown                   |
| `opening/one-accent`        | Continue kept its accent while disabled (9 of 10), which the kit drew as a loud one | the kit draws a disabled accent item as any disabled one; the check allows it |
| `talk/past-marked`          | the docs showed no line with replies to pick                                        | kept; the `Line` page gets the example                                        |
| `use-items/members-stacked` | the docs showed a `PickerWindow` only for an edit or a search                       | kept; Pick then edit gets the case (pick a thing, then who gets it)           |

- **`PickerWindow` leaves the `kit` gate of `rename` and `use-items`.** Its own statement asks for it already; in the gate, the same miss also set the whole run to 0 (two cli runs of `rename` with 92% of their statements right).
- **Who it helps.** The two removed statements failed everywhere, so neither setup gains on the other. `sides-variant` helps the cli: read by eye, all 5 cli runs would pass and 2 of 5 no-cli runs. The gate helps the cli in `rename`. Both were decided after seeing the results, so they count only for runs made from here on.
- **eval-design-3 stays as committed**, its result "no win". The next label's rule names the new rubrics' hash.

## Parked (kit, not the harness)

- **A Meter's name.** Runs of camp-bars put the bar's name in spans of their own beside the `Meter`, because the kit only says "put the name next to the Meter" (C-METER-3, a review rule) and the `Meter` takes nothing but an `aria-label`. Either the `Meter` gets a visible label of its own, or the rule names the part that carries it (a `LedgerRow`, a `Readout`) and own spans are forbidden. A kit decision, for after the harness work.
