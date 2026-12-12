---
status: done # todo | doing | done
step: H
depends: [cli-lookup, cli-help, examples-and-patterns, rule-format, eval-run]
pr: 302
---

# `plan-skill`: Ship the agent plugin with a plan skill, and `blip init`

**Problem.** In the `cli` configuration the agent is told the command exists and nothing else.
Whether it looks anything up before writing is up to it.

**Outcome.** `plugin/` in the tarball with `.claude-plugin/plugin.json` and `skills/plan/`.
`blip init`. The `plan` configuration in `run.mjs`.

**Included.** The skill's text (spec 2.6): search, pattern, components, example, then code.
`blip init`: the plugin in `.claude/settings.json` if a trusted project loads it from
`node_modules`, else the fallback (**Q6**); `blip.config.json`; `.blip/` in `.gitignore`.
`--plugin-dir` in `run.mjs`. `plugin/` in `files`.

**Not included.** Hooks, the reviewer, gap drafts.

**Acceptance criteria.**

- A `plan` run's `init` event lists the skill `blip init` copies (`blip-plan`), and nothing
  else new (changed from "the plugin and its skill" by the outcome of **Q6**: the eval runs
  what `blip init` writes, not `--plugin-dir`)
- The outcome of the test in **Q6** is written into `open-questions.md`, and `blip init`
  does what that outcome allows
- `blip init` run twice changes nothing the second time and keeps existing settings
- `blip init` adds to the project's `CLAUDE.md` the lines the eval's runs have (`run-lib.mjs`
  `claudeMd`): `pnpm exec blip` and "`pnpm exec blip validate <file>` checks a file against
  Blip's rules" (from `validate`: without the line agents never found `validate`)
- The skill's text names commands and no rule

**Depends on.** [`cli-lookup`](cli-lookup.md), [`cli-help`](cli-help.md) (the skill copies its help), [`examples-and-patterns`](examples-and-patterns.md), [`rule-format`](rule-format.md), [`eval-run`](eval-run.md).

**Changes in the eval.** Configuration `plan`. Metric: share of runs where a `search`, `docs`
or `examples` call comes before the first `.tsx` write, and whether the skill was invoked.

## Notes

Filled in while the task is worked on: what changed, decisions, numbers.

- **Q6 ran** (outcome in `open-questions.md`): project settings can't enable a plugin in
  `node_modules`. A relative `directory` path loads nothing; an absolute one loads only in a
  trusted folder and is written into the user's own `known_marketplaces.json` for every project.
  A skill in `.claude/skills/` loads in a headless run in a folder never trusted.
- So `blip init` copies the plugin's `skills/plan/SKILL.md` to `.claude/skills/blip-plan/SKILL.md`
  (only `name:` changes), adds the two `CLAUDE.md` lines (`CLAUDE_MD_LINES`, checked against
  `run-lib.mjs`'s `claudeMd`), writes `blip.config.json` (`{"rules":{"off":[]}}`) if missing and
  `.blip/` to `.gitignore` unless ignored. Only what is missing or out of date is written, so a
  second run changes nothing, and after an update it brings the skill up to date. It doesn't
  touch `.claude/settings.json` (nothing to add until the hooks). A copy, not a pointer: no extra
  read for the agent.
- The eval's `plan` runs `blip init` in each run's copy before the first commit (on the owner's
  call, after a side agent noted that `--plugin-dir` would measure something no game gets).
  `checkInit` wants `blip-plan` in `plan` and nowhere before it, and no `blip-ui:` skill or agent
  without a plugin.
- New measures (group 6): `planLookupFirst` (a `blip search`, `docs` or `examples` call before the
  first `.tsx` write; reads of `docs/` don't count, unlike `lookupFirst`) and `planSkill` (the
  `Skill` tool called with `blip-plan`, a leading `/` dropped; no configuration loads the plugin's `blip-ui:plan`). The collector counted `blip examples`
  and `blip rules` as `help`; it names them now (and `init`).
- The skill names the commands and no rule; its command list is `blip --help`'s rows, held by a
  test. `blip init` is in `blip --help` too: the root help is 871 characters, 692 with the table's
  padding counted once (the stand-in for 250 tokens now counts a run of spaces as one, about what
  a tokenizer does).
- `plugin/` ships in the tarball (`files`) with `plugin.json` and the skill, no `marketplace.json`.
