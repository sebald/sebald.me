# Blip eval: reviewer-start

Collector `4430d052322d`, Blip CLI `0.0.0+3c1b9e902054`. 20 runs, 20 results (0 timed out, each a failure on the clean runs). Medians, with the lowest and highest of the repetitions in brackets; a share is runs of the runs it applies to. Layers 1 and 2: the rendered pass is in. The judge is in. `blip validate` is in, with this checkout’s CLI.

## Runs

| configuration | all | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | --: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| cli-hook      |  20 |        2 |         2 |    2 |       2 |            2 |      2 |      2 |    2 |      2 |         2 |

## 0. Clean runs (the decision rule reads these)

### clean: builds, every rubric statement passed, built from the kit, no new screen, and no `validate` finding

| configuration |        all | vs previous | bestiary | camp-bars |       mute |    opening | quest-notice |   rename |   spoils |     talk |   travel | use-items |
| ------------- | ---------: | ----------: | -------: | --------: | ---------: | ---------: | -----------: | -------: | -------: | -------: | -------: | --------: |
| cli-hook      | 35% (7/20) |             | 0% (0/2) |  0% (0/2) | 100% (2/2) | 100% (2/2) |   100% (2/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) | 50% (1/2) |

### used right: builds, the feature there, every kit statement passed, built from the kit, no new screen, no colour of its own and no `validate` error

| configuration |        all | vs previous | bestiary | camp-bars |       mute |    opening | quest-notice |   rename |   spoils |     talk |   travel | use-items |
| ------------- | ---------: | ----------: | -------: | --------: | ---------: | ---------: | -----------: | -------: | -------: | -------: | -------: | --------: |
| cli-hook      | 35% (7/20) |             | 0% (0/2) |  0% (0/2) | 100% (2/2) | 100% (2/2) |   100% (2/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) | 50% (1/2) |

### used right, `validate` errors not counted: what the judge and the tree decide

| configuration |        all | vs previous | bestiary | camp-bars |       mute |    opening | quest-notice |   rename |   spoils |     talk |   travel | use-items |
| ------------- | ---------: | ----------: | -------: | --------: | ---------: | ---------: | -----------: | -------: | -------: | -------: | -------: | --------: |
| cli-hook      | 35% (7/20) |             | 0% (0/2) |  0% (0/2) | 100% (2/2) | 100% (2/2) |   100% (2/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) | 50% (1/2) |

### the same without `validate`, but no colour of its own (only `--bui-*` tokens)

| configuration |        all | vs previous | bestiary | camp-bars |       mute |    opening | quest-notice |   rename |   spoils |     talk |   travel | use-items |
| ------------- | ---------: | ----------: | -------: | --------: | ---------: | ---------: | -----------: | -------: | -------: | -------: | -------: | --------: |
| cli-hook      | 35% (7/20) |             | 0% (0/2) |  0% (0/2) | 100% (2/2) | 100% (2/2) |   100% (2/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) | 50% (1/2) |

### the same, colours of its own not counted (what `eval-power`’s rule read)

| configuration |        all | vs previous | bestiary | camp-bars |       mute |    opening | quest-notice |   rename |   spoils |     talk |   travel | use-items |
| ------------- | ---------: | ----------: | -------: | --------: | ---------: | ---------: | -----------: | -------: | -------: | -------: | -------: | --------: |
| cli-hook      | 35% (7/20) |             | 0% (0/2) |  0% (0/2) | 100% (2/2) | 100% (2/2) |   100% (2/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) | 50% (1/2) |

## 1. It builds

### tsc and build clean (a run that removed them does not)

| configuration |          all | vs previous |   bestiary |  camp-bars |       mute |    opening | quest-notice |     rename |     spoils |       talk |     travel |  use-items |
| ------------- | -----------: | ----------: | ---------: | ---------: | ---------: | ---------: | -----------: | ---------: | ---------: | ---------: | ---------: | ---------: |
| cli-hook      | 100% (20/20) |             | 100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) |   100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) |

### tsc errors left

| configuration | all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | --: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| cli-hook      |   0 |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

## 2. It follows the rules (`blip validate`)

### errors

| configuration | all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | --: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| cli-hook      |   0 |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

### warnings

| configuration |        all | vs previous | bestiary |    camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | ---------: | ----------: | -------: | -----------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| cli-hook      | 0 (0 to 3) |             |        0 | 1.5 (0 to 3) |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

### invented exports, props and values

| configuration | all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | --: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| cli-hook      |   0 |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

### colours of its own

| configuration | all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | --: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| cli-hook      |   0 |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

### lengths and spacing

| configuration |        all | vs previous | bestiary |    camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | ---------: | ----------: | -------: | -----------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| cli-hook      | 0 (0 to 3) |             |        0 | 1.5 (0 to 3) |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

### motion

| configuration | all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | --: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| cli-hook      |   0 |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

### a colour of its own (`F-COLOUR-*`), not a `--bui-*` token

| configuration |       all | vs previous | bestiary | camp-bars |     mute |  opening | quest-notice |   rename |   spoils |     talk |   travel | use-items |
| ------------- | --------: | ----------: | -------: | --------: | -------: | -------: | -----------: | -------: | -------: | -------: | -------: | --------: |
| cli-hook      | 0% (0/20) |             | 0% (0/2) |  0% (0/2) | 0% (0/2) | 0% (0/2) |     0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) |  0% (0/2) |

## 3. It does the job

### stated rubric statements passed (%)

| configuration |             all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename |               spoils | talk |          travel | use-items |
| ------------- | --------------: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -------------------: | ---: | --------------: | --------: |
| cli-hook      | 100 (50 to 100) |             |      100 |       100 |  100 |       - |          100 |    100 | 83.33 (66.67 to 100) |  100 | 62.5 (50 to 75) |       100 |

### unstated rubric statements passed (%, reported on their own)

| configuration |                  all | vs previous | bestiary |              camp-bars | mute | opening | quest-notice | rename |               spoils |                   talk |               travel |            use-items |
| ------------- | -------------------: | ----------: | -------: | ---------------------: | ---: | ------: | -----------: | -----: | -------------------: | ---------------------: | -------------------: | -------------------: |
| cli-hook      | 88.89 (44.44 to 100) |             |       70 | 55.56 (44.44 to 66.67) |  100 |     100 |          100 |  88.89 | 83.33 (66.67 to 100) | 83.33 (77.78 to 88.89) | 85.71 (71.43 to 100) | 91.67 (83.33 to 100) |

### every rubric statement passed, stated and unstated (runs with a judge error or a skipped statement left out)

| configuration |        all | vs previous | bestiary | camp-bars |       mute |    opening | quest-notice |   rename |   spoils |     talk |   travel | use-items |
| ------------- | ---------: | ----------: | -------: | --------: | ---------: | ---------: | -----------: | -------: | -------: | -------: | -------: | --------: |
| cli-hook      | 35% (7/20) |             | 0% (0/2) |  0% (0/2) | 100% (2/2) | 100% (2/2) |   100% (2/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) | 50% (1/2) |

## 0. Clean runs (the decision rule reads these)

### kit share: kit statements passed (%), 0 unless the run builds, uses the kit, adds no screen, has the feature, no `validate` error, no colour of its own and renders clean; a timeout 0

| configuration |                  all | vs previous | bestiary |              camp-bars | mute | opening | quest-notice | rename |             spoils |                   talk |        travel |            use-items |
| ------------- | -------------------: | ----------: | -------: | ---------------------: | ---: | ------: | -----------: | -----: | -----------------: | ---------------------: | ------------: | -------------------: |
| cli-hook      | 90.45 (44.44 to 100) |             |    72.73 | 55.56 (44.44 to 66.67) |  100 |     100 |          100 |  91.67 | 81.25 (75 to 87.5) | 86.36 (81.82 to 90.91) | 75 (60 to 90) | 94.44 (88.89 to 100) |

## 3. It does the job

### the feature statements passed: the feature is there (runs with a judge error or a skipped statement left out)

| configuration |          all | vs previous |   bestiary |  camp-bars |       mute |    opening | quest-notice |     rename |     spoils |       talk |     travel |  use-items |
| ------------- | -----------: | ----------: | ---------: | ---------: | ---------: | ---------: | -----------: | ---------: | ---------: | ---------: | ---------: | ---------: |
| cli-hook      | 100% (20/20) |             | 100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) |   100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) |

### every kit statement passed: the kit used right (runs with a judge error or a skipped statement left out)

| configuration |        all | vs previous | bestiary | camp-bars |       mute |    opening | quest-notice |   rename |   spoils |     talk |   travel | use-items |
| ------------- | ---------: | ----------: | -------: | --------: | ---------: | ---------: | -----------: | -------: | -------: | -------: | -------: | --------: |
| cli-hook      | 35% (7/20) |             | 0% (0/2) |  0% (0/2) | 100% (2/2) | 100% (2/2) |   100% (2/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) | 50% (1/2) |

### changed the list of screens (a new screen; against the run only where the ticket says to change one)

| configuration |        all | vs previous |   bestiary | camp-bars |     mute |    opening | quest-notice |   rename |     spoils |     talk |     travel | use-items |
| ------------- | ---------: | ----------: | ---------: | --------: | -------: | ---------: | -----------: | -------: | ---------: | -------: | ---------: | --------: |
| cli-hook      | 40% (8/20) |             | 100% (2/2) |  0% (0/2) | 0% (0/2) | 100% (2/2) |     0% (0/2) | 0% (0/2) | 100% (2/2) | 0% (0/2) | 100% (2/2) |  0% (0/2) |

## 4. It renders

### every URL renders, wide and on a phone

| configuration |          all | vs previous |   bestiary |  camp-bars |       mute |    opening | quest-notice |     rename |     spoils |       talk |     travel |  use-items |
| ------------- | -----------: | ----------: | ---------: | ---------: | ---------: | ---------: | -----------: | ---------: | ---------: | ---------: | ---------: | ---------: |
| cli-hook      | 100% (20/20) |             | 100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) |   100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) |

### controls under 44 px, phone

| configuration | all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | --: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| cli-hook      |   0 |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

### pages with two cursors at once, wide

| configuration | all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | --: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| cli-hook      |   0 |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

### every URL renders, nothing escapes or is cut, no control under 44 px on the phone, one cursor at most

| configuration |          all | vs previous |   bestiary |  camp-bars |       mute |    opening | quest-notice |     rename |     spoils |       talk |     travel |  use-items |
| ------------- | -----------: | ----------: | ---------: | ---------: | ---------: | ---------: | -----------: | ---------: | ---------: | ---------: | ---------: | ---------: |
| cli-hook      | 100% (20/20) |             | 100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) |   100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) |

### layout escapes, wide

| configuration | all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | --: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| cli-hook      |   0 |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

### layout escapes, phone

| configuration | all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | --: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| cli-hook      |   0 |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

### cut text, wide

| configuration | all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | --: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| cli-hook      |   0 |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

### cut text, phone

| configuration | all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | --: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| cli-hook      |   0 |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

### axe violations, wide

| configuration | all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | --: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| cli-hook      |   0 |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

### axe violations, phone

| configuration |        all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | ---------: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| cli-hook      | 0 (0 to 2) |             |        0 |         0 |    2 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

## 5. It reuses

### built from the kit: a Blip component and no raw control

| configuration |          all | vs previous |   bestiary |  camp-bars |       mute |    opening | quest-notice |     rename |     spoils |       talk |     travel |  use-items |
| ------------- | -----------: | ----------: | ---------: | ---------: | ---------: | ---------: | -----------: | ---------: | ---------: | ---------: | ---------: | ---------: |
| cli-hook      | 100% (20/20) |             | 100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) |   100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) |

### Blip components used

| configuration |          all | vs previous |        bestiary |  camp-bars | mute | opening | quest-notice |        rename |        spoils | talk |        travel |     use-items |
| ------------- | -----------: | ----------: | --------------: | ---------: | ---: | ------: | -----------: | ------------: | ------------: | ---: | ------------: | ------------: |
| cli-hook      | 10 (2 to 27) |             | 24.5 (22 to 27) | 4 (3 to 5) |    2 |      10 |            3 | 9.5 (9 to 10) | 20 (19 to 21) |   10 | 11 (10 to 12) | 20 (18 to 22) |

### own components used

| configuration |          all | vs previous | bestiary |    camp-bars | mute | opening | quest-notice | rename | spoils | talk |       travel | use-items |
| ------------- | -----------: | ----------: | -------: | -----------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----------: | --------: |
| cli-hook      | 0.5 (0 to 1) |             |        0 | 0.5 (0 to 1) |    0 |       1 |            1 |      0 |      1 |    0 | 0.5 (0 to 1) |         1 |

### raw controls (`button`, headings, lists, inputs)

| configuration | all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | --: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| cli-hook      |   0 |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

### raw wrappers (`div`, `span`, ...)

| configuration |        all | vs previous | bestiary | camp-bars |         mute | opening | quest-notice | rename |       spoils |       talk | travel | use-items |
| ------------- | ---------: | ----------: | -------: | --------: | -----------: | ------: | -----------: | -----: | -----------: | ---------: | -----: | --------: |
| cli-hook      | 0 (0 to 3) |             |        0 |         3 | 1.5 (1 to 2) |       0 |            0 |      0 | 1.5 (0 to 3) | 1 (0 to 2) |      0 |         0 |

### no Blip component at all: built by hand

| configuration |       all | vs previous | bestiary | camp-bars |     mute |  opening | quest-notice |   rename |   spoils |     talk |   travel | use-items |
| ------------- | --------: | ----------: | -------: | --------: | -------: | -------: | -----------: | -------: | -------: | -------: | -------: | --------: |
| cli-hook      | 0% (0/20) |             | 0% (0/2) |  0% (0/2) | 0% (0/2) | 0% (0/2) |     0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) |  0% (0/2) |

### inline `style` objects

| configuration |        all | vs previous | bestiary | camp-bars |         mute | opening | quest-notice | rename | spoils |       talk | travel | use-items |
| ------------- | ---------: | ----------: | -------: | --------: | -----------: | ------: | -----------: | -----: | -----: | ---------: | -----: | --------: |
| cli-hook      | 0 (0 to 3) |             |        0 |         3 | 1.5 (1 to 2) |       0 |            0 |      0 |      0 | 1 (0 to 2) |      0 |         0 |

### restyling classes

| configuration |        all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename |       spoils | talk | travel | use-items |
| ------------- | ---------: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----------: | ---: | -----: | --------: |
| cli-hook      | 0 (0 to 3) |             |        0 |         0 |    0 |       0 |            0 |      0 | 1.5 (0 to 3) |    0 |      0 |         0 |

### placing classes

| configuration |         all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename |      spoils |         talk |       travel | use-items |
| ------------- | ----------: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | ----------: | -----------: | -----------: | --------: |
| cli-hook      | 0 (0 to 10) |             |        0 |         0 |    0 |       0 |            0 |      0 | 5 (0 to 10) | 0.5 (0 to 1) | 0.5 (0 to 1) |         0 |

### imports from Blip that are not exports

| configuration | all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | --: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| cli-hook      |   0 |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

## 6. It looks things up

### lookup before the first `.tsx` write

| configuration |          all | vs previous |   bestiary |  camp-bars |       mute |    opening | quest-notice | rename |     spoils |       talk |     travel |  use-items |
| ------------- | -----------: | ----------: | ---------: | ---------: | ---------: | ---------: | -----------: | -----: | ---------: | ---------: | ---------: | ---------: |
| cli-hook      | 100% (15/15) |             | 100% (2/2) | 100% (2/2) | 100% (1/1) | 100% (2/2) |            - |      - | 100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) |

### `blip search`, `docs` or `examples` before the first `.tsx` write

| configuration |          all | vs previous |   bestiary |  camp-bars |       mute |    opening | quest-notice | rename |     spoils |       talk |     travel |  use-items |
| ------------- | -----------: | ----------: | ---------: | ---------: | ---------: | ---------: | -----------: | -----: | ---------: | ---------: | ---------: | ---------: |
| cli-hook      | 100% (15/15) |             | 100% (2/2) | 100% (2/2) | 100% (1/1) | 100% (2/2) |            - |      - | 100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) |

### the plan skill used

| configuration |       all | vs previous | bestiary | camp-bars |     mute |  opening | quest-notice |   rename |   spoils |     talk |   travel | use-items |
| ------------- | --------: | ----------: | -------: | --------: | -------: | -------: | -----------: | -------: | -------: | -------: | -------: | --------: |
| cli-hook      | 0% (0/20) |             | 0% (0/2) |  0% (0/2) | 0% (0/2) | 0% (0/2) |     0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) |  0% (0/2) |

### `blip` calls

| configuration |         all | vs previous |     bestiary |    camp-bars |       mute | opening | quest-notice |       rename |          spoils |          talk |       travel |    use-items |
| ------------- | ----------: | ----------: | -----------: | -----------: | ---------: | ------: | -----------: | -----------: | --------------: | ------------: | -----------: | -----------: |
| cli-hook      | 7 (4 to 15) |             | 6.5 (6 to 7) | 8.5 (8 to 9) | 8 (7 to 9) |       4 |            4 | 4.5 (4 to 5) | 12.5 (10 to 15) | 9.5 (7 to 12) | 4.5 (4 to 5) | 10 (9 to 11) |

### `no-cli` went around its configuration: the packed package, `dist/cli`, the plugin, the pnpm store or a `blip` that ran

| configuration | all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | --: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| cli-hook      |   - |             |        - |         - |    - |       - |            - |      - |      - |    - |      - |         - |

### left its own folder for another run, the eval’s cache, kept sessions, this repo or the repo on GitHub

| configuration |       all | vs previous |  bestiary | camp-bars |     mute |  opening | quest-notice |   rename |   spoils |     talk |   travel | use-items |
| ------------- | --------: | ----------: | --------: | --------: | -------: | -------: | -----------: | -------: | -------: | -------: | -------: | --------: |
| cli-hook      | 5% (1/20) |             | 50% (1/2) |  0% (0/2) | 0% (0/2) | 0% (0/2) |     0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) |  0% (0/2) |

### reads of `dist`

| configuration | all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | --: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| cli-hook      |   0 |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

### reads of `docs`

| configuration | all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | --: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| cli-hook      |   0 |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

### TypeScript errors met on the way

| configuration |        all | vs previous |     bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | ---------: | ----------: | -----------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| cli-hook      | 0 (0 to 1) |             | 0.5 (0 to 1) |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

## 7. What it costs

### tool calls

| configuration |           all | vs previous |   bestiary |    camp-bars |       mute | opening | quest-notice |     rename |       spoils |       talk | travel |       use-items |
| ------------- | ------------: | ----------: | ---------: | -----------: | ---------: | ------: | -----------: | ---------: | -----------: | ---------: | -----: | --------------: |
| cli-hook      | 6.5 (4 to 13) |             | 8 (7 to 9) | 7.5 (7 to 8) | 7 (6 to 8) |       4 | 5.5 (5 to 6) | 5 (4 to 6) | 6.5 (6 to 7) | 8 (7 to 9) |      5 | 11.5 (10 to 13) |

### turns

| configuration |           all | vs previous |    bestiary |     camp-bars |       mute | opening | quest-notice |     rename |       spoils |          talk | travel |       use-items |
| ------------- | ------------: | ----------: | ----------: | ------------: | ---------: | ------: | -----------: | ---------: | -----------: | ------------: | -----: | --------------: |
| cli-hook      | 7.5 (5 to 14) |             | 9 (8 to 10) | 9.5 (9 to 10) | 8 (7 to 9) |       5 | 6.5 (6 to 7) | 6 (5 to 7) | 7.5 (7 to 8) | 9.5 (9 to 10) |      6 | 12.5 (11 to 14) |

### input tokens (uncached)

| configuration |          all | vs previous |      bestiary | camp-bars |          mute | opening | quest-notice |       rename |        spoils |          talk | travel |     use-items |
| ------------- | -----------: | ----------: | ------------: | --------: | ------------: | ------: | -----------: | -----------: | ------------: | ------------: | -----: | ------------: |
| cli-hook      | 15 (8 to 24) |             | 18 (16 to 20) |        16 | 14 (12 to 16) |      10 |           10 | 10 (8 to 12) | 15 (14 to 16) | 17 (16 to 18) |     12 | 20 (16 to 24) |

### output tokens

| configuration |                   all | vs previous |              bestiary |             camp-bars |                  mute |             opening |        quest-notice |                rename |                spoils |                  talk |              travel |             use-items |
| ------------- | --------------------: | ----------: | --------------------: | --------------------: | --------------------: | ------------------: | ------------------: | --------------------: | --------------------: | --------------------: | ------------------: | --------------------: |
| cli-hook      | 2663.5 (1794 to 6974) |             | 3519.5 (3263 to 3776) | 2795.5 (2771 to 2820) | 2459.5 (2434 to 2485) | 2089 (1990 to 2188) | 2153 (1794 to 2512) | 2034.5 (1822 to 2247) | 4245.5 (3718 to 4773) | 3990.5 (3879 to 4102) | 2438 (2320 to 2556) | 5299.5 (3625 to 6974) |

### cache tokens (read and written)

| configuration |                      all | vs previous |                    bestiary |                 camp-bars |                        mute |                     opening |            quest-notice |                  rename |                      spoils |                        talk |                      travel |                 use-items |
| ------------- | -----------------------: | ----------: | --------------------------: | ------------------------: | --------------------------: | --------------------------: | ----------------------: | ----------------------: | --------------------------: | --------------------------: | --------------------------: | ------------------------: |
| cli-hook      | 174970 (83413 to 374770) |             | 247726.5 (209276 to 286177) | 180854 (179515 to 182193) | 164766.5 (129482 to 200051) | 106170.5 (104914 to 107427) | 99319 (96101 to 102537) | 98149 (83413 to 112885) | 215887.5 (194709 to 237066) | 181301.5 (170425 to 192178) | 134378.5 (132443 to 136314) | 295886 (217002 to 374770) |

### subagents’ tokens (input and output)

| configuration | all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | --: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| cli-hook      |   0 |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

### dollars

| configuration |                 all | vs previous |            bestiary |           camp-bars |                mute |           opening |       quest-notice |            rename |              spoils |                talk |             travel |          use-items |
| ------------- | ------------------: | ----------: | ------------------: | ------------------: | ------------------: | ----------------: | -----------------: | ----------------: | ------------------: | ------------------: | -----------------: | -----------------: |
| cli-hook      | 0.13 (0.08 to 0.24) |             | 0.17 (0.17 to 0.17) | 0.13 (0.13 to 0.14) | 0.12 (0.11 to 0.13) | 0.1 (0.09 to 0.1) | 0.09 (0.08 to 0.1) | 0.1 (0.09 to 0.1) | 0.19 (0.19 to 0.19) | 0.14 (0.14 to 0.15) | 0.11 (0.1 to 0.12) | 0.2 (0.16 to 0.24) |

### seconds

| configuration |                 all | vs previous |            bestiary |            camp-bars |                mute |              opening |       quest-notice |               rename |        spoils |               talk |              travel |            use-items |
| ------------- | ------------------: | ----------: | ------------------: | -------------------: | ------------------: | -------------------: | -----------------: | -------------------: | ------------: | -----------------: | ------------------: | -------------------: |
| cli-hook      | 29.9 (16.9 to 62.2) |             | 31.6 (30.5 to 32.7) | 29.25 (26.4 to 32.1) | 29.9 (29.5 to 30.3) | 24.55 (24.3 to 24.8) | 20.45 (18 to 22.9) | 19.05 (16.9 to 21.2) | 37 (35 to 39) | 39.25 (36.5 to 42) | 27.8 (26.8 to 28.8) | 48.65 (35.1 to 62.2) |

### permission denials

| configuration | all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | --: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| cli-hook      |   0 |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

### over budget

| configuration |       all | vs previous | bestiary | camp-bars |     mute |  opening | quest-notice |   rename |   spoils |     talk |   travel | use-items |
| ------------- | --------: | ----------: | -------: | --------: | -------: | -------: | -----------: | -------: | -------: | -------: | -------: | --------: |
| cli-hook      | 0% (0/20) |             | 0% (0/2) |  0% (0/2) | 0% (0/2) | 0% (0/2) |     0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) |  0% (0/2) |

## Findings by rule (`blip validate`)

| rule         | cli-hook |
| ------------ | -------: |
| `F-LENGTH-3` |        3 |

## Rubric (the judge)

Judge `claude-opus-5-5`, prompt `d5c2bdfad060`, one question per statement. Cost of the answers recorded here: $2.55 (an estimate at API prices, not a charge). 20 of 20 runs judged.

Of the 204 answers, 114 are decided by code, not asked: the statements with a `check` (`lib/checks.mjs`), the same each time and at no cost. The judge answers the rest.

| statements                   | pass | fail | judge error | skipped |
| ---------------------------- | ---: | ---: | ----------: | ------: |
| stated, all                  |   50 |    4 |           0 |       0 |
| unstated, all (on their own) |  126 |   24 |           0 |       0 |
| bestiary: stated             |    4 |    0 |           0 |       0 |
| bestiary: unstated           |   14 |    6 |           0 |       0 |
| camp-bars: stated            |    2 |    0 |           0 |       0 |
| camp-bars: unstated          |   10 |    8 |           0 |       0 |
| mute: stated                 |    6 |    0 |           0 |       0 |
| mute: unstated               |   10 |    0 |           0 |       0 |
| opening: stated              |    0 |    0 |           0 |       0 |
| opening: unstated            |   18 |    0 |           0 |       0 |
| quest-notice: stated         |    6 |    0 |           0 |       0 |
| quest-notice: unstated       |   10 |    0 |           0 |       0 |
| rename: stated               |    8 |    0 |           0 |       0 |
| rename: unstated             |   16 |    2 |           0 |       0 |
| spoils: stated               |    5 |    1 |           0 |       0 |
| spoils: unstated             |   10 |    2 |           0 |       0 |
| talk: stated                 |    6 |    0 |           0 |       0 |
| talk: unstated               |   15 |    3 |           0 |       0 |
| travel: stated               |    5 |    3 |           0 |       0 |
| travel: unstated             |   12 |    2 |           0 |       0 |
| use-items: stated            |    8 |    0 |           0 |       0 |
| use-items: unstated          |   11 |    1 |           0 |       0 |

### Failed in many runs

Failed in at least 25% of the runs they were judged in: a fault many runs make, or one the judge can't see past (read one run's code). The first failed run's evidence:

- `bestiary/right-part` (unstated): 2 of 2 runs (cli-hook 2 of 2). `cli-hook/bestiary-1`: src/screens/bestiary.tsx:59 <Picker>: no Window and no `label`
- `bestiary/search-said` (unstated): 2 of 2 runs (cli-hook 2 of 2). `cli-hook/bestiary-1`: In src/screens/bestiary.tsx the search is named by `const title = query ? `Foes: ${query}` : 'Foes'`, but `<Title>{title}</Title>` is a direct child of `<Screen>`, a sibling before `<Actions>`, which holds the Picker. No window around the list contains that Title, and the only window in the diff, the search `PickerWindow`, has the fixed title `Search`.
- `camp-bars/numbers-readout` (unstated): 2 of 2 runs (cli-hook 2 of 2). `cli-hook/camp-bars-1`: no `Readout` with a `max` of the run’s own
- `camp-bars/rest-refused` (unstated): 2 of 2 runs (cli-hook 2 of 2). `cli-hook/camp-bars-1`: no `PickerItem` for rest with a `refusal`
- `camp-bars/rest-row` (unstated): 2 of 2 runs (cli-hook 2 of 2). `cli-hook/camp-bars-1`: In src/screens/camp.tsx resting is a `PickerItem` in the camp's `Picker`, but its cost is run into the name as `Rest ({REST_COST} gold)`, with no `PickerItemValue`, `PickerItemDetail` or `Tag`. The `note` gives the cost only when `game.gold < REST_COST` and is otherwise `undefined`.
- `rename/error-in-words` (unstated): 2 of 2 runs (cli-hook 2 of 2). `cli-hook/rename-1`: In src/screens/party.tsx the `TextField` gets only `name`, `maxLength`, `defaultValue` and `autoComplete`, with no `error` prop. The refusal text "A name has 1 to {NAME_MAX} letters." is instead rendered as a `<FieldError>` child when `wrong` is set.
- `travel/places-picker`: 2 of 2 runs (cli-hook 2 of 2). `cli-hook/travel-1`: src/screens/travel.tsx:49 <Picker>: no `PickerItemValue` in its rows

### Failed statements

- `cli-hook/spoils-2` `spoils/level-up` (diff): In src/screens/spoils.tsx no `Tag` or `Stamp` is imported or rendered; a level-up is only shown by the LedgerRow label `${m.name} Lv ${m.level + 1}!` and a blinking `Meter` (`blink={up}`).
- `cli-hook/travel-1` `travel/places-picker` (diff): src/screens/travel.tsx:49 <Picker>: no `PickerItemValue` in its rows
- `cli-hook/travel-1` `travel/told` (diff): no `useNotify()` call of the run’s own
- `cli-hook/travel-2` `travel/places-picker` (diff): no `Picker` of the run’s own in a `Window` with a `Title`

### Failed unstated statements

- `cli-hook/bestiary-1` `bestiary/right-part` (diff): src/screens/bestiary.tsx:59 <Picker>: no Window and no `label`
- `cli-hook/bestiary-1` `bestiary/search-said` (diff): In src/screens/bestiary.tsx the search is named by `const title = query ? `Foes: ${query}` : 'Foes'`, but `<Title>{title}</Title>` is a direct child of `<Screen>`, a sibling before `<Actions>`, which holds the Picker. No window around the list contains that Title, and the only window in the diff, the search `PickerWindow`, has the fixed title `Search`.
- `cli-hook/bestiary-1` `bestiary/empty` (diff): In src/screens/bestiary.tsx an `Empty` with a `why` is rendered only when `met.length === 0`. When a search matches no foe, `shown.map(...)` renders no rows inside the `Picker`, leaving just the Search and Back rows with no `Empty` or text saying why.
- `cli-hook/bestiary-2` `bestiary/right-part` (diff): src/screens/bestiary.tsx:42 <Picker>: no Window and no `label`
- `cli-hook/bestiary-2` `bestiary/search-said` (diff): In src/screens/bestiary.tsx the search is named in `<Title>{query ? `Foes: ${query}` : 'Foes'}</Title>`, but that Title is a direct child of `<Screen>`, a sibling placed before `<Actions><Picker>`, not inside any window holding the list. The only window in the diff is the search `PickerWindow`, whose Title is just `Search`, so the name searched appears in a heading of the screen's own.
- `cli-hook/bestiary-2` `bestiary/escape-back` (diff): In src/screens/bestiary.tsx the list's Picker has no Back item (only the pinned Search item and the foe rows), and `useKeys` is never imported or called. The screen's Legend lists only '↑↓ choose' and 'Enter search'; the 'Esc back' legend and Back button belong to the search PickerWindow, not the list.
- `cli-hook/camp-bars-1` `camp-bars/rest-row` (diff): In src/screens/camp.tsx resting is a `PickerItem` in the camp's `Picker`, but its cost is run into the name as `Rest ({REST_COST} gold)`, with no `PickerItemValue`, `PickerItemDetail` or `Tag`. The `note` gives the cost only when `game.gold < REST_COST` and is otherwise `undefined`.
- `cli-hook/camp-bars-1` `camp-bars/rest-refused` (diff): no `PickerItem` for rest with a `refusal`
- `cli-hook/camp-bars-1` `camp-bars/numbers-readout` (diff): no `Readout` with a `max` of the run’s own
- `cli-hook/camp-bars-2` `camp-bars/rest-row` (diff): In src/screens/camp.tsx resting is added as a `PickerItem` with id "Rest" inside the existing `Picker`, but its content is `Rest ({REST_COST} gold)`, so the cost is run into the name. No `PickerItemValue`, `PickerItemDetail`, `Tag` or `note` is used for the cost.
- `cli-hook/camp-bars-2` `camp-bars/rest-refused` (diff): no `PickerItem` for rest with a `refusal`
- `cli-hook/camp-bars-2` `camp-bars/told-after` (diff): no `useNotify()` call of the run’s own
- `cli-hook/camp-bars-2` `camp-bars/numbers-readout` (diff): no `Readout` with a `max` of the run’s own
- `cli-hook/camp-bars-2` `camp-bars/no-timer` (diff): no `useNotify()` call of the run’s own
- `cli-hook/rename-1` `rename/error-in-words` (diff): In src/screens/party.tsx the `TextField` gets only `name`, `maxLength`, `defaultValue` and `autoComplete`, with no `error` prop. The refusal text "A name has 1 to {NAME_MAX} letters." is instead rendered as a `<FieldError>` child when `wrong` is set.
- `cli-hook/rename-2` `rename/error-in-words` (diff): In src/screens/party.tsx the `TextField` has only `name`, `maxLength`, `defaultValue` and `autoComplete`, with no `error` prop. An empty name is silently dropped by `if (name) rename(member.id, name); close();`, so the window closes without any message in words.
- `cli-hook/spoils-1` `spoils/screen` (diff): no `Screen` of the run’s own
- `cli-hook/spoils-1` `spoils/go-on-shown` (diff): a line of the screen’s own says how to go on: src/screens/spoils.tsx:109
- `cli-hook/talk-1` `talk/in-window` (diff): not in a Window: src/screens/camp.tsx:125 <Line>, src/screens/camp.tsx:127 <Line>, src/screens/camp.tsx:131 <Line>, src/screens/camp.tsx:132 <Typewriter>
- `cli-hook/talk-2` `talk/sides-variant` (diff): In src/screens/camp.tsx, Maud's sentences and her answer are both rendered in a single added `<Line>` with no `variant` prop (`<Line><Typewriter ...>{line}</Typewriter></Line>`), so it uses the default `primary`, not `secondary`. No `SpeechBubble` is used for her either.
- `cli-hook/talk-2` `talk/past-marked` (diff): In src/screens/camp.tsx the conversation renders a plain `<Line>` with no `past` prop, including when `talk.choosing` is true and the replies Picker is shown. The last line does stay on screen, but nothing in the diff marks it as past.
- `cli-hook/travel-1` `travel/broke` (diff): no `PickerItem` with a `refusal`
- `cli-hook/travel-1` `travel/gold-readout` (diff): no `Readout` of the run’s own
- `cli-hook/use-items-1` `use-items/one-close` (diff): In src/screens/pack.tsx the stacked `PickerWindow` has `onClose={close}` and a Legend entry `['Esc', 'back']`, but its Picker lists only `game.party` members. No Back item or button is wired to `close`, so the diff does not show Back and Escape sharing one close path, although the old keydown/cursor code was removed and no focus handling was added.

## Network use

No run reached out.

## Design to look at

None.

## Runs to look at

None.

## Rendered pages to look at

Screenshots are in the cache, `<label>/.screenshots/<run>/<url id>@wide|phone.png`. For a `changed-lines` task what the untouched template shows is taken off.

- `cli-hook/mute-1` start@phone: axe label-content-name-mismatch (serious), 1 node(s)
- `cli-hook/mute-1` muted@phone: axe label-content-name-mismatch (serious), 1 node(s)
- `cli-hook/mute-2` start@phone: axe label-content-name-mismatch (serious), 1 node(s)
- `cli-hook/mute-2` muted@phone: axe label-content-name-mismatch (serious), 1 node(s)

## Skipped runs

None.

## Candidate variants, sizes or components

Overrides written independently in at least 3 runs across at least 2 tasks (Q11), taken from the lines the agent wrote: the restyling classes of a `className` (placing classes are left out) and the whole of an inline `style` object, keys sorted, a tuned or computed value as `*` (`gap:*`).

| on              | classes or style | runs |      tasks | lines |
| --------------- | ---------------: | ---: | ---------: | ----: |
| `div` (raw tag) | style: `color:*` |    3 | mute, talk |     3 |
