---
status: done # todo | doing | done
step: G- # owner's decision, before validate
depends: [cli-lookup]
pr: 299
---

# `cli-framework`: The CLI's commands and flags on Stricli

**Problem.** `blip` parsed its flags and dispatched its commands by hand (`cli/io.ts`, `cli/run.ts`).
With `validate`, `review`, `gap`, `hook` and `init` still to come, each new flag meant more hand-written
parsing, and every command's module was loaded on every call, including by the hook, which starts one
process per edit.

**Outcome.** The CLI runs on [Stricli](https://bloomberg.github.io/stricli/) (`@stricli/core`, pinned):
a route per command, flags typed and checked by it, each command's module loaded only when it runs.
What a caller sees is unchanged: the same output, `--json` before or after the command, the index for
`blip` and `--help`, exit 0, 1 or 2. Two things are new: a word that starts with a dash (`-webkit`) goes
after `--`, as Stricli reads it as a flag; a command that throws exits 3, so a crash never reads as
findings.

**Included.** `run()` builds the application and runs it with a context whose streams write to the
caller's `io`, so the tests stay in-process. Stricli's usage errors (an unknown command or flag, a flag
without its value; negative exit codes) become exit 2 with a pointer to `--help`. `blip`, `blip --json`
and `--help` anywhere print the docs' index, not Stricli's generated help. `run()` is async.

**Not included.** New commands or flags (`validate` brings `--changed-since`).

**Acceptance criteria.**

- Every CLI test passes, awaited; `parseArgs`' test is replaced by tests through `run()`: `--kind` in
  both forms, an unknown flag or command (exit 2 and the pointer), `--help` on a command, `--json`
  before the command, a dashed word after `--`, a command that throws (exit 3)
- The packed CLI (`dist/cli/bin.js`) imports a command's module only when that command runs
- A call costs no more than before: `blip search dialog` takes about 60 ms end to end

## Notes

- Chosen after comparing eleven frameworks (owner's request), measured in a scratch install, then
  probed for what the tests need: an unknown flag, an unknown command and a missing argument are errors;
  output goes to an injected stream; no `process.exit`; commands load lazily.

  | Framework | Import  | Deps | Strict (flag, command, argument) | Injected output   | Lazy     |
  | --------- | ------- | ---- | -------------------------------- | ----------------- | -------- |
  | Stricli   | 3.3 ms  | 0    | yes, yes, yes                    | its context       | built in |
  | commander | 10.9 ms | 0    | yes, yes, yes                    | `configureOutput` | by hand  |
  | cac       | 2.4 ms  | 0    | yes, ignores it, yes             | `console` only    | no       |
  | citty     | 4.4 ms  | 0    | accepts it, yes, yes             | `console` only    | built in |
  | gunshi    | 6.3 ms  | 0    | accepts it, throws, no           | `console` only    | built in |

  Cut before probing: yargs (46 ms, 6 dependencies), meow (no subcommands), cleye (19 ms, one
  maintainer), oclif (18 dependencies, for plugin CLIs), clipanion (no stable release since 2023), sade
  (none since 2022). commander was the runner-up: the most used and longest maintained, its types loose
  without `extra-typings`. Stricli fits best: its context is the CLI's `io`, it is strict by default, its
  flags are typed and it loads commands lazily; it is younger (2024, Bloomberg, 11 contributors).

- For comparison, `gh` uses cobra (Go), the same model; the Vercel CLI uses only the `arg` parser and
  dispatches by hand, as this CLI did.
