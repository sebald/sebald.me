---
status: done # todo | doing | done
step: J
depends: [validate-compiler, edit-hook]
pr: 369
---

# `reviewer`: Review a UI turn at its end and report at most five items

**Problem.** The hook sees one file's changed lines and only what a parser can check. Component
choice, composition, content, accessibility in context, and type errors need a second look.

**Outcome.** `blip review`, `blip hook stop`, `plugin/agents/reviewer.md`, the `Stop` entry in
`hooks.json`. The `reviewer` configuration.

**Included.** The packet of `blip review` (spec 2.4). `blip hook stop`: holds a stop once when
`.tsx` files changed and no review ran since, never more than twice a turn, never with
`reviewer: false`. The agent's text: run the packet, judge the `[review]` rules, fix, run it
once more, return at most 5 items as fixed, needs a decision, gaps; a finding with two
attempts goes to "needs a decision" untouched. Event `review` with the items.

**Not included.** The rendered pass. Filing anything. A reviewer for non-UI turns.

**Acceptance criteria.**

- A turn that changed no `.tsx` file ends without a review
- A turn that did ends with a message holding the three groups and at most 5 items
- With `reviewer: false` the stop is never held
- A turn cannot be held more than twice (test with a hook input where `stop_hook_active` is
  set)
- The reviewer's tokens can be read from the transcript and are in `results.json`
- A planted `[review]` fault (a column of buttons for a list of choices) is named in a run

**Depends on.** [`validate-compiler`](validate-compiler.md), [`edit-hook`](edit-hook.md).

**Changes in the eval.** Configuration `reviewer`. Metrics: the reviewer's tokens and share of
the cost, items by group, "needs a decision" items, findings left after the turn.

## Plan (2026-12-17)

Proposed, not yet agreed with the owner. Where it differs from "Included" above, the plan counts.

### What it has to catch

Counted on the 50 `cli` runs of `eval-design-3`, the ten older tasks:

- 96 of 465 kit statements failed, in 42 of the 50 runs. 84 of the 96 name a rule, and every one of
  those names at least one that no check covers. Agents had already run `validate`.
- **The packet as planned would miss many.** It holds the rules of the components a change uses. In 30
  of the 84 none of the unchecked rules belongs to a part in use, in 17 only some do. The fault is
  often the part that isn't there: hand-made rows where a `Picker` belongs, a second window where a
  `PickerWindow` does.
- All 259 rules without a check are about 32,000 characters. So the packet holds all of them, grouped
  by page. Nothing is picked, so nothing is missed. With the index and the when-not lists it is about
  48,000 characters, roughly 12,000 tokens, in a file (`.blip/review.md`): Claude Code cuts a
  command's output at 30,000.

### How a turn goes

1. The user's message: the hook records the turn's start, as today, and now the message too.
2. The agent works. Each edit is checked by the hook, as today.
3. The agent wants to stop. If it changed a source file, the hook holds it once and tells it to start
   the agent `blip-reviewer`. This replaces the hook's own check at the stop, so there is one hold, not
   two: what that check would find is in the packet.
4. The reviewer runs `blip review`, fixes what it finds, runs `validate --compiler` and the project's
   typecheck, and reports at most five items: fixed, needs a decision, gaps.
5. The main agent passes the report on and stops. The second stop is never held.

**The packet** (`blip review`): the user's message word for word, since a second agent doesn't see it;
the turn's changed files and lines; the findings of `validate --compiler`; the 259 rules; the index of
Blip's parts, one line each.

**The reviewer's instructions**, in this order: read the request and the change; for each thing the
change draws or does, ask whether Blip has a part or pattern for it; then go through the rules; look up
a page before acting on it; fix only lines this turn changed and what they need; never change what the
feature does; leave anything the request asks for and report it under "needs a decision".

### Decisions

| Question            | Proposal                                                  | Why                                                                                                   |
| ------------------- | --------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| Who fixes           | The reviewer (**Q15**)                                    | One context, its tokens can be told apart                                                             |
| Which model         | The same as the main agent                                | Another model would be a second change in the comparison                                              |
| Which rules         | All without a check                                       | The count above                                                                                       |
| A second round      | No                                                        | Cost, and no loop to guard against                                                                    |
| In the background   | No: `background: false`, checked in a first run           | Headless runs start agents in the background by default, so the turn could end before the review does |
| Where the code goes | `blip review` and `blip review --hook`, beside `validate` | `validate` is in the sweep's fingerprint, so nothing of it changed and no log entry is needed         |
| Set up by           | `blip init --reviewer`: the agent's file and the hooks    | As the hook: the eval runs what a game gets                                                           |
| Turned off by       | `"reviewer": false` in `blip.config.json`                 | Already in the spec                                                                                   |

### Trying it out without touching the sweep's tasks

**The 30 frozen tasks are not used, and the reviewer isn't shaped by how their pilot went.** The pilot's
failed statements were listed while this plan was written, to size the problem; nothing above rests on
them. Only the ten older tasks are used here; they decide nothing in the sweep.

1. **Free: tests.** The packet, the hold, the second stop, a turn without a source file, the switch,
   and the eval's setup with a stubbed agent.
2. **One run, about $0.50.** Does the hold start the reviewer, does the turn wait for it, do its tokens
   show in the results?
3. **The replay.** Twenty finished runs, the ten tasks twice with the CLI and the hook, are the starting
   point. A copy of each gets only the reviewer, through the same packet. The same work is scored
   before and after, so what the reviewer fixed and what it broke can be counted one by one, without
   the luck of a fresh run in between. A new version reuses the same twenty.
4. **Ten whole runs** (dropped, owner, 2026-12-17: the single run and the replay show it) of the final version, to see that it behaves the same at the end of a real turn.

| Step                                          | Estimated cost |
| --------------------------------------------- | -------------: |
| The twenty starting runs and judging them     |             $5 |
| Each version of the reviewer, with judging    |             $6 |
| The single run and the ten whole ones, judged |             $5 |
| **One version, all steps**                    |        **$16** |

A run and its judging cost $0.13 each in `eval-design-3`. The reviewer's own cost is a guess, $0.15 a
run; the single run gives the first real figure. At that price it doubles what a run costs and adds
about $17 to the sweep's 110 `full` runs.

### When it is good enough

Fixed before the first replay, on `kitShare`, the sweep's measure:

- **Good enough:** at least +10 points from before to after, and no run that scored falls to 0.
- **If not:** the owner decides, from the statements it missed or broke, whether a second version is
  worth $6 or the sweep runs without it (2026-12-17; the plan had allowed three versions).
  This is not a result for the post: the tasks are old and the reviewer was tuned on them.
- Every broken statement is read, not only counted. "Fixed" items that fixed nothing are counted too.

### What can go wrong

- **It breaks working code.** A run that no longer builds scores 0. Hence the checks in step 4 of the turn.
- **It invents faults.** 259 rules invite finding something. The instructions say that no finding is a
  good result, and the replay counts changes to statements that had passed.
- **The agent doesn't start it.** The hook can only ask. Counted; those runs stay in the sweep as they are.
- **It is the judge's twin.** The reviewer and the judge are the same model, so both may share a
  mistake. Two thirds of the pilot's answers came from code, and the second reading still checks the judge.

### Order of work

1. `blip review` and the packet, the hold, `blip init --reviewer`, with tests.
2. The eval's `reviewer` setup (CLI, hook, reviewer) and the replay script.
3. The single run, then the replays. **Ask the owner before each of the two.**
4. The final text, the ten whole runs, the spec's 2.4 and 2.6 brought in line.

With this, `full` is complete: gap drafts were cut from the sweep (owner, 2026-12-17).

## Notes

Filled in while the task is worked on: what changed, decisions, numbers.

### Built and tried (2026-12-17)

- `blip review` (`--turn`, `--findings`, `--hook`), `plugin/agents/reviewer.md`, `blip init --reviewer`,
  the eval's `reviewer` setup, `run.mjs --replay` and `replay.mjs`. The command and the flag are hidden
  from the index and `blip --help`, so agents in the setups without a reviewer see the CLI they saw before.
- Run end to end with a stand-in for `claude`: the hold, the packet, the second stop and a replay work.
- **The single run** (`talk`, 2026-12-17, not judged): the agent started the reviewer in the foreground
  and waited. The reviewer used the packet, gave Maud's words the other side's `Line` and a window
  with a `Title`, kept her last sentence above the replies, caught a `validate` warning of its own
  making, and checked types and build. $0.27 and 70 s, about $0.15 of it the reviewer's, so the guess holds.
- **The replay** (2026-12-17, `reviewer-start` and `reviewer-replay-1`, the ten older tasks × 2): `kitShare`
  85.7 to 95.8, +10.1; 20 of the 28 failed statements pass, none broke, no run fell to 0. $10.74 in all,
  $0.147 a review.
  - **Read against the code, 19 of the 20 are the reviewer's.** `use-items/one-close` passed the second time
    though the reviewer hadn't touched the closing code: the judge changed its answer. Without it the gain is
    +9.6, just under the bar of +10. The bar was met as written, by a margin no wider than one answer.
  - The gain sits in five tasks (`camp-bars`, `travel`, `bestiary`, `talk`, `spoils`) and one run of `rename`;
    four had nothing to fix, so at most 14.3 points were there to gain.
  - It says nothing about the 30 sweep tasks: Blip's pages were written with these ten in view.
  - Two things the score doesn't show: edited blocks keep their old indentation, and "needs a decision"
    mostly names old code around the change.
- The packet is one file per folder. Two sessions ending a turn in one folder within seconds could read
  each other's.
- Left out of "Included" above: the rule of two attempts (the reviewer reports what it can't fix), and
  counting its items by group. Its report is read by hand in the trial.
