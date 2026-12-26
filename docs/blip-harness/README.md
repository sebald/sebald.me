# The Blip UI agent study

Can a harness make a coding agent use Blip UI the way its rules say, and how would you know? The
harness was rules as data, the `blip` CLI, `blip validate`, a check after each edit and a reviewer.
The study ran from November to December 2026 and is finished.

The code, tasks, rubrics, results, labels and notes are not on `main`. They are at the tag
[`blip-harness-final`](https://github.com/sebald/sebald.me/tree/blip-harness-final/). Two files are kept here because Blip's rules cite them:
[forms and navigation](research/forms-and-navigation.md) and
[what agents invented](../../evals/blip/results/2026-11-20-day-zero/invented.md).

"Not shown" means the run could not tell at its size, never that there is no difference. Intervals
are bootstrap intervals, differences in percentage points (pp).

## Does the CLI or the harness help?

`no-cli` is the kit with its docs folder and no CLI.

| Round                                                                                                                                                   | Compared                       | Result                              |
| ------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------ | ----------------------------------- |
| [eval-power](https://github.com/sebald/sebald.me/blob/blip-harness-final/evals/blip/results/2026-12-07-eval-power/summary.md), 200 runs                 | CLI against `no-cli`           | No win: +19 pp (-2 to +43)          |
| [eval-design](https://github.com/sebald/sebald.me/blob/blip-harness-final/evals/blip/results/2026-12-14-eval-design/summary.md), 100 runs               | CLI against `no-cli`           | Not read: the judge was not checked |
| [eval-design-2](https://github.com/sebald/sebald.me/blob/blip-harness-final/evals/blip/results/2026-12-15-eval-design-2/summary.md)                     | CLI against `no-cli`           | Not read: runs missing              |
| [eval-design-3](https://github.com/sebald/sebald.me/blob/blip-harness-final/evals/blip/results/2026-12-15-eval-design-3/summary.md), 100 runs           | CLI against `no-cli`           | No win: +10 pp (-18 to +38)         |
| [four-arm](https://github.com/sebald/sebald.me/blob/blip-harness-final/evals/blip/results/2026-12-22-four-arm/summary.md), Sonnet 5.5, 480 runs         | Whole harness against `no-cli` | Not shown: +3 pp (-8 to +14)        |
| [four-arm-5-6](https://github.com/sebald/sebald.me/blob/blip-harness-final/evals/blip/results/2026-12-22-four-arm-5-6/summary.md), Sonnet 5.6, 480 runs | Whole harness against `no-cli` | Not shown: +4 pp (-5 to +13)        |

The rounds use different measures and tasks, so their numbers do not compare with each other.

Four-arm also had a setup with one line in the project's `CLAUDE.md` saying where the docs are.
Against `no-cli` it led by +7 pp (-6 to +19) on Sonnet 5.5 and +3 pp (-6 to +11) on Sonnet 5.6.
These are reported, not decided, and both intervals include zero. The harness was never compared
with that line: the comparison was only to be read if the harness first beat `no-cli`.

## Which part of the docs helps?

[ladder](https://github.com/sebald/sebald.me/blob/blip-harness-final/evals/blip/results/2026-12-25-ladder/summary.md): Sonnet 5.6, 40 tasks, 3 runs each
in five setups, 600 runs, none with the CLI. `pages` is the docs pages with their rules.

| `pages` against            | Result                                                      |
| -------------------------- | ----------------------------------------------------------- |
| Types only                 | Shown: +14 pp (+7 to +22, 98.75%)                           |
| Pages without the rules    | Not shown: +5 pp (-1 to +11, 98.33%)                        |
| Hand-built starter screens | Not shown: not read at its own level; +1 pp (-2 to +4, 95%) |
| Rules without the pages    | Not shown: not read at its own level; 0 pp (-3 to +4, 95%)  |

So with the docs pages and the rules an agent passed more of the kit's checks than with the types
alone. The run does not show which of the two does it.

## What this means for what is on `main`

The rules and docs pages are what has evidence behind it, as a pair. The CLI, `blip validate`, the
edit hook (`blip init --hook`) and the plan skill are on `main` without a shown effect. The reviewer
and `blip validate --compiler` were not brought over.
