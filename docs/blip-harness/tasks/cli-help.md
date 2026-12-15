---
status: done # todo | doing | done
step: H
depends: [validate]
pr: 301
---

# `cli-help`: Give each command its own help, a short root help and documented exit codes

**Problem.** Checked against the edge tests of an earlier assessment of CLI frameworks for agents
(2026-12-05), `blip` already does what most frameworks don't: it rejects an unknown command or
flag with a suggestion, exits 2 on stderr, names a page's real sections on a bad `--section`,
and answers `--json` errors as JSON. Four gaps remain, all about discovery, which an agent hits
first:

- `blip docs --help` prints the whole index, not the command's flags. Agents try
  `<command> --help` before anything else
- `blip --help` is the index: 65 lines, about 900 words, read whole on every look at the
  commands. The assessment's typical root help is 113 to 242 tokens
- A mistyped `--changed-since` gets `did you mean --changedSince?`, Stricli's internal name,
  which an agent then copies
- The exit codes (0, 1 for `validate` findings, 2 for a usage error or nothing found, 3 for a
  crash) are written down nowhere an agent reads them

**Outcome.** `blip <command> --help` prints that command's usage, flags and one runnable
example. `blip --help` lists the commands and their exit codes, and points at `blip` for the
pages. Suggestions name flags as they are typed.

**Included.** Per-command help from the command definitions in `run.ts` (Stricli's own help, or
ours built from the same definitions, whichever reads shorter). The root help split from the
index (`blip` alone still prints the index). Kebab-case flag names in Stricli's messages. The
exit codes in the root help and in the package's README. A test that runs each command with a
made-up flag, a missing argument and `--json` piped, and checks the exit code, the stream and
that stdout parses.

**Not included.** New commands or flags. The skill text (`plan-skill`, which copies this
help). An MCP server: the spec leaves it out of v1, and every door Blip has (Claude Code, the
hook, the eval's runs, the reviewer) has a shell.

**Acceptance criteria.**

- `blip <command> --help` for `search`, `docs`, `examples`, `rules` and `validate`: exit 0,
  stdout, the command's flags and one example that runs as written
- `blip --help` is under 250 tokens (o200k) and lists every command and the four exit codes
- `blip validate x.tsx --chnged-since HEAD` suggests `--changed-since`
- The edge test above runs in `pnpm test`
- No command answers slower than before (each under 300 ms)

**Depends on.** [`validate`](validate.md).

**Changes in the eval.** None in its measures. `plan-skill` names this help in the skill text.

## Notes

Filled in while the task is worked on: what changed, decisions, numbers.

- The commands are defined once, in `cli/spec.ts` (usage words, brief, flags with placeholders,
  one example, the loader): Stricli's routes (`run.ts`), both helps and the index's list
  (`help.ts`) read it. Our help, not Stricli's: Stricli's printed `words`/`value` placeholders,
  `--json/--no-json` and no example, about twice as long.
- `blip --help`: 779 characters, about 190 tokens (no o200k tokenizer in the repo; the test holds
  it under 850 characters as a stand-in). Help answers before the docs are read, so it works
  from a broken install.
- Suggestions: the specs key their flags in kebab case (`changed-since`, a `Flags` type mapped
  from `Args`) and the loader maps them back to `Args` once, so Stricli's errors, its
  suggestions and the help print the same name. `--changedSince` is no longer accepted.
- The examples run as written: the docs build runs each one against the docs it just built and
  fails on a non-zero exit; one marked `exampleReadsGame` (`validate`'s) runs in `edge.test.ts`,
  in a git repo.
- Exit codes: 0 done (a search without hits too), 1 `validate` found an error, 2 a usage error or
  no such page or file, 3 blip failed. In the root help and the package README.
- Time: each example 53 to 81 ms end to end.
