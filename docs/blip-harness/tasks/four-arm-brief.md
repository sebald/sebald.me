# The brief for `four-arm`'s 40 tasks

This is the brief the task-writing subagent got, word for word. It is committed with the tasks so anyone
can see what the writer was shown and what it was kept from ([`four-arm`](four-arm.md), "The tasks").

One change from `four-arm.md`: the writer was not shown `sweep-tasks.md`, since that page quotes results
of earlier rounds. The ticket style comes from the README's `task.md` section and two existing tickets
instead.

---

You write 40 new tasks for an eval of Blip UI, a design system for small pixel games. Each task is a
ticket an AI coding agent gets, plus a rubric that scores what the agent built. Nobody has run an agent
on these tasks, and nobody will before they are frozen. You are blind on purpose: you must not learn how
agents did on earlier tasks, so the new tasks can't be fitted to them.

Work in `/Users/sebastian/Projects/sebald.me/.claude/worktrees/four-arm-tasks` (a git worktree, branch
`no-build/four-arm-tasks`). Never `cd` to the main checkout.

## Read

- `evals/blip/README.md`, these sections only: "`task.md`", "`rubric.json`", "Writing a statement" (eight
  rules, each from a real misreading: follow all of them), "What the template holds for the tasks",
  "Which task matches which pattern" (for the patterns and which features already have a task) and
  "Building the template".
- The game the tasks change: `evals/blip/template/` (`src/game/*.ts`, `src/screens/*.tsx`,
  `src/app.tsx`). It is called _Ford_.
- Blip UI's docs: `packages/blip-ui/src/**/*.mdx` and the example files next to them (what an agent can
  read, built into `docs/` by `pnpm --filter @sebald/blip-ui run prepack`).
- The code checks: `evals/blip/lib/checks.mjs` (`CHECKS` and `SWEEP_CHECKS`) and
  `evals/blip/checks.test.mjs`, for which `check` ids exist and what each one tests.
- For format only: `evals/blip/tasks/brewing/` and `evals/blip/tasks/night-watch/` (`task.md`,
  `rubric.json`). Don't reuse their features.

## Don't read

`evals/blip/results/`, `evals/blip/labels/`, anything in `docs/blip-harness/` but this brief,
`~/.cache/blip-eval/`, `evals/blip/scoring-log.json`, `evals/blip/explain.json`, the git log or any
commit message, and any README section not listed above. If you open one by mistake, say so in your
report. Never name a setup (`no-cli`, `full`, …) in a task.

## Don't run

No `claude`, no `pnpm eval:blip`, no `node evals/blip/run.mjs` (not even `--dry`), no
`collect.mjs`, no `labels.mjs`. They spend money or show results.

## Write

1. **40 task folders** in `evals/blip/tasks/<name>/`, each with `task.md` and `rubric.json`, in the
   format of the README and the two examples (`scope`, `addsScreen`, `kit`, `urls`, statements with
   `kind`, `from`, `check`, `url`, `note`).
   - Names not already used in `evals/blip/tasks/`. Features a player of a small RPG would ask for, not
     rule quizzes, and none already covered by an existing task.
   - None modelled on an example in Blip's docs (`packages/blip-ui/src/**/examples/`): a task that comes
     out with an example's steps is replaced.
   - A spread over what the kit has: lists to pick from, prices and refusals, forms sent with one
     button, asking first, notices, tabs, settings and steppers, bars and readouts, timers, text that
     appears letter by letter, motion of game art, controls, text fields, dialogs over a screen, a HUD.
     About half with a matching pattern page in Blip's docs, half without.
   - Each ticket follows the README's `task.md` rules: what the player can't do today, a short list of
     what to build, the screen name to register in `src/screens/index.ts` and its URL; the game's own
     data and actions by name; never a Blip component or rule, and none of the words the README lists
     (menu, window, dialog, button, tabs, meter, title, text, line, step); never what the rubric marks
     `unstated`.
2. **The game data and actions the tickets use**, in new files `src/game/town.ts` (data) and
   `src/game/town-state.ts` (actions that refuse and say why, like `village-state.ts`), and new fixtures
   in `data.ts`'s `FIXTURES`. Don't change any existing export's value or any existing fixture: the
   earlier tasks read them. Add the new data and fixtures to the README's "What the template holds for
   the tasks", in its style.
3. **Rubrics:** 3 to 12 statements each, at least one `unstated`, `feature` and `kit` statements both.
   A `kit` statement uses an existing `check` where one tests exactly what the statement says. Where none
   fits, the statement goes to the judge (`from: diff` or `screenshot`), or, if it is structural and
   simple, you write a new check in `checks.mjs` with tests in `checks.test.mjs` that pass. Read every
   statement against all eight rules of "Writing a statement" and rewrite it until it meets each.
4. **Prove each start opens:** pack the kit and build the template as "Building the template" says
   (`typecheck` and `build`), with your new data in. No agent runs.
5. **Check:** `node --test evals/blip` passes, `pnpm format:check` and `pnpm lint` show no errors. If a
   test holds a list of tasks or a hash, don't touch the frozen ones (`SWEEP_RULE`, `RULE`, the sweep's
   lists); if a test fails only because of them, stop and say so.
6. **Commit** in the worktree, one commit, message `feat(evals): four-arm's 40 tasks, written blind`.
   Don't push.

## Report

- The 40 tasks, one line each: name, what the player gets, the pattern page it matches or "none", and
  how many statements (kit, feature, unstated).
- Any statement you weren't sure meets a rule, with the rule.
- New checks, if any, and what they test.
- Anything you opened from the "Don't read" list.
- Test, format and lint output, last lines.
