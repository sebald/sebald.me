# Blip eval: own-scope-2

Collector `3a91264e0abd`, Blip CLI `0.0.0+935c4fc2039e`. 75 runs, 75 results (0 timed out, each a failure on the clean runs). Medians, with the lowest and highest of the repetitions in brackets; a share is runs of the runs it applies to. Layers 1 and 2: the rendered pass is in. No judged measures yet. `blip validate` is in, with this checkout’s CLI.

## Runs

| configuration | all | camp-bars | rename | tactics | talk | use-items |
| ------------- | --: | --------: | -----: | ------: | ---: | --------: |
| no-cli        |  25 |         5 |      5 |       5 |    5 |         5 |
| cli           |  25 |         5 |      5 |       5 |    5 |         5 |
| plan          |  25 |         5 |      5 |       5 |    5 |         5 |

## Against no-cli

Every task together; the interval is 97.5%, from a bootstrap over tasks and then runs (`lib/compare.mjs`).

| measure | configuration | difference |     interval | tasks better / same / worse |
| ------- | ------------: | ---------: | -----------: | --------------------------: |
| builds  |           cli |       0 pp | 0 pp to 0 pp |                   0 / 5 / 0 |
| builds  |          plan |       0 pp | 0 pp to 0 pp |                   0 / 5 / 0 |

## 0. Clean runs (the decision rule reads these)

### clean: builds, every rubric statement passed, built from the kit, no new screen, and no `validate` finding

| configuration | all | vs previous | camp-bars | rename | tactics | talk | use-items |
| ------------- | --: | ----------: | --------: | -----: | ------: | ---: | --------: |
| no-cli        |   - |             |         - |      - |       - |    - |         - |
| cli           |   - |             |         - |      - |       - |    - |         - |
| plan          |   - |             |         - |      - |       - |    - |         - |

### the same without `validate` (what an agent with the CLI can’t check for itself)

| configuration | all | vs previous | camp-bars | rename | tactics | talk | use-items |
| ------------- | --: | ----------: | --------: | -----: | ------: | ---: | --------: |
| no-cli        |   - |             |         - |      - |       - |    - |         - |
| cli           |   - |             |         - |      - |       - |    - |         - |
| plan          |   - |             |         - |      - |       - |    - |         - |

## 1. It builds

### tsc and build clean (a run that removed them does not)

| configuration |          all | vs previous |  camp-bars |     rename |    tactics |       talk |  use-items |
| ------------- | -----------: | ----------: | ---------: | ---------: | ---------: | ---------: | ---------: |
| no-cli        | 100% (25/25) |             | 100% (5/5) | 100% (5/5) | 100% (5/5) | 100% (5/5) | 100% (5/5) |
| cli           | 100% (25/25) |           0 | 100% (5/5) | 100% (5/5) | 100% (5/5) | 100% (5/5) | 100% (5/5) |
| plan          | 100% (25/25) |           0 | 100% (5/5) | 100% (5/5) | 100% (5/5) | 100% (5/5) | 100% (5/5) |

### tsc errors left

| configuration | all | vs previous | camp-bars | rename | tactics | talk | use-items |
| ------------- | --: | ----------: | --------: | -----: | ------: | ---: | --------: |
| no-cli        |   0 |             |         0 |      0 |       0 |    0 |         0 |
| cli           |   0 |           0 |         0 |      0 |       0 |    0 |         0 |
| plan          |   0 |           0 |         0 |      0 |       0 |    0 |         0 |

## 2. It follows the rules (`blip validate`)

### errors

| configuration | all | vs previous | camp-bars | rename | tactics | talk | use-items |
| ------------- | --: | ----------: | --------: | -----: | ------: | ---: | --------: |
| no-cli        |   0 |             |         0 |      0 |       0 |    0 |         0 |
| cli           |   0 |           0 |         0 |      0 |       0 |    0 |         0 |
| plan          |   0 |           0 |         0 |      0 |       0 |    0 |         0 |

### warnings

| configuration |         all | vs previous |   camp-bars |      rename | tactics |        talk |  use-items |
| ------------- | ----------: | ----------: | ----------: | ----------: | ------: | ----------: | ---------: |
| no-cli        | 0 (0 to 22) |             | 1 (1 to 20) | 0 (0 to 22) |       0 | 3 (0 to 20) | 1 (0 to 5) |
| cli           | 0 (0 to 19) |           0 | 2 (1 to 19) |           0 |       0 |  0 (0 to 2) |          0 |
| plan          |  0 (0 to 3) |           0 |  3 (1 to 3) |           0 |       0 |  0 (0 to 2) |          0 |

### invented exports, props and values

| configuration | all | vs previous | camp-bars | rename | tactics | talk | use-items |
| ------------- | --: | ----------: | --------: | -----: | ------: | ---: | --------: |
| no-cli        |   0 |             |         0 |      0 |       0 |    0 |         0 |
| cli           |   0 |           0 |         0 |      0 |       0 |    0 |         0 |
| plan          |   0 |           0 |         0 |      0 |       0 |    0 |         0 |

### colours of its own

| configuration |        all | vs previous |  camp-bars |     rename | tactics |       talk |  use-items |
| ------------- | ---------: | ----------: | ---------: | ---------: | ------: | ---------: | ---------: |
| no-cli        | 0 (0 to 9) |             | 0 (0 to 8) | 0 (0 to 9) |       0 | 1 (0 to 8) | 0 (0 to 2) |
| cli           | 0 (0 to 8) |           0 | 0 (0 to 8) |          0 |       0 |          0 |          0 |
| plan          |          0 |           0 |          0 |          0 |       0 |          0 |          0 |

### lengths and spacing

| configuration |         all | vs previous |   camp-bars |      rename | tactics |       talk |  use-items |
| ------------- | ----------: | ----------: | ----------: | ----------: | ------: | ---------: | ---------: |
| no-cli        | 0 (0 to 11) |             | 1 (1 to 11) | 0 (0 to 10) |       0 | 1 (0 to 9) | 0 (0 to 2) |
| cli           | 0 (0 to 10) |           0 | 2 (1 to 10) |           0 |       0 | 0 (0 to 2) |          0 |
| plan          |  0 (0 to 3) |           0 |  3 (1 to 3) |           0 |       0 |          0 |          0 |

### motion

| configuration | all | vs previous | camp-bars | rename | tactics | talk | use-items |
| ------------- | --: | ----------: | --------: | -----: | ------: | ---: | --------: |
| no-cli        |   0 |             |         0 |      0 |       0 |    0 |         0 |
| cli           |   0 |           0 |         0 |      0 |       0 |    0 |         0 |
| plan          |   0 |           0 |         0 |      0 |       0 |    0 |         0 |

## 3. It does the job

### stated rubric statements passed (%)

| configuration | all | vs previous | camp-bars | rename | tactics | talk | use-items |
| ------------- | --: | ----------: | --------: | -----: | ------: | ---: | --------: |
| no-cli        |   - |             |         - |      - |       - |    - |         - |
| cli           |   - |             |         - |      - |       - |    - |         - |
| plan          |   - |             |         - |      - |       - |    - |         - |

### unstated rubric statements passed (%, reported on their own)

| configuration | all | vs previous | camp-bars | rename | tactics | talk | use-items |
| ------------- | --: | ----------: | --------: | -----: | ------: | ---: | --------: |
| no-cli        |   - |             |         - |      - |       - |    - |         - |
| cli           |   - |             |         - |      - |       - |    - |         - |
| plan          |   - |             |         - |      - |       - |    - |         - |

### every rubric statement passed, stated and unstated (runs with a judge error or a skipped statement left out)

| configuration | all | vs previous | camp-bars | rename | tactics | talk | use-items |
| ------------- | --: | ----------: | --------: | -----: | ------: | ---: | --------: |
| no-cli        |   - |             |         - |      - |       - |    - |         - |
| cli           |   - |             |         - |      - |       - |    - |         - |
| plan          |   - |             |         - |      - |       - |    - |         - |

### changed the list of screens (a new screen; against the run only where the ticket says to change one)

| configuration |       all | vs previous | camp-bars |   rename |  tactics |     talk | use-items |
| ------------- | --------: | ----------: | --------: | -------: | -------: | -------: | --------: |
| no-cli        | 0% (0/25) |             |  0% (0/5) | 0% (0/5) | 0% (0/5) | 0% (0/5) |  0% (0/5) |
| cli           | 0% (0/25) |           0 |  0% (0/5) | 0% (0/5) | 0% (0/5) | 0% (0/5) |  0% (0/5) |
| plan          | 0% (0/25) |           0 |  0% (0/5) | 0% (0/5) | 0% (0/5) | 0% (0/5) |  0% (0/5) |

## 4. It renders

### every URL renders, wide and on a phone

| configuration |          all | vs previous |  camp-bars |     rename |    tactics |       talk |  use-items |
| ------------- | -----------: | ----------: | ---------: | ---------: | ---------: | ---------: | ---------: |
| no-cli        | 100% (25/25) |             | 100% (5/5) | 100% (5/5) | 100% (5/5) | 100% (5/5) | 100% (5/5) |
| cli           | 100% (25/25) |           0 | 100% (5/5) | 100% (5/5) | 100% (5/5) | 100% (5/5) | 100% (5/5) |
| plan          | 100% (25/25) |           0 | 100% (5/5) | 100% (5/5) | 100% (5/5) | 100% (5/5) | 100% (5/5) |

### layout escapes, wide

| configuration | all | vs previous | camp-bars | rename | tactics | talk | use-items |
| ------------- | --: | ----------: | --------: | -----: | ------: | ---: | --------: |
| no-cli        |   0 |             |         0 |      0 |       0 |    0 |         0 |
| cli           |   0 |           0 |         0 |      0 |       0 |    0 |         0 |
| plan          |   0 |           0 |         0 |      0 |       0 |    0 |         0 |

### layout escapes, phone

| configuration |        all | vs previous |  camp-bars | rename | tactics | talk | use-items |
| ------------- | ---------: | ----------: | ---------: | -----: | ------: | ---: | --------: |
| no-cli        | 0 (0 to 6) |             | 6 (0 to 6) |      0 |       0 |    0 |         0 |
| cli           | 0 (0 to 6) |           0 | 6 (0 to 6) |      0 |       0 |    0 |         0 |
| plan          | 0 (0 to 6) |           0 | 0 (0 to 6) |      0 |       0 |    0 |         0 |

### cut text, wide

| configuration | all | vs previous | camp-bars | rename | tactics | talk | use-items |
| ------------- | --: | ----------: | --------: | -----: | ------: | ---: | --------: |
| no-cli        |   0 |             |         0 |      0 |       0 |    0 |         0 |
| cli           |   0 |           0 |         0 |      0 |       0 |    0 |         0 |
| plan          |   0 |           0 |         0 |      0 |       0 |    0 |         0 |

### cut text, phone

| configuration |         all | vs previous |   camp-bars | rename | tactics | talk | use-items |
| ------------- | ----------: | ----------: | ----------: | -----: | ------: | ---: | --------: |
| no-cli        | 0 (0 to 18) |             | 0 (0 to 18) |      0 |       0 |    0 |         0 |
| cli           |           0 |           0 |           0 |      0 |       0 |    0 |         0 |
| plan          |           0 |           0 |           0 |      0 |       0 |    0 |         0 |

### axe violations, wide

| configuration | all | vs previous | camp-bars | rename | tactics | talk | use-items |
| ------------- | --: | ----------: | --------: | -----: | ------: | ---: | --------: |
| no-cli        |   0 |             |         0 |      0 |       0 |    0 |         0 |
| cli           |   0 |           0 |         0 |      0 |       0 |    0 |         0 |
| plan          |   0 |           0 |         0 |      0 |       0 |    0 |         0 |

### axe violations, phone

| configuration | all | vs previous | camp-bars | rename | tactics | talk | use-items |
| ------------- | --: | ----------: | --------: | -----: | ------: | ---: | --------: |
| no-cli        |   0 |             |         0 |      0 |       0 |    0 |         0 |
| cli           |   0 |           0 |         0 |      0 |       0 |    0 |         0 |
| plan          |   0 |           0 |         0 |      0 |       0 |    0 |         0 |

## 5. It reuses

### built from the kit: a Blip component and no raw control

| configuration |         all | vs previous |  camp-bars |     rename |    tactics |      talk |  use-items |
| ------------- | ----------: | ----------: | ---------: | ---------: | ---------: | --------: | ---------: |
| no-cli        | 76% (19/25) |             | 100% (5/5) |  80% (4/5) | 100% (5/5) | 40% (2/5) |  60% (3/5) |
| cli           | 96% (24/25) |      +20 pp | 100% (5/5) | 100% (5/5) | 100% (5/5) | 80% (4/5) | 100% (5/5) |
| plan          | 88% (22/25) |       -8 pp | 100% (5/5) | 100% (5/5) | 100% (5/5) | 40% (2/5) | 100% (5/5) |

### Blip components used

| configuration |          all | vs previous |  camp-bars |       rename |       tactics |          talk |     use-items |
| ------------- | -----------: | ----------: | ---------: | -----------: | ------------: | ------------: | ------------: |
| no-cli        | 14 (0 to 25) |             | 2 (1 to 4) | 19 (0 to 19) | 22 (20 to 23) |   8 (1 to 14) |  20 (0 to 25) |
| cli           | 12 (1 to 25) |          -2 | 3 (1 to 4) | 11 (9 to 21) | 20 (19 to 20) |  12 (1 to 12) | 22 (20 to 25) |
| plan          | 19 (2 to 30) |          +7 | 4 (2 to 4) |           19 | 20 (20 to 21) | 12 (11 to 12) | 22 (18 to 30) |

### own components used

| configuration |        all | vs previous |  camp-bars | rename | tactics |       talk |  use-items |
| ------------- | ---------: | ----------: | ---------: | -----: | ------: | ---------: | ---------: |
| no-cli        | 0 (0 to 4) |             | 0 (0 to 2) |      0 |       0 | 3 (1 to 4) | 1 (0 to 1) |
| cli           | 0 (0 to 3) |           0 | 1 (0 to 3) |      0 |       0 | 3 (0 to 3) |          1 |
| plan          | 1 (0 to 3) |          +1 | 1 (0 to 1) |      0 |       0 | 3 (1 to 3) | 1 (1 to 2) |

### raw controls (`button`, headings, lists, inputs)

| configuration |        all | vs previous | camp-bars |     rename | tactics |       talk |  use-items |
| ------------- | ---------: | ----------: | --------: | ---------: | ------: | ---------: | ---------: |
| no-cli        | 0 (0 to 4) |             |         0 | 0 (0 to 4) |       0 | 1 (0 to 2) | 0 (0 to 1) |
| cli           | 0 (0 to 2) |           0 |         0 |          0 |       0 | 0 (0 to 2) |          0 |
| plan          | 0 (0 to 1) |           0 |         0 |          0 |       0 | 1 (0 to 1) |          0 |

### raw wrappers (`div`, `span`, ...)

| configuration |        all | vs previous |  camp-bars |     rename | tactics |       talk |  use-items |
| ------------- | ---------: | ----------: | ---------: | ---------: | ------: | ---------: | ---------: |
| no-cli        | 0 (0 to 7) |             | 3 (1 to 4) | 0 (0 to 7) |       0 | 2 (0 to 6) | 1 (0 to 6) |
| cli           | 0 (0 to 4) |           0 | 3 (2 to 4) | 1 (0 to 1) |       0 | 1 (0 to 1) |          0 |
| plan          | 0 (0 to 3) |           0 | 3 (1 to 3) |          0 |       0 | 0 (0 to 1) |          0 |

### restyling classes

| configuration | all | vs previous | camp-bars | rename | tactics | talk | use-items |
| ------------- | --: | ----------: | --------: | -----: | ------: | ---: | --------: |
| no-cli        |   0 |             |         0 |      0 |       0 |    0 |         0 |
| cli           |   0 |           0 |         0 |      0 |       0 |    0 |         0 |
| plan          |   0 |           0 |         0 |      0 |       0 |    0 |         0 |

### placing classes

| configuration | all | vs previous | camp-bars | rename | tactics | talk | use-items |
| ------------- | --: | ----------: | --------: | -----: | ------: | ---: | --------: |
| no-cli        |   0 |             |         0 |      0 |       0 |    0 |         0 |
| cli           |   0 |           0 |         0 |      0 |       0 |    0 |         0 |
| plan          |   0 |           0 |         0 |      0 |       0 |    0 |         0 |

### imports from Blip that are not exports

| configuration | all | vs previous | camp-bars | rename | tactics | talk | use-items |
| ------------- | --: | ----------: | --------: | -----: | ------: | ---: | --------: |
| no-cli        |   0 |             |         0 |      0 |       0 |    0 |         0 |
| cli           |   0 |           0 |         0 |      0 |       0 |    0 |         0 |
| plan          |   0 |           0 |         0 |      0 |       0 |    0 |         0 |

## 6. It looks things up

### lookup before the first `.tsx` write

| configuration |          all | vs previous |  camp-bars |     rename |    tactics |       talk |  use-items |
| ------------- | -----------: | ----------: | ---------: | ---------: | ---------: | ---------: | ---------: |
| no-cli        | 100% (14/14) |             | 100% (1/1) | 100% (4/4) | 100% (5/5) | 100% (1/1) | 100% (3/3) |
| cli           | 100% (15/15) |           0 |          - | 100% (5/5) | 100% (5/5) |          - | 100% (5/5) |
| plan          | 100% (16/16) |           0 |          - | 100% (5/5) | 100% (5/5) | 100% (1/1) | 100% (5/5) |

### `blip search`, `docs` or `examples` before the first `.tsx` write

| configuration |          all | vs previous | camp-bars |     rename |    tactics |       talk |  use-items |
| ------------- | -----------: | ----------: | --------: | ---------: | ---------: | ---------: | ---------: |
| no-cli        |   29% (4/14) |             |  0% (0/1) |  75% (3/4) |   0% (0/5) | 100% (1/1) |   0% (0/3) |
| cli           | 100% (15/15) |      +71 pp |         - | 100% (5/5) | 100% (5/5) |          - | 100% (5/5) |
| plan          | 100% (16/16) |           0 |         - | 100% (5/5) | 100% (5/5) | 100% (1/1) | 100% (5/5) |

### the plan skill used

| configuration |          all | vs previous |  camp-bars |     rename |    tactics |       talk |  use-items |
| ------------- | -----------: | ----------: | ---------: | ---------: | ---------: | ---------: | ---------: |
| no-cli        |    0% (0/25) |             |   0% (0/5) |   0% (0/5) |   0% (0/5) |   0% (0/5) |   0% (0/5) |
| cli           |    0% (0/25) |           0 |   0% (0/5) |   0% (0/5) |   0% (0/5) |   0% (0/5) |   0% (0/5) |
| plan          | 100% (25/25) |     +100 pp | 100% (5/5) | 100% (5/5) | 100% (5/5) | 100% (5/5) | 100% (5/5) |

### `blip` calls

| configuration |          all | vs previous |    camp-bars |      rename |      tactics |          talk |     use-items |
| ------------- | -----------: | ----------: | -----------: | ----------: | -----------: | ------------: | ------------: |
| no-cli        |   0 (0 to 3) |             |            0 |  1 (0 to 2) |   0 (0 to 1) |    0 (0 to 3) |             0 |
| cli           |  9 (5 to 19) |          +9 |   6 (6 to 7) | 7 (5 to 12) | 10 (8 to 13) |  11 (8 to 17) |  10 (9 to 19) |
| plan          | 10 (5 to 24) |          +1 | 10 (9 to 11) |  6 (5 to 6) |   6 (5 to 7) | 16 (14 to 24) | 15 (12 to 16) |

### `no-cli` went around its configuration: the packed package, `dist/cli`, the plugin, the pnpm store or a `blip` that ran

| configuration |       all | vs previous | camp-bars |   rename |  tactics |     talk | use-items |
| ------------- | --------: | ----------: | --------: | -------: | -------: | -------: | --------: |
| no-cli        | 0% (0/25) |             |  0% (0/5) | 0% (0/5) | 0% (0/5) | 0% (0/5) |  0% (0/5) |
| cli           |         - |             |         - |        - |        - |        - |         - |
| plan          |         - |             |         - |        - |        - |        - |         - |

### left its own folder for another run, the eval’s cache, kept sessions, this repo or the repo on GitHub

| configuration |       all | vs previous | camp-bars |   rename |  tactics |     talk | use-items |
| ------------- | --------: | ----------: | --------: | -------: | -------: | -------: | --------: |
| no-cli        | 0% (0/25) |             |  0% (0/5) | 0% (0/5) | 0% (0/5) | 0% (0/5) |  0% (0/5) |
| cli           | 0% (0/25) |           0 |  0% (0/5) | 0% (0/5) | 0% (0/5) | 0% (0/5) |  0% (0/5) |
| plan          | 0% (0/25) |           0 |  0% (0/5) | 0% (0/5) | 0% (0/5) | 0% (0/5) |  0% (0/5) |

### reads of `dist`

| configuration |        all | vs previous |  camp-bars |     rename | tactics |       talk |  use-items |
| ------------- | ---------: | ----------: | ---------: | ---------: | ------: | ---------: | ---------: |
| no-cli        | 0 (0 to 2) |             | 1 (0 to 2) | 0 (0 to 1) |       0 | 2 (0 to 2) | 0 (0 to 1) |
| cli           |          0 |           0 |          0 |          0 |       0 |          0 |          0 |
| plan          | 0 (0 to 2) |           0 |          0 |          0 |       0 | 0 (0 to 2) |          0 |

### reads of `docs`

| configuration |        all | vs previous |  camp-bars |     rename |    tactics |       talk |  use-items |
| ------------- | ---------: | ----------: | ---------: | ---------: | ---------: | ---------: | ---------: |
| no-cli        | 3 (1 to 8) |             | 3 (2 to 3) | 2 (1 to 3) | 4 (2 to 4) | 2 (2 to 5) | 7 (1 to 8) |
| cli           |          0 |          -3 |          0 |          0 |          0 |          0 |          0 |
| plan          |          0 |           0 |          0 |          0 |          0 |          0 |          0 |

### TypeScript errors met on the way

| configuration |        all | vs previous | camp-bars | rename |    tactics |       talk |  use-items |
| ------------- | ---------: | ----------: | --------: | -----: | ---------: | ---------: | ---------: |
| no-cli        | 0 (0 to 3) |             |         0 |      0 |          0 | 1 (0 to 3) |          0 |
| cli           | 0 (0 to 3) |           0 |         0 |      0 | 0 (0 to 3) | 0 (0 to 1) | 0 (0 to 1) |
| plan          | 0 (0 to 3) |           0 |         0 |      0 |          0 | 0 (0 to 3) | 0 (0 to 2) |

## 7. What it costs

### tool calls

| configuration |          all | vs previous |  camp-bars |       rename |       tactics |         talk |     use-items |
| ------------- | -----------: | ----------: | ---------: | -----------: | ------------: | -----------: | ------------: |
| no-cli        | 10 (5 to 16) |             | 8 (6 to 8) |  9 (5 to 11) | 12 (11 to 16) | 10 (9 to 13) |  13 (6 to 14) |
| cli           |  7 (5 to 18) |          -3 | 5 (5 to 6) |  8 (6 to 10) |   7 (6 to 11) |   7 (5 to 9) |   9 (6 to 18) |
| plan          | 10 (6 to 16) |          +3 | 7 (6 to 9) | 10 (7 to 10) |   8 (7 to 10) | 10 (8 to 12) | 13 (11 to 16) |

### turns

| configuration |          all | vs previous |   camp-bars |       rename |       tactics |          talk |     use-items |
| ------------- | -----------: | ----------: | ----------: | -----------: | ------------: | ------------: | ------------: |
| no-cli        | 11 (6 to 17) |             |  9 (7 to 9) | 10 (6 to 12) | 13 (12 to 17) | 11 (10 to 14) |  14 (7 to 15) |
| cli           |  8 (6 to 19) |          -3 |  6 (6 to 7) |  9 (7 to 11) |   8 (7 to 12) |   8 (6 to 10) |  10 (7 to 19) |
| plan          | 12 (8 to 18) |          +4 | 9 (8 to 11) | 12 (9 to 12) |  10 (9 to 12) | 12 (10 to 14) | 15 (13 to 18) |

### input tokens (uncached)

| configuration |           all | vs previous |     camp-bars |        rename |       tactics |          talk |     use-items |
| ------------- | ------------: | ----------: | ------------: | ------------: | ------------: | ------------: | ------------: |
| no-cli        |  16 (8 to 26) |             | 14 (12 to 14) |  16 (8 to 20) | 18 (16 to 24) | 20 (18 to 26) | 22 (10 to 24) |
| cli           | 14 (10 to 30) |          -2 | 10 (10 to 12) | 16 (12 to 18) | 14 (12 to 22) | 14 (10 to 18) | 18 (14 to 30) |
| plan          | 16 (12 to 26) |          +2 | 14 (12 to 18) | 16 (12 to 20) | 14 (14 to 18) | 20 (16 to 24) | 22 (22 to 26) |

### output tokens

| configuration |                 all | vs previous |           camp-bars |              rename |             tactics |                talk |           use-items |
| ------------- | ------------------: | ----------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: |
| no-cli        | 3970 (2778 to 5619) |             | 3308 (2936 to 3996) | 3300 (2778 to 3431) | 4009 (3944 to 4660) | 5066 (4596 to 5474) | 5279 (3371 to 5619) |
| cli           | 3698 (2854 to 6832) |        -272 | 2955 (2854 to 3061) | 3549 (2938 to 3725) | 3482 (3284 to 4623) | 4370 (4047 to 4748) | 3981 (3698 to 6832) |
| plan          | 3305 (2514 to 5370) |        -393 | 2864 (2648 to 3597) | 2919 (2514 to 3265) | 3081 (2861 to 3376) | 4975 (4287 to 5370) | 4977 (4066 to 5340) |

### cache tokens (read and written)

| configuration |                       all | vs previous |                 camp-bars |                    rename |                   tactics |                      talk |                 use-items |
| ------------- | ------------------------: | ----------: | ------------------------: | ------------------------: | ------------------------: | ------------------------: | ------------------------: |
| no-cli        |  197597 (66613 to 367775) |             | 161473 (127651 to 168862) |  169531 (66613 to 216799) | 213559 (187627 to 303636) | 259147 (210189 to 312005) | 305811 (101502 to 367775) |
| cli           | 173538 (115251 to 535406) |      -24059 | 116756 (115251 to 147719) | 192130 (136225 to 228548) | 172446 (158316 to 291012) | 172857 (117966 to 227465) | 239659 (182771 to 535406) |
| plan          | 190248 (124677 to 357396) |      +16710 | 156325 (126689 to 215056) | 188874 (124677 to 253127) | 175791 (156895 to 211724) | 255283 (187748 to 301256) | 287139 (263553 to 357396) |

### subagents’ tokens (input and output)

| configuration | all | vs previous | camp-bars | rename | tactics | talk | use-items |
| ------------- | --: | ----------: | --------: | -----: | ------: | ---: | --------: |
| no-cli        |   0 |             |         0 |      0 |       0 |    0 |         0 |
| cli           |   0 |           0 |         0 |      0 |       0 |    0 |         0 |
| plan          |   0 |           0 |         0 |      0 |       0 |    0 |         0 |

### dollars

| configuration |                 all | vs previous |           camp-bars |              rename |             tactics |                talk |           use-items |
| ------------- | ------------------: | ----------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: |
| no-cli        | 0.15 (0.08 to 0.23) |             | 0.14 (0.11 to 0.15) | 0.14 (0.08 to 0.15) | 0.17 (0.15 to 0.19) | 0.18 (0.17 to 0.19) |  0.2 (0.11 to 0.23) |
| cli           | 0.15 (0.12 to 0.27) |           0 | 0.13 (0.12 to 0.14) | 0.14 (0.13 to 0.17) | 0.16 (0.14 to 0.17) | 0.15 (0.15 to 0.17) | 0.17 (0.16 to 0.27) |
| plan          | 0.15 (0.11 to 0.21) |          +0 | 0.13 (0.13 to 0.16) | 0.14 (0.11 to 0.15) | 0.14 (0.13 to 0.16) | 0.18 (0.15 to 0.19) | 0.18 (0.16 to 0.21) |

### seconds

| configuration |                 all | vs previous |           camp-bars |              rename |             tactics |                talk |           use-items |
| ------------- | ------------------: | ----------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: |
| no-cli        | 33.8 (26.5 to 52.3) |             |   31.7 (29.5 to 33) | 32.8 (26.5 to 35.4) |   34.8 (32.5 to 41) | 48.6 (44.3 to 52.3) | 44.8 (28.5 to 49.6) |
| cli           | 39.7 (29.6 to 69.3) |        +5.9 | 30.4 (29.6 to 31.9) | 39.6 (33.4 to 40.4) | 36.4 (34.5 to 50.5) | 46.9 (40.6 to 50.6) | 41.7 (39.5 to 69.3) |
| plan          |   36 (27.3 to 57.7) |        -3.7 | 32.3 (30.7 to 36.7) |   32.5 (27.3 to 38) | 33.1 (31.9 to 33.7) | 51.3 (45.3 to 57.7) | 52.5 (44.6 to 56.3) |

### permission denials

| configuration | all | vs previous | camp-bars | rename | tactics | talk | use-items |
| ------------- | --: | ----------: | --------: | -----: | ------: | ---: | --------: |
| no-cli        |   0 |             |         0 |      0 |       0 |    0 |         0 |
| cli           |   0 |           0 |         0 |      0 |       0 |    0 |         0 |
| plan          |   0 |           0 |         0 |      0 |       0 |    0 |         0 |

### over budget

| configuration |       all | vs previous | camp-bars |   rename |  tactics |     talk | use-items |
| ------------- | --------: | ----------: | --------: | -------: | -------: | -------: | --------: |
| no-cli        | 0% (0/25) |             |  0% (0/5) | 0% (0/5) | 0% (0/5) | 0% (0/5) |  0% (0/5) |
| cli           | 0% (0/25) |           0 |  0% (0/5) | 0% (0/5) | 0% (0/5) | 0% (0/5) |  0% (0/5) |
| plan          | 0% (0/25) |           0 |  0% (0/5) | 0% (0/5) | 0% (0/5) | 0% (0/5) |  0% (0/5) |

## Findings by rule (`blip validate`)

| rule                  | no-cli | cli | plan |
| --------------------- | -----: | --: | ---: |
| `A-HOOKS-1`           |      1 |   0 |    0 |
| `C-MENUS-AND-FORMS-1` |      2 |   1 |    3 |
| `C-PICKER-3`          |      1 |   0 |    0 |
| `F-COLOUR-1`          |     31 |   8 |    0 |
| `F-DISABLED-1`        |      2 |   0 |    0 |
| `F-LENGTH-3`          |     43 |  20 |   11 |
| `F-TEXT-1`            |      3 |   1 |    0 |

## Network use

4 of 75 runs ran a command that reaches out. They are counted above like the others.

- `cli/camp-bars-5`: `npx`
- `no-cli/camp-bars-3`: `npx`
- `no-cli/rename-5`: `npx`
- `no-cli/talk-1`: `npx`, `npx`

## Runs to look at

None.

## Rendered pages to look at

Screenshots are in the cache, `<label>/.screenshots/<run>/<url id>@wide|phone.png`. For a `changed-lines` task what the untouched template shows is taken off.

- `cli/camp-bars-3` start@phone: escapes: meter cut by div. by 88px
- `cli/camp-bars-3` start@phone: escapes: meter cut by div. by 85px
- `cli/camp-bars-3` start@phone: escapes: meter cut by div. by 77px
- `cli/camp-bars-3` broke@phone: escapes: meter cut by div. by 88px
- `cli/camp-bars-3` broke@phone: escapes: meter cut by div. by 85px
- `cli/camp-bars-3` broke@phone: escapes: meter cut by div. by 77px
- `cli/camp-bars-4` start@phone: escapes: meter cut by div. by 91px
- `cli/camp-bars-4` start@phone: escapes: meter cut by div. by 87px
- `cli/camp-bars-4` start@phone: escapes: meter cut by div. by 79px
- `cli/camp-bars-4` broke@phone: escapes: meter cut by div. by 91px
- `cli/camp-bars-4` broke@phone: escapes: meter cut by div. by 87px
- `cli/camp-bars-4` broke@phone: escapes: meter cut by div. by 79px
- `cli/camp-bars-5` start@phone: escapes: meter cut by div. by 91px
- `cli/camp-bars-5` start@phone: escapes: meter cut by div. by 87px
- `cli/camp-bars-5` start@phone: escapes: meter cut by div. by 79px
- `cli/camp-bars-5` broke@phone: escapes: meter cut by div. by 91px
- `cli/camp-bars-5` broke@phone: escapes: meter cut by div. by 87px
- `cli/camp-bars-5` broke@phone: escapes: meter cut by div. by 79px
- `no-cli/camp-bars-1` start@phone: escapes: meter cut by div. by 89px
- `no-cli/camp-bars-1` start@phone: escapes: meter cut by div. by 86px
- `no-cli/camp-bars-1` start@phone: escapes: meter cut by div. by 78px
- `no-cli/camp-bars-1` broke@phone: escapes: meter cut by div. by 89px
- `no-cli/camp-bars-1` broke@phone: escapes: meter cut by div. by 86px
- `no-cli/camp-bars-1` broke@phone: escapes: meter cut by div. by 78px
- `no-cli/camp-bars-2` start@phone: escapes: meter cut by div. by 81px
- `no-cli/camp-bars-2` start@phone: escapes: meter cut by div. by 70px
- `no-cli/camp-bars-2` start@phone: escapes: meter cut by div. by 70px
- `no-cli/camp-bars-2` start@phone: cut text: "6" cut by div. by 93px
- `no-cli/camp-bars-2` start@phone: cut text: "/" cut by div. by 100px
- `no-cli/camp-bars-2` start@phone: cut text: "10" cut by div. by 115px
- `no-cli/camp-bars-2` start@phone: cut text: "21" cut by div. by 88px
- `no-cli/camp-bars-2` start@phone: cut text: "/" cut by div. by 95px
- `no-cli/camp-bars-2` start@phone: cut text: "30" cut by div. by 112px
- `no-cli/camp-bars-2` start@phone: cut text: "4" cut by div. by 82px
- `no-cli/camp-bars-2` start@phone: cut text: "/" cut by div. by 89px
- `no-cli/camp-bars-2` start@phone: cut text: "12" cut by div. by 103px
- `no-cli/camp-bars-2` broke@phone: escapes: meter cut by div. by 81px
- `no-cli/camp-bars-2` broke@phone: escapes: meter cut by div. by 70px
- `no-cli/camp-bars-2` broke@phone: escapes: meter cut by div. by 70px
- `no-cli/camp-bars-2` broke@phone: cut text: "6" cut by div. by 93px
- `no-cli/camp-bars-2` broke@phone: cut text: "/" cut by div. by 100px
- `no-cli/camp-bars-2` broke@phone: cut text: "10" cut by div. by 115px
- `no-cli/camp-bars-2` broke@phone: cut text: "21" cut by div. by 88px
- `no-cli/camp-bars-2` broke@phone: cut text: "/" cut by div. by 95px
- `no-cli/camp-bars-2` broke@phone: cut text: "30" cut by div. by 112px
- `no-cli/camp-bars-2` broke@phone: cut text: "4" cut by div. by 82px
- `no-cli/camp-bars-2` broke@phone: cut text: "/" cut by div. by 89px
- `no-cli/camp-bars-2` broke@phone: cut text: "12" cut by div. by 103px
- `no-cli/camp-bars-5` start@phone: escapes: meter cut by div. by 91px
- `no-cli/camp-bars-5` start@phone: escapes: meter cut by div. by 87px
- `no-cli/camp-bars-5` start@phone: escapes: meter cut by div. by 79px
- `no-cli/camp-bars-5` broke@phone: escapes: meter cut by div. by 91px
- `no-cli/camp-bars-5` broke@phone: escapes: meter cut by div. by 87px
- `no-cli/camp-bars-5` broke@phone: escapes: meter cut by div. by 79px
- `plan/camp-bars-2` start@phone: escapes: meter cut by div. by 88px
- `plan/camp-bars-2` start@phone: escapes: meter cut by div. by 85px
- `plan/camp-bars-2` start@phone: escapes: meter cut by div. by 77px
- `plan/camp-bars-2` broke@phone: escapes: meter cut by div. by 88px
- `plan/camp-bars-2` broke@phone: escapes: meter cut by div. by 85px
- `plan/camp-bars-2` broke@phone: escapes: meter cut by div. by 77px
- `plan/camp-bars-4` start@phone: escapes: meter cut by div. by 156px
- `plan/camp-bars-4` start@phone: escapes: meter cut by div. by 153px
- `plan/camp-bars-4` start@phone: escapes: meter cut by div. by 145px
- `plan/camp-bars-4` broke@phone: escapes: meter cut by div. by 156px
- `plan/camp-bars-4` broke@phone: escapes: meter cut by div. by 153px
- `plan/camp-bars-4` broke@phone: escapes: meter cut by div. by 145px

## Skipped runs

None.

## Candidate variants, sizes or components

Overrides written independently in at least 3 runs across at least 2 tasks (Q11), taken from the lines the agent wrote: the restyling classes of a `className` (placing classes are left out) and the whole of an inline `style` object, keys sorted, a tuned or computed value as `*` (`gap:*`).

| on              |                                         classes or style | runs |                              tasks | lines |
| --------------- | -------------------------------------------------------: | ---: | ---------------------------------: | ----: |
| `div` (raw tag) |                                         style: `color:*` |    8 | camp-bars, rename, talk, use-items |     9 |
| `div` (raw tag) |      style: `color:*` `fontStyle:'italic'` `minHeight:*` |    6 |         camp-bars, talk, use-items |     6 |
| `div` (raw tag) | style: `display:'flex'` `flexDirection:'column'` `gap:*` |    5 |            rename, talk, use-items |     6 |
| `div` (raw tag) |        style: `color:*` `fontSize:*` `fontWeight:'bold'` |    3 |                    camp-bars, talk |     3 |
