---
status: done # todo | doing | done
step: H
depends: [eval-hard-tasks]
pr: 307
---

# `eval-fixes`: What the review of the eval found, fixed before the label

**Problem.** Before the `eval-hard-tasks` label, four research agents audited the eval and
looked at how others test whether docs, skills and CLIs help coding agents. Their findings
were checked against the code and the `plan-skill` results; these held:

- **The rubrics don't need the kit.** On `camp-rest`, `no-cli` used no Blip component in any
  of its three runs and still passed every stated statement. `allPassed` measures whether the
  agent can code, not whether Blip helps it.
- **The rule read a measure that can't move.** `blip validate` has 5 rules at `error` and 42
  at `warning`; `validateErrors` was 0 for every configuration. The one task that separated
  them did so on warnings (`camp-rest`: `no-cli` 7, 7, 7; `cli` 0, 0, 7; `plan` 0, 5, 7).
- **`no-cli` could reach the CLI.** `run.mjs` copied `blip-ui.tgz` into every run and never
  removed it: the CLI and the plugin could be unpacked from it, and a `pnpm install` would put
  `dist/cli` back. In the `plan-skill` label 3 of 18 `no-cli` runs called `blip validate`.
- **The judge could see a configuration** in a comment naming a `blip` command.
- **Five runs per task can't show a modest gain** with a rule on raw run counts.

The agents also checked one more thing: `cli` and `plan` can run the checker the collector
scores with. A win on warnings alone would show the tool is used, not that the result is
better in the ways it can't check. So a win now needs both (decided with the owner).

**Outcome.** A label whose result means something either way.

**Included.**

- `run.mjs`: `blip-ui.tgz` is removed from the run after its install, in every configuration.
  A `pnpm install` by the agent then fails (the installed packages stay); the same for all.
- `lib/transcript.mjs`: `reads.packed`, the calls that touch the packed package, `dist/cli`,
  the plugin or pnpm's store (not pnpm's own folder for the package). `aggregate.mjs`:
  `reachesCli`, a `no-cli` run that went around its configuration (that, or a `blip` call),
  listed by name in `summary.md`.
- `aggregate.mjs`: `usesKit` (the changed lines have no raw control and the components the
  task needs: each rubric of the label has a `kit`, groups of which one must be used, such as
  `Meter` for `camp-bars`, `Typewriter` and `Picker` for `talk`; the ticket names none),
  `doneRight` (builds, every statement passed, `usesKit`, no new screen) and `clean`
  (`doneRight` and no `validate` finding, warnings included).
- `lib/compare.mjs` and `summary.md`'s "Against no-cli": each configuration against `no-cli`
  on `clean`, `doneRight` and `builds`, every task together: the difference of the shares, a 97.5%
  interval from a seeded bootstrap over tasks and then runs (two configurations against one
  baseline: 5% together), and the tasks it is better, the same or worse on.
- `lib/judge.mjs`: a `blip` command named in the diff is blinded.
- Two tasks on the hand-made screens whose likely faults `validate` sees:
  - `tactics` (`party.tsx`): a member's stance and the HP share below which they drink a potion,
    kept or left. Template: `Tactics`, `STANCES`, each member's `tactics`, `setTactics`.
  - `camp-bars` (`camp.tsx`): HP and MP as bars, and resting. No template change.

**Not included.** A `no-docs` configuration (optional, not run). Behaviour checks in the
browser (a reduced-motion pass after an action): the rendered pass only opens URLs. Making the
kit bigger: the agents barely read the docs (`no-cli` a median of 0.5 reads a run), so size
alone won't move it; near-duplicate components and a real deprecation stay ideas, added only
if the kit wants them anyway.

**Superseded by [`eval-audit`](eval-audit.md):** an independent audit found that `clean` mostly
counted the template's own faults and that 5 × 5 can't confirm +20 pp; the next label is
exploratory and this rule is not read on it.

**Decision rule, fixed before the run.** Label on one build: `talk`, `use-items`, `rename`,
`tactics`, `camp-bars` × `no-cli`, `cli`, `plan` × 5 repetitions (75 runs, about $12, judging
about $8). Before reading:

- Every `no-cli` run with `reachesCli` is listed; it is run again, and if more than two have
  it, the label is void until the leak is closed
- A run with a judge error or a skipped statement is judged again

Then, from "Against no-cli", `cli` and `plan` each on their own. A configuration **wins** when
both hold:

1. **`clean`**: the difference is at least +20 pp, the interval's lower end is above 0, and it
   is better on at least 3 of the 5 tasks
2. **`doneRight`** (what it can't check with `validate`): the difference is 0 or more, it is
   worse on at most 2 tasks, and its `builds` share is no lower than `no-cli`'s

**Second round, fixed now.** If a configuration doesn't win but its `clean` difference is at
least +10 pp and part 2 holds, it and `no-cli` run 5 more repetitions of every task (50 runs,
about $13 with judging), and the rule is read once more on all ten. No further round.

**Otherwise** the harness's investment in the CLI stops, and the docs are what ships.

**What the rule can see** (simulated with `compare.mjs`, `no-cli` at 20 to 50% clean per task):
by chance alone it passes almost never; a true gain of 40 pp passes 57% of the time on 5 runs
and 83% on 10, one of 30 pp 21% and 55%. It is built to find a large gain, which is what the
investment needs, not a small one.

**Acceptance criteria.**

- No ticket names a Blip export (checked against `packages/blip-ui/src/index.ts`)
- Each new rubric has 3 to 6 statements, none that the starter screen passes
- The template type-checks and builds against the packed kit
- `node --test evals/blip/*.test.mjs` passes, with tests for `clean`, `doneRight`,
  `reachesCli`, `reads.packed` and `against`

**Depends on.** [`eval-hard-tasks`](eval-hard-tasks.md), whose rule this replaces.

**Changes in the eval.** `no-cli` without the tarball, five tasks, a new main measure: not
comparable with earlier labels on `no-cli`.
