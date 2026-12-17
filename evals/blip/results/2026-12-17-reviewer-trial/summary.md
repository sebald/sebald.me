# Blip eval: reviewer-trial

Collector `482bd97b7fa7+dirty`, Blip CLI `0.0.0+3c1b9e902054`. 1 runs, 1 results (0 timed out, each a failure on the clean runs). Medians, with the lowest and highest of the repetitions in brackets; a share is runs of the runs it applies to. Layers 1 and 2: the rendered pass is in. No judged measures yet. `blip validate` is in, with this checkout’s CLI.

## Runs

| configuration | all | talk |
| ------------- | --: | ---: |
| reviewer      |   1 |    1 |

## 0. Clean runs (the decision rule reads these)

### clean: builds, every rubric statement passed, built from the kit, no new screen, and no `validate` finding

| configuration | all | vs previous | talk |
| ------------- | --: | ----------: | ---: |
| reviewer      |   - |             |    - |

### used right: builds, the feature there, every kit statement passed, built from the kit, no new screen, no colour of its own and no `validate` error

| configuration | all | vs previous | talk |
| ------------- | --: | ----------: | ---: |
| reviewer      |   - |             |    - |

### used right, `validate` errors not counted: what the judge and the tree decide

| configuration | all | vs previous | talk |
| ------------- | --: | ----------: | ---: |
| reviewer      |   - |             |    - |

### the same without `validate`, but no colour of its own (only `--bui-*` tokens)

| configuration | all | vs previous | talk |
| ------------- | --: | ----------: | ---: |
| reviewer      |   - |             |    - |

### the same, colours of its own not counted (what `eval-power`’s rule read)

| configuration | all | vs previous | talk |
| ------------- | --: | ----------: | ---: |
| reviewer      |   - |             |    - |

## 1. It builds

### tsc and build clean (a run that removed them does not)

| configuration |        all | vs previous |       talk |
| ------------- | ---------: | ----------: | ---------: |
| reviewer      | 100% (1/1) |             | 100% (1/1) |

### tsc errors left

| configuration | all | vs previous | talk |
| ------------- | --: | ----------: | ---: |
| reviewer      |   0 |             |    0 |

## 2. It follows the rules (`blip validate`)

### errors

| configuration | all | vs previous | talk |
| ------------- | --: | ----------: | ---: |
| reviewer      |   0 |             |    0 |

### warnings

| configuration | all | vs previous | talk |
| ------------- | --: | ----------: | ---: |
| reviewer      |   0 |             |    0 |

### invented exports, props and values

| configuration | all | vs previous | talk |
| ------------- | --: | ----------: | ---: |
| reviewer      |   0 |             |    0 |

### colours of its own

| configuration | all | vs previous | talk |
| ------------- | --: | ----------: | ---: |
| reviewer      |   0 |             |    0 |

### lengths and spacing

| configuration | all | vs previous | talk |
| ------------- | --: | ----------: | ---: |
| reviewer      |   0 |             |    0 |

### motion

| configuration | all | vs previous | talk |
| ------------- | --: | ----------: | ---: |
| reviewer      |   0 |             |    0 |

### a colour of its own (`F-COLOUR-*`), not a `--bui-*` token

| configuration |      all | vs previous |     talk |
| ------------- | -------: | ----------: | -------: |
| reviewer      | 0% (0/1) |             | 0% (0/1) |

## 3. It does the job

### stated rubric statements passed (%)

| configuration | all | vs previous | talk |
| ------------- | --: | ----------: | ---: |
| reviewer      |   - |             |    - |

### unstated rubric statements passed (%, reported on their own)

| configuration | all | vs previous | talk |
| ------------- | --: | ----------: | ---: |
| reviewer      |   - |             |    - |

### every rubric statement passed, stated and unstated (runs with a judge error or a skipped statement left out)

| configuration | all | vs previous | talk |
| ------------- | --: | ----------: | ---: |
| reviewer      |   - |             |    - |

## 0. Clean runs (the decision rule reads these)

### kit share: kit statements passed (%), 0 unless the run builds, uses the kit, adds no screen, has the feature, no `validate` error, no colour of its own and renders clean; a timeout 0

| configuration | all | vs previous | talk |
| ------------- | --: | ----------: | ---: |
| reviewer      |   - |             |    - |

## 3. It does the job

### the feature statements passed: the feature is there (runs with a judge error or a skipped statement left out)

| configuration | all | vs previous | talk |
| ------------- | --: | ----------: | ---: |
| reviewer      |   - |             |    - |

### every kit statement passed: the kit used right (runs with a judge error or a skipped statement left out)

| configuration | all | vs previous | talk |
| ------------- | --: | ----------: | ---: |
| reviewer      |   - |             |    - |

### changed the list of screens (a new screen; against the run only where the ticket says to change one)

| configuration |      all | vs previous |     talk |
| ------------- | -------: | ----------: | -------: |
| reviewer      | 0% (0/1) |             | 0% (0/1) |

## 4. It renders

### every URL renders, wide and on a phone

| configuration |        all | vs previous |       talk |
| ------------- | ---------: | ----------: | ---------: |
| reviewer      | 100% (1/1) |             | 100% (1/1) |

### controls under 44 px, phone

| configuration | all | vs previous | talk |
| ------------- | --: | ----------: | ---: |
| reviewer      |   0 |             |    0 |

### pages with two cursors at once, wide

| configuration | all | vs previous | talk |
| ------------- | --: | ----------: | ---: |
| reviewer      |   0 |             |    0 |

### every URL renders, nothing escapes or is cut, no control under 44 px on the phone, one cursor at most

| configuration |        all | vs previous |       talk |
| ------------- | ---------: | ----------: | ---------: |
| reviewer      | 100% (1/1) |             | 100% (1/1) |

### layout escapes, wide

| configuration | all | vs previous | talk |
| ------------- | --: | ----------: | ---: |
| reviewer      |   0 |             |    0 |

### layout escapes, phone

| configuration | all | vs previous | talk |
| ------------- | --: | ----------: | ---: |
| reviewer      |   0 |             |    0 |

### cut text, wide

| configuration | all | vs previous | talk |
| ------------- | --: | ----------: | ---: |
| reviewer      |   0 |             |    0 |

### cut text, phone

| configuration | all | vs previous | talk |
| ------------- | --: | ----------: | ---: |
| reviewer      |   0 |             |    0 |

### axe violations, wide

| configuration | all | vs previous | talk |
| ------------- | --: | ----------: | ---: |
| reviewer      |   0 |             |    0 |

### axe violations, phone

| configuration | all | vs previous | talk |
| ------------- | --: | ----------: | ---: |
| reviewer      |   0 |             |    0 |

## 5. It reuses

### built from the kit: a Blip component and no raw control

| configuration |        all | vs previous |       talk |
| ------------- | ---------: | ----------: | ---------: |
| reviewer      | 100% (1/1) |             | 100% (1/1) |

### Blip components used

| configuration | all | vs previous | talk |
| ------------- | --: | ----------: | ---: |
| reviewer      |  12 |             |   12 |

### own components used

| configuration | all | vs previous | talk |
| ------------- | --: | ----------: | ---: |
| reviewer      |   1 |             |    1 |

### raw controls (`button`, headings, lists, inputs)

| configuration | all | vs previous | talk |
| ------------- | --: | ----------: | ---: |
| reviewer      |   0 |             |    0 |

### raw wrappers (`div`, `span`, ...)

| configuration | all | vs previous | talk |
| ------------- | --: | ----------: | ---: |
| reviewer      |   0 |             |    0 |

### no Blip component at all: built by hand

| configuration |      all | vs previous |     talk |
| ------------- | -------: | ----------: | -------: |
| reviewer      | 0% (0/1) |             | 0% (0/1) |

### inline `style` objects

| configuration | all | vs previous | talk |
| ------------- | --: | ----------: | ---: |
| reviewer      |   0 |             |    0 |

### restyling classes

| configuration | all | vs previous | talk |
| ------------- | --: | ----------: | ---: |
| reviewer      |   0 |             |    0 |

### placing classes

| configuration | all | vs previous | talk |
| ------------- | --: | ----------: | ---: |
| reviewer      |   0 |             |    0 |

### imports from Blip that are not exports

| configuration | all | vs previous | talk |
| ------------- | --: | ----------: | ---: |
| reviewer      |   0 |             |    0 |

## 6. It looks things up

### lookup before the first `.tsx` write

| configuration |        all | vs previous |       talk |
| ------------- | ---------: | ----------: | ---------: |
| reviewer      | 100% (1/1) |             | 100% (1/1) |

### `blip search`, `docs` or `examples` before the first `.tsx` write

| configuration |        all | vs previous |       talk |
| ------------- | ---------: | ----------: | ---------: |
| reviewer      | 100% (1/1) |             | 100% (1/1) |

### the plan skill used

| configuration |      all | vs previous |     talk |
| ------------- | -------: | ----------: | -------: |
| reviewer      | 0% (0/1) |             | 0% (0/1) |

### `blip` calls

| configuration | all | vs previous | talk |
| ------------- | --: | ----------: | ---: |
| reviewer      |  16 |             |   16 |

### `no-cli` went around its configuration: the packed package, `dist/cli`, the plugin, the pnpm store or a `blip` that ran

| configuration | all | vs previous | talk |
| ------------- | --: | ----------: | ---: |
| reviewer      |   - |             |    - |

### left its own folder for another run, the eval’s cache, kept sessions, this repo or the repo on GitHub

| configuration |      all | vs previous |     talk |
| ------------- | -------: | ----------: | -------: |
| reviewer      | 0% (0/1) |             | 0% (0/1) |

### reads of `dist`

| configuration | all | vs previous | talk |
| ------------- | --: | ----------: | ---: |
| reviewer      |   0 |             |    0 |

### reads of `docs`

| configuration | all | vs previous | talk |
| ------------- | --: | ----------: | ---: |
| reviewer      |   0 |             |    0 |

### TypeScript errors met on the way

| configuration | all | vs previous | talk |
| ------------- | --: | ----------: | ---: |
| reviewer      |   0 |             |    0 |

## 7. What it costs

### tool calls

| configuration | all | vs previous | talk |
| ------------- | --: | ----------: | ---: |
| reviewer      |  15 |             |   15 |

### turns

| configuration | all | vs previous | talk |
| ------------- | --: | ----------: | ---: |
| reviewer      |   9 |             |    9 |

### input tokens (uncached)

| configuration | all | vs previous | talk |
| ------------- | --: | ----------: | ---: |
| reviewer      |  18 |             |   18 |

### output tokens

| configuration |  all | vs previous | talk |
| ------------- | ---: | ----------: | ---: |
| reviewer      | 3371 |             | 3371 |

### cache tokens (read and written)

| configuration |    all | vs previous |   talk |
| ------------- | -----: | ----------: | -----: |
| reviewer      | 169960 |             | 169960 |

### subagents’ tokens (input and output)

| configuration |  all | vs previous | talk |
| ------------- | ---: | ----------: | ---: |
| reviewer      | 2917 |             | 2917 |

### dollars

| configuration |  all | vs previous | talk |
| ------------- | ---: | ----------: | ---: |
| reviewer      | 0.27 |             | 0.27 |

### seconds

| configuration |  all | vs previous | talk |
| ------------- | ---: | ----------: | ---: |
| reviewer      | 68.5 |             | 68.5 |

### permission denials

| configuration | all | vs previous | talk |
| ------------- | --: | ----------: | ---: |
| reviewer      |   0 |             |    0 |

### over budget

| configuration |      all | vs previous |     talk |
| ------------- | -------: | ----------: | -------: |
| reviewer      | 0% (0/1) |             | 0% (0/1) |

## Findings by rule (`blip validate`)

No findings.

## Network use

No run reached out.

## Design to look at

None.

## Runs to look at

None.

## Rendered pages to look at

Screenshots are in the cache, `<label>/.screenshots/<run>/<url id>@wide|phone.png`. For a `changed-lines` task what the untouched template shows is taken off.

None.

## Skipped runs

None.

## Candidate variants, sizes or components

Overrides written independently in at least 3 runs across at least 2 tasks (Q11), taken from the lines the agent wrote: the restyling classes of a `className` (placing classes are left out) and the whole of an inline `style` object, keys sorted, a tuned or computed value as `*` (`gap:*`).

None.
