# Blip UI harness: journal

The story of building the harness, for a blog post later. One entry per milestone: what happened,
what was decided and why, what surprised us, the numbers, links. The detail lives in the task
files' Notes and the pull requests; this is the thread through them. Newest last.

## How the work is organised

- **Blip UI as a playground.** The lab's pixel-game design system stands in for a real one, so
  the harness (rules, a CLI, a per-edit hook, a reviewer, gap drafts, an eval) can be built,
  measured and written about in public.
- **A plan, then 26 tasks (89 task files by 2026-12-15).** [`spec.md`](spec.md) holds the design, [`open-questions.md`](open-questions.md)
  the questions it left (Q1 to Q17), [`tasks/`](tasks/README.md) one file per task in steps A to M, each
  with its acceptance criteria and a Notes section filled in while it is worked on.
- **One pull request per task into a long-living branch.** `blip-harness` is a draft pull request
  against `main` (#186), so every workflow runs on it after each squash merge. Pull requests into
  it run only the test workflow.
- **Agents do the tasks, one coordinating session merges.** Each task runs as a background agent
  in its own git worktree, opens its pull request and stops. Before opening it, a second agent
  with fresh context reviews the diff against the task, `AGENTS.md` and `building-components.mdx`;
  its findings and answers are in the pull request. The coordinating session verifies (often by
  running the thing itself), rebases, merges and checks #186.
- **The human decides, reviews taste, and approves anything that costs or is visible.** Merges,
  real agent runs, screenshot baselines and component designs wait for a yes. Screenshot tests
  are never started without asking.
- **Side agents.** Short notes from other sessions watching the work ("this will break the
  screenshot check", "day zero packs the wrong commit") turned out to catch real mistakes.

## 2026-11-16 · Step A: research, eval tasks, packing

- **Eval tasks** (#190): six tickets for a made-up 2D adventure game, _Ford_: `shop`, `saves`,
  `pause`, `fight-hud`, `quests`, `camp-rest`. Each has a `rubric.json` of yes-or-no statements,
  some "unstated" (what a good result does without being told), each judged from the diff or from
  one named screenshot. Decision: a generic game, not Blip's own game, so nothing is learnt by heart.
- **Research** (#189, #191): a catalog of 64 game UI elements and about 120 candidate rules from
  game UX sources (Xbox accessibility guidelines and others) and web UX and accessibility sources
  (WCAG, NN/g, GOV.UK), plus 16 conflicts between the two worlds.
  - _Surprise:_ a fresh-context review found about a dozen rules citing sources that only touched
    the topic. Every source was then re-read against its rule, and rules no source supports were
    marked `[open]` as Blip's own call. The lessons went to the second research agent before it
    opened its pull request: one requirement per rule, keep the source's own exceptions, don't
    contradict the rubrics.
- **Packing** (#193): `pnpm pack` makes a tarball with only what a consumer gets (130 files,
  71 KB), so the eval installs Blip like a real app would.
- **CI** (#194, #195): the test workflow runs on pull requests into `blip-harness`.
  - _Mistake:_ the first version of #194 also enabled the screenshot workflows, which started a
    visual regression run without asking. It was cancelled, and the screenshot workflows stay on
    `main` and #186 only.

## 2026-11-17 · Readable types

- **#196:** every prop that picks from options says them in its type (`variant?: 'primary' |
  'secondary' | 'destructive'`), checked against the styles with `satisfies`, so an editor's hover,
  a type error and the emitted `.d.ts` name the values. A test fails when a story's controls or
  `Overview` miss a value.

## 2026-11-19 · Step B: the template game and the `blip` CLI

- **Template** (#197): _Ford_, a Vite + React + Tailwind app with its own data, seven fixtures and
  a marsh-green theme, and one screen (`camp.tsx`) written without Blip. It builds against the tarball.
  - _Surprise:_ the rubric assumed the camp's `window` key listener isn't silenced by a dialog
    on top. Testing showed a Blip `Dialog` keeps the arrow keys from it but not Enter. The rubric's
    note was corrected, so a judge doesn't fail a correct pause screen.
- **CLI** (#198): `blip`, `blip search`, `blip docs`, reading Markdown pages generated at pack time
  from the Storybook MDX. 23 pages, about 50 ms per command, no dependencies. A lookup is logged
  to `.blip/events.jsonl` unless `BLIP_EVENTS=off`.
  - Decision: no CLI framework. Node's argument parsing and a command table keep it small, which
    matters once a hook calls it on every edit.

## 2026-11-20 · Steps C and F in parallel

Five agents at once: the eval runner and collector (C), and props, examples and rules for the
CLI (F). The three F tasks edited the same CLI files, so each merge meant a rebase that combined
the features by hand.

- **Props** (#199): every component page gets a props table from the type checker (140 props);
  the build fails on a type it can't read.
- **Examples and patterns** (#203): 25 example files that the stories import and the CLI prints;
  two pattern pages. Story ids unchanged, 54 of 54 screenshots identical.
- **Rules** (#200): a YAML sidecar per page (id, severity, a check with a fix, or a `[review]` /
  `[open]` marker, source), rendered on the Storybook page by a `<Rules>` block and printed by
  `blip rules` and `blip docs C-DIALOG-1`. The Dialog's five rules were reviewed by hand.
- **Runner** (#202): one isolated copy of the template per run, headless Claude Code on the
  subscription, a wall-clock limit, skip and resume.
  - _Surprise, the canary:_ a cheap check before each batch asks the agent whether it can see
    the user's global `CLAUDE.md`. It could. On Claude Code 2.1.329, `--setting-sources project` no
    longer keeps it out (Q7). Fixed with `claudeMdExcludes` written at run time.
  - Decision: the child gets an allowlist of environment variables, so no `GITHUB_TOKEN` or other
    secret reaches an agent under test.
- **Collector** (#201): turns runs into `results.json` and `summary.md` (tool calls, lookups,
  TypeScript errors, raw HTML, invented imports, cost).
  - _Surprise:_ collecting the first real pilot run found two bugs no fixture showed. The pilot
    agent wrote every file through Bash heredocs, which the collector didn't count as writes. And
    the template failed `tsc` outside the repo: inside it, `@types/node` was borrowed from the
    root's `node_modules` (#204, now checked before every batch).

## 2026-11-20 · Agent cards, and why Blip doesn't need them

An earlier internal study of agent docs found short per-component "cards" (500 to 1,800 tokens,
against 5,000 to 29,000 for its docs pages) cut cost by 26% and turns by 37%. Blip's pages,
measured the same day, are already about card size (median about 3 KB, the largest 10.5 KB),
because the CLI tasks dropped inherited props and Storybook blocks. Two lessons were taken over
instead (#205): `CLAUDE.md` must name `validate` (in that study agents with cards never
found it, 0 of 10 runs, until one line named it), and an index of components is Q17, to decide
from day zero's lookups. Rules stay in YAML: people read them on the rendered page, agents
through the CLI, and the fields need checking.

## 2026-11-20 · Day zero

The baseline (#208): six tasks, `no-cli` and `cli`, three repetitions each, 36 runs on one
tarball of Blip after steps A and B.

- _Mistake caught by a side agent:_ step F had been merged just before day zero started, so its
  tarball already held the props, examples and rules a later comparison should show the effect
  of. The run was redirected to a tarball packed from the commit before step F; the 27 runs
  already made on the newer one are kept as a free first look at step F.
- **Cost:** $4.98 (estimated) and 27 minutes for the 36 runs, about $0.13 to $0.15 and 7 to 8
  turns a run. All 36 built with no TypeScript errors.
- **Finding:** layer 1 cannot tell `no-cli` from `cli`. Only the lookups differ (0 against 9
  `blip` calls a run), and Tailwind classes (6 of 18 runs without the CLI, 0 of 18 with it). The
  CLI changes how agents look things up, not yet what they build; the rendered layer and the
  judge have to show more.
- **What agents invented:** the same hand-written full-screen frame in 21 of 24 screens, a
  two-line list item in every `quests` and `saves` run, two time formatters in every `saves` run.
  Four components proposed from it (`screen-layout`, `number-readout`, `picker-item-parts`,
  `time-readout`), all accepted.

## 2026-11-20 · More components, on Base UI

- Decision: Blip should look more like a real design system, so agents have to choose. Six
  common components were drafted (#209): `text-field`, `switch`, `portrait`, `divider`, and
  `notification` and `empty-state` held back until after the sweep, so gap drafts still have those
  two gaps to fire on.
- Decision: build on Base UI where a primitive fits (#211): Field and Input, Switch, Avatar,
  Separator, Meter, Toast. Today only `Dialog` and `Tabs` use it.
- Process: components get a design review before merging. Screenshot baselines are made per pull
  request (with the user's yes), a first pass checks them against Blip's conventions, then the
  user looks at all of them in one local Storybook.

## 2026-11-22 · Design review of TextField becomes a forms milestone

The review of `TextField` (#215) in Storybook found more than a text field. Each finding was
researched and mocked in a throwaway Storybook before a decision
([`research/forms-and-navigation.md`](research/forms-and-navigation.md)).

- **What the review found:** the label is stacked and muted on `TextField` but sits in a column
  on `Switch` and `Readout`, and on the tall stage the column is off, so rows are ragged. Focus
  looks are mixed (orange outline on some controls, gold on others). A `Picker` anywhere on a page
  takes Up and Down globally, so a docs page with several menus cannot be used. A window that
  mixes a `Picker` with `Switch` or `TextField` has two keyboard models, and On and Off has two
  homes (`Switch`, `PickerSetting`).
- **Research, four rounds:** how 16-bit games entered text (letter grids, fixed slots, one bright
  cursor); label placement (web eye-tracking studies disagree, a left column suits a settings
  list); menu or select (SNES lists took their name from the window title); `Switch` or a stepper
  (era options screens are rows of words you step between); Up and Down between form rows
  (Unity, Godot, Xbox guideline 112; Tab as the secondary path). Some of it is from memory, and the
  document says which.
- **Decisions (the user, 2026-11-22):** a window is a menu or a form, with no `Picker` in a form;
  `Switch` is dropped for one standalone stepper; one form key model (Up and Down between rows,
  Left and Right change the value, Tab untouched); a `Field` component owns labels; patterns are
  named for the pattern, not the screen; gamepad is a later question (Q18).
- **Tasks:** 15 todo files in steps N1 to N5 of [`tasks/README.md`](tasks/README.md#forms-and-navigation):
  the Picker key bug, focus look, content rhythm, `Field`, menu title, columns, window layout,
  list position, the stepper, Back, form navigation, and four reference patterns; `divider` and
  `window-scroll` are linked in. Guidance for agents to orient on game-engine and game-platform UI
  guidelines, not only web conventions, went into `building-components.mdx`.
- _Caught while checking the links:_ the Game UI Database answers scripted requests with a
  browser challenge (HTTP 403), so it is listed as "open it in a browser".

## 2026-11-30 · A faster loop after the filtered list

The filtered list (#283) took four design rounds, each waiting on a yes for every step. From
here on:

- Process: a component or kit task merges without asking once CI is green, its fresh-context
  review is answered in the pull request and its baselines are looked at.
- Process: a pattern gets one design review by the user. Feedback from it is fixed, checked
  (tests, baselines looked at, CI green) and merged without another round; only a question
  the feedback leaves open, or a change of plan, goes back to the user.
- Process: after the work on a pull request, `/simplify` runs over the code it touched, and
  its findings are fixed or answered before the review.
- Process: the fresh-context review covers the pull request as merged: when it changes after
  its review (a design round), the commits since are reviewed again. #283's rounds 3 and 4
  missed this; their review found a refusal read out only once and a red price with no words
  for a screen reader, fixed in the options pull request.
- Process: `pnpm vrt:update:ci` stays approved for Blip pull requests. Anything else that costs
  or shows (Docker VRT outside it, day-zero proposals, eval runs, the game's CI re-runs) is
  still asked first.
- Decision from the review: a ware out of reach is refused, not dimmed (`PickerItem`
  `refusal`, a `short` price in red); `disabled` stays for what is not on offer (C-PICKER-11).

## 2026-12-01 · Right-sized reviews and a faster verification loop

The filtered list's rounds showed where the time went: every change ran the full review, the
baselines were regenerated for rounds that moved no pixel, and a check was written by hand each
time. From here on:

- Process: `/simplify` runs four agents for kit logic, one (reuse and altitude) for a change of
  docs or examples only, none for a mechanical rename (`git diff -M`, high similarity); the fresh
  review of a rename only checks references.
- Process: a later design round reviews only the commits since the last review; the reviewed sha
  is recorded in the pull request comment.
- Process: baselines run once per round, after the last change that moves pixels, never for a
  round of docs alone or a rename.
- Process: design work starts with a spike of two or three variants (a mock first) for the user
  to pick from, instead of one design reworked over several rounds.
- Tooling: `pnpm blip:check` (the CI checks in parallel, by changed paths), `pnpm blip:spec`
  (behaviour specs against a static Storybook build, replacing the hand-written temp config),
  `pnpm blip:shots` (three sizes plus the layout checks), `pnpm blip:sheet` (old and new baselines
  on one page), an oxfmt hook after edits, and `pnpm vrt:update:ci` that insists on a clean,
  pushed tree, picks the suites from the changed paths and stops when the branch moves.
- Known gap: a site change that moves the game's pixels does not select the game suite in
  `vrt:update:ci`; the "Game" workflow's own path filter has the same gap.
- The bot's baseline commit no longer runs CI a second time: a `gate` job in the three
  screenshot workflows (`scripts/baseline-gate.sh`) skips a suite when the head commit is the bot's
  `test: update VRT baselines` touching only `__screenshots__`, and the update run on its parent
  regenerated that suite and succeeded. The update workflow pushes only after verifying, so a
  failed check never reaches the branch, and a commit that merely looks like the bot's has no such
  run. A gate that errors or doubts runs the suites, never skips them.

## 2026-11-30 to 2026-12-04 · Blip grows into a design system

Most pull requests of these days changed the kit, not the harness. The forms milestone landed
(`Field`, `Form`, `Stepper`, one focus mark, one spacing schema named by intent, Back by one
rule), then the look was settled on a mood board (#240: yellow only for "look here", one left
and one right edge in a window), then the reference patterns (form window, pick then edit,
filtered list, options, shop, saves, pause, HUD), then `Empty`, `Portrait` and `Notification`.
Two docs reviews (#294, #295) fixed what the pages said against what the code does.

- Decision: patterns are what an agent copies, so each is built only from components, used as
  the docs say, looked at at 1x, 3x and on a phone, and reviewed by the owner before it merges.
- Rules were extracted from every page into sidecars (#288, #289): 313 rules in 49 files by
  the end.
- Pushback, the lab's game, moved onto the kit and both went to `main` (#338, 2026-12-14), so
  the design system the eval measures is also the one a real game uses.

## 2026-12-04 to 2026-12-06 · `validate`, the plan skill and the first ceiling

- **CLI** on Stricli (#299), with help per command and exit codes (#301).
- **`blip validate`** (#300): 45 checks at first, 53 now, each with a fault and a clean fixture.
  Structure (a `Dialog` without a `Title`), correctness from the manifest (an export or a prop
  that doesn't exist) and foundations (colours, lengths, spacing, motion against the rules).
  `--changed-since` reports a fault only when the agent's own lines touch it (#309).
- **`blip init` and the plan skill** (#302). Q6: a project can't enable a plugin from
  `node_modules`, so `init` copies the skill into `.claude/skills/`, the way a real game would get
  it.
- **The `plan-skill` label** (54 runs, `no-cli`, `cli`, `plan`): every setup at the ceiling. All
  built, no invented exports, a median of 100% of the judged statements. Five of the six tasks
  build a new screen from an empty file, and the docs in `node_modules` are enough for that.
  - _Surprise:_ 3 of 18 `no-cli` runs called `blip validate`. The tarball copied into every run
    held the CLI, and the agents found it.

## 2026-12-06 · The eval is audited, twice

Four research agents, then an auditor with no stake in the harness (a fresh agent told to trust
nothing, building crafted runs and mutants against the scorers), went over the eval.

- **What they found** ([`eval-fixes`](tasks/eval-fixes.md), [`eval-audit`](tasks/eval-audit.md)):
  - The rubrics didn't need the kit: a `no-cli` run with no Blip component passed every stated
    statement of `camp-rest`.
  - `clean` counted the template's own faults, which only `cli` could see and fix. Simulated
    with no better work, `cli` "won" 37 to 41% of the time.
  - A timed-out run dropped out of the measures instead of failing them.
  - `usesKit` passed a `Picker` hidden in a `<div hidden>`.
  - 17 of 59 mutants survived the tests.
  - 5 tasks × 5 runs could not confirm a 20 pp gain.
- **Fixed:** findings only on the run's own lines; timeouts fail; hidden kit parts and
  `div role="button"` counted as raw. `no-cli` gets nothing of the harness but the docs, and new
  tasks change an existing hand-made screen instead of starting from an empty file
  ([`eval-hard-tasks`](tasks/eval-hard-tasks.md)). An exploratory label (`own-scope-2`, 75 runs)
  then showed which tasks sit at a ceiling or a floor.
- _Lesson:_ every one of these made the CLI look better than it was. None was visible in a summary
  table; each took someone who wanted to break the eval.

## 2026-12-07 · `eval-power`: the first decision, and it is "no win"

- **Set up to decide** ([`eval-power`](tasks/eval-power.md)): ten tasks (six written after the
  docs were last tuned, so nothing was taught to the test), 10 runs per task and setup, `cli`
  against `no-cli` interleaved, and the decision rule in code (`lib/rule.mjs`), committed before
  any paid run. A win needs the 95% interval's lower end above 0 and at least +15 pp. It counts
  only once the judge agrees with the owner's hand labels on 90%.
- **Labelling the judge:** hand labels on one run per task, then random "spots" of the judge's
  passes in nine rounds. A `skeptic` re-reads what the judge passes almost always. Its doubts
  became spots.
- **Result, 200 runs ($30 runs, $28 judging): no win.** +19 pp on `doneRightAnyColour`, interval
  −2 to +43 pp; 5 tasks better, 4 the same, 1 worse (`travel`).
- The rule said a "no win" stops investing in the CLI. What came instead was a look at what the
  measure measured.

## 2026-12-14 · Three reviews: the eval measured features, not the design system

Three independent reviews of `eval-power` (scoring, rule coverage, labelling) agreed:

- **The deciding measure ignored the rules.** It read builds, statements passed and "uses some
  kit part". No `validate` finding counted.
- **Of 313 rules about 15% have a check, 77% are checked nowhere.** Among the unchecked: yellow
  only for "look here", one primary `Button`, Escape as Back, 44 px touch targets.
- **Of 88 statements, 23% depend on using the kit right.** 36% are visible results plain HTML
  could meet too, and 41% are game logic.
- **The labels weren't cold.** Three of the owner's fails turned into passes after the assistant
  explained the code.

So [`eval-design`](tasks/eval-design.md) redefined "better": a statement is tagged `feature` or
`kit`, and the measure is `kitShare`, the share of a run's kit statements passed, 0 when a gate
fails (it doesn't build, no kit, a new screen, the feature missing, a `validate` error, a colour
of its own). `validate` got checks for an agent's own key listener, two primary buttons and a
raw time. A `cli-no-validate` setup separates looking things up from checking.

- **Pilot** (60 runs, $26.50): `usedRight` (every kit statement passed) was 1 run in 60, so it
  can't decide; `kitShare` does. Six statements were too literal (the judge took the example as
  the value). Six failed in every run of every setup: gaps in what the kit teaches, not in the
  harness.
- **The round** (100 runs, $40): kit share cli −1 pp (−21 to +19). Features pass 94% (`no-cli`)
  and 98% (`cli`). Both miss the same rules, and both cut `spoils` off on the phone in 9 of 10 runs.
- **The judge check failed.** The first pass of hand labels agreed on 77%. Going through the
  disagreements with the judge's answers in view lifted it to 93%, but every change went toward
  the judge, so 77% is the honest number. From then on the first pass is frozen.

## 2026-12-15 · `eval-design-2`: the rerun, and fewer hand labels

- Seven statements reworded where the labels showed the wording at fault, rubrics frozen and
  hashed, a new rule (`DESIGN_RULE_2`) committed before the runs (#347).
- **First 40 of 100 runs** ($5.57 runs, $11.82 judging): kit share cli +12 pp (−19 to +41),
  5 / 2 / 3 tasks. Not read: 60 runs to go.
- **Blind first-pass labels: 82%**, still short of 90%. Most disagreements are about where a
  part sits (a list in a titled `Window`, a `Confirm` in the `Stage`).
- **Decision (owner):** about 105 hand labels a round is too much for one person and still
  misses. Next: structural statements become code checks (`validate` warnings or harness
  checks, tested by unit tests, not labels). A skeptic re-reads what stays with the judge, and
  the owner settles only where the two disagree. That's "a model checking a model", and the
  summary will say so.

## 2026-12-17 · The sweep's first step: a clear lead we don't call a win

180 runs, the plain package against the whole harness, on 30 tasks frozen before. The kit share is 73%
without and 90% with it: +17 pp (+7 to +28), the first round with a clear lead. But the owner's cold answers
went against the judge on 6 of 30, and the rule, written before the runs, allowed 3. So it is not read, and
no win is claimed. Shown the judge's reasons, the owner took its side on all six, which is no proof: that
look wasn't blind. The lead stays with those answers changed (+16 pp).

What surprised us: the check we built for the judge mostly measured how easily a claim is misread. And two of
the six failed runs with the harness had done it right, only a row's note lay over the result: a fault of
the kit, found by its own eval. Which piece of the harness does it stays open.
[The reading](../../evals/blip/results/2026-12-17-sweep/reading.md).

## 2026-12-17 · Where the lead comes from, without a new run

The transcripts hold every file change, so the code of the 90 full runs could be put back to the moment the
reviewer started and scored for $5. The kit share goes from 73% to 84% before the reviewer and to 90% with it;
runs with everything right from 29% to 51% to 72%. So the docs in reach of a command, with the checks, bring
most of the rules, and the reviewer takes nearly right to right, for about half of a run's price. It is
exploratory, like the sweep. `validate` and the hook had something to say about the agent's own files in only
11 of 90 runs, so they may be the smallest piece.
[The reading](../../evals/blip/results/2026-12-17-sweep-before-review/reading.md).

## Numbers so far

|                                          |                                                                                                                                                    |
| ---------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Task files                               | 89: 79 done, 10 todo (the hook, the reviewer, gap drafts, the sweep among them)                                                                    |
| Pull requests merged into `blip-harness` | 153 (#189 to #348), 2026-11-13 to 2026-12-15                                                                                                       |
| Blip UI                                  | 32 component folders, 10 patterns, 61 example files, 313 rules in 49 sidecars                                                                      |
| `blip validate`                          | 53 checks                                                                                                                                          |
| Committed eval runs                      | 565 in seven labels; about $81 of agent runs and $94 of judging (estimates)                                                                        |
| Decisions read                           | `eval-power`: no win. `eval-design`: no win (judge check unmet). `eval-design-2`: open. `sweep`: not read (6 of 30 cold answers against the judge) |

## For the post

Threads worth pulling on:

- An eval is only as good as its isolation: the global `CLAUDE.md` leak, the borrowed
  `@types/node`, the wrong tarball. Each looked fine until a real run.
- "Does the CLI help?" The first honest answer was "not measurably, yet".
- Agents reproduce the same hand-built pieces run after run; that is the list of missing components.
- Fresh-context reviews and side agents catch what the working agent can't see.
- The human's part: decisions, taste, and saying yes to anything that costs or shows.
- Every bug the audits found flattered the CLI. An eval that wants a result finds it.
- "Better" had to be defined three times (`doneRight`, `doneRightAnyColour`, `kitShare`):
  agents build working features with or without help; where they differ is following the
  kit's rules.
- Failed statements in every setup are a to-do list for the design system, not for the harness.
- The judge is the weakest link, and hand labels don't scale to one person. Hence code checks
  wherever a statement is structural.

The article's framing lives in [`article.md`](article.md).
