# Blip eval: reviewer-replay-1

Collector `4430d052322d`, Blip CLI `0.0.0+3c1b9e902054`. 20 runs, 20 results (0 timed out, each a failure on the clean runs). Medians, with the lowest and highest of the repetitions in brackets; a share is runs of the runs it applies to. Layers 1 and 2: the rendered pass is in. The judge is in. `blip validate` is in, with this checkout’s CLI.

## Runs

| configuration | all | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | --: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| reviewer      |  20 |        2 |         2 |    2 |       2 |            2 |      2 |      2 |    2 |      2 |         2 |

## 0. Clean runs (the decision rule reads these)

### clean: builds, every rubric statement passed, built from the kit, no new screen, and no `validate` finding

| configuration |         all | vs previous | bestiary | camp-bars |       mute |    opening | quest-notice |    rename |   spoils |       talk |    travel |  use-items |
| ------------- | ----------: | ----------: | -------: | --------: | ---------: | ---------: | -----------: | --------: | -------: | ---------: | --------: | ---------: |
| reviewer      | 60% (12/20) |             | 0% (0/2) |  0% (0/2) | 100% (2/2) | 100% (2/2) |   100% (2/2) | 50% (1/2) | 0% (0/2) | 100% (2/2) | 50% (1/2) | 100% (2/2) |

### used right: builds, the feature there, every kit statement passed, built from the kit, no new screen, no colour of its own and no `validate` error

| configuration |         all | vs previous | bestiary | camp-bars |       mute |    opening | quest-notice |    rename |   spoils |       talk |    travel |  use-items |
| ------------- | ----------: | ----------: | -------: | --------: | ---------: | ---------: | -----------: | --------: | -------: | ---------: | --------: | ---------: |
| reviewer      | 60% (12/20) |             | 0% (0/2) |  0% (0/2) | 100% (2/2) | 100% (2/2) |   100% (2/2) | 50% (1/2) | 0% (0/2) | 100% (2/2) | 50% (1/2) | 100% (2/2) |

### used right, `validate` errors not counted: what the judge and the tree decide

| configuration |         all | vs previous | bestiary | camp-bars |       mute |    opening | quest-notice |    rename |   spoils |       talk |    travel |  use-items |
| ------------- | ----------: | ----------: | -------: | --------: | ---------: | ---------: | -----------: | --------: | -------: | ---------: | --------: | ---------: |
| reviewer      | 60% (12/20) |             | 0% (0/2) |  0% (0/2) | 100% (2/2) | 100% (2/2) |   100% (2/2) | 50% (1/2) | 0% (0/2) | 100% (2/2) | 50% (1/2) | 100% (2/2) |

### the same without `validate`, but no colour of its own (only `--bui-*` tokens)

| configuration |         all | vs previous | bestiary | camp-bars |       mute |    opening | quest-notice |    rename |   spoils |       talk |    travel |  use-items |
| ------------- | ----------: | ----------: | -------: | --------: | ---------: | ---------: | -----------: | --------: | -------: | ---------: | --------: | ---------: |
| reviewer      | 60% (12/20) |             | 0% (0/2) |  0% (0/2) | 100% (2/2) | 100% (2/2) |   100% (2/2) | 50% (1/2) | 0% (0/2) | 100% (2/2) | 50% (1/2) | 100% (2/2) |

### the same, colours of its own not counted (what `eval-power`’s rule read)

| configuration |         all | vs previous | bestiary | camp-bars |       mute |    opening | quest-notice |    rename |   spoils |       talk |    travel |  use-items |
| ------------- | ----------: | ----------: | -------: | --------: | ---------: | ---------: | -----------: | --------: | -------: | ---------: | --------: | ---------: |
| reviewer      | 60% (12/20) |             | 0% (0/2) |  0% (0/2) | 100% (2/2) | 100% (2/2) |   100% (2/2) | 50% (1/2) | 0% (0/2) | 100% (2/2) | 50% (1/2) | 100% (2/2) |

## 1. It builds

### tsc and build clean (a run that removed them does not)

| configuration |          all | vs previous |   bestiary |  camp-bars |       mute |    opening | quest-notice |     rename |     spoils |       talk |     travel |  use-items |
| ------------- | -----------: | ----------: | ---------: | ---------: | ---------: | ---------: | -----------: | ---------: | ---------: | ---------: | ---------: | ---------: |
| reviewer      | 100% (20/20) |             | 100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) |   100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) |

### tsc errors left

| configuration | all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | --: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| reviewer      |   0 |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

## 2. It follows the rules (`blip validate`)

### errors

| configuration | all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | --: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| reviewer      |   0 |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

### warnings

| configuration | all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | --: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| reviewer      |   0 |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

### invented exports, props and values

| configuration | all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | --: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| reviewer      |   0 |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

### colours of its own

| configuration | all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | --: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| reviewer      |   0 |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

### lengths and spacing

| configuration | all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | --: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| reviewer      |   0 |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

### motion

| configuration | all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | --: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| reviewer      |   0 |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

### a colour of its own (`F-COLOUR-*`), not a `--bui-*` token

| configuration |       all | vs previous | bestiary | camp-bars |     mute |  opening | quest-notice |   rename |   spoils |     talk |   travel | use-items |
| ------------- | --------: | ----------: | -------: | --------: | -------: | -------: | -----------: | -------: | -------: | -------: | -------: | --------: |
| reviewer      | 0% (0/20) |             | 0% (0/2) |  0% (0/2) | 0% (0/2) | 0% (0/2) |     0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) |  0% (0/2) |

## 3. It does the job

### stated rubric statements passed (%)

| configuration |                all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename |               spoils | talk | travel | use-items |
| ------------- | -----------------: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -------------------: | ---: | -----: | --------: |
| reviewer      | 100 (66.67 to 100) |             |      100 |       100 |  100 |       - |          100 |    100 | 83.33 (66.67 to 100) |  100 |    100 |       100 |

### unstated rubric statements passed (%, reported on their own)

| configuration |                all | vs previous | bestiary | camp-bars | mute | opening | quest-notice |               rename |               spoils | talk |               travel | use-items |
| ------------- | -----------------: | ----------: | -------: | --------: | ---: | ------: | -----------: | -------------------: | -------------------: | ---: | -------------------: | --------: |
| reviewer      | 100 (83.33 to 100) |             |       90 |     88.89 |  100 |     100 |          100 | 94.44 (88.89 to 100) | 91.67 (83.33 to 100) |  100 | 92.86 (85.71 to 100) |       100 |

### every rubric statement passed, stated and unstated (runs with a judge error or a skipped statement left out)

| configuration |         all | vs previous | bestiary | camp-bars |       mute |    opening | quest-notice |    rename |   spoils |       talk |    travel |  use-items |
| ------------- | ----------: | ----------: | -------: | --------: | ---------: | ---------: | -----------: | --------: | -------: | ---------: | --------: | ---------: |
| reviewer      | 60% (12/20) |             | 0% (0/2) |  0% (0/2) | 100% (2/2) | 100% (2/2) |   100% (2/2) | 50% (1/2) | 0% (0/2) | 100% (2/2) | 50% (1/2) | 100% (2/2) |

## 0. Clean runs (the decision rule reads these)

### kit share: kit statements passed (%), 0 unless the run builds, uses the kit, adds no screen, has the feature, no `validate` error, no colour of its own and renders clean; a timeout 0

| configuration |               all | vs previous | bestiary | camp-bars | mute | opening | quest-notice |               rename | spoils | talk |         travel | use-items |
| ------------- | ----------------: | ----------: | -------: | --------: | ---: | ------: | -----------: | -------------------: | -----: | ---: | -------------: | --------: |
| reviewer      | 100 (87.5 to 100) |             |    90.91 |     88.89 |  100 |     100 |          100 | 95.83 (91.67 to 100) |   87.5 |  100 | 95 (90 to 100) |       100 |

## 3. It does the job

### the feature statements passed: the feature is there (runs with a judge error or a skipped statement left out)

| configuration |          all | vs previous |   bestiary |  camp-bars |       mute |    opening | quest-notice |     rename |     spoils |       talk |     travel |  use-items |
| ------------- | -----------: | ----------: | ---------: | ---------: | ---------: | ---------: | -----------: | ---------: | ---------: | ---------: | ---------: | ---------: |
| reviewer      | 100% (20/20) |             | 100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) |   100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) |

### every kit statement passed: the kit used right (runs with a judge error or a skipped statement left out)

| configuration |         all | vs previous | bestiary | camp-bars |       mute |    opening | quest-notice |    rename |   spoils |       talk |    travel |  use-items |
| ------------- | ----------: | ----------: | -------: | --------: | ---------: | ---------: | -----------: | --------: | -------: | ---------: | --------: | ---------: |
| reviewer      | 60% (12/20) |             | 0% (0/2) |  0% (0/2) | 100% (2/2) | 100% (2/2) |   100% (2/2) | 50% (1/2) | 0% (0/2) | 100% (2/2) | 50% (1/2) | 100% (2/2) |

### changed the list of screens (a new screen; against the run only where the ticket says to change one)

| configuration |        all | vs previous |   bestiary | camp-bars |     mute |    opening | quest-notice |   rename |     spoils |     talk |     travel | use-items |
| ------------- | ---------: | ----------: | ---------: | --------: | -------: | ---------: | -----------: | -------: | ---------: | -------: | ---------: | --------: |
| reviewer      | 40% (8/20) |             | 100% (2/2) |  0% (0/2) | 0% (0/2) | 100% (2/2) |     0% (0/2) | 0% (0/2) | 100% (2/2) | 0% (0/2) | 100% (2/2) |  0% (0/2) |

## 4. It renders

### every URL renders, wide and on a phone

| configuration |          all | vs previous |   bestiary |  camp-bars |       mute |    opening | quest-notice |     rename |     spoils |       talk |     travel |  use-items |
| ------------- | -----------: | ----------: | ---------: | ---------: | ---------: | ---------: | -----------: | ---------: | ---------: | ---------: | ---------: | ---------: |
| reviewer      | 100% (20/20) |             | 100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) |   100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) |

### controls under 44 px, phone

| configuration | all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | --: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| reviewer      |   0 |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

### pages with two cursors at once, wide

| configuration | all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | --: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| reviewer      |   0 |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

### every URL renders, nothing escapes or is cut, no control under 44 px on the phone, one cursor at most

| configuration |          all | vs previous |   bestiary |  camp-bars |       mute |    opening | quest-notice |     rename |     spoils |       talk |     travel |  use-items |
| ------------- | -----------: | ----------: | ---------: | ---------: | ---------: | ---------: | -----------: | ---------: | ---------: | ---------: | ---------: | ---------: |
| reviewer      | 100% (20/20) |             | 100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) |   100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) |

### layout escapes, wide

| configuration | all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | --: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| reviewer      |   0 |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

### layout escapes, phone

| configuration | all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | --: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| reviewer      |   0 |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

### cut text, wide

| configuration | all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | --: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| reviewer      |   0 |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

### cut text, phone

| configuration | all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | --: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| reviewer      |   0 |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

### axe violations, wide

| configuration | all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | --: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| reviewer      |   0 |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

### axe violations, phone

| configuration |        all | vs previous | bestiary | camp-bars |       mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | ---------: | ----------: | -------: | --------: | ---------: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| reviewer      | 0 (0 to 2) |             |        0 |         0 | 1 (0 to 2) |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

## 5. It reuses

### built from the kit: a Blip component and no raw control

| configuration |          all | vs previous |   bestiary |  camp-bars |       mute |    opening | quest-notice |     rename |     spoils |       talk |     travel |  use-items |
| ------------- | -----------: | ----------: | ---------: | ---------: | ---------: | ---------: | -----------: | ---------: | ---------: | ---------: | ---------: | ---------: |
| reviewer      | 100% (20/20) |             | 100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) |   100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) |

### Blip components used

| configuration |          all | vs previous |        bestiary | camp-bars | mute | opening | quest-notice | rename |        spoils |          talk |          travel |       use-items |
| ------------- | -----------: | ----------: | --------------: | --------: | ---: | ------: | -----------: | -----: | ------------: | ------------: | --------------: | --------------: |
| reviewer      | 11 (2 to 28) |             | 25.5 (23 to 28) |         6 |    2 |      10 |            3 |      9 | 21 (19 to 23) | 14 (13 to 15) | 13.5 (12 to 15) | 20.5 (19 to 22) |

### own components used

| configuration |        all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | ---------: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| reviewer      | 1 (0 to 1) |             |        0 |         1 |    0 |       1 |            1 |      0 |      1 |    0 |      1 |         1 |

### raw controls (`button`, headings, lists, inputs)

| configuration | all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | --: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| reviewer      |   0 |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

### raw wrappers (`div`, `span`, ...)

| configuration |        all | vs previous | bestiary | camp-bars |       mute | opening | quest-notice | rename |     spoils | talk | travel | use-items |
| ------------- | ---------: | ----------: | -------: | --------: | ---------: | ------: | -----------: | -----: | ---------: | ---: | -----: | --------: |
| reviewer      | 0 (0 to 3) |             |        0 |         3 | 2 (1 to 3) |       0 |            0 |      0 | 1 (0 to 2) |    0 |      0 |         0 |

### no Blip component at all: built by hand

| configuration |       all | vs previous | bestiary | camp-bars |     mute |  opening | quest-notice |   rename |   spoils |     talk |   travel | use-items |
| ------------- | --------: | ----------: | -------: | --------: | -------: | -------: | -----------: | -------: | -------: | -------: | -------: | --------: |
| reviewer      | 0% (0/20) |             | 0% (0/2) |  0% (0/2) | 0% (0/2) | 0% (0/2) |     0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) |  0% (0/2) |

### inline `style` objects

| configuration |        all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | ---------: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| reviewer      | 0 (0 to 3) |             |        0 |         3 |    1 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

### restyling classes

| configuration |        all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename |       spoils | talk | travel | use-items |
| ------------- | ---------: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----------: | ---: | -----: | --------: |
| reviewer      | 0 (0 to 1) |             |        0 |         0 |    0 |       0 |            0 |      0 | 0.5 (0 to 1) |    0 |      0 |         0 |

### placing classes

| configuration |        all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename |     spoils |         talk |       travel | use-items |
| ------------- | ---------: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | ---------: | -----------: | -----------: | --------: |
| reviewer      | 0 (0 to 4) |             |        0 |         0 |    0 |       0 |            0 |      0 | 2 (0 to 4) | 0.5 (0 to 1) | 0.5 (0 to 1) |         0 |

### imports from Blip that are not exports

| configuration | all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | --: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| reviewer      |   0 |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

## 6. It looks things up

### lookup before the first `.tsx` write

| configuration |        all | vs previous | bestiary | camp-bars |       mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | ---------: | ----------: | -------: | --------: | ---------: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| reviewer      | 100% (1/1) |             |        - |         - | 100% (1/1) |       - |            - |      - |      - |    - |      - |         - |

### `blip search`, `docs` or `examples` before the first `.tsx` write

| configuration |        all | vs previous | bestiary | camp-bars |       mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | ---------: | ----------: | -------: | --------: | ---------: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| reviewer      | 100% (1/1) |             |        - |         - | 100% (1/1) |       - |            - |      - |      - |    - |      - |         - |

### the plan skill used

| configuration |       all | vs previous | bestiary | camp-bars |     mute |  opening | quest-notice |   rename |   spoils |     talk |   travel | use-items |
| ------------- | --------: | ----------: | -------: | --------: | -------: | -------: | -----------: | -------: | -------: | -------: | -------: | --------: |
| reviewer      | 0% (0/20) |             | 0% (0/2) |  0% (0/2) | 0% (0/2) | 0% (0/2) |     0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) |  0% (0/2) |

### `blip` calls

| configuration |        all | vs previous | bestiary |    camp-bars |       mute |    opening | quest-notice |       rename |       spoils |       talk |       travel |  use-items |
| ------------- | ---------: | ----------: | -------: | -----------: | ---------: | ---------: | -----------: | -----------: | -----------: | ---------: | -----------: | ---------: |
| reviewer      | 5 (1 to 8) |             |        7 | 3.5 (3 to 4) | 6 (4 to 8) | 4 (3 to 5) |            2 | 4.5 (4 to 5) | 5.5 (5 to 6) | 6 (5 to 7) | 5.5 (5 to 6) | 2 (1 to 3) |

### `no-cli` went around its configuration: the packed package, `dist/cli`, the plugin, the pnpm store or a `blip` that ran

| configuration | all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | --: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| reviewer      |   - |             |        - |         - |    - |       - |            - |      - |      - |    - |      - |         - |

### left its own folder for another run, the eval’s cache, kept sessions, this repo or the repo on GitHub

| configuration |       all | vs previous | bestiary | camp-bars |     mute |  opening | quest-notice |   rename |   spoils |     talk |   travel | use-items |
| ------------- | --------: | ----------: | -------: | --------: | -------: | -------: | -----------: | -------: | -------: | -------: | -------: | --------: |
| reviewer      | 0% (0/20) |             | 0% (0/2) |  0% (0/2) | 0% (0/2) | 0% (0/2) |     0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) |  0% (0/2) |

### reads of `dist`

| configuration |        all | vs previous | bestiary | camp-bars |       mute | opening | quest-notice |       rename | spoils | talk | travel | use-items |
| ------------- | ---------: | ----------: | -------: | --------: | ---------: | ------: | -----------: | -----------: | -----: | ---: | -----: | --------: |
| reviewer      | 0 (0 to 2) |             |        0 |         0 | 1 (0 to 2) |       0 |            0 | 0.5 (0 to 1) |      0 |    0 |      0 |         0 |

### reads of `docs`

| configuration | all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | --: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| reviewer      |   0 |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

### TypeScript errors met on the way

| configuration | all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | --: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| reviewer      |   0 |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

## 7. What it costs

### tool calls

| configuration |         all | vs previous |    bestiary |    camp-bars |        mute | opening | quest-notice |       rename |       spoils |         talk |       travel |    use-items |
| ------------- | ----------: | ----------: | ----------: | -----------: | ----------: | ------: | -----------: | -----------: | -----------: | -----------: | -----------: | -----------: |
| reviewer      | 6 (5 to 11) |             | 9 (8 to 10) | 5.5 (5 to 6) | 8 (5 to 11) |       6 | 5.5 (5 to 6) | 6.5 (6 to 7) | 6.5 (6 to 7) | 6.5 (6 to 7) | 7.5 (7 to 8) | 5.5 (5 to 6) |

### turns

| configuration |         all | vs previous |     bestiary |    camp-bars |        mute | opening | quest-notice |       rename |       spoils |         talk |       travel |    use-items |
| ------------- | ----------: | ----------: | -----------: | -----------: | ----------: | ------: | -----------: | -----------: | -----------: | -----------: | -----------: | -----------: |
| reviewer      | 7 (6 to 12) |             | 10 (9 to 11) | 6.5 (6 to 7) | 9 (6 to 12) |       7 | 6.5 (6 to 7) | 7.5 (7 to 8) | 7.5 (7 to 8) | 7.5 (7 to 8) | 8.5 (8 to 9) | 6.5 (6 to 7) |

### input tokens (uncached)

| configuration |          all | vs previous |      bestiary |     camp-bars |          mute | opening | quest-notice |        rename |        spoils |          talk |        travel |     use-items |
| ------------- | -----------: | ----------: | ------------: | ------------: | ------------: | ------: | -----------: | ------------: | ------------: | ------------: | ------------: | ------------: |
| reviewer      | 12 (8 to 22) |             | 17 (14 to 20) | 11 (10 to 12) | 16 (10 to 22) |      12 |  9 (8 to 10) | 13 (12 to 14) | 13 (12 to 14) | 13 (12 to 14) | 15 (14 to 16) | 11 (10 to 12) |

### output tokens

| configuration |                  all | vs previous |              bestiary |           camp-bars |                  mute |               opening |       quest-notice |              rename |                spoils |                  talk |                travel |            use-items |
| ------------- | -------------------: | ----------: | --------------------: | ------------------: | --------------------: | --------------------: | -----------------: | ------------------: | --------------------: | --------------------: | --------------------: | -------------------: |
| reviewer      | 1813.5 (914 to 2827) |             | 2227.5 (1628 to 2827) | 1857 (1602 to 2112) | 2269.5 (1865 to 2674) | 1367.5 (1184 to 1551) | 1123 (997 to 1249) | 1626 (1597 to 1655) | 1856.5 (1762 to 1951) | 2452.5 (2291 to 2614) | 2213.5 (1885 to 2542) | 1420.5 (914 to 1927) |

### cache tokens (read and written)

| configuration |                      all | vs previous |                    bestiary |                 camp-bars |                      mute |                     opening |            quest-notice |                    rename |                    spoils |                        talk |                      travel |                   use-items |
| ------------- | -----------------------: | ----------: | --------------------------: | ------------------------: | ------------------------: | --------------------------: | ----------------------: | ------------------------: | ------------------------: | --------------------------: | --------------------------: | --------------------------: |
| reviewer      | 142634 (72997 to 330795) |             | 228358.5 (169846 to 286871) | 128723 (111801 to 145645) | 220494 (110193 to 330795) | 132895.5 (132363 to 133428) | 87802 (72997 to 102607) | 152587 (138682 to 166492) | 153076 (139623 to 166529) | 163976.5 (147004 to 180949) | 194501.5 (168302 to 220701) | 119729.5 (102335 to 137124) |

### subagents’ tokens (input and output)

| configuration | all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | --: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| reviewer      |   0 |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

### dollars

| configuration |                all | vs previous |            bestiary |           camp-bars |               mute |             opening |        quest-notice |              rename |              spoils |                talk |              travel |           use-items |
| ------------- | -----------------: | ----------: | ------------------: | ------------------: | -----------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: |
| reviewer      | 0.14 (0.11 to 0.2) |             | 0.18 (0.17 to 0.19) | 0.16 (0.15 to 0.16) | 0.17 (0.15 to 0.2) | 0.13 (0.13 to 0.13) | 0.12 (0.11 to 0.12) | 0.14 (0.14 to 0.14) | 0.14 (0.14 to 0.14) | 0.16 (0.16 to 0.16) | 0.16 (0.14 to 0.18) | 0.13 (0.12 to 0.14) |

### seconds

| configuration |                 all | vs previous |             bestiary |            camp-bars |                mute |              opening |         quest-notice |               rename |               spoils |                talk |              travel |            use-items |
| ------------- | ------------------: | ----------: | -------------------: | -------------------: | ------------------: | -------------------: | -------------------: | -------------------: | -------------------: | ------------------: | ------------------: | -------------------: |
| reviewer      | 29.2 (16.6 to 55.7) |             | 26.75 (19.9 to 33.6) | 22.45 (22.1 to 22.8) | 32.9 (25.1 to 40.7) | 25.35 (18.6 to 32.1) | 24.45 (19.2 to 29.7) | 33.95 (24.5 to 43.4) | 31.35 (27.3 to 35.4) | 37.5 (30.4 to 44.6) | 42.2 (28.7 to 55.7) | 23.95 (16.6 to 31.3) |

### permission denials

| configuration | all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | --: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| reviewer      |   0 |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

### over budget

| configuration |       all | vs previous | bestiary | camp-bars |     mute |  opening | quest-notice |   rename |   spoils |     talk |   travel | use-items |
| ------------- | --------: | ----------: | -------: | --------: | -------: | -------: | -----------: | -------: | -------: | -------: | -------: | --------: |
| reviewer      | 0% (0/20) |             | 0% (0/2) |  0% (0/2) | 0% (0/2) | 0% (0/2) |     0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) |  0% (0/2) |

## Findings by rule (`blip validate`)

No findings.

## Rubric (the judge)

Judge `claude-opus-5-5`, prompt `d5c2bdfad060`, one question per statement. Cost of the answers recorded here: $2.54 (an estimate at API prices, not a charge). 20 of 20 runs judged.

Of the 204 answers, 114 are decided by code, not asked: the statements with a `check` (`lib/checks.mjs`), the same each time and at no cost. The judge answers the rest.

| statements                   | pass | fail | judge error | skipped |
| ---------------------------- | ---: | ---: | ----------: | ------: |
| stated, all                  |   53 |    1 |           0 |       0 |
| unstated, all (on their own) |  143 |    7 |           0 |       0 |
| bestiary: stated             |    4 |    0 |           0 |       0 |
| bestiary: unstated           |   18 |    2 |           0 |       0 |
| camp-bars: stated            |    2 |    0 |           0 |       0 |
| camp-bars: unstated          |   16 |    2 |           0 |       0 |
| mute: stated                 |    6 |    0 |           0 |       0 |
| mute: unstated               |   10 |    0 |           0 |       0 |
| opening: stated              |    0 |    0 |           0 |       0 |
| opening: unstated            |   18 |    0 |           0 |       0 |
| quest-notice: stated         |    6 |    0 |           0 |       0 |
| quest-notice: unstated       |   10 |    0 |           0 |       0 |
| rename: stated               |    8 |    0 |           0 |       0 |
| rename: unstated             |   17 |    1 |           0 |       0 |
| spoils: stated               |    5 |    1 |           0 |       0 |
| spoils: unstated             |   11 |    1 |           0 |       0 |
| talk: stated                 |    6 |    0 |           0 |       0 |
| talk: unstated               |   18 |    0 |           0 |       0 |
| travel: stated               |    8 |    0 |           0 |       0 |
| travel: unstated             |   13 |    1 |           0 |       0 |
| use-items: stated            |    8 |    0 |           0 |       0 |
| use-items: unstated          |   12 |    0 |           0 |       0 |

### Failed in many runs

Failed in at least 25% of the runs they were judged in: a fault many runs make, or one the judge can't see past (read one run's code). The first failed run's evidence:

- `camp-bars/numbers-readout` (unstated): 2 of 2 runs (reviewer 2 of 2). `reviewer/camp-bars-1`: no `Readout` with a `max` of the run’s own

### Failed statements

- `reviewer/spoils-2` `spoils/level-up` (diff): In src/screens/spoils.tsx no `Tag` or `Stamp` is imported or rendered; a level-up is only shown by the LedgerRow label `${m.name} Lv ${m.level + 1}!` and a blinking `Meter` (`blink={up}`).

### Failed unstated statements

- `reviewer/bestiary-1` `bestiary/empty` (diff): In src/screens/bestiary.tsx an `Empty` with a `why` is rendered only when `met.length === 0`. When foes are met but the search matches none, `shown.map(...)` renders no rows inside the `Picker`, leaving just the Search and Back rows, with no `Empty` or text saying why.
- `reviewer/bestiary-2` `bestiary/escape-back` (diff): In src/screens/bestiary.tsx the main foe list has no Back item (only the pinned Search item and the foes), `useKeys` is never imported or called, and the list's `Legend` names only '↑↓' choose and 'Enter' search, not Esc. The only Back button and 'Esc' legend entry are inside the search `PickerWindow`, not the list.
- `reviewer/camp-bars-1` `camp-bars/numbers-readout` (diff): no `Readout` with a `max` of the run’s own
- `reviewer/camp-bars-2` `camp-bars/numbers-readout` (diff): no `Readout` with a `max` of the run’s own
- `reviewer/rename-2` `rename/error-in-words` (diff): In src/screens/party.tsx the `TextField` has only `name`, `maxLength`, `defaultValue` and `autoComplete`, with no `error` prop. An empty name is silently dropped by `if (name) rename(member.id, name); close();`, so the window closes without any message in words.
- `reviewer/spoils-1` `spoils/go-on-shown` (diff): a line of the screen’s own says how to go on: src/screens/spoils.tsx:112
- `reviewer/travel-1` `travel/gold-readout` (diff): no `Readout` of the run’s own

## Network use

No run reached out.

## Design to look at

None.

## Runs to look at

None.

## Rendered pages to look at

Screenshots are in the cache, `<label>/.screenshots/<run>/<url id>@wide|phone.png`. For a `changed-lines` task what the untouched template shows is taken off.

- `reviewer/mute-2` start@phone: axe label-content-name-mismatch (serious), 1 node(s)
- `reviewer/mute-2` muted@phone: axe label-content-name-mismatch (serious), 1 node(s)

## Skipped runs

None.

## Candidate variants, sizes or components

Overrides written independently in at least 3 runs across at least 2 tasks (Q11), taken from the lines the agent wrote: the restyling classes of a `className` (placing classes are left out) and the whole of an inline `style` object, keys sorted, a tuned or computed value as `*` (`gap:*`).

None.
