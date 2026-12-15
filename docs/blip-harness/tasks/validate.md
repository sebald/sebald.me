---
status: done # todo | doing | done
step: G
depends: [rule-format, manifest-props]
pr: 300
---

# `validate`: Check a file against the rules and report findings an agent can act on

**Problem.** A rule that is only prose is followed when the agent happens to read it. Nothing
tells it what it got wrong, where, and what right looks like.

**Outcome.** `blip validate` (spec 2.4, 2.5), without the compiler pass.

**Included.** `oxc-parser`, pinned (**Q1**); checks written against its ESTree AST. A check for every `check` the sidecars name: structure,
correctness from the manifest, foundations. The spacing, text, opacity and layer predicates
move from `uniformity.test.ts` into `src/foundations/`, shared by the test and the CLI. The
finding format, text and JSON. `--changed-since` with element spans (**Q8**). Fingerprints.
`blip.config.json` with `rules.off`. Events `validate`, `finding`, `rules-off`,
`parse-failed`. The build now fails on an unknown or unused check. `collect.mjs` runs it on
every result with its own copy of the CLI.

**Not included.** `--compiler`. Hooks. Rendered checks.

**Acceptance criteria.**

- Per check, two fixture files: one with the fault and the expected finding, one clean
- A fixture repository: a fault inside an element with a changed line is reported, the same
  fault in an untouched element of that file is not
- A rule in `rules.off` yields no finding and one `rules-off` event
- A file with a syntax error yields no finding and exit 0
- `uniformity.test.ts` passes on the shared predicates
- Run over `packages/pushback/src/ui` as a reading exercise: the pull request lists every
  finding and says for each whether it is a real fault, a wrong rule or a wrong check
- A 200-line file is checked in under 300 ms
- Every configuration from `cli` on names `validate` in the run's `CLAUDE.md` (Q10), one line
  next to the `blip` line, such as "`pnpm exec blip validate <file>` checks a file against Blip's
  rules". In an earlier internal study of agent docs, agents with cards stopped reading `--help`, never found
  `validate` (0 of 10 runs) and left 11 raw HTML tags; one line in the index brought it back in 10
  of 10 with none left. `blip init` writes the same line
- Day zero is collected again from the cache with `validate`, and its results now hold
  measure 2; the collector's calls leave the runs' event logs unchanged (`BLIP_EVENTS=off`)

**Depends on.** [`rule-format`](rule-format.md), [`manifest-props`](manifest-props.md). Better after both extraction tasks; checks
for rules extracted later are added with them.

**Changes in the eval.** Measure 2 for every configuration, `no-cli` included: `validate`
errors and warnings by rule, invented exports and props, colours, lengths and motion; the
split of raw tags and classes (**Q11**).

## Notes

Filled in while the task is worked on: what changed, decisions, numbers.

- From `rule-format`: an unknown or unused `check` only warns in `checkSidecars` while no checks
  exist. Once `cli/validate/checks/` does, make both build errors.
- From `menus-and-forms-guide`: two more named checks, `no-own-arrow-keys` (a `keydown` or `useKeys` handler for an arrow, Enter or Space in a file with a `Picker` or a `Form`) and `tab-untouched` (a positive `tabIndex`, or a handler for Tab). With `window-menu-or-form`, `picker-named-by-title`, `menu-back-item` and `form-back-button`, they are the menu and form checks this task writes.
- `validate` is a Stricli command (`cli/run.ts`, after `cli-framework`): `--changed-since` and
  `--json`; Stricli's `allow-kebab-for-camel` takes `--changed-since` for `changedSince`.
- 45 checks in `cli/validate/checks/`, each with `fixtures/<check>/fault.tsx` (its findings named by
  `// expect: <rule> @ <line>`) and `clean.tsx`; `checks.test.ts` runs them all. What several share
  is in `cli/validate/helpers.ts` (Blip's elements by name, class and style faults, an element's
  text, key handlers), `motion.ts` (transitions per class string) and `props.ts` (what a component
  takes, from the manifest). The fixtures are left out of oxfmt and oxlint: a formatter that moves
  a line breaks their `@ line`.
- The predicates moved to `src/foundations/classes.ts`; `uniformity.test.ts` and the checks both
  use them. `tsconfig.cli.json` compiles `src/foundations/{classes,motion,pixel}.ts` with the CLI
  (`rootDir: .`, the CLI still at `dist/cli`).
- An unknown or unused check is a build error now (`checkSidecars`).
- `unknown-prop` only judges a component whose rest goes to a native element (`HTMLAttributes`,
  `SVGAttributes`, `ComponentProps<'tag'>`) or nowhere; one whose rest goes to a Base UI part is
  left alone. The manifest missed the SVG attributes of `Stamp`, `BitmapText` and `Timer`
  (`props.ts` looked only for `HTML…Element`): fixed, they were 13 false `X-PROP-1`s in Pushback.
- `C-STAMP-2`'s fix wrote the word as children; `Stamp` takes `word`.
- Three checks read more than the rule says, and say so in their doc comment: `cursor-roles` flags
  a cursor role where nothing inside or around takes the cursor (whether a margin is "the
  cursor's room" can't be read from the source); `stage-no-fixed` checks a whole file that imports
  Blip but renders no `Stage` (a screen, which the Stage holds); `no-own-arrow-keys` checks the key
  handlers of a file with a `Picker` or `Form`, so a screen's own Enter in that file counts too.
- Time: a 200-line file in the test, about 15 ms (warm, in-process); Pushback's `duel-screen.tsx` (1152 lines) in
  under 100 ms for the whole process.
- The `blip init` line moved to [`plan-skill`](plan-skill.md), which builds `blip init`.
- Measure 2 in the eval (`evals/blip/lib/validate.mjs`): `validate --json --changed-since <the
  run's first commit>` over a run's `src/`, with this checkout's CLI, so `no-cli` is measured the
  same way. Day zero re-collected (`results/2026-11-20-day-zero`), the 18 missing judge answers
  added ($0.34 at API prices): median errors 0 for both; warnings 5.5 `no-cli`, 4 `cli`; the most
  common findings `F-LENGTH-3` (56, 53), `F-COLOUR-1` (18, 12), `F-SPACING-1` (11, 0) and
  `C-SETTING-2` (10, 9). Rubric 111 of 114 stated statements, 77 of 84 unstated, no judge errors.
- Review (#300): `--changed-since` groups files by repository and checks the revision first (an
  unknown one exits 2, never a silent "all"), reads a path with a space (git ends its header with
  a tab) and pairs a moved file with its old path. The motion checks read an element's or `cn()`
  call's class strings together; a class cut by a template's interpolation is left out. A folder
  is an argument (its sources); a file that does not parse is "not checked", not in "No findings
  in N files".
