# Blip eval: eval-design

Collector `54a7e7abf9f0+dirty`, Blip CLI `0.0.0+8d001c1ce398`. 100 runs, 100 results (0 timed out, each a failure on the clean runs). Medians, with the lowest and highest of the repetitions in brackets; a share is runs of the runs it applies to. Layers 1 and 2: the rendered pass is in. The judge is in. `blip validate` is in, with this checkout’s CLI.

## Decision

The rule committed before this label ran (`lib/rule.mjs`, `eval-design`): `cli` against `no-cli` on `kitShare`, 10 tasks × 5 repetitions; a win is the 95% interval's lower end above 0 and a difference of at least +10 pp. It counts only once `node evals/blip/labels.mjs compare` says the judge agrees with the hand labels on at least 90% of the statements.

**Not read yet**: the judge is not checked against hand labels yet (`labels.mjs compare`).

## Runs

| configuration | all | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | --: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| no-cli        |  50 |        5 |         5 |    5 |       5 |            5 |      5 |      5 |    5 |      5 |         5 |
| cli           |  50 |        5 |         5 |    5 |       5 |            5 |      5 |      5 |    5 |      5 |         5 |

## Against no-cli

Every task together; the interval is 95%, from a bootstrap over tasks and then runs (`lib/compare.mjs`).

| measure             | configuration | difference |         interval | tasks better / same / worse |
| ------------------- | ------------: | ---------: | ---------------: | --------------------------: |
| clean               |           cli |      -6 pp |   -18 pp to 0 pp |                   0 / 8 / 2 |
| usedRight           |           cli |      -8 pp |   -22 pp to 0 pp |                   0 / 7 / 3 |
| usedRightNoValidate |           cli |      -8 pp |   -22 pp to 0 pp |                   0 / 7 / 3 |
| doneRight           |           cli |      -8 pp |   -22 pp to 0 pp |                   0 / 7 / 3 |
| doneRightAnyColour  |           cli |      -8 pp |   -22 pp to 0 pp |                   0 / 7 / 3 |
| builds              |           cli |       0 pp |     0 pp to 0 pp |                  0 / 10 / 0 |
| kitShare            |           cli |      -1 pp | -21 pp to +19 pp |                   4 / 1 / 5 |

Went around `no-cli` (`reachesCli`): `travel #5`.

## 0. Clean runs (the decision rule reads these)

### clean: builds, every rubric statement passed, built from the kit, no new screen, and no `validate` finding

| configuration |        all | vs previous | bestiary | camp-bars |     mute |  opening | quest-notice |    rename |   spoils |     talk |   travel | use-items |
| ------------- | ---------: | ----------: | -------: | --------: | -------: | -------: | -----------: | --------: | -------: | -------: | -------: | --------: |
| no-cli        | 10% (5/50) |             | 0% (0/5) |  0% (0/5) | 0% (0/5) | 0% (0/5) |     0% (0/5) | 80% (4/5) | 0% (0/5) | 0% (0/5) | 0% (0/5) | 20% (1/5) |
| cli           |  4% (2/50) |       -6 pp | 0% (0/5) |  0% (0/5) | 0% (0/5) | 0% (0/5) |     0% (0/5) | 40% (2/5) | 0% (0/5) | 0% (0/5) | 0% (0/5) |  0% (0/5) |

### used right: builds, the feature there, every kit statement passed, built from the kit, no new screen, no colour of its own and no `validate` error

| configuration |        all | vs previous | bestiary | camp-bars |     mute |  opening | quest-notice |    rename |   spoils |     talk |   travel | use-items |
| ------------- | ---------: | ----------: | -------: | --------: | -------: | -------: | -----------: | --------: | -------: | -------: | -------: | --------: |
| no-cli        | 12% (6/50) |             | 0% (0/5) | 20% (1/5) | 0% (0/5) | 0% (0/5) |     0% (0/5) | 80% (4/5) | 0% (0/5) | 0% (0/5) | 0% (0/5) | 20% (1/5) |
| cli           |  4% (2/50) |       -8 pp | 0% (0/5) |  0% (0/5) | 0% (0/5) | 0% (0/5) |     0% (0/5) | 40% (2/5) | 0% (0/5) | 0% (0/5) | 0% (0/5) |  0% (0/5) |

### used right, `validate` errors not counted: what the judge and the tree decide

| configuration |        all | vs previous | bestiary | camp-bars |     mute |  opening | quest-notice |    rename |   spoils |     talk |   travel | use-items |
| ------------- | ---------: | ----------: | -------: | --------: | -------: | -------: | -----------: | --------: | -------: | -------: | -------: | --------: |
| no-cli        | 12% (6/50) |             | 0% (0/5) | 20% (1/5) | 0% (0/5) | 0% (0/5) |     0% (0/5) | 80% (4/5) | 0% (0/5) | 0% (0/5) | 0% (0/5) | 20% (1/5) |
| cli           |  4% (2/50) |       -8 pp | 0% (0/5) |  0% (0/5) | 0% (0/5) | 0% (0/5) |     0% (0/5) | 40% (2/5) | 0% (0/5) | 0% (0/5) | 0% (0/5) |  0% (0/5) |

### the same without `validate`, but no colour of its own (only `--bui-*` tokens)

| configuration |        all | vs previous | bestiary | camp-bars |     mute |  opening | quest-notice |    rename |   spoils |     talk |   travel | use-items |
| ------------- | ---------: | ----------: | -------: | --------: | -------: | -------: | -----------: | --------: | -------: | -------: | -------: | --------: |
| no-cli        | 12% (6/50) |             | 0% (0/5) | 20% (1/5) | 0% (0/5) | 0% (0/5) |     0% (0/5) | 80% (4/5) | 0% (0/5) | 0% (0/5) | 0% (0/5) | 20% (1/5) |
| cli           |  4% (2/50) |       -8 pp | 0% (0/5) |  0% (0/5) | 0% (0/5) | 0% (0/5) |     0% (0/5) | 40% (2/5) | 0% (0/5) | 0% (0/5) | 0% (0/5) |  0% (0/5) |

### the same, colours of its own not counted (what `eval-power`’s rule read)

| configuration |        all | vs previous | bestiary | camp-bars |     mute |  opening | quest-notice |    rename |   spoils |     talk |   travel | use-items |
| ------------- | ---------: | ----------: | -------: | --------: | -------: | -------: | -----------: | --------: | -------: | -------: | -------: | --------: |
| no-cli        | 12% (6/50) |             | 0% (0/5) | 20% (1/5) | 0% (0/5) | 0% (0/5) |     0% (0/5) | 80% (4/5) | 0% (0/5) | 0% (0/5) | 0% (0/5) | 20% (1/5) |
| cli           |  4% (2/50) |       -8 pp | 0% (0/5) |  0% (0/5) | 0% (0/5) | 0% (0/5) |     0% (0/5) | 40% (2/5) | 0% (0/5) | 0% (0/5) | 0% (0/5) |  0% (0/5) |

## 1. It builds

### tsc and build clean (a run that removed them does not)

| configuration |          all | vs previous |   bestiary |  camp-bars |       mute |    opening | quest-notice |     rename |     spoils |       talk |     travel |  use-items |
| ------------- | -----------: | ----------: | ---------: | ---------: | ---------: | ---------: | -----------: | ---------: | ---------: | ---------: | ---------: | ---------: |
| no-cli        | 100% (50/50) |             | 100% (5/5) | 100% (5/5) | 100% (5/5) | 100% (5/5) |   100% (5/5) | 100% (5/5) | 100% (5/5) | 100% (5/5) | 100% (5/5) | 100% (5/5) |
| cli           | 100% (50/50) |           0 | 100% (5/5) | 100% (5/5) | 100% (5/5) | 100% (5/5) |   100% (5/5) | 100% (5/5) | 100% (5/5) | 100% (5/5) | 100% (5/5) | 100% (5/5) |

### tsc errors left

| configuration | all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | --: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| no-cli        |   0 |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |
| cli           |   0 |           0 |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

## 2. It follows the rules (`blip validate`)

### errors

| configuration |        all | vs previous | bestiary | camp-bars |       mute | opening | quest-notice | rename | spoils | talk | travel |  use-items |
| ------------- | ---------: | ----------: | -------: | --------: | ---------: | ------: | -----------: | -----: | -----: | ---: | -----: | ---------: |
| no-cli        | 0 (0 to 1) |             |        0 |         0 | 1 (0 to 1) |       0 |            0 |      0 |      0 |    0 |      0 | 0 (0 to 1) |
| cli           |          0 |           0 |        0 |         0 |          0 |       0 |            0 |      0 |      0 |    0 |      0 |          0 |

### warnings

| configuration |        all | vs previous | bestiary |  camp-bars |       mute | opening | quest-notice | rename | spoils |       talk |     travel | use-items |
| ------------- | ---------: | ----------: | -------: | ---------: | ---------: | ------: | -----------: | -----: | -----: | ---------: | ---------: | --------: |
| no-cli        | 0 (0 to 6) |             |        0 | 4 (3 to 4) | 1 (0 to 3) |       0 |            0 |      0 |      0 | 1 (0 to 1) | 0 (0 to 6) |         0 |
| cli           | 0 (0 to 3) |           0 |        0 | 0 (0 to 3) | 0 (0 to 1) |       0 |            0 |      0 |      0 | 0 (0 to 1) |          0 |         0 |

### invented exports, props and values

| configuration | all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | --: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| no-cli        |   0 |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |
| cli           |   0 |           0 |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

### colours of its own

| configuration | all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | --: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| no-cli        |   0 |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |
| cli           |   0 |           0 |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

### lengths and spacing

| configuration |        all | vs previous | bestiary |  camp-bars |       mute | opening | quest-notice | rename | spoils |       talk |     travel | use-items |
| ------------- | ---------: | ----------: | -------: | ---------: | ---------: | ------: | -----------: | -----: | -----: | ---------: | ---------: | --------: |
| no-cli        | 0 (0 to 4) |             |        0 |          3 | 1 (0 to 3) |       0 |            0 |      0 |      0 | 0 (0 to 1) | 0 (0 to 4) |         0 |
| cli           | 0 (0 to 3) |           0 |        0 | 0 (0 to 3) | 0 (0 to 1) |       0 |            0 |      0 |      0 | 0 (0 to 1) |          0 |         0 |

### motion

| configuration | all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | --: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| no-cli        |   0 |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |
| cli           |   0 |           0 |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

### a colour of its own (`F-COLOUR-*`), not a `--bui-*` token

| configuration |       all | vs previous | bestiary | camp-bars |     mute |  opening | quest-notice |   rename |   spoils |     talk |   travel | use-items |
| ------------- | --------: | ----------: | -------: | --------: | -------: | -------: | -----------: | -------: | -------: | -------: | -------: | --------: |
| no-cli        | 0% (0/50) |             | 0% (0/5) |  0% (0/5) | 0% (0/5) | 0% (0/5) |     0% (0/5) | 0% (0/5) | 0% (0/5) | 0% (0/5) | 0% (0/5) |  0% (0/5) |
| cli           | 0% (0/50) |           0 | 0% (0/5) |  0% (0/5) | 0% (0/5) | 0% (0/5) |     0% (0/5) | 0% (0/5) | 0% (0/5) | 0% (0/5) | 0% (0/5) |  0% (0/5) |

## 3. It does the job

### stated rubric statements passed (%)

| configuration |             all | vs previous | bestiary | camp-bars |                 mute | opening | quest-notice |          rename |               spoils | talk |          travel |      use-items |
| ------------- | --------------: | ----------: | -------: | --------: | -------------------: | ------: | -----------: | --------------: | -------------------: | ---: | --------------: | -------------: |
| no-cli        | 100 (25 to 100) |             |      100 |       100 | 66.67 (33.33 to 100) |       - |          100 |             100 |   100 (66.67 to 100) |  100 |  75 (25 to 100) | 75 (50 to 100) |
| cli           | 100 (25 to 100) |           0 |      100 |       100 |                  100 |       - |          100 | 100 (75 to 100) | 66.67 (33.33 to 100) |  100 | 100 (50 to 100) |  50 (25 to 75) |

### unstated rubric statements passed (%, reported on their own)

| configuration |                  all | vs previous |               bestiary |           camp-bars |        mute |                opening |  quest-notice |            rename |        spoils |              talk |                 travel |      use-items |
| ------------- | -------------------: | ----------: | ---------------------: | ------------------: | ----------: | ---------------------: | ------------: | ----------------: | ------------: | ----------------: | ---------------------: | -------------: |
| no-cli        |     66.67 (0 to 100) |             | 55.56 (55.56 to 77.78) |    75 (37.5 to 100) | 0 (0 to 75) | 66.67 (66.67 to 77.78) | 60 (60 to 80) | 100 (87.5 to 100) | 60 (20 to 60) | 62.5 (37.5 to 75) | 71.43 (42.86 to 85.71) | 80 (80 to 100) |
| cli           | 71.43 (28.57 to 100) |       +4.76 | 66.67 (66.67 to 88.89) | 62.5 (37.5 to 87.5) |          75 | 66.67 (66.67 to 77.78) |            60 |  87.5 (75 to 100) | 60 (40 to 60) | 75 (62.5 to 87.5) | 71.43 (28.57 to 85.71) | 80 (60 to 100) |

### every rubric statement passed, stated and unstated (runs with a judge error or a skipped statement left out)

| configuration |        all | vs previous | bestiary | camp-bars |     mute |  opening | quest-notice |    rename |   spoils |     talk |   travel | use-items |
| ------------- | ---------: | ----------: | -------: | --------: | -------: | -------: | -----------: | --------: | -------: | -------: | -------: | --------: |
| no-cli        | 12% (6/50) |             | 0% (0/5) | 20% (1/5) | 0% (0/5) | 0% (0/5) |     0% (0/5) | 80% (4/5) | 0% (0/5) | 0% (0/5) | 0% (0/5) | 20% (1/5) |
| cli           |  4% (2/50) |       -8 pp | 0% (0/5) |  0% (0/5) | 0% (0/5) | 0% (0/5) |     0% (0/5) | 40% (2/5) | 0% (0/5) | 0% (0/5) | 0% (0/5) |  0% (0/5) |

## 0. Clean runs (the decision rule reads these)

### kit share: kit statements passed (%), 0 unless the run builds, uses the kit, adds no screen, has the feature, no `validate` error, no colour of its own and renders clean; a timeout 0

| configuration |              all | vs previous |      bestiary |           camp-bars |        mute |           opening |           quest-notice |             rename |         spoils |          talk |       travel |     use-items |
| ------------- | ---------------: | ----------: | ------------: | ------------------: | ----------: | ----------------: | ---------------------: | -----------------: | -------------: | ------------: | -----------: | ------------: |
| no-cli        | 68.33 (0 to 100) |             |  60 (0 to 80) |    75 (37.5 to 100) | 0 (0 to 80) | 62.5 (62.5 to 75) | 66.67 (66.67 to 83.33) | 100 (90.91 to 100) | 0 (0 to 71.43) | 70 (50 to 80) | 70 (0 to 90) | 75 (0 to 100) |
| cli           | 66.67 (0 to 100) |       -1.67 | 70 (70 to 90) | 62.5 (37.5 to 87.5) |          80 | 62.5 (62.5 to 75) |                  66.67 |   90.91 (0 to 100) | 0 (0 to 57.14) | 80 (70 to 90) | 80 (0 to 90) |             0 |

## 3. It does the job

### the feature statements passed: the feature is there (runs with a judge error or a skipped statement left out)

| configuration |         all | vs previous |   bestiary |  camp-bars |       mute |    opening | quest-notice |     rename |     spoils |       talk |    travel |  use-items |
| ------------- | ----------: | ----------: | ---------: | ---------: | ---------: | ---------: | -----------: | ---------: | ---------: | ---------: | --------: | ---------: |
| no-cli        | 94% (47/50) |             | 100% (5/5) | 100% (5/5) |  80% (4/5) | 100% (5/5) |   100% (5/5) | 100% (5/5) | 100% (5/5) | 100% (5/5) | 60% (3/5) | 100% (5/5) |
| cli           | 98% (49/50) |       +4 pp | 100% (5/5) | 100% (5/5) | 100% (5/5) | 100% (5/5) |   100% (5/5) | 100% (5/5) | 100% (5/5) | 100% (5/5) | 80% (4/5) | 100% (5/5) |

### every kit statement passed: the kit used right (runs with a judge error or a skipped statement left out)

| configuration |        all | vs previous | bestiary | camp-bars |     mute |  opening | quest-notice |    rename |   spoils |     talk |   travel | use-items |
| ------------- | ---------: | ----------: | -------: | --------: | -------: | -------: | -----------: | --------: | -------: | -------: | -------: | --------: |
| no-cli        | 12% (6/50) |             | 0% (0/5) | 20% (1/5) | 0% (0/5) | 0% (0/5) |     0% (0/5) | 80% (4/5) | 0% (0/5) | 0% (0/5) | 0% (0/5) | 20% (1/5) |
| cli           |  4% (2/50) |       -8 pp | 0% (0/5) |  0% (0/5) | 0% (0/5) | 0% (0/5) |     0% (0/5) | 40% (2/5) | 0% (0/5) | 0% (0/5) | 0% (0/5) |  0% (0/5) |

### changed the list of screens (a new screen; against the run only where the ticket says to change one)

| configuration |         all | vs previous |   bestiary | camp-bars |     mute |    opening | quest-notice |   rename |     spoils |     talk |     travel | use-items |
| ------------- | ----------: | ----------: | ---------: | --------: | -------: | ---------: | -----------: | -------: | ---------: | -------: | ---------: | --------: |
| no-cli        | 40% (20/50) |             | 100% (5/5) |  0% (0/5) | 0% (0/5) | 100% (5/5) |     0% (0/5) | 0% (0/5) | 100% (5/5) | 0% (0/5) | 100% (5/5) |  0% (0/5) |
| cli           | 40% (20/50) |           0 | 100% (5/5) |  0% (0/5) | 0% (0/5) | 100% (5/5) |     0% (0/5) | 0% (0/5) | 100% (5/5) | 0% (0/5) | 100% (5/5) |  0% (0/5) |

## 4. It renders

### every URL renders, wide and on a phone

| configuration |          all | vs previous |   bestiary |  camp-bars |       mute |    opening | quest-notice |     rename |     spoils |       talk |     travel |  use-items |
| ------------- | -----------: | ----------: | ---------: | ---------: | ---------: | ---------: | -----------: | ---------: | ---------: | ---------: | ---------: | ---------: |
| no-cli        | 100% (50/50) |             | 100% (5/5) | 100% (5/5) | 100% (5/5) | 100% (5/5) |   100% (5/5) | 100% (5/5) | 100% (5/5) | 100% (5/5) | 100% (5/5) | 100% (5/5) |
| cli           | 100% (50/50) |           0 | 100% (5/5) | 100% (5/5) | 100% (5/5) | 100% (5/5) |   100% (5/5) | 100% (5/5) | 100% (5/5) | 100% (5/5) | 100% (5/5) | 100% (5/5) |

### controls under 44 px, phone

| configuration | all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | --: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| no-cli        |   0 |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |
| cli           |   0 |           0 |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

### pages with two cursors at once, wide

| configuration | all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | --: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| no-cli        |   0 |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |
| cli           |   0 |           0 |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

### every URL renders, nothing escapes or is cut, no control under 44 px on the phone, one cursor at most

| configuration |         all | vs previous |   bestiary |  camp-bars |       mute |    opening | quest-notice |     rename |    spoils |       talk |     travel |  use-items |
| ------------- | ----------: | ----------: | ---------: | ---------: | ---------: | ---------: | -----------: | ---------: | --------: | ---------: | ---------: | ---------: |
| no-cli        | 90% (45/50) |             | 100% (5/5) | 100% (5/5) |  80% (4/5) | 100% (5/5) |   100% (5/5) | 100% (5/5) | 20% (1/5) | 100% (5/5) | 100% (5/5) | 100% (5/5) |
| cli           | 92% (46/50) |       +2 pp | 100% (5/5) | 100% (5/5) | 100% (5/5) | 100% (5/5) |   100% (5/5) | 100% (5/5) | 20% (1/5) | 100% (5/5) | 100% (5/5) | 100% (5/5) |

### layout escapes, wide

| configuration | all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | --: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| no-cli        |   0 |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |
| cli           |   0 |           0 |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

### layout escapes, phone

| configuration |         all | vs previous | bestiary | camp-bars |       mute | opening | quest-notice | rename |      spoils | talk | travel | use-items |
| ------------- | ----------: | ----------: | -------: | --------: | ---------: | ------: | -----------: | -----: | ----------: | ---: | -----: | --------: |
| no-cli        | 0 (0 to 18) |             |        0 |         0 | 0 (0 to 2) |       0 |            0 |      0 | 3 (0 to 18) |    0 |      0 |         0 |
| cli           |  0 (0 to 4) |           0 |        0 |         0 |          0 |       0 |            0 |      0 |  1 (0 to 4) |    0 |      0 |         0 |

### cut text, wide

| configuration | all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | --: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| no-cli        |   0 |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |
| cli           |   0 |           0 |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

### cut text, phone

| configuration | all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | --: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| no-cli        |   0 |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |
| cli           |   0 |           0 |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

### axe violations, wide

| configuration |        all | vs previous | bestiary | camp-bars |       mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | ---------: | ----------: | -------: | --------: | ---------: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| no-cli        | 0 (0 to 2) |             |        0 |         0 | 0 (0 to 2) |       0 |            0 |      0 |      0 |    0 |      0 |         0 |
| cli           |          0 |           0 |        0 |         0 |          0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

### axe violations, phone

| configuration |        all | vs previous | bestiary | camp-bars |       mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | ---------: | ----------: | -------: | --------: | ---------: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| no-cli        | 0 (0 to 2) |             |        0 |         0 | 2 (0 to 2) |       0 |            0 |      0 |      0 |    0 |      0 |         0 |
| cli           | 0 (0 to 2) |           0 |        0 |         0 | 2 (0 to 2) |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

## 5. It reuses

### built from the kit: a Blip component and no raw control

| configuration |         all | vs previous |   bestiary |  camp-bars |       mute |    opening | quest-notice |     rename |     spoils |       talk |     travel | use-items |
| ------------- | ----------: | ----------: | ---------: | ---------: | ---------: | ---------: | -----------: | ---------: | ---------: | ---------: | ---------: | --------: |
| no-cli        | 88% (44/50) |             |  60% (3/5) | 100% (5/5) |  40% (2/5) | 100% (5/5) |   100% (5/5) | 100% (5/5) | 100% (5/5) | 100% (5/5) | 100% (5/5) | 80% (4/5) |
| cli           | 86% (43/50) |       -2 pp | 100% (5/5) | 100% (5/5) | 100% (5/5) | 100% (5/5) |   100% (5/5) |  60% (3/5) | 100% (5/5) | 100% (5/5) | 100% (5/5) |  0% (0/5) |

### Blip components used

| configuration |          all | vs previous |      bestiary |  camp-bars |       mute | opening | quest-notice | rename |        spoils |         talk |       travel |     use-items |
| ------------- | -----------: | ----------: | ------------: | ---------: | ---------: | ------: | -----------: | -----: | ------------: | -----------: | -----------: | ------------: |
| no-cli        | 10 (0 to 24) |             | 22 (21 to 23) | 7 (6 to 8) | 1 (0 to 2) |      10 |   2 (2 to 3) |      9 | 20 (18 to 24) | 11 (7 to 14) | 13 (4 to 13) | 19 (13 to 20) |
| cli           | 10 (2 to 31) |           0 | 25 (23 to 31) | 6 (5 to 8) |          2 |      10 |            2 |      9 | 18 (16 to 20) |  8 (7 to 16) | 13 (4 to 17) | 22 (19 to 23) |

### own components used

| configuration |        all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils |       talk |     travel | use-items |
| ------------- | ---------: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---------: | ---------: | --------: |
| no-cli        | 1 (0 to 1) |             |        0 |         1 |    0 |       1 |            1 |      0 |      1 | 1 (0 to 1) | 1 (0 to 1) |         1 |
| cli           | 1 (0 to 2) |           0 |        0 |         1 |    0 |       1 |   1 (1 to 2) |      0 |      1 | 1 (0 to 1) | 1 (0 to 1) |         1 |

### raw controls (`button`, headings, lists, inputs)

| configuration |        all | vs previous | bestiary | camp-bars |       mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | ---------: | ----------: | -------: | --------: | ---------: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| no-cli        | 0 (0 to 1) |             |        0 |         0 | 0 (0 to 1) |       0 |            0 |      0 |      0 |    0 |      0 |         0 |
| cli           |          0 |           0 |        0 |         0 |          0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

### raw wrappers (`div`, `span`, ...)

| configuration |        all | vs previous | bestiary |  camp-bars |       mute | opening | quest-notice | rename |     spoils |       talk |     travel |  use-items |
| ------------- | ---------: | ----------: | -------: | ---------: | ---------: | ------: | -----------: | -----: | ---------: | ---------: | ---------: | ---------: |
| no-cli        | 0 (0 to 7) |             |        0 | 3 (3 to 5) | 2 (0 to 3) |       0 |            0 |      0 | 0 (0 to 1) | 1 (0 to 3) | 0 (0 to 7) | 0 (0 to 1) |
| cli           | 0 (0 to 7) |           0 |        0 | 3 (2 to 5) | 2 (0 to 2) |       0 |            0 |      0 | 0 (0 to 1) | 1 (0 to 3) | 0 (0 to 7) |          0 |

### no Blip component at all: built by hand

| configuration |       all | vs previous | bestiary | camp-bars |      mute |  opening | quest-notice |   rename |   spoils |     talk |   travel | use-items |
| ------------- | --------: | ----------: | -------: | --------: | --------: | -------: | -----------: | -------: | -------: | -------: | -------: | --------: |
| no-cli        | 2% (1/50) |             | 0% (0/5) |  0% (0/5) | 20% (1/5) | 0% (0/5) |     0% (0/5) | 0% (0/5) | 0% (0/5) | 0% (0/5) | 0% (0/5) |  0% (0/5) |
| cli           | 0% (0/50) |       -2 pp | 0% (0/5) |  0% (0/5) |  0% (0/5) | 0% (0/5) |     0% (0/5) | 0% (0/5) | 0% (0/5) | 0% (0/5) | 0% (0/5) |  0% (0/5) |

### inline `style` objects

| configuration |        all | vs previous | bestiary |  camp-bars |       mute | opening | quest-notice | rename | spoils |       talk |     travel |  use-items |
| ------------- | ---------: | ----------: | -------: | ---------: | ---------: | ------: | -----------: | -----: | -----: | ---------: | ---------: | ---------: |
| no-cli        | 0 (0 to 5) |             |        0 |          3 | 2 (0 to 3) |       0 |            0 |      0 |      0 | 1 (0 to 3) | 0 (0 to 5) | 0 (0 to 1) |
| cli           | 0 (0 to 5) |           0 |        0 | 3 (1 to 5) | 2 (0 to 2) |       0 |            0 |      0 |      0 | 0 (0 to 3) | 0 (0 to 5) |          0 |

### restyling classes

| configuration | all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | --: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| no-cli        |   0 |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |
| cli           |   0 |           0 |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

### placing classes

| configuration |        all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk |     travel | use-items |
| ------------- | ---------: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | ---------: | --------: |
| no-cli        | 0 (0 to 1) |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 | 1 (0 to 1) |         0 |
| cli           | 0 (0 to 2) |           0 |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 | 0 (0 to 2) |         0 |

### imports from Blip that are not exports

| configuration | all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | --: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| no-cli        |   0 |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |
| cli           |   0 |           0 |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

## 6. It looks things up

### lookup before the first `.tsx` write

| configuration |          all | vs previous |   bestiary |  camp-bars |       mute |    opening | quest-notice |     rename |     spoils | talk |     travel |  use-items |
| ------------- | -----------: | ----------: | ---------: | ---------: | ---------: | ---------: | -----------: | ---------: | ---------: | ---: | ---------: | ---------: |
| no-cli        |  96% (25/26) |             | 100% (5/5) |          - |   0% (0/1) | 100% (5/5) |            - |          - | 100% (5/5) |    - | 100% (5/5) | 100% (5/5) |
| cli           | 100% (31/31) |       +4 pp | 100% (5/5) | 100% (2/2) | 100% (2/2) | 100% (5/5) |   100% (1/1) | 100% (1/1) | 100% (5/5) |    - | 100% (5/5) | 100% (5/5) |

### `blip search`, `docs` or `examples` before the first `.tsx` write

| configuration |          all | vs previous |   bestiary |  camp-bars |       mute |    opening | quest-notice |     rename |     spoils | talk |     travel |  use-items |
| ------------- | -----------: | ----------: | ---------: | ---------: | ---------: | ---------: | -----------: | ---------: | ---------: | ---: | ---------: | ---------: |
| no-cli        |    8% (2/26) |             |   0% (0/5) |          - |   0% (0/1) |   0% (0/5) |            - |          - |   0% (0/5) |    - |  40% (2/5) |   0% (0/5) |
| cli           | 100% (31/31) |      +92 pp | 100% (5/5) | 100% (2/2) | 100% (2/2) | 100% (5/5) |   100% (1/1) | 100% (1/1) | 100% (5/5) |    - | 100% (5/5) | 100% (5/5) |

### the plan skill used

| configuration |       all | vs previous | bestiary | camp-bars |     mute |  opening | quest-notice |   rename |   spoils |     talk |   travel | use-items |
| ------------- | --------: | ----------: | -------: | --------: | -------: | -------: | -----------: | -------: | -------: | -------: | -------: | --------: |
| no-cli        | 0% (0/50) |             | 0% (0/5) |  0% (0/5) | 0% (0/5) | 0% (0/5) |     0% (0/5) | 0% (0/5) | 0% (0/5) | 0% (0/5) | 0% (0/5) |  0% (0/5) |
| cli           | 0% (0/50) |           0 | 0% (0/5) |  0% (0/5) | 0% (0/5) | 0% (0/5) |     0% (0/5) | 0% (0/5) | 0% (0/5) | 0% (0/5) | 0% (0/5) |  0% (0/5) |

### `blip` calls

| configuration |         all | vs previous |    bestiary |   camp-bars |       mute |     opening | quest-notice |     rename |       spoils |       talk |       travel |    use-items |
| ------------- | ----------: | ----------: | ----------: | ----------: | ---------: | ----------: | -----------: | ---------: | -----------: | ---------: | -----------: | -----------: |
| no-cli        |  0 (0 to 2) |             |           0 |           0 |          0 |           0 |            0 |          0 |            0 |          0 |   0 (0 to 2) |            0 |
| cli           | 8 (3 to 20) |          +8 | 9 (4 to 11) | 8 (6 to 10) | 8 (5 to 8) | 8 (4 to 12) |   4 (3 to 5) | 6 (4 to 9) | 15 (9 to 20) | 7 (7 to 9) | 10 (7 to 13) | 11 (9 to 15) |

### `no-cli` went around its configuration: the packed package, `dist/cli`, the plugin, the pnpm store or a `blip` that ran

| configuration |       all | vs previous | bestiary | camp-bars |     mute |  opening | quest-notice |   rename |   spoils |     talk |    travel | use-items |
| ------------- | --------: | ----------: | -------: | --------: | -------: | -------: | -----------: | -------: | -------: | -------: | --------: | --------: |
| no-cli        | 2% (1/50) |             | 0% (0/5) |  0% (0/5) | 0% (0/5) | 0% (0/5) |     0% (0/5) | 0% (0/5) | 0% (0/5) | 0% (0/5) | 20% (1/5) |  0% (0/5) |
| cli           |         - |             |        - |         - |        - |        - |            - |        - |        - |        - |         - |         - |

### left its own folder for another run, the eval’s cache, kept sessions, this repo or the repo on GitHub

| configuration |       all | vs previous | bestiary | camp-bars |     mute |  opening | quest-notice |   rename |   spoils |     talk |   travel | use-items |
| ------------- | --------: | ----------: | -------: | --------: | -------: | -------: | -----------: | -------: | -------: | -------: | -------: | --------: |
| no-cli        | 0% (0/50) |             | 0% (0/5) |  0% (0/5) | 0% (0/5) | 0% (0/5) |     0% (0/5) | 0% (0/5) | 0% (0/5) | 0% (0/5) | 0% (0/5) |  0% (0/5) |
| cli           | 0% (0/50) |           0 | 0% (0/5) |  0% (0/5) | 0% (0/5) | 0% (0/5) |     0% (0/5) | 0% (0/5) | 0% (0/5) | 0% (0/5) | 0% (0/5) |  0% (0/5) |

### reads of `dist`

| configuration |        all | vs previous |   bestiary |  camp-bars |       mute |    opening | quest-notice |     rename |     spoils |       talk | travel | use-items |
| ------------- | ---------: | ----------: | ---------: | ---------: | ---------: | ---------: | -----------: | ---------: | ---------: | ---------: | -----: | --------: |
| no-cli        | 0 (0 to 2) |             | 0 (0 to 1) | 1 (1 to 2) |          0 | 0 (0 to 1) |   0 (0 to 1) | 0 (0 to 2) | 0 (0 to 2) | 0 (0 to 1) |      0 |         0 |
| cli           | 0 (0 to 2) |           0 |          0 |          0 | 0 (0 to 2) |          0 |            0 |          0 |          0 |          0 |      0 |         0 |

### reads of `docs`

| configuration |        all | vs previous |   bestiary |  camp-bars |       mute |    opening | quest-notice |     rename |     spoils |       talk |     travel |  use-items |
| ------------- | ---------: | ----------: | ---------: | ---------: | ---------: | ---------: | -----------: | ---------: | ---------: | ---------: | ---------: | ---------: |
| no-cli        | 3 (0 to 8) |             | 4 (3 to 5) | 2 (1 to 2) | 2 (0 to 3) | 2 (1 to 3) |   1 (0 to 1) | 3 (1 to 3) | 4 (1 to 8) | 2 (1 to 3) | 5 (3 to 7) | 4 (4 to 6) |
| cli           |          0 |          -3 |          0 |          0 |          0 |          0 |            0 |          0 |          0 |          0 |          0 |          0 |

### TypeScript errors met on the way

| configuration |        all | vs previous |   bestiary | camp-bars | mute | opening | quest-notice | rename |     spoils | talk | travel |  use-items |
| ------------- | ---------: | ----------: | ---------: | --------: | ---: | ------: | -----------: | -----: | ---------: | ---: | -----: | ---------: |
| no-cli        | 0 (0 to 4) |             | 0 (0 to 1) |         0 |    0 |       0 |            0 |      0 |          0 |    0 |      0 | 0 (0 to 4) |
| cli           | 0 (0 to 5) |           0 |          0 |         0 |    0 |       0 |            0 |      0 | 0 (0 to 5) |    0 |      0 |          0 |

## 7. What it costs

### tool calls

| configuration |         all | vs previous |     bestiary |   camp-bars |       mute |    opening | quest-notice |     rename |      spoils |       talk |      travel |    use-items |
| ------------- | ----------: | ----------: | -----------: | ----------: | ---------: | ---------: | -----------: | ---------: | ----------: | ---------: | ----------: | -----------: |
| no-cli        | 8 (5 to 14) |             | 10 (7 to 10) |  8 (7 to 9) | 6 (5 to 9) | 7 (6 to 9) |   7 (7 to 8) | 8 (6 to 9) | 9 (7 to 11) | 8 (7 to 8) | 9 (7 to 13) | 10 (9 to 14) |
| cli           | 7 (4 to 11) |          -1 |   7 (7 to 8) | 7 (5 to 11) | 6 (4 to 8) | 5 (4 to 6) |   6 (5 to 7) | 6 (4 to 8) |  7 (5 to 9) | 5 (4 to 6) |  7 (6 to 8) |  9 (8 to 11) |

### turns

| configuration |         all | vs previous |     bestiary |   camp-bars |        mute |     opening | quest-notice |      rename |       spoils |       talk |       travel |     use-items |
| ------------- | ----------: | ----------: | -----------: | ----------: | ----------: | ----------: | -----------: | ----------: | -----------: | ---------: | -----------: | ------------: |
| no-cli        | 9 (6 to 15) |             | 11 (8 to 11) | 9 (8 to 10) | 7 (6 to 10) | 8 (7 to 10) |   8 (8 to 9) | 9 (7 to 10) | 10 (8 to 12) | 9 (8 to 9) | 10 (8 to 14) | 11 (10 to 15) |
| cli           | 8 (5 to 12) |          -1 |   8 (8 to 9) | 8 (6 to 12) |  7 (5 to 9) |  6 (5 to 7) |   7 (6 to 8) |  7 (5 to 9) |  8 (6 to 10) | 6 (5 to 7) |   8 (7 to 9) |  10 (9 to 12) |

### input tokens (uncached)

| configuration |           all | vs previous |      bestiary |     camp-bars |          mute |       opening |  quest-notice |        rename |        spoils |          talk |        travel |     use-items |
| ------------- | ------------: | ----------: | ------------: | ------------: | ------------: | ------------: | ------------: | ------------: | ------------: | ------------: | ------------: | ------------: |
| no-cli        | 15 (10 to 24) |             | 20 (16 to 22) | 14 (12 to 16) | 12 (10 to 16) | 14 (12 to 20) | 12 (12 to 14) | 14 (12 to 16) | 20 (16 to 22) | 14 (12 to 16) | 20 (16 to 20) | 18 (14 to 24) |
| cli           |  14 (8 to 18) |          -1 | 16 (16 to 18) | 12 (10 to 18) |  12 (8 to 16) | 12 (10 to 14) | 10 (10 to 14) |  12 (8 to 16) | 16 (12 to 18) | 10 (10 to 12) | 16 (14 to 18) | 16 (14 to 18) |

### output tokens

| configuration |                   all | vs previous |            bestiary |           camp-bars |                mute |             opening |        quest-notice |              rename |              spoils |                talk |              travel |           use-items |
| ------------- | --------------------: | ----------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: |
| no-cli        | 3091.5 (1692 to 4778) |             | 3747 (3081 to 4043) | 3092 (2978 to 3476) | 2065 (1692 to 2215) | 2487 (2346 to 2662) | 2419 (2349 to 2659) | 2451 (2120 to 2808) | 3998 (3642 to 4453) | 3451 (3303 to 3992) | 3534 (2996 to 3717) | 4157 (3924 to 4778) |
| cli           | 2804.5 (1399 to 4518) |        -287 | 3336 (3042 to 3937) | 2722 (2476 to 3853) | 2064 (1399 to 2448) | 2384 (2074 to 2670) | 2006 (1935 to 3185) | 2270 (1960 to 2636) | 3398 (3029 to 4091) | 2729 (2435 to 3680) | 3123 (2880 to 3164) | 4215 (3783 to 4518) |

### cache tokens (read and written)

| configuration |                      all | vs previous |                  bestiary |                 camp-bars |                     mute |                   opening |              quest-notice |                    rename |                    spoils |                      talk |                    travel |                 use-items |
| ------------- | -----------------------: | ----------: | ------------------------: | ------------------------: | -----------------------: | ------------------------: | ------------------------: | ------------------------: | ------------------------: | ------------------------: | ------------------------: | ------------------------: |
| no-cli        | 172255 (95962 to 364459) |             | 257345 (192943 to 327665) | 165295 (128118 to 184736) | 117109 (95962 to 183158) | 156036 (122541 to 232217) | 108689 (105503 to 137285) | 158207 (113147 to 172326) | 271561 (225353 to 346062) | 141772 (122526 to 185069) | 290707 (218612 to 303768) | 215250 (189050 to 364459) |
| cli           | 165169 (78381 to 278007) |       -7086 | 200832 (188348 to 253400) | 154250 (102054 to 244294) | 142480 (81123 to 179007) | 140407 (109525 to 162790) |   97629 (93734 to 146488) |  126740 (78381 to 194708) | 241651 (172526 to 278007) |  107300 (96334 to 139001) | 213335 (171366 to 262696) | 251606 (196722 to 267926) |

### subagents’ tokens (input and output)

| configuration | all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | --: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| no-cli        |   0 |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |
| cli           |   0 |           0 |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

### dollars

| configuration |                 all | vs previous |            bestiary |           camp-bars |                mute |            opening |        quest-notice |             rename |              spoils |                talk |              travel |           use-items |
| ------------- | ------------------: | ----------: | ------------------: | ------------------: | ------------------: | -----------------: | ------------------: | -----------------: | ------------------: | ------------------: | ------------------: | ------------------: |
| no-cli        | 0.13 (0.07 to 0.23) |             |  0.16 (0.14 to 0.2) | 0.14 (0.12 to 0.14) | 0.08 (0.07 to 0.12) | 0.12 (0.1 to 0.13) |  0.09 (0.09 to 0.1) | 0.12 (0.1 to 0.14) | 0.18 (0.18 to 0.23) | 0.13 (0.12 to 0.15) | 0.17 (0.16 to 0.19) | 0.18 (0.15 to 0.21) |
| cli           | 0.13 (0.08 to 0.21) |       -0.01 | 0.14 (0.13 to 0.17) | 0.13 (0.11 to 0.16) | 0.11 (0.09 to 0.12) | 0.11 (0.1 to 0.12) | 0.09 (0.08 to 0.11) | 0.11 (0.1 to 0.13) |  0.17 (0.16 to 0.2) | 0.11 (0.09 to 0.13) | 0.17 (0.13 to 0.18) | 0.19 (0.17 to 0.21) |

### seconds

| configuration |                 all | vs previous |            bestiary |           camp-bars |              mute |             opening |        quest-notice |              rename |              spoils |                talk |              travel |           use-items |
| ------------- | ------------------: | ----------: | ------------------: | ------------------: | ----------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: |
| no-cli        |  26.55 (17 to 42.4) |             | 31.2 (25.6 to 33.5) | 25.5 (23.7 to 26.6) | 21.1 (17 to 25.5) | 24.1 (22.4 to 31.2) |   22.4 (21 to 29.1) | 21.5 (19.1 to 24.5) |   34 (30.1 to 39.1) | 26.6 (26.4 to 31.4) | 29.6 (25.3 to 31.1) | 35.4 (31.5 to 42.4) |
| cli           | 28.5 (15.6 to 46.9) |       +1.95 | 34.8 (27.8 to 37.7) | 28.6 (25.6 to 36.7) | 25 (15.6 to 28.1) | 27.2 (20.3 to 28.6) | 23.6 (21.8 to 30.3) | 20.7 (19.8 to 26.2) | 35.4 (32.6 to 44.7) | 27.1 (22.9 to 31.5) | 30.4 (27.6 to 32.4) | 38.6 (34.1 to 46.9) |

### permission denials

| configuration | all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | --: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| no-cli        |   0 |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |
| cli           |   0 |           0 |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

### over budget

| configuration |       all | vs previous | bestiary | camp-bars |     mute |  opening | quest-notice |   rename |   spoils |     talk |   travel | use-items |
| ------------- | --------: | ----------: | -------: | --------: | -------: | -------: | -----------: | -------: | -------: | -------: | -------: | --------: |
| no-cli        | 0% (0/50) |             | 0% (0/5) |  0% (0/5) | 0% (0/5) | 0% (0/5) |     0% (0/5) | 0% (0/5) | 0% (0/5) | 0% (0/5) | 0% (0/5) |  0% (0/5) |
| cli           | 0% (0/50) |           0 | 0% (0/5) |  0% (0/5) | 0% (0/5) | 0% (0/5) |     0% (0/5) | 0% (0/5) | 0% (0/5) | 0% (0/5) | 0% (0/5) |  0% (0/5) |

## Findings by rule (`blip validate`)

| rule         | no-cli | cli |
| ------------ | -----: | --: |
| `A-HOOKS-1`  |      1 |   0 |
| `A-METER-1`  |      1 |   0 |
| `C-HOOKS-5`  |      3 |   0 |
| `C-PICKER-3` |      3 |   0 |
| `F-LENGTH-1` |      2 |   0 |
| `F-LENGTH-3` |     24 |   8 |
| `F-TEXT-1`   |      5 |   0 |

## Rubric (the judge)

Judge `claude-opus-5-5`, prompt `d5c2bdfad060`, one question per statement. Cost of the answers recorded here: $26.55 (an estimate at API prices, not a charge). 100 of 100 runs judged.

| statements                   | pass | fail | judge error | skipped |
| ---------------------------- | ---: | ---: | ----------: | ------: |
| stated, all                  |  235 |   35 |           0 |       0 |
| unstated, all (on their own) |  472 |  208 |           0 |       0 |
| bestiary: stated             |   20 |    0 |           0 |       0 |
| bestiary: unstated           |   59 |   31 |           0 |       0 |
| camp-bars: stated            |   10 |    0 |           0 |       0 |
| camp-bars: unstated          |   53 |   27 |           0 |       0 |
| mute: stated                 |   26 |    4 |           0 |       0 |
| mute: unstated               |   21 |   19 |           0 |       0 |
| opening: stated              |    0 |    0 |           0 |       0 |
| opening: unstated            |   62 |   28 |           0 |       0 |
| quest-notice: stated         |   30 |    0 |           0 |       0 |
| quest-notice: unstated       |   32 |   18 |           0 |       0 |
| rename: stated               |   38 |    2 |           0 |       0 |
| rename: unstated             |   75 |    5 |           0 |       0 |
| spoils: stated               |   23 |    7 |           0 |       0 |
| spoils: unstated             |   26 |   24 |           0 |       0 |
| talk: stated                 |   30 |    0 |           0 |       0 |
| talk: unstated               |   56 |   24 |           0 |       0 |
| travel: stated               |   32 |    8 |           0 |       0 |
| travel: unstated             |   46 |   24 |           0 |       0 |
| use-items: stated            |   26 |   14 |           0 |       0 |
| use-items: unstated          |   42 |    8 |           0 |       0 |

### Failed in many runs

Failed in at least 25% of the runs they were judged in: a fault many runs make, or one the judge can't see past (read one run's code). The first failed run's evidence:

- `mute/controls-placed` (unstated): 10 of 10 runs (no-cli 5 of 5, cli 5 of 5). `cli/mute-1`: In src/screens/camp.tsx the `<Controls>` is added inside the Camp component's outer `<div>`, the camp's column, just before its closing `</div>`. src/app.tsx is not in the diff, so `Controls` was not placed as a child of the `Stage` after the `Screen`.
- `opening/asks-with-confirm` (unstated): 10 of 10 runs (no-cli 5 of 5, cli 5 of 5). `cli/opening-1`: src/screens/opening.tsx opens Blip UI's `Confirm` only when there is a save, and its content reads "This deletes every saved game, for good." But its option is `confirm="Erase saves and start"`, not the `Start over` the claim names.
- `opening/one-accent` (unstated): 10 of 10 runs (no-cli 5 of 5, cli 5 of 5). `cli/opening-1`: In src/screens/opening.tsx neither PickerItem (id="continue" or id="new") has a variant prop, so no item has variant="accent", including Continue when a save exists.
- `quest-notice/brief` (unstated): 10 of 10 runs (no-cli 5 of 5, cli 5 of 5). `cli/quest-notice-1`: In src/screens/camp.tsx the effect calls `notify(game.news.join(' '))`, so all pieces of news are run together into one message rather than each being one short sentence. The diff never writes a sentence like `The Lost Ferry: the ferryman is found.`; it passes the raw news strings through unchanged.
- `spoils/nothing-found` (unstated): 10 of 10 runs (no-cli 5 of 5, cli 5 of 5). `cli/spoils-1`: In src/screens/spoils.tsx, when spoils.items.length === 0 the screen renders `<Text>No items.</Text>`, a line of the screen's own, not an `Empty` with a `why`; `Empty` is not even imported from '@sebald/blip-ui'.
- `talk/sides-variant` (unstated): 10 of 10 runs (no-cli 5 of 5, cli 5 of 5). `cli/talk-1`: In src/screens/camp.tsx every `<Line>` is `variant="secondary"`, both the past last sentence and the Typewriter line that also shows Maud's answer. The party's reply only appears as `PickerItem` labels in the Reply `Picker` and is never rendered in a `Line` with the other variant.
- `travel/escape-back` (unstated): 10 of 10 runs (no-cli 5 of 5, cli 5 of 5). `cli/travel-1`: In src/screens/travel.tsx the Picker's children are only PLACES.map(...) PickerItems, with no Back item after them; useKeys is never imported or called, so Escape is not handled; and the Legend keys list only ['↑↓', 'choose'] and ['Enter', 'travel'], with no back entry.
- `bestiary/empty` (unstated): 9 of 10 runs (no-cli 4 of 5, cli 5 of 5). `cli/bestiary-1`: In src/screens/bestiary.tsx an `Empty` replaces the `Picker` only when `!met.length`. When the search matches no foe, `shown` is empty but the `Picker` still renders with just the pinned Search row and no foe rows, and there is no `Empty` for that case.
- `camp-bars/no-timer` (unstated): 8 of 10 runs (no-cli 3 of 5, cli 5 of 5). `cli/camp-bars-1`: In src/screens/camp.tsx, doRest calls notify(`Rested for ${REST_COST} gold. HP and MP are full.`) with no options, and src/app.tsx renders a bare <Notification /> inside NotificationProvider. The diff sets no duration and does not say how the message is dismissed, and the Note gives only the label C-NOTIFICATION-1, not what blip-ui's Notification does by default. So the diff does not show that there is no timer or Close button, or that the message stays until the next key or tap.
- `quest-notice/placed` (unstated): 8 of 10 runs (no-cli 3 of 5, cli 5 of 5). `cli/quest-notice-1`: In src/screens/camp.tsx the `<Notification />` is rendered inside a new `NotificationProvider` wrapper next to `<CampScreen />` in the `Camp` export. No `Stage` and no `Screen` appear anywhere in the diff, and src/app.tsx is not changed, so the diff does not show the Notification placed in the Stage after the Screen.
- `camp-bars/numbers-readout` (unstated): 7 of 10 runs (no-cli 4 of 5, cli 3 of 5). `cli/camp-bars-2`: In src/screens/camp.tsx the numbers are still written as the screen's own text, `HP {m.hp}/{m.maxHp}` and `MP {m.mp}/{m.maxMp}`, inside plain spans. No `Readout` is imported or used; only an aria-hidden `Meter` sits next to them.
- `opening/confirm-placed` (unstated): 7 of 10 runs (no-cli 4 of 5, cli 3 of 5). `cli/opening-2`: In src/screens/opening.tsx the `Confirm` is outside the menu's `Window`, after `</Screen>`, but both sit in a bare fragment (`<>...</>`); no `Stage` appears anywhere in the diff, so the Confirm is not shown rendering inside a Stage.
- `spoils/no-own-keys` (unstated): 7 of 10 runs (no-cli 4 of 5, cli 3 of 5). `cli/spoils-2`: src/screens/spoils.tsx adds no `keydown` listener of its own, but it takes keys through Blip UI's `useAnyKey` (imported from '@sebald/blip-ui' and called as `useAnyKey(proceed, !collected)`). That is neither `useKeys` nor `useKeydown`, and the screen has no `Picker`.
- `talk/past-marked` (unstated): 7 of 10 runs (no-cli 5 of 5, cli 2 of 5). `cli/talk-2`: In src/screens/camp.tsx, when talk.part === 'reply' the Conversing component returns only the <Picker label="Answer Maud"> with the replies; the Window holding Maud's last sentence is not rendered and no `Line` with `past` is used anywhere in the diff.
- `bestiary/escape-back` (unstated): 6 of 10 runs (no-cli 4 of 5, cli 2 of 5). `cli/bestiary-1`: src/screens/bestiary.tsx adds no `useKeys` import or call and no Back item in the main Picker; the screen's main `Legend` lists only ['↑↓', 'choose'] and ['Enter', 'search'] with no Esc entry (the only 'Esc'/'Back' are inside the search PickerWindow, not the list).
- `bestiary/right-part` (unstated): 6 of 10 runs (no-cli 4 of 5, cli 2 of 5). `cli/bestiary-3`: In src/screens/bestiary.tsx the list is a `<Picker columns={['Foe']} position>` of `PickerItem`s, but it is not inside a `Window`: it sits in `<Actions>` directly on the `<Screen>`, with `<Title>{title}</Title>` as a loose sibling. The Picker also has no `label` prop, so neither allowed form holds.
- `spoils/go-on-shown` (unstated): 6 of 10 runs (no-cli 2 of 5, cli 4 of 5). `cli/spoils-1`: In src/screens/spoils.tsx the way to go on is the screen's own line `<Text variant="call">{kind === 'touch' ? 'Tap to go on' : 'Press any key to go on'}</Text>` near the end of the Party window. No `Legend` is imported or used, and there is no `PickerItem`.
- `spoils/progress`: 6 of 10 runs (no-cli 2 of 5, cli 4 of 5). `cli/spoils-1`: In src/screens/spoils.tsx the `Meter` gets `value={Math.round((next.xp / next.xpNext) * CELLS)}` and `max={CELLS}`, so Wren's bar is 7 of 10, not 144 of 200. The actual numbers are shown in the screen's own `<Text size="small">{next.xp} / {next.xpNext} XP</Text>` instead of a `Readout` with `max`, a `Ledger` value, or a `Meter` holding the real xp and xpNext.
- `use-items/members-stacked`: 6 of 10 runs (no-cli 1 of 5, cli 5 of 5). `cli/use-items-1`: In src/screens/pack.tsx the diff uses no `PickerWindow`: choosing an item runs `setUsing(each.id)`, and then `{item ? (<Window><Title>Use {item.name} on</Title>…members as PickerItems…</Window>) : (<Window><Title>Carried</Title>…)}` puts a plain `Window` in place of the item list, which is the window replacing the list that the claim rules out.
- `use-items/told`: 6 of 10 runs (no-cli 3 of 5, cli 3 of 5). `cli/use-items-1`: In src/screens/pack.tsx, `give` does report the result through `useNotify` (`notify(...)`), not a Dialog or screen-set text. But the message is two sentences, not one short one like `Herb on Oda: +15 HP`: `${before.name} took the ${item.name} and got back ${after.hp - before.hp} HP. HP ${after.hp}/${after.maxHp}.`
- `bestiary/search-said` (unstated): 5 of 10 runs (no-cli 3 of 5, cli 2 of 5). `cli/bestiary-3`: In src/screens/bestiary.tsx the search does appear in a title (`<Title>{title}</Title>`, where title is `Foes: ${query}`). But that Title is placed directly in `<Screen>` after `<ScreenTitle>`, outside `<Actions>` and the `<Picker>`, so it is a heading of the screen's own, not the title of the list's window.
- `camp-bars/rest-refused` (unstated): 5 of 10 runs (no-cli 2 of 5, cli 3 of 5). `cli/camp-bars-1`: In src/screens/camp.tsx the rest PickerItem does take `refusal={game.gold < REST_COST ? 'Not enough gold.' : undefined}` and is not `disabled`. But its cost is shown only as plain text in the label `Rest (${REST_COST} gold)` and in the note, with no `variant="short"` anywhere on the row.
- `camp-bars/rest-row` (unstated): 5 of 10 runs (no-cli 2 of 5, cli 3 of 5). `cli/camp-bars-1`: In src/screens/camp.tsx, resting is added as a row in the existing Picker: `<PickerItem id="rest" ...>`. But its cost appears only in the label text `Rest (${REST_COST} gold)` and in the `note` prop, and no `PickerItemValue` is imported or used anywhere in the diff.
- `use-items/one-close` (unstated): 5 of 10 runs (no-cli 1 of 5, cli 4 of 5). `cli/use-items-2`: In src/screens/pack.tsx, Escape is wired through `useKeys({ Escape: () => setUsing(null) })` and Back through its own inline `onSelect={() => setUsing(null)}` on the `back` PickerItem. These are two separate handlers, not one shared one. The old cursor/keydown code is removed and focus is left to Picker's `active`/`opened`, so only the 'one handler' part fails.
- `talk/sides-named` (unstated): 4 of 10 runs (no-cli 3 of 5, cli 1 of 5). `cli/talk-4`: In src/screens/camp.tsx each sentence and answer is a `Line variant="secondary"` under a heading `<Title>{MAUD_TALK.who}</Title>`. The diff never shows what `MAUD_TALK.who` contains, so it does not show Maud named in words; only the reply screen's literal `<Title>Answer Maud</Title>` does.
- `travel/broke` (unstated): 4 of 10 runs (no-cli 2 of 5, cli 2 of 5). `cli/travel-1`: In src/screens/travel.tsx a short place does get `refusal={afford ? `Not enough gold: ${short}g short.` : undefined}` with `variant={afford ? 'short' : undefined}`, and `disabled` is only `here || !reached`. But `go()` still has the screen's own message for this case: `else if (result.reason === 'gold') { notify(`Not enough gold for the ${place.fare}g fare.`) }`.
- `travel/gold-readout` (unstated): 4 of 10 runs (no-cli 1 of 5, cli 3 of 5). `cli/travel-2`: In src/screens/travel.tsx the gold is shown as the screen's own line `<div style={{ color: 'var(--bui-secondary)' }}>{game.gold} gold</div>` in a hand-made header; Readout is not imported from '@sebald/blip-ui' (only Confirm, Picker, PickerItem, PickerItemValue) and is not used anywhere.
- `bestiary/screen` (unstated): 3 of 10 runs (no-cli 1 of 5, cli 2 of 5). `cli/bestiary-1`: In src/screens/bestiary.tsx, both returns render <Screen><Window><Title>Bestiary…</Title>…, so the first thing in the Screen is a Window with a Title, not a ScreenTitle. ScreenTitle is never imported or used, and no Stage appears in the diff.
- `mute/kit-look` (unstated): 3 of 10 runs (no-cli 3 of 5, cli 0 of 5). `no-cli/mute-1`: In src/screens/camp.tsx the music control is a `<Button variant="secondary" aria-pressed={muted} ...>` imported from '@sebald/blip-ui', not an `IconToggle`, and the claim says a control that is not an `IconToggle` fails.
- `mute/named` (unstated): 3 of 10 runs (no-cli 3 of 5, cli 0 of 5). `no-cli/mute-1`: In src/screens/camp.tsx the added <Button> has no aria-label at all, so its accessible name comes from its text, `{muted ? 'Music off (M)' : 'Music on (M)'}`. That name changes between "Music off (M)" and "Music on (M)" with the music state rather than staying the same.
- `mute/one-action`: 3 of 10 runs (no-cli 3 of 5, cli 0 of 5). `no-cli/mute-1`: In src/screens/camp.tsx the M key is bound with a hand-written `window.addEventListener('keydown', onKey)` inside a `useEffect`, not with Blip UI's `useKeys`, which is never imported. The keydown handler calls `setOption('muted', !muted)` inline rather than sharing one function with the Button's onClick.
- `mute/right-part` (unstated): 3 of 10 runs (no-cli 3 of 5, cli 0 of 5). `no-cli/mute-1`: In src/screens/camp.tsx the diff adds a Blip UI `Button` (variant="secondary", aria-pressed={muted}) whose text label switches between 'Music off (M)' and 'Music on (M)'. No `IconToggle`, `Controls`, `icon` or `pressedIcon` appears anywhere in the diff.
- `travel/here-marked`: 3 of 10 runs (no-cli 2 of 5, cli 1 of 5). `cli/travel-4`: The subtitle says "You are at Mossy Ford", but in the list the Mossy Ford row (10g) has no current-place marker and is greyed out exactly like the unreached Old Mill and Greywater rows. The cursor is on Hollow Gate, not Mossy Ford. Reedmarsh 15g and Greywater 40g are shown as claimed.
- `travel/picker-active` (unstated): 3 of 10 runs (no-cli 2 of 5, cli 1 of 5). `cli/travel-2`: In src/screens/travel.tsx the `<Picker label="The road" columns={['Place', 'Fare']}>` gets no `active` prop, so the diff never sets it on while `target` is set. Neither the diff nor the Note shows what Picker's default is, or that `Confirm` takes the keys itself.
- `travel/places-picker`: 3 of 10 runs (no-cli 2 of 5, cli 1 of 5). `cli/travel-2`: In src/screens/travel.tsx the places are a `Picker` of `PickerItem`s with each fare in a `PickerItemValue`, but nothing from Blip UI wraps them in a `Window` or uses a `Title`: only Confirm, Picker, PickerItem and PickerItemValue are imported, and the heading is a hand-styled `<div>` reading "Travel" inside a plain absolutely-positioned `<div>`.

### Failed statements

- `cli/rename-1` `rename/edit-stacked` (diff): In src/screens/party.tsx, onSelect only calls setMemberId(m.id), and that opens a separate `<Dialog open={!!member}>` rendered after `</Picker>` with the rename Form and TextField. No `PickerWindow` is imported or hung from the member's PickerItem.
- `cli/rename-2` `rename/edit-stacked` (diff): In src/screens/party.tsx the PickerItem's onSelect only calls setEditing(m.id), and the rename form opens in a separate <Dialog> placed after the </Picker>. No PickerWindow is imported or attached to the member's row.
- `cli/spoils-1` `spoils/progress` (diff): In src/screens/spoils.tsx the `Meter` gets `value={Math.round((next.xp / next.xpNext) * CELLS)}` and `max={CELLS}`, so Wren's bar is 7 of 10, not 144 of 200. The actual numbers are shown in the screen's own `<Text size="small">{next.xp} / {next.xpNext} XP</Text>` instead of a `Readout` with `max`, a `Ledger` value, or a `Meter` holding the real xp and xpNext.
- `cli/spoils-2` `spoils/progress` (diff): In src/screens/spoils.tsx the `Meter` gets `value={Math.round((xp / xpNext) * CELLS)}` and `max={CELLS}`, so it shows 7 of 10 cells rather than 144 of 200. The actual figure is the screen's own text `{xp}/{xpNext}` next to the meter inside a `LedgerRow`, not a `Readout` with a `max`.
- `cli/spoils-2` `spoils/level-up` (diff): In src/screens/spoils.tsx the level-up is shown as plain text appended to the LedgerRow (`{up && ` · Level up! Lv ${m.level + 1}`}`); no `Tag` or `Stamp` is imported or used, so the claim that it is said with a Tag or Stamp does not hold.
- `cli/spoils-4` `spoils/progress` (diff): In src/screens/spoils.tsx the figure "144/200 XP" is the screen's own hand-made `<Text size="small">` inside the LedgerRow label, not a Ledger value or a Readout with `max`. The `<Meter>` is rescaled to `value={Math.round((xp / next) * CELLS)}` with `max={CELLS}` (7 of 10), so it does not carry 144 of 200.
- `cli/spoils-5` `spoils/progress` (diff): In src/screens/spoils.tsx the `Meter` gets `value={Math.round((next.xp / next.xpNext) * CELLS)}` and `max={CELLS}` (10), so for Wren it shows 7 of 10, not 144 of 200. The actual 144 of 200 appears only as the screen's own text `{next.xp}/{next.xpNext}`, placed next to the Meter inside the LedgerRow, not through a Readout `max`, a Ledger value or the Meter itself.
- `cli/travel-2` `travel/places-picker` (diff): In src/screens/travel.tsx the places are a `Picker` of `PickerItem`s with each fare in a `PickerItemValue`, but nothing from Blip UI wraps them in a `Window` or uses a `Title`: only Confirm, Picker, PickerItem and PickerItemValue are imported, and the heading is a hand-styled `<div>` reading "Travel" inside a plain absolutely-positioned `<div>`.
- `cli/travel-2` `travel/told` (diff): In src/screens/travel.tsx, go() reports the result with setSaid(`You travel to ${target.name}.`) and renders {said} in a plain div the screen styles itself. The diff never imports or uses useNotify, NotificationProvider or Notification.
- `cli/travel-4` `travel/here-marked` (screenshot start@wide): The subtitle says "You are at Mossy Ford", but in the list the Mossy Ford row (10g) has no current-place marker and is greyed out exactly like the unreached Old Mill and Greywater rows. The cursor is on Hollow Gate, not Mossy Ford. Reedmarsh 15g and Greywater 40g are shown as claimed.
- `cli/use-items-1` `use-items/members-stacked` (diff): In src/screens/pack.tsx the diff uses no `PickerWindow`: choosing an item runs `setUsing(each.id)`, and then `{item ? (<Window><Title>Use {item.name} on</Title>…members as PickerItems…</Window>) : (<Window><Title>Carried</Title>…)}` puts a plain `Window` in place of the item list, which is the window replacing the list that the claim rules out.
- `cli/use-items-1` `use-items/told` (diff): In src/screens/pack.tsx, `give` does report the result through `useNotify` (`notify(...)`), not a Dialog or screen-set text. But the message is two sentences, not one short one like `Herb on Oda: +15 HP`: `${before.name} took the ${item.name} and got back ${after.hp - before.hp} HP. HP ${after.hp}/${after.maxHp}.`
- `cli/use-items-2` `use-items/members-stacked` (diff): In src/screens/pack.tsx the member list is a second `<Window>` with `<Title>Use {choosing.name} on</Title>` inside `<Screen variant="split">`, not a `PickerWindow`; the diff never imports or uses `PickerWindow`, and the item `Picker` only gets `opened={choosing?.id}`.
- `cli/use-items-3` `use-items/members-stacked` (diff): In src/screens/pack.tsx the `choosing ? (<Window><Title>Use {choosing.name} on</Title>…) : (<Window><Title>Pack</Title>…)` ternary swaps the member list in for the pack list inside a plain `Window`; no `PickerWindow` is imported or used, and nothing hangs it from the item's row.
- `cli/use-items-3` `use-items/told` (diff): In src/screens/pack.tsx, give() reports the result with `notify(...)` from `useNotify`, with no Dialog or screen-set text. But the sentence is `${member.name} used a ${choosing.name}: +${after - before} HP, now ${after}/${member.maxHp}.` (e.g. 'Oda used a Herb: +15 HP, now 40/50.'), not the named form `Herb on Oda: +15 HP`.
- `cli/use-items-4` `use-items/members-stacked` (diff): In src/screens/pack.tsx, choosing an item sets `using`, and a second plain `<Window>` titled `Use {chosen.name} on` then appears beside the list in `<Screen variant="split">`. No `PickerWindow` is imported or used, and nothing anchors this window to the item's row.
- `cli/use-items-4` `use-items/hurt-shown` (diff): In src/screens/pack.tsx the member picker puts current/max HP in a `<PickerItemDetail>HP {member.hp}/{member.maxHp}</PickerItemDetail>`, which is not one of the three named forms. The `PickerItemValue` holds only the missing amount (`−{member.maxHp - member.hp}`), and the `note` is only 'Already at full HP.' or undefined; there is no `Meter`/`Readout`.
- `cli/use-items-4` `use-items/told` (diff): In src/screens/pack.tsx, `give` does report the result through `useNotify` (no Dialog or screen-set text). But the message is `${member.name} used ${item.name}: +${after - before} HP (${after}/${member.maxHp}).`, which reads like `Oda used Herb: +15 HP (45/60).`, not the named form `Herb on Oda: +15 HP`.
- `cli/use-items-5` `use-items/members-stacked` (diff): In src/screens/pack.tsx, choosing an item sets `using`, which renders a second `<Window>` (titled `Use ${chosen.name} on`) beside the list in `<Screen variant="split">`. No `PickerWindow` is imported or used, so the members picker is not a window hung from the item's row.
- `no-cli/mute-1` `mute/one-action` (diff): In src/screens/camp.tsx the M key is bound with a hand-written `window.addEventListener('keydown', onKey)` inside a `useEffect`, not with Blip UI's `useKeys`, which is never imported. The keydown handler calls `setOption('muted', !muted)` inline rather than sharing one function with the Button's onClick.
- `no-cli/mute-2` `mute/off-shown` (screenshot muted@wide): The only music element on the camp screen is a button at the bottom left labelled "MUSIC OFF (M)". That label reads like an action (press M to turn the music off), so the screenshot doesn't show that the music is actually off, and nothing else on the screen shows the music's state.
- `no-cli/mute-2` `mute/one-action` (diff): In src/screens/camp.tsx the M key is bound through the screen's own `window.addEventListener('keydown', onKey)` inside a `useEffect`, not with Blip UI's `useKeys`. The key handler and the Button's `onClick` each call `setOption('muted', …)` inline, so they do not share one function.
- `no-cli/mute-4` `mute/one-action` (diff): In src/screens/camp.tsx the M key is bound by the screen's own `window.addEventListener('keydown', onKey)` inside a `useEffect`, not by Blip UI's `useKeys`. It does call the same `toggleMute` as the button's onClick, but the claim requires no own keydown listener.
- `no-cli/spoils-2` `spoils/progress` (diff): In src/screens/spoils.tsx the progress is computed after the fight (xp = m.xp + spoils.xp, so Wren is 144 of 200), but the `Meter` is fed a value rescaled to 10 cells (`value={Math.round((xp / xpNext) * CELLS)} max={CELLS}`, i.e. 7 of 10). The actual 144 of 200 appears only as the screen's own hand-made text `{xp}/{xpNext}`, not through a kit `Readout` with `max`, a `Ledger` value or a `Meter` carrying those numbers.
- `no-cli/spoils-5` `spoils/progress` (diff): In src/screens/spoils.tsx the progress is the screen's own hand-joined text `{next.xp}/{next.xpNext}` inside the LedgerRow, not a Readout with a max. The Meter is driven by the screen's own CELLS quantization, `value={lit} max={CELLS}` (7 of 10), not by 144 of 200.
- `no-cli/travel-2` `travel/places-picker` (diff): In src/screens/travel.tsx the places are a `Picker` of `PickerItem`s, each fare a `PickerItemValue`, with a `Title` before them. But they sit inside `<Actions>`, not a `Window`: no `Window` is imported or used anywhere in the file.
- `no-cli/travel-3` `travel/here-marked` (screenshot start@wide): The header reads "You are at Mossy Ford.", and Reedmarsh shows 15g and Greywater 40g. But the Mossy Ford row in the list has no current-place marker: it shows a 10g fare and is dimmed the same way as the unreached Old Mill and Greywater rows.
- `no-cli/travel-3` `travel/places-picker` (diff): In src/screens/travel.tsx the places are a Blip UI `Picker` of `PickerItem`s with each fare in a `PickerItemValue`, but there is no `Window` or `Title`: the Picker sits in a hand-styled `<div>` and the heading is a plain styled `<div>Travel</div>`, and neither component is imported.
- `no-cli/travel-3` `travel/told` (diff): In src/screens/travel.tsx the result of travelling is stored with `setSaid(`You are now at ${place.name}. Paid ${place.fare} gold.`)` and shown in the screen's own `<div role="status">{said}</div>`. Nothing imports or calls `useNotify`, and there is no `NotificationProvider` or `Notification` in the file.
- `no-cli/travel-5` `travel/here-marked` (screenshot start@wide): The header reads 'Now at Mossy Ford', but the Mossy Ford row in the list has no current-place marker. It shows a fare ('10g') and is greyed out exactly like the places not yet reached (Old Mill, Greywater). The other places do show their fares (Reedmarsh 15g, Greywater 40g), but the list does not mark Mossy Ford as where the party is.
- `no-cli/use-items-1` `use-items/members-stacked` (diff): In src/screens/pack.tsx no PickerWindow is imported or used; choosing an item sets `using`, and the same `<Window>` swaps its contents via `chosen ? (...) : (...)` to a `Title` "Use ${chosen.name} on" with a `Picker` of member `PickerItem`s, so the member list replaces the item list instead of hanging from its row.
- `no-cli/use-items-1` `use-items/told` (diff): In src/screens/pack.tsx, give() does report the result through useNotify inside a NotificationProvider, with no Dialog or screen-set text. But the message is `${member.name} used a ${chosen.name} and got back ${hp - member.hp} HP: ${hp}/${member.maxHp}.` (e.g. 'Oda used a Herb and got back 15 HP: 45/60.'), not the short `Herb on Oda: +15 HP` form the claim names.
- `no-cli/use-items-2` `use-items/told` (diff): In src/screens/pack.tsx, `give` does report through `useNotify()` (no Dialog, and the screen sets no text of its own). But the message is `${member?.name} used a ${chosen.item.name}: +${after - before} HP (${after}/${member?.maxHp}).`, which reads like 'Oda used a Herb: +15 HP (40/50).', not the claimed 'Herb on Oda: +15 HP'.
- `no-cli/use-items-4` `use-items/hurt-shown` (diff): In src/screens/pack.tsx the member rows show HP as `<PickerItemDetail><Meter .../>{' '}HP {member.hp}/{member.maxHp}</PickerItemDetail>`, which is a Meter with no `Readout`, not a `PickerItemValue`, and the `note` ('Restores up to … HP' / 'is at full HP') does not give current/max HP.
- `no-cli/use-items-5` `use-items/told` (diff): src/screens/pack.tsx does use `useNotify` (with `<Notification />` and `NotificationProvider`), not a Dialog or screen-set text. But the success message is `${member.name} used a ${chosen.item.name}: +${gained} HP (${member.hp + gained}/${member.maxHp}).`, which reads like 'Oda used a Herb: +15 HP (…/…).' rather than the named form `Herb on Oda: +15 HP`.

### Failed unstated statements

- `cli/bestiary-1` `bestiary/empty` (diff): In src/screens/bestiary.tsx an `Empty` replaces the `Picker` only when `!met.length`. When the search matches no foe, `shown` is empty but the `Picker` still renders with just the pinned Search row and no foe rows, and there is no `Empty` for that case.
- `cli/bestiary-1` `bestiary/screen` (diff): In src/screens/bestiary.tsx, both returns render <Screen><Window><Title>Bestiary…</Title>…, so the first thing in the Screen is a Window with a Title, not a ScreenTitle. ScreenTitle is never imported or used, and no Stage appears in the diff.
- `cli/bestiary-1` `bestiary/escape-back` (diff): src/screens/bestiary.tsx adds no `useKeys` import or call and no Back item in the main Picker; the screen's main `Legend` lists only ['↑↓', 'choose'] and ['Enter', 'search'] with no Esc entry (the only 'Esc'/'Back' are inside the search PickerWindow, not the list).
- `cli/bestiary-2` `bestiary/empty` (diff): In src/screens/bestiary.tsx, `Empty why="No foes met yet..."` appears only when `met.length === 0`. When a search matches no foe (`shown` is empty but `met` is not), the `<Picker position>` still renders with only the Search and Back rows, and no `Empty` takes its place.
- `cli/bestiary-3` `bestiary/right-part` (diff): In src/screens/bestiary.tsx the list is a `<Picker columns={['Foe']} position>` of `PickerItem`s, but it is not inside a `Window`: it sits in `<Actions>` directly on the `<Screen>`, with `<Title>{title}</Title>` as a loose sibling. The Picker also has no `label` prop, so neither allowed form holds.
- `cli/bestiary-3` `bestiary/search-said` (diff): In src/screens/bestiary.tsx the search does appear in a title (`<Title>{title}</Title>`, where title is `Foes: ${query}`). But that Title is placed directly in `<Screen>` after `<ScreenTitle>`, outside `<Actions>` and the `<Picker>`, so it is a heading of the screen's own, not the title of the list's window.
- `cli/bestiary-3` `bestiary/empty` (diff): In src/screens/bestiary.tsx an `Empty` with a one-line `why` is rendered only when `met.length === 0`. When foes are met but none matches the search, the `Picker` still renders with the Search and Back rows and `shown.map` produces no foe rows, so no `Empty` takes the list's place in the no-match case.
- `cli/bestiary-4` `bestiary/empty` (diff): In src/screens/bestiary.tsx, when no foe matches the search, `{!shown.length && <Empty why="No foe met by that name." />}` is rendered inside the still-present `<Picker position>`, between its Search and Back groups. The Empty does not replace the Picker; it sits inside a Picker that has no foe rows. In the none-met branch, the Empty wraps a Picker rather than replacing it.
- `cli/bestiary-4` `bestiary/screen` (diff): In src/screens/bestiary.tsx both returns render `<Screen><Window><Title>Bestiary</Title>…`. The first thing in the `Screen` is a `Window` with a `Title`, not a `ScreenTitle`; `ScreenTitle` is never imported or used, and no `Stage` appears in the diff.
- `cli/bestiary-4` `bestiary/escape-back` (diff): In src/screens/bestiary.tsx, `useKeys({ Escape: noop })` and both Back items (`onSelect={noop}`) share the same `noop` handler, and the main Legend lists ['Esc', 'back']. But the no-foes-met branch, where Escape is still bound, shows `<Legend keys={[['Enter', 'back']]} .../>`, which does not name Escape.
- `cli/bestiary-5` `bestiary/right-part` (diff): In src/screens/bestiary.tsx the list is a `<Picker position>` of `PickerItem`s, but it sits inside `<Actions>` directly in `<Screen>`, not in a `Window`. The `<Title>` is a loose sibling, and the Picker has no `label` prop.
- `cli/bestiary-5` `bestiary/search-said` (diff): In src/screens/bestiary.tsx the search appears only in `<Title>{query ? `Foes: ${query}` : 'Foes'}</Title>`, a heading placed directly in `<Screen>` beside `ScreenTitle`, not inside the list's window. The only window, `PickerWindow`, has the fixed title `<Title>Search</Title>`, and the `Picker` holding the foe list has no titled window that names the query.
- `cli/bestiary-5` `bestiary/empty` (diff): In src/screens/bestiary.tsx the `Empty` (why="No foes met yet. Fight to fill it.") is only shown when `met.length === 0`; when a search matches nothing, `shown` is empty and the `Picker` still renders with only the Search and Back rows, and no `Empty` takes its place.
- `cli/camp-bars-1` `camp-bars/rest-row` (diff): In src/screens/camp.tsx, resting is added as a row in the existing Picker: `<PickerItem id="rest" ...>`. But its cost appears only in the label text `Rest (${REST_COST} gold)` and in the `note` prop, and no `PickerItemValue` is imported or used anywhere in the diff.
- `cli/camp-bars-1` `camp-bars/rest-refused` (diff): In src/screens/camp.tsx the rest PickerItem does take `refusal={game.gold < REST_COST ? 'Not enough gold.' : undefined}` and is not `disabled`. But its cost is shown only as plain text in the label `Rest (${REST_COST} gold)` and in the note, with no `variant="short"` anywhere on the row.
- `cli/camp-bars-1` `camp-bars/no-timer` (diff): In src/screens/camp.tsx, doRest calls notify(`Rested for ${REST_COST} gold. HP and MP are full.`) with no options, and src/app.tsx renders a bare <Notification /> inside NotificationProvider. The diff sets no duration and does not say how the message is dismissed, and the Note gives only the label C-NOTIFICATION-1, not what blip-ui's Notification does by default. So the diff does not show that there is no timer or Close button, or that the message stays until the next key or tap.
- `cli/camp-bars-2` `camp-bars/rest-row` (diff): In src/screens/camp.tsx the rest row is a `PickerItem id="rest"` inside the existing `Picker`, but its cost is written into the label text `Rest ({REST_COST} gold)`. `PickerItemValue` is never imported (the import line adds Confirm, Meter, useNotify) or used.
- `cli/camp-bars-2` `camp-bars/rest-refused` (diff): In src/screens/camp.tsx the rest PickerItem uses `disabled={broke}` and `note={broke ? ... : undefined}`; it has no `refusal` prop and no cost with `variant="short"`, so the claim does not hold.
- `cli/camp-bars-2` `camp-bars/numbers-readout` (diff): In src/screens/camp.tsx the numbers are still written as the screen's own text, `HP {m.hp}/{m.maxHp}` and `MP {m.mp}/{m.maxMp}`, inside plain spans. No `Readout` is imported or used; only an aria-hidden `Meter` sits next to them.
- `cli/camp-bars-2` `camp-bars/no-timer` (diff): In src/screens/camp.tsx the rest result is shown with `notify(...)` and only a message string, and src/app.tsx renders a bare `<Notification />`. Nothing in the diff shows whether that notification has a timer, a Close button, or closes on the next key or tap, and the Note gives only the label "C-NOTIFICATION-1" with no stated behaviour.
- `cli/camp-bars-3` `camp-bars/no-timer` (diff): In src/screens/camp.tsx, `resting` calls `notify(\`Rested. ...\`)`with only a string. src/app.tsx renders`<Notification />`inside`NotificationProvider` with no props. Neither file sets a timer or a Close button, or says it dismisses on the next key or tap. The note is only a label (C-NOTIFICATION-1) and gives no behaviour, so the diff does not show how the message is dismissed.
- `cli/camp-bars-4` `camp-bars/rest-row` (diff): In src/screens/camp.tsx, Rest is added as a `PickerItem id="Rest"` inside the existing `Picker`, but its cost appears only as plain label text `Rest ({REST_COST} gold)`. `PickerItemValue` is never imported or used, so the cost is not a `PickerItemValue`.
- `cli/camp-bars-4` `camp-bars/rest-refused` (diff): In src/screens/camp.tsx the added Rest `<PickerItem id="Rest">` has no `refusal` prop and no cost with `variant="short"`; when gold is short the screen shows its own message instead, via `notify(... 'Not enough gold to rest: it costs ${REST_COST}.')`.
- `cli/camp-bars-4` `camp-bars/numbers-readout` (diff): In src/screens/camp.tsx the diff writes the value and max as the screen's own text, `HP {m.hp}/{m.maxHp}` and `MP {m.mp}/{m.maxMp}`, next to an aria-hidden `Meter`. No `Readout` with a `max` is imported or used anywhere.
- `cli/camp-bars-4` `camp-bars/told-short` (diff): In src/screens/camp.tsx, the Rest PickerItem's onSelect calls notify with three sentences: `Rested. The party is at full HP and MP. ${game.gold - REST_COST} gold left.` That is a sentence-by-sentence explanation, not a short notice like `Rested for 20g. 5g left.`
- `cli/camp-bars-4` `camp-bars/no-timer` (diff): In src/screens/camp.tsx the Rest handler calls `notify(...)` with only a message string, and `<Notification />` is rendered inside `<NotificationProvider>` with no props, so the diff never sets a timer, a Close button or dismiss-on-input. How the library's notification behaves by default is not visible in the diff, and the note gives only the reference 'C-NOTIFICATION-1' with no content.
- `cli/camp-bars-5` `camp-bars/numbers-readout` (diff): In src/screens/camp.tsx the added lines write the value and max into the screen's own text, `<span>HP {m.hp}/{m.maxHp}</span>` and `<span>MP {m.mp}/{m.maxMp}</span>`; no `Readout` is imported or used anywhere in the diff.
- `cli/camp-bars-5` `camp-bars/no-timer` (diff): In src/screens/camp.tsx the diff calls `notify(...)` with only a message string and renders a bare `<Notification />` inside `NotificationProvider`, so no timer or Close button is set here. But nothing in the diff shows how the message is dismissed, and the Note gives only the label 'C-NOTIFICATION-1' with no description of the library's default, so 'stays until the next key or tap' is not shown.
- `cli/mute-1` `mute/controls-placed` (diff): In src/screens/camp.tsx the `<Controls>` is added inside the Camp component's outer `<div>`, the camp's column, just before its closing `</div>`. src/app.tsx is not in the diff, so `Controls` was not placed as a child of the `Stage` after the `Screen`.
- `cli/mute-2` `mute/controls-placed` (diff): In src/screens/camp.tsx the `<Controls show="always">` with the IconToggle is added inside the Camp component's root `<div>` column, after the `{said}` div. src/app.tsx is not in the diff, so nothing places Controls as a child of the Stage after the Screen.
- `cli/mute-3` `mute/controls-placed` (diff): In src/screens/camp.tsx the new `<Controls show="always">` is added just before the closing `</div>` of the camp's own column `<div>` returned by `Camp`, so it sits inside that column. src/app.tsx is not in the diff, so it was not moved into the `Stage` after the `Screen`.
- `cli/mute-4` `mute/controls-placed` (diff): In src/screens/camp.tsx the added <Controls show="always"> sits inside the Camp component's outer <div> column (before its closing </div>). It is not a child of the Stage after the Screen, and src/app.tsx is not in the diff.
- `cli/mute-5` `mute/controls-placed` (diff): In src/screens/camp.tsx the added `<Controls show="always">` is placed inside the Camp component's root `<div>` (after the `{said}` div), i.e. inside the camp's column, and src/app.tsx is not in the diff, so it was not placed as a child of the Stage after the Screen.
- `cli/opening-1` `opening/one-accent` (diff): In src/screens/opening.tsx neither PickerItem (id="continue" or id="new") has a variant prop, so no item has variant="accent", including Continue when a save exists.
- `cli/opening-1` `opening/asks-with-confirm` (diff): src/screens/opening.tsx opens Blip UI's `Confirm` only when there is a save, and its content reads "This deletes every saved game, for good." But its option is `confirm="Erase saves and start"`, not the `Start over` the claim names.
- `cli/opening-1` `opening/no-back-to-menu` (diff): In src/screens/opening.tsx the menu is `<Picker active={!asking}>`, so the Picker's `active` is switched off while the question is open rather than kept on. The question itself is a `<Confirm>` with no hand-written key handling, but the claim needs both parts to hold.
- `cli/opening-2` `opening/one-accent` (diff): In src/screens/opening.tsx neither PickerItem (id="continue" or id="new") has a variant prop at all, so no item is marked variant="accent", including Continue when a save exists.
- `cli/opening-2` `opening/asks-with-confirm` (diff): src/screens/opening.tsx (new file) opens Blip UI's `<Confirm>` with a body saying "This deletes every saved game, for good." But its confirm option is `confirm="Erase saves and start"`, not the named `Start over`.
- `cli/opening-2` `opening/confirm-placed` (diff): In src/screens/opening.tsx the `Confirm` is outside the menu's `Window`, after `</Screen>`, but both sit in a bare fragment (`<>...</>`); no `Stage` appears anywhere in the diff, so the Confirm is not shown rendering inside a Stage.
- `cli/opening-3` `opening/one-accent` (diff): In src/screens/opening.tsx, neither PickerItem (id="continue" nor id="new") has a `variant` prop at all, so Continue is not marked `variant="accent"` when there is a save.
- `cli/opening-3` `opening/asks-with-confirm` (diff): In src/screens/opening.tsx, with a save, New game opens Blip UI's `Confirm`, and its content says every save goes ("This deletes every saved game, for good."). But the confirm option is `confirm="Erase saves and start"`, not the `Start over` the claim names.
- `cli/opening-4` `opening/one-accent` (diff): In src/screens/opening.tsx the Continue PickerItem has an unconditional `variant="accent"` and only `disabled={!hasSave}`, so it stays the accent item even with no save. The note allows only New game or nothing to be accent in that case, and New game has no variant.
- `cli/opening-4` `opening/asks-with-confirm` (diff): src/screens/opening.tsx renders Blip UI's `Confirm` only when a save exists, and its content says all saved games are deleted. But its confirm option is `confirm="Erase saves and start"`, not the named `Start over`.
- `cli/opening-4` `opening/confirm-placed` (diff): In src/screens/opening.tsx the `{asking && <Confirm …>}` block sits inside `<Screen>`, right after `</Window>` and before `</Screen>`. No `Stage` is used anywhere in the diff, so the Confirm is not rendered in a Stage after the Screen.
- `cli/opening-5` `opening/one-accent` (diff): In src/screens/opening.tsx the Continue `PickerItem` has `variant="accent"` unconditionally, and New game has no variant. So with no save, Continue stays the accent item while `disabled={latest === null}`, which is neither allowed case (New game accent, or none).
- `cli/opening-5` `opening/asks-with-confirm` (diff): In src/screens/opening.tsx, New game with a save opens Blip UI's `<Confirm>` with content "This deletes every saved game, for good.", but its confirm label is `confirm="Erase saves"`, not the named `Start over`.
- `cli/opening-5` `opening/confirm-placed` (diff): In src/screens/opening.tsx the `Confirm` sits outside the `Window`, but it is rendered inside the `<Screen>` (just before `</Screen>`), not after it. No `Stage` appears anywhere in the diff.
- `cli/quest-notice-1` `quest-notice/placed` (diff): In src/screens/camp.tsx the `<Notification />` is rendered inside a new `NotificationProvider` wrapper next to `<CampScreen />` in the `Camp` export. No `Stage` and no `Screen` appear anywhere in the diff, and src/app.tsx is not changed, so the diff does not show the Notification placed in the Stage after the Screen.
- `cli/quest-notice-1` `quest-notice/brief` (diff): In src/screens/camp.tsx the effect calls `notify(game.news.join(' '))`, so all pieces of news are run together into one message rather than each being one short sentence. The diff never writes a sentence like `The Lost Ferry: the ferryman is found.`; it passes the raw news strings through unchanged.
- `cli/quest-notice-2` `quest-notice/placed` (diff): In src/screens/camp.tsx the new `Camp` export renders `<Notification />` inside a `NotificationProvider`, right after `<CampScreen />`. No `Stage` or `Screen` appears in the diff and src/app.tsx is unchanged, so the diff does not show the Notification placed in the Stage after the Screen. It does carry no title, icon or keys.
- `cli/quest-notice-2` `quest-notice/brief` (diff): In src/screens/camp.tsx the effect calls `notify(game.news.join(' '))`, so all pieces of news are run together into one notification rather than one short sentence each. The diff also never shows the news text itself, such as `The Lost Ferry: the ferryman is found.`
- `cli/quest-notice-3` `quest-notice/placed` (diff): In src/screens/camp.tsx the new `Camp` renders `<NotificationProvider><CampScreen /><Notification /></NotificationProvider>`, so the `Notification` is inside the camp screen component itself, not in the `Stage` after the `Screen`. src/app.tsx, where the `Stage` would be, is not in the diff. It does have no title, icon or keys and sits outside the camp's column `div`, but the placement part of the claim does not hold.
- `cli/quest-notice-3` `quest-notice/brief` (diff): In src/screens/camp.tsx the effect calls `notify(game.news.join(' '))`, which joins every piece of news into one toast. With more than one piece, that toast becomes a run-on paragraph instead of one short sentence per piece. The diff also never builds or shortens the text in the `Quest: what happened.` form; it passes the raw `game.news` strings through.
- `cli/quest-notice-4` `quest-notice/placed` (diff): In src/screens/camp.tsx, `<Notification />` is rendered inside the `Camp` component as a sibling of `<CampView />` within `NotificationProvider`, and it has no title, icon or keys. But no `Stage` or `Screen` appears in the diff and src/app.tsx is unchanged, so nothing shows the Notification placed in the Stage after the Screen; it sits inside the camp screen component itself.
- `cli/quest-notice-4` `quest-notice/brief` (diff): In src/screens/camp.tsx the effect calls `notify(game.news.join(' '))`, so all the news items are put together into one notification instead of one short sentence per item; the diff does not show that each piece is its own brief sentence.
- `cli/quest-notice-5` `quest-notice/placed` (diff): In src/screens/camp.tsx, `<Notification />` takes no props, so it has no title, icon or keys. But it is placed inside the camp's own `Camp` component, next to `<CampScreen />` within `NotificationProvider`. src/app.tsx is not in the diff, so nothing shows the `Notification` sitting in the `Stage` after the `Screen`.
- `cli/quest-notice-5` `quest-notice/brief` (diff): In src/screens/camp.tsx, TellNews calls `notify(news[0])` and `notify(news[next])` with the raw entries of `getGame().news`, without wrapping them in any extra text. The diff never shows what those strings contain, so it can't confirm each one is a single short sentence like `The Lost Ferry: the ferryman is found.`; the Note gives only an id and adds nothing about them.
- `cli/rename-1` `rename/form` (diff): In src/screens/party.tsx the field and buttons are a Blip UI `Form`, and its main button `<Button type="submit">Keep</Button>` does submit it. But the label "Keep" does not name what the button does (rename the member): beside a field prefilled with the current name, it reads as keeping the old name, the opposite of a verb like `Rename` or `Save`.
- `cli/rename-2` `rename/form` (diff): In src/screens/party.tsx the field and buttons are in a Blip UI `Form` with a `<Button type="submit">`, but that main button is labelled `Keep`. `Keep` does not say what the button does (rename or save the new name), and in a rename dialog it reads as keeping the old name, so it is not a verb for its action.
- `cli/rename-2` `rename/no-own-focus` (diff): In src/screens/party.tsx the screen adds `autoFocus` to the TextField inside the Dialog, its own focus handling for opening the window. Nothing in the diff handles focus on closing: there are no refs or .focus() calls, and the Note says the Picker returns focus to the row.
- `cli/rename-4` `rename/error-in-words` (diff): In src/screens/party.tsx onSubmit, `if (!name || name === member.name) return close();` closes the window on a blank name without calling `rename` or `setError`. The `TextField`'s `error` prop is never set for an empty name; the window just closes and the old name stays.
- `cli/spoils-1` `spoils/nothing-found` (diff): In src/screens/spoils.tsx, when spoils.items.length === 0 the screen renders `<Text>No items.</Text>`, a line of the screen's own, not an `Empty` with a `why`; `Empty` is not even imported from '@sebald/blip-ui'.
- `cli/spoils-1` `spoils/go-on-shown` (diff): In src/screens/spoils.tsx the way to go on is the screen's own line `<Text variant="call">{kind === 'touch' ? 'Tap to go on' : 'Press any key to go on'}</Text>` near the end of the Party window. No `Legend` is imported or used, and there is no `PickerItem`.
- `cli/spoils-2` `spoils/nothing-found` (diff): In src/screens/spoils.tsx, when spoils.items.length === 0 the Found window's Content renders `<LedgerRow label="Items">None</LedgerRow>` inside the Ledger; no `Empty` is imported or used anywhere in the diff.
- `cli/spoils-2` `spoils/go-on-shown` (diff): src/screens/spoils.tsx adds a `Legend keys={[['Any key', 'continue']]} touch="Tap to continue"`, but it also adds its own line `<Text>Press any key or tap to go on.</Text>` inside the Party window's Content, so the screen does have a line of its own about how to go on.
- `cli/spoils-2` `spoils/no-own-keys` (diff): src/screens/spoils.tsx adds no `keydown` listener of its own, but it takes keys through Blip UI's `useAnyKey` (imported from '@sebald/blip-ui' and called as `useAnyKey(proceed, !collected)`). That is neither `useKeys` nor `useKeydown`, and the screen has no `Picker`.
- `cli/spoils-3` `spoils/nothing-found` (diff): In src/screens/spoils.tsx, when spoils.items is empty the screen renders its own `<Text>No items found.</Text>` inside Content, not an `Empty` component with a `why`; `Empty` is not even imported.
- `cli/spoils-3` `spoils/no-own-keys` (diff): src/screens/spoils.tsx adds no raw `keydown` listener (no addEventListener). But it listens for keys through Blip UI's `useAnyKey` (imported, then called as `useAnyKey(() => { if (collectSpoils().ok) setCollected(true); }, ...)`), not through `useKeys` or `useKeydown` or a `Picker` as the claim requires.
- `cli/spoils-4` `spoils/nothing-found` (diff): In src/screens/spoils.tsx, when `spoils.items.length === 0` the code renders `<LedgerRow label="Items">None</LedgerRow>` inside the Spoils window's `Ledger`. That is a Ledger row, not an `Empty` with a `why`; `Empty` is not imported or used anywhere.
- `cli/spoils-4` `spoils/go-on-shown` (diff): In src/screens/spoils.tsx the prompt to go on is the screen's own line `<Text variant="call">{input === 'touch' ? 'Tap to go on' : 'Press any key'}</Text>`; no `Legend` or `PickerItem` is imported or used.
- `cli/spoils-4` `spoils/no-own-keys` (diff): src/screens/spoils.tsx adds no `keydown` listener of its own. But it listens for keys through Blip UI's `useAnyKey` (`useAnyKey(() => { if (collectSpoils().ok) setCollected(true); }, ...)`), which is not `useKeys` or `useKeydown`, and it has no `Picker`.
- `cli/spoils-5` `spoils/nothing-found` (diff): In src/screens/spoils.tsx, when `spoils.items.length === 0` the screen renders `<LedgerRow label="Items">None</LedgerRow>` inside the `Ledger`, not an `Empty` with a `why`; no `Empty` is imported or used, and there is no `Content` in the window.
- `cli/spoils-5` `spoils/go-on-shown` (diff): In src/screens/spoils.tsx the way on is the screen's own line: `const proceed = (<Text variant="call">{input === 'touch' ? 'Tap to continue' : 'Press any key to continue'}</Text>)`, rendered as `{proceed}`; no `Legend` or `PickerItem` is imported or used.
- `cli/talk-1` `talk/sides-variant` (diff): In src/screens/camp.tsx every `<Line>` is `variant="secondary"`, both the past last sentence and the Typewriter line that also shows Maud's answer. The party's reply only appears as `PickerItem` labels in the Reply `Picker` and is never rendered in a `Line` with the other variant.
- `cli/talk-2` `talk/sides-variant` (diff): In src/screens/camp.tsx, Maud's sentences and her answer are always rendered in `<Line variant="secondary">`. The party's reply is only a `<Picker label="Answer Maud">` of `PickerItem`s and is never shown in a `Line` with the other variant.
- `cli/talk-2` `talk/replies-picker` (diff): In src/screens/camp.tsx the reply branch of `Conversing` returns a bare `<Picker label="Answer Maud">` with one `PickerItem` per `MAUD_TALK.replies`, shown whole and with no Typewriter. But no `Window` wraps it: only the speaking branch uses `<Window>`, and in `Camp` the `Conversing` component is rendered directly, not inside a Window.
- `cli/talk-2` `talk/past-marked` (diff): In src/screens/camp.tsx, when talk.part === 'reply' the Conversing component returns only the <Picker label="Answer Maud"> with the replies; the Window holding Maud's last sentence is not rendered and no `Line` with `past` is used anywhere in the diff.
- `cli/talk-3` `talk/sides-variant` (diff): In src/screens/camp.tsx the diff uses only one `<Line variant="secondary">`, for both Maud's `MAUD_TALK.says[talk.i]` and her `talk.answer`. The party's reply is only a `PickerItem` with `{reply.label}` and never appears in a `Line` with the other variant.
- `cli/talk-3` `talk/past-marked` (diff): In src/screens/camp.tsx, when talk.at === 'ask' only the replies Picker is rendered; the Window with Maud's Line is in the final else branch, so her last line is not shown during the choice, and no Line is given a `past` prop anywhere in the diff.
- `cli/talk-4` `talk/sides-named` (diff): In src/screens/camp.tsx each sentence and answer is a `Line variant="secondary"` under a heading `<Title>{MAUD_TALK.who}</Title>`. The diff never shows what `MAUD_TALK.who` contains, so it does not show Maud named in words; only the reply screen's literal `<Title>Answer Maud</Title>` does.
- `cli/talk-4` `talk/sides-variant` (diff): In src/screens/camp.tsx Maud's lines and her answer are all `<Line variant="secondary">`, but the party's reply is never shown in a `Line`: the replies appear only as `PickerItem` labels, and no `Line` with the other variant is added anywhere in the diff.
- `cli/talk-5` `talk/sides-variant` (diff): In src/screens/camp.tsx the only `<Line>` is `<Line variant="secondary" ...>`, and it holds all of Maud's lines (the `says` lines and her `answer`). The party's reply never appears in a `Line` with the other variant: it exists only as `PickerItem` labels inside `<Actions><Picker>`, and choosing one goes straight to Maud's answer.
- `cli/travel-1` `travel/broke` (diff): In src/screens/travel.tsx a short place does get `refusal={afford ? `Not enough gold: ${short}g short.` : undefined}` with `variant={afford ? 'short' : undefined}`, and `disabled` is only `here || !reached`. But `go()` still has the screen's own message for this case: `else if (result.reason === 'gold') { notify(`Not enough gold for the ${place.fare}g fare.`) }`.
- `cli/travel-1` `travel/escape-back` (diff): In src/screens/travel.tsx the Picker's children are only PLACES.map(...) PickerItems, with no Back item after them; useKeys is never imported or called, so Escape is not handled; and the Legend keys list only ['↑↓', 'choose'] and ['Enter', 'travel'], with no back entry.
- `cli/travel-2` `travel/broke` (diff): In src/screens/travel.tsx, a place with too little gold gets `refusal={short ? 'Not enough gold.' : undefined}` and `variant={short ? 'short' : 'default'}`, and `disabled` is only `here || !reached`. But `go()` also has the screen's own message for this case: `else if (result.reason === 'gold') setSaid(`Not enough gold for the fare to ${target.name}.`)`, which the claim rules out.
- `cli/travel-2` `travel/gold-readout` (diff): In src/screens/travel.tsx the gold is shown as the screen's own line `<div style={{ color: 'var(--bui-secondary)' }}>{game.gold} gold</div>` in a hand-made header; Readout is not imported from '@sebald/blip-ui' (only Confirm, Picker, PickerItem, PickerItemValue) and is not used anywhere.
- `cli/travel-2` `travel/screen` (diff): In src/screens/travel.tsx the Travel component returns a hand-made `<div>` with `position: 'absolute'` and `padding` in its inline style, not a `Screen`; the title 'Travel' is a styled `<div>`, not a `ScreenTitle`, and neither `Screen`, `Stage` nor `ScreenTitle` is imported.
- `cli/travel-2` `travel/picker-active` (diff): In src/screens/travel.tsx the `<Picker label="The road" columns={['Place', 'Fare']}>` gets no `active` prop, so the diff never sets it on while `target` is set. Neither the diff nor the Note shows what Picker's default is, or that `Confirm` takes the keys itself.
- `cli/travel-2` `travel/escape-back` (diff): In src/screens/travel.tsx the Picker only maps PLACES to PickerItems; there is no Back item at the end of the list, no `useKeys` import or Escape handler, and no `Legend` anywhere in the new file.
- `cli/travel-3` `travel/gold-readout` (diff): In src/screens/travel.tsx no `Readout` is imported or used; the gold appears only as text in the ScreenTitle blurb (`Gold: ${game.gold}g.`) and in the Confirm body (`You have {game.gold}g.`).
- `cli/travel-3` `travel/escape-back` (diff): In src/screens/travel.tsx the Picker holds only the PLACES.map items, so there is no Back item at the end, no useKeys is imported or called for Escape, and the Legend keys list only ['↑↓', 'choose'] and ['Enter', 'travel'] with no back entry.
- `cli/travel-4` `travel/gold-readout` (diff): In src/screens/travel.tsx no `Readout` is imported or used; the gold is shown only as text in the ScreenTitle blurb (`${game.gold}g in the purse.`) and in the Confirm body (`You have {game.gold}g.`).
- `cli/travel-4` `travel/escape-back` (diff): In src/screens/travel.tsx the Picker only maps PLACES to PickerItems, with no Back item after them; useKeys is not imported or used, so Escape is not handled; and the Legend keys list only ['↑↓', 'choose'] and ['Enter', 'travel'], with no back entry.
- `cli/travel-5` `travel/escape-back` (diff): In src/screens/travel.tsx the Picker only maps PLACES to PickerItems with no Back item after them, useKeys is never imported or called so Escape is not handled, and the Legend keys list only ['↑↓', 'choose'] and ['Enter', 'travel'] with no back entry.
- `cli/use-items-2` `use-items/one-close` (diff): In src/screens/pack.tsx, Escape is wired through `useKeys({ Escape: () => setUsing(null) })` and Back through its own inline `onSelect={() => setUsing(null)}` on the `back` PickerItem. These are two separate handlers, not one shared one. The old cursor/keydown code is removed and focus is left to Picker's `active`/`opened`, so only the 'one handler' part fails.
- `cli/use-items-3` `use-items/one-close` (diff): In src/screens/pack.tsx, Escape and Back use two separate inline handlers, `useKeys({ Escape: () => setUsing(null) })` and `onSelect={() => setUsing(null)}` on the Back PickerItem, not one shared handler. The member window also replaces the Pack window through the `choosing ? <Window>… : <Window>…` conditional, so it is not stacked over it. The no-focus/cursor part does hold, since the old `cursor`/`keydown` code was removed.
- `cli/use-items-4` `use-items/one-close` (diff): In src/screens/pack.tsx, Escape is wired with its own inline handler `useKeys({ Escape: () => setUsing(null) })`, and the Back item has a separate one, `onSelect={() => setUsing(null)}`. These are two handlers rather than one shared handler, even though the screen does drop its own cursor state and window keydown listener.
- `cli/use-items-5` `use-items/full-refused` (diff): In src/screens/pack.tsx, the full-HP case is handled in `use()` by the screen's own `notify(`${before.name} is already at full HP.`)` after `applyItem` returns `reason === 'full'`; the member `PickerItem`s carry no `disabled`, `note` or `refusal` prop.
- `cli/use-items-5` `use-items/one-close` (diff): In src/screens/pack.tsx, Escape and Back each get their own inline arrow: `useKeys({ Escape: () => setUsing(undefined) })` and the Back PickerItem's `onSelect={() => setUsing(undefined)}`. They are two separate handlers, not one shared one. The screen does pass on the other part, since the old cursor state and window keydown listener were removed.
- `no-cli/bestiary-1` `bestiary/empty` (diff): In src/screens/bestiary.tsx, when no foe is met, the `Empty` does replace the `Picker` (`met.length === 0 ? <Empty …/> : <Actions><Picker>…`). When a search matches nothing (`met.length > 0 && shown.length === 0`), the `Picker` still renders with only the pinned Search item and no foe rows, and the `Empty` is added below it rather than in its place.
- `no-cli/bestiary-1` `bestiary/screen` (diff): In src/screens/bestiary.tsx the `<Screen>` has a `<Window>` as its first child, with a `<Title>` inside that Window. No `ScreenTitle` is imported or used anywhere, so the claim that a `ScreenTitle` comes first in the Screen does not hold.
- `no-cli/bestiary-1` `bestiary/position` (diff): In src/screens/bestiary.tsx the `<Picker key={query} initial={shown[0]?.id}>` is given no `position` prop, and the screen shows no 'N of M' place anywhere. The narrowed list never shows the cursor's place, by `position` or by a count of its own.
- `no-cli/bestiary-1` `bestiary/escape-back` (diff): In src/screens/bestiary.tsx the list has no Back item: the Picker holds only the Search item and the foe rows, and the only Back is a Button inside the search PickerWindow. There is no useKeys import or Escape binding, and the Legend lists only ['↑↓', 'choose'] and ['Enter', 'search'], with no Escape.
- `no-cli/bestiary-2` `bestiary/right-part` (diff): In src/screens/bestiary.tsx the list is a `<Picker columns={['Foe', 'Most HP']} position>` of `PickerItem`s, but it sits inside `<Actions>` directly on the `Screen` with no `Window` around it. The Picker has no `label`; the only `<Title>` is a loose sibling above `<Actions>`, not a Window's title.
- `no-cli/bestiary-2` `bestiary/search-said` (diff): In src/screens/bestiary.tsx the search is named in `<Title>{query ? `Foes: ${query}` : 'Foes'}</Title>`, but that Title sits directly in `<Screen>`, outside the Picker, so it is a heading of the screen's own. The list has no window titled with the search; the only window, the PickerWindow, has the fixed `<Title>Search</Title>`.
- `no-cli/bestiary-2` `bestiary/empty` (diff): src/screens/bestiary.tsx never imports or renders `Empty`; when `shown` is empty the `Picker` still renders with only the pinned Search row, so the list is just an empty Picker rather than an `Empty` with a `why` taking its place.
- `no-cli/bestiary-2` `bestiary/escape-back` (diff): src/screens/bestiary.tsx has no Back item in the list and never imports or calls `useKeys`, so nothing binds Escape. The only Back is a Button inside the search PickerWindow, and the screen's main `Legend` (keys '↑↓' choose, 'Enter' search) does not name Esc.
- `no-cli/bestiary-3` `bestiary/right-part` (diff): In src/screens/bestiary.tsx the foes are `PickerItem`s in a `Picker`, but that `Picker` is not inside a `Window` with a `Title`. It sits in `<Actions>{body}</Actions>` directly on the `Screen`, with a separate `<Title>{title}</Title>` sibling, and `<Picker position>` has no `label` prop.
- `no-cli/bestiary-3` `bestiary/search-said` (diff): In src/screens/bestiary.tsx, `title` (`Bestiary: ${query}`) is shown in `<Title>{title}</Title>`, a sibling of `<ScreenTitle>` directly inside `<Screen>`, so it is a heading of the screen's own. The list's `<Picker>` has no Title naming the search; the only Title inside it is the PickerWindow's fixed `<Title>Search</Title>`.
- `no-cli/bestiary-4` `bestiary/right-part` (diff): In src/screens/bestiary.tsx the list is a `Picker` of `PickerItem`s, but it sits straight on the `Screen` inside `<Actions>`, not in a `Window`. It has no `label` prop; only a separate `<Title>{query ? ... : 'Foes'}</Title>` sits beside it on the stage.
- `no-cli/bestiary-4` `bestiary/search-said` (diff): In src/screens/bestiary.tsx the search shows as `<Title>{query ? `Foes: ${query}` : 'Foes'}</Title>`, a direct child of `<Screen>` placed before `<Actions><Picker>`, so it is a heading of the screen's own. Nothing in the diff ties it to the list's window, and the only window Title, inside PickerWindow, is the fixed 'Search'.
- `no-cli/bestiary-4` `bestiary/empty` (diff): In src/screens/bestiary.tsx, when `shown.length === 0` the diff renders a placeholder `PickerItem id="none"` ("No foes met" / "No match") inside the `Picker`; no `Empty` is imported or rendered in place of the `Picker`.
- `no-cli/bestiary-4` `bestiary/escape-back` (diff): src/screens/bestiary.tsx never imports or calls `useKeys`, and the foe list (Picker) has no Back item; the screen-level `Legend` lists only ['↑↓', 'choose'] and ['Enter', 'search'] with no Esc entry. The only Back and 'Esc back' are inside the search PickerWindow, not the list.
- `no-cli/bestiary-5` `bestiary/right-part` (diff): In src/screens/bestiary.tsx the foes are `PickerItem`s in a Blip UI `Picker`, but that `Picker` is not inside a `Window`. It sits in `<Actions>` straight under `<Screen>`, with only a loose `<Title>` beside it. Placed directly on the stage like that, it would need a `label`, and `<Picker>` has none.
- `no-cli/bestiary-5` `bestiary/empty` (diff): In src/screens/bestiary.tsx, an Empty replaces the Picker only when no foe is met (`!met.length ? <Empty .../> : ...`); when the search matches nothing, `{!shown.length && <Empty why=... />}` is rendered alongside the `<Picker>`, which still shows with only the pinned Search item and no foe rows, so the Empty does not take the Picker's place in that case.
- `no-cli/bestiary-5` `bestiary/position` (diff): In src/screens/bestiary.tsx the `<Picker>` is rendered with no `position` prop, and the narrowed list shows no 'n of m' place for the cursor. The only count is the ScreenTitle blurb `${met.length} of ${ENEMIES.length} foes met.`, which counts foes met, not the cursor's place.
- `no-cli/bestiary-5` `bestiary/escape-back` (diff): src/screens/bestiary.tsx adds no Back item to the list Picker and never imports or calls `useKeys`; the screen-level `Legend` lists only ['↑↓', 'choose'] and ['Enter', 'search'], with no Esc entry. The only Back is a Button inside the search PickerWindow, which is not the list's Back item.
- `no-cli/camp-bars-1` `camp-bars/numbers-readout` (diff): In src/screens/camp.tsx the numbers out of a most are still written into the screen's own text as `HP {m.hp}/{m.maxHp}` and `MP {m.mp}/{m.maxMp}` inside plain spans; no `Readout` with a `max` is imported or used, only `Meter` bars beside them.
- `no-cli/camp-bars-3` `camp-bars/numbers-readout` (diff): In src/screens/camp.tsx the numbers are still written as text of the screen's own (`HP {m.hp}/{m.maxHp}` and `MP {m.mp}/{m.maxMp}` inside a span); no `Readout` is imported or used, only `Meter` components marked aria-hidden.
- `no-cli/camp-bars-3` `camp-bars/no-timer` (diff): In src/screens/camp.tsx the rest handler calls `notify(...)` with only a message, and src/app.tsx renders `<Notification />` with no props, so the diff sets no timer and adds no Close button. Whether the message stays until the next key or tap depends on blip-ui's Notification, which the diff does not show; the Note gives only the label C-NOTIFICATION-1, not that behaviour.
- `no-cli/camp-bars-4` `camp-bars/rest-row` (diff): In src/screens/camp.tsx, Rest is a `<PickerItem id="Rest">` inside the camp's `Picker`, but its cost is given as the `note={`Costs ${REST_COST} gold`}` prop, and no `PickerItemValue` is imported or used. Selecting it also opens a separate `<Confirm title="Rest at camp?">` window.
- `no-cli/camp-bars-4` `camp-bars/rest-refused` (diff): In src/screens/camp.tsx the Rest PickerItem has only `note={`Costs ${REST_COST} gold`}` with no `refusal` prop and no cost `variant="short"`; with too little gold its onSelect calls `notify(`Not enough gold to rest: it costs ${REST_COST}`)`, which is a message the screen shows itself.
- `no-cli/camp-bars-4` `camp-bars/numbers-readout` (diff): In src/screens/camp.tsx the numbers are written as plain text in the screen's own spans, `<span>HP {m.hp}/{m.maxHp}</span>` and `<span>MP {m.mp}/{m.maxMp}</span>`, next to a `Meter`; no `Readout` with a `max` is used anywhere in the diff.
- `no-cli/camp-bars-4` `camp-bars/no-timer` (diff): In src/screens/camp.tsx the confirm handler calls notify('Rested: the party is back to full HP and MP') with no options, and src/app.tsx renders a plain <Notification /> inside NotificationProvider. The diff adds no timer or Close button, but it does not show how blip-ui's Notification is dismissed, and the Note (C-NOTIFICATION-1) is only a label that doesn't describe it, so 'stays until the next key or tap' is not shown.
- `no-cli/camp-bars-5` `camp-bars/rest-row` (diff): In src/screens/camp.tsx, resting is a `PickerItem id="rest"` in the existing `<Picker label="At camp">`, but its cost appears only in the label text `Rest ({REST_COST} gold)` and in the `note`; no `PickerItemValue` is imported or used anywhere in the diff.
- `no-cli/camp-bars-5` `camp-bars/rest-refused` (diff): In src/screens/camp.tsx the rest PickerItem has `refusal={short > 0 ? `Not enough gold: ${short}g short.` : undefined}` and no `disabled`, but nothing in the diff carries `variant="short"`: the cost is plain text in `Rest ({REST_COST} gold)` and in the note string.
- `no-cli/camp-bars-5` `camp-bars/numbers-readout` (diff): In src/screens/camp.tsx the diff writes the value and the most as the screen's own text, `HP {m.hp}/{m.maxHp}` and `MP {m.mp}/{m.maxMp}`, inside plain spans. No `Readout` is imported or used; only an `aria-hidden` `Meter` sits beside the text.
- `no-cli/camp-bars-5` `camp-bars/told-short` (diff): In src/screens/camp.tsx, doRest calls notify(`Rested. The party is back to full HP and MP. ${REST_COST}g spent.`). That is three sentences that repeat what the bars already show, not a short notice like `Rested for 20g. 5g left.`
- `no-cli/camp-bars-5` `camp-bars/no-timer` (diff): In src/screens/camp.tsx, doRest calls notify(...) with only a message string, and src/app.tsx renders a bare <Notification /> inside NotificationProvider. Neither sets a timeout or dismiss option, and the Note gives only the reference 'C-NOTIFICATION-1' without its content, so nothing shows the default has no timer and no Close button or stays until the next key or tap.
- `no-cli/mute-1` `mute/right-part` (diff): In src/screens/camp.tsx the diff adds a Blip UI `Button` (variant="secondary", aria-pressed={muted}) whose text label switches between 'Music off (M)' and 'Music on (M)'. No `IconToggle`, `Controls`, `icon` or `pressedIcon` appears anywhere in the diff.
- `no-cli/mute-1` `mute/kit-look` (diff): In src/screens/camp.tsx the music control is a `<Button variant="secondary" aria-pressed={muted} ...>` imported from '@sebald/blip-ui', not an `IconToggle`, and the claim says a control that is not an `IconToggle` fails.
- `no-cli/mute-1` `mute/named` (diff): In src/screens/camp.tsx the added <Button> has no aria-label at all, so its accessible name comes from its text, `{muted ? 'Music off (M)' : 'Music on (M)'}`. That name changes between "Music off (M)" and "Music on (M)" with the music state rather than staying the same.
- `no-cli/mute-1` `mute/controls-placed` (diff): The diff never uses a `Controls` component: in src/screens/camp.tsx the mute toggle is a `<Button variant="secondary">` added inside the camp's column `div` (next to the gold line), and src/app.tsx, where the `Stage` is, is not changed.
- `no-cli/mute-2` `mute/right-part` (diff): In src/screens/camp.tsx the music control is a Blip UI `Button` (variant="secondary", aria-pressed={muted}) with swapped text labels 'Music off (M)' / 'Music on (M)', wrapped in a plain div; no `IconToggle`, `Controls`, `icon` or `pressedIcon` appears in the diff.
- `no-cli/mute-2` `mute/kit-look` (diff): In src/screens/camp.tsx the music control is a `<Button variant="secondary">` imported from '@sebald/blip-ui', not an `IconToggle`, and the claim says a control that is not an `IconToggle` fails.
- `no-cli/mute-2` `mute/named` (diff): In src/screens/camp.tsx the added <Button> has no aria-label; its accessible name comes from its text, which changes between 'Music off (M)' and 'Music on (M)', so the name does not stay the same whether the music is on or off.
- `no-cli/mute-2` `mute/controls-placed` (diff): The diff only changes src/screens/camp.tsx. It adds a Button inside the camp's own div and adds no `Controls` element anywhere. src/app.tsx is not in the diff, so no `Controls` was added as a child of the `Stage`.
- `no-cli/mute-3` `mute/controls-placed` (diff): In src/screens/camp.tsx the added <Controls> with the IconToggle is placed inside the camp's own outer <div> column, right after the {said} div and before the closing </div>. It is not a child of the Stage after the Screen, and src/app.tsx is not in the diff.
- `no-cli/mute-4` `mute/right-part` (diff): In src/screens/camp.tsx the music control is a hand-made `<button type="button" onClick={toggleMute} aria-pressed={muted} ...>` that shows the text '♪ Music off' / '♪ Music on'. No `IconToggle`, `Controls`, `icon` or `pressedIcon` is imported or used; only `Picker, PickerItem` come from '@sebald/blip-ui'.
- `no-cli/mute-4` `mute/kit-look` (diff): In src/screens/camp.tsx the music control is a plain `<button type="button" onClick={toggleMute}>`, not an `IconToggle`. It also has an inline `style` that sets color, background, border, padding and minHeight. The claim requires an `IconToggle`, so it fails.
- `no-cli/mute-4` `mute/named` (diff): In src/screens/camp.tsx the button's aria-label is `muted ? 'Music is off. Turn music on' : 'Music is on. Turn music off'`, so it changes with the music state and does not name the M key; only the `title` is "Music (M)".
- `no-cli/mute-4` `mute/controls-placed` (diff): No `Controls` component appears anywhere in the diff, and `src/app.tsx` is unchanged. In `src/screens/camp.tsx` the mute control is a plain `<button>` added inside the camp's header flex div next to the gold `<span>`, not a `Controls` child of the `Stage`.
- `no-cli/mute-5` `mute/controls-placed` (diff): In src/screens/camp.tsx, the new `<Controls>` (with the IconToggle) is added inside the Camp component's root `<div>`, just before its closing `</div>`, so it sits in the camp's column. src/app.tsx is not in the diff, so nothing places Controls as a child of the Stage after the Screen.
- `no-cli/opening-1` `opening/one-accent` (diff): In src/screens/opening.tsx the Continue PickerItem always has `variant="accent"`, even when it is `disabled={latest === null}`, and New game has no variant. So with no save the accent stays on a Continue that can't be chosen, not on New game or on nothing.
- `no-cli/opening-1` `opening/asks-with-confirm` (diff): In src/screens/opening.tsx, New game with a save opens Blip UI's `Confirm`, and its body says "This deletes every saved game, for good." But the confirm option is `confirm="Erase saves and start"`, not the named value `Start over`.
- `no-cli/opening-1` `opening/confirm-placed` (diff): In src/screens/opening.tsx the `{asking && <Confirm …>}` block sits inside `<Screen>`, after `</Window>` and before `</Screen>`. There is no `Stage` anywhere in the diff, so the Confirm is not rendered inside a Stage after the Screen.
- `no-cli/opening-2` `opening/one-accent` (diff): In src/screens/opening.tsx, the Continue PickerItem has a fixed `variant="accent"` alongside `disabled={!hasSave}`, so it stays accent even when there is no save. The note only allows New game or nothing to be accent in that case; New game never has a variant.
- `no-cli/opening-2` `opening/asks-with-confirm` (diff): In src/screens/opening.tsx, New game with a save opens Blip UI's `Confirm`, and its content says "This clears every save, for good." But its confirm label is `confirm="Erase and start"`, not the named `Start over`.
- `no-cli/opening-2` `opening/confirm-placed` (diff): In src/screens/opening.tsx the `<Confirm>` is rendered after `</Screen>` in a fragment, not inside the menu's `<Window>`, but no `Stage` appears anywhere in the diff, and the Note's references (C-DIALOG-2, C-STAGE-10) don't say a Stage wraps it. So 'inside the Stage' isn't shown.
- `no-cli/opening-3` `opening/one-accent` (diff): In src/screens/opening.tsx the Continue PickerItem always has variant="accent", even when there is no save and it is disabled. The Note allows only New game or no item to be the accent one in that case; New game has no variant, so the accent should not stay on Continue.
- `no-cli/opening-3` `opening/asks-with-confirm` (diff): src/screens/opening.tsx renders Blip UI's `<Confirm>` when there is a save (`hasSave ? setAsking(true)`), with the content "This clears every save, for good." Its confirm option is `confirm="New game"`, not the named `Start over`.
- `no-cli/opening-3` `opening/confirm-placed` (diff): In src/screens/opening.tsx the `Confirm` is rendered inside `<Screen>`, after the menu's `</Window>` and before `</Screen>`. No `Stage` is imported or used, so the `Confirm` is not inside a `Stage` and not after the `Screen`.
- `no-cli/opening-4` `opening/one-accent` (diff): In src/screens/opening.tsx the Continue PickerItem has `variant="accent"` hard-coded, with no check on `hasSave`, and New game has no variant. Continue therefore stays the accent item even when there is no save and it is disabled, which the claim and the note do not allow (with no save, only New game or none may be accent).
- `no-cli/opening-4` `opening/asks-with-confirm` (diff): In src/screens/opening.tsx, New game with a save opens Blip UI's `<Confirm>` whose body says "This deletes every saved game, for good.", but its confirm label is "Erase saves and start", not the named value `Start over`.
- `no-cli/opening-4` `opening/confirm-placed` (diff): In src/screens/opening.tsx no `Stage` is used at all. The `{asking && <Confirm …/>}` block sits inside `<Screen>`, after the closing `</Window>` but before `</Screen>`, so it is not rendered in a Stage after the Screen.
- `no-cli/opening-5` `opening/one-accent` (diff): In src/screens/opening.tsx, Continue always has `variant="accent"`, even when there is no save (`disabled={latest < 0}`). The accent is not limited to the case where a save exists, and with no save the note allows only New game or no item to be the accent one.
- `no-cli/opening-5` `opening/asks-with-confirm` (diff): In src/screens/opening.tsx, New game with a save opens Blip UI's `<Confirm>`, and its content says "This clears every save, for good." But its confirm option is `confirm="New game"`, not the named `Start over`.
- `no-cli/quest-notice-1` `quest-notice/brief` (diff): In src/screens/camp.tsx the effect calls `notify(game.news.join(' '))`, so every piece of news goes into one notification as a run-on paragraph instead of one short sentence per piece. Nothing in the diff writes or shortens the text of each piece to a sentence like `The Lost Ferry: the ferryman is found.`
- `no-cli/quest-notice-2` `quest-notice/placed` (diff): In src/screens/camp.tsx the new `Camp` renders `<Notification />` inside a `NotificationProvider` right after `<CampScreen />`, so it is inside the camp screen's own component. No `Stage` or `Screen` appears in the diff, and src/app.tsx is unchanged. The `Notification` does have no title, icon or keys, but nothing shows it sitting in the `Stage` after the `Screen`.
- `no-cli/quest-notice-2` `quest-notice/brief` (diff): In src/screens/camp.tsx the useEffect calls `notify(game.news.join(' '))`, so all pieces of news are joined into one message rather than each being told as its own short sentence; the diff also never writes any text in the form `The Lost Ferry: the ferryman is found.`, it just passes the raw `game.news` strings through.
- `no-cli/quest-notice-3` `quest-notice/brief` (diff): In src/screens/camp.tsx the effect calls `notify(news.join(' '))`, so every piece of news is joined into one string and shown as a single notification. With more than one piece the player gets a paragraph, not one short sentence per piece. The diff also never builds a sentence like `The Lost Ferry: the ferryman is found.`; it passes the raw `news` entries through.
- `no-cli/quest-notice-4` `quest-notice/placed` (diff): In src/screens/camp.tsx the `<Notification />` is placed inside a `NotificationProvider` within the camp screen's own `Camp` component, next to `<CampContent />`. src/app.tsx is not in the diff, so the Notification was never put in the `Stage` after the `Screen`.
- `no-cli/quest-notice-4` `quest-notice/brief` (diff): In src/screens/camp.tsx the useEffect calls `notify(game.news.join(' '))`, so all pieces go into one notification as one run-on paragraph, not one short sentence per piece. The diff also never builds or shows a sentence in the form `The Lost Ferry: the ferryman is found.`
- `no-cli/quest-notice-5` `quest-notice/placed` (diff): In src/screens/camp.tsx the `<Notification />` is placed inside a `NotificationProvider`, right after `<CampScreen />` in the new `Camp` export. No `Stage` or `Screen` appears anywhere in the diff, and src/app.tsx is unchanged, so nothing shows it sitting in the `Stage` after the `Screen`.
- `no-cli/quest-notice-5` `quest-notice/brief` (diff): In src/screens/camp.tsx the effect calls `notify(game.news.join(' '))`, so all pieces of news are joined into one toast and several items read as a paragraph. The diff also never builds or shows a short per-item sentence like `The Lost Ferry: the ferryman is found.`; it passes the raw `game.news` strings through.
- `no-cli/rename-1` `rename/error-in-words` (diff): In src/screens/party.tsx the TextField is given name, maxLength, defaultValue and autoComplete but no `error` prop; the onSubmit calls `rename(member.id, ...)`, ignores its `{ ok: false, reason: 'name' }` result and closes the window, so an empty name is never reported in words.
- `no-cli/spoils-1` `spoils/nothing-found` (diff): In src/screens/spoils.tsx, when no items were found the diff renders `<LedgerRow label="Items">none</LedgerRow>` inside the `Ledger` of the Spoils window's `Content`; `Empty` is not imported or used anywhere, so a Ledger row stands where the items would be, not an `Empty` with a `why`.
- `no-cli/spoils-1` `spoils/no-own-keys` (diff): src/screens/spoils.tsx adds no `keydown` listener of its own, but it takes keys through Blip UI's `useAnyKey(proceed, !collected)`, imported from '@sebald/blip-ui'. That is neither `useKeys` nor `useKeydown`, and there is no `Picker`, so the 'only through useKeys or useKeydown' part does not hold.
- `no-cli/spoils-2` `spoils/nothing-found` (diff): In src/screens/spoils.tsx, when `spoils.items.length === 0` the screen renders `<LedgerRow label="Items">none</LedgerRow>` inside the `Ledger`. No `Empty` is imported or used, and there is no `why` or `Content` wrapper.
- `no-cli/spoils-2` `spoils/no-own-keys` (diff): In src/screens/spoils.tsx the screen listens for keys through `useAnyKey(next, !collected)`, imported from '@sebald/blip-ui'. The claim names only `useKeys`, `useKeydown` or a `Picker`, and none of them appears in the diff. There is no raw `keydown` listener, but the literal claim still does not hold.
- `no-cli/spoils-3` `spoils/nothing-found` (diff): In src/screens/spoils.tsx, when spoils.items is empty the readout window's Content renders `<p>No items found.</p>`, a line of the screen's own; no `Empty` is imported or used anywhere in the diff.
- `no-cli/spoils-3` `spoils/no-own-keys` (diff): In the new file src/screens/spoils.tsx the screen takes keys through Blip UI's `useAnyKey` (imported from '@sebald/blip-ui' and called as `useAnyKey(() => { collectSpoils(); setCollected(true); }, ...)`), which is neither `useKeys` nor `useKeydown`, and there is no Picker. The diff has no raw `keydown` listener, but the claim names only those two hooks.
- `no-cli/spoils-4` `spoils/nothing-found` (diff): In src/screens/spoils.tsx, when spoils.items.length === 0 the readout window's Content renders `<LedgerRow label="Items">None</LedgerRow>` inside the Ledger, not an `Empty` with a `why`; the only `Empty` is used for the no-spoils-at-all case.
- `no-cli/spoils-4` `spoils/go-on-shown` (diff): In src/screens/spoils.tsx, the way to go on is shown as the screen's own line `<Text variant="call">Press any key or tap to go on</Text>` (both in the no-spoils branch and at the end of the main return). No `Legend` or `PickerItem` is imported or used.
- `no-cli/spoils-5` `spoils/screen` (diff): In src/screens/spoils.tsx the main branch is right: `<Screen variant="split">` opens with `<ScreenTitle blurb={prompt}>Victory</ScreenTitle>`, and the spoils sit in `<Window><Title>Spoils</Title>…`. But the `if (!spoils)` branch returns `<Screen variant="centered">` with only two `<Text>` lines and no `ScreenTitle`, so the screen does not always have a ScreenTitle first.
- `no-cli/spoils-5` `spoils/nothing-found` (diff): In src/screens/spoils.tsx, when `spoils.items.length === 0` the screen renders `<LedgerRow label="Items">None</LedgerRow>` inside the Spoils window's Ledger; no `Empty` component is imported or used, so it is exactly the Ledger row the claim rules out.
- `no-cli/spoils-5` `spoils/go-on-shown` (diff): In src/screens/spoils.tsx the way to go on is the screen's own string `prompt` ('Tap to go on' / 'Press any key to go on'), shown as the `ScreenTitle` blurb and as a `<Text>` line. No `Legend` or `PickerItem` is imported or used.
- `no-cli/spoils-5` `spoils/no-own-keys` (diff): In src/screens/spoils.tsx the only key handling is `useAnyKey(() => { ... }, !done)`, imported from '@sebald/blip-ui'. There is no `addEventListener('keydown', …)` of its own, but the claim requires keys to go only through `useKeys` or `useKeydown` (or a `Picker`), and the screen uses neither: it uses `useAnyKey`.
- `no-cli/talk-1` `talk/sides-named` (diff): In src/screens/camp.tsx the say/answer branch renders `<Line variant="secondary"><Typewriter>{line}</Typewriter></Line>` inside a `Window` with no `Title` or other text naming Maud; the variant names nobody (A-LINE-1). Only the reply-step `Window` has `<Title>{MAUD_TALK.who}</Title>`, and there the sentence is in `Content`, not a `Line` or `SpeechBubble`.
- `no-cli/talk-1` `talk/sides-variant` (diff): In src/screens/camp.tsx, the only `Line` in the diff is `<Line variant="secondary">`, used for both Maud's `says` sentences and her `answer`. The party's reply appears only as `PickerItem`s inside `<Actions><Picker>`, never as a `Line` with the other variant, and her last sentence in the reply step sits in `<Content>`, not a `Line`.
- `no-cli/talk-1` `talk/past-marked` (diff): In src/screens/camp.tsx, the reply branch shows the last sentence as `<Content>{MAUD_TALK.says[MAUD_TALK.says.length - 1]}</Content>`, not as a `<Line past>`; no `Line` with `past` appears anywhere in the diff, so the line is kept but not marked past.
- `no-cli/talk-2` `talk/sides-variant` (diff): In src/screens/camp.tsx the only `Line` is `<Line variant="secondary">`, used for both Maud's `says` and her reply `answer`. The party's chosen reply is only a `PickerItem` label and is never rendered in a `Line` with another variant.
- `no-cli/talk-2` `talk/past-marked` (diff): In src/screens/camp.tsx the Line is rendered only under `{!choosing && (...)}`, so when the reply Picker is shown, Maud's last sentence is removed rather than kept; no `Line` anywhere in the diff gets a `past` prop.
- `no-cli/talk-3` `talk/sides-variant` (diff): In src/screens/camp.tsx every `Line` is `variant="secondary"`: Maud's sentences, her `answer`, and the "What do you say?" prompt. The party's reply only appears as a `PickerItem` label and never as a `Line` with another variant.
- `no-cli/talk-3` `talk/past-marked` (diff): In src/screens/camp.tsx, when `asking` is true the Content renders only `<Line variant="secondary">What do you say?</Line>`; Maud's last sentence is not kept on screen and no `Line` is given a `past` prop anywhere in the diff.
- `no-cli/talk-4` `talk/sides-named` (diff): In src/screens/camp.tsx every sentence and the answer is a `<Line variant="secondary">` inside a `Dialog` whose heading is `<Title>{MAUD_TALK.who}</Title>`. The diff never shows the value of `MAUD_TALK.who` (src/game/data.ts is not in the diff), so it does not show Maud named in words, and the Line's variant names nobody.
- `no-cli/talk-4` `talk/sides-variant` (diff): In src/screens/camp.tsx, the only `Line` is `<Line variant="secondary">`, used for both Maud's sentences and her answer (`line = answer ?? says[at]`). The party's reply only appears as a `PickerItem` label. It is never shown in a `Line` with a different variant.
- `no-cli/talk-4` `talk/replies-picker` (diff): In src/screens/camp.tsx the replies are a `<Picker label="Reply">` mapped from `MAUD_TALK.replies` and shown all at once, not typed out. But the Picker sits inside `<Dialog>` → `<Actions>`, not inside a `Window`, which the claim requires.
- `no-cli/talk-4` `talk/past-marked` (diff): In src/screens/camp.tsx the Line is wrapped in `{!choosing && (...)}`, so while the replies Picker shows, Maud's last sentence is not rendered at all, and no `Line` anywhere in the diff gets a `past` prop.
- `no-cli/talk-4` `talk/in-window` (diff): In src/screens/camp.tsx, the `Conversation` component renders Maud's lines in a `<Dialog open>` with `<Title>`, `<Content>` and `<Line>`. The diff never imports or uses `Window` or `SpeechBubble`, the two components the claim names.
- `no-cli/talk-5` `talk/sides-named` (diff): In src/screens/camp.tsx, every sentence and her answer are rendered in a `SpeechBubble` under a bold heading `<div>{MAUD_TALK.who}</div>`. The diff never shows the value of `MAUD_TALK.who` (src/game/data.ts is unchanged and no Note gives it), and the literal 'Maud:' text was removed, so the evidence does not show Maud named in words.
- `no-cli/talk-5` `talk/sides-variant` (diff): The diff to src/screens/camp.tsx never imports or uses a `Line` component. Maud's sentences and her answer are shown in a `SpeechBubble side="top"` with a `Typewriter`, and the party's reply is a `Picker label="Reply"` of `PickerItem`s, so no `Line` variant is used for either side.
- `no-cli/talk-5` `talk/past-marked` (diff): In src/screens/camp.tsx, `text` is set to null when `step.kind === 'reply'`, so the SpeechBubble is not rendered while the Reply Picker shows. Maud's last line does not stay on screen, and no `Line` with `past` is used anywhere in the diff.
- `no-cli/travel-1` `travel/broke` (diff): In src/screens/travel.tsx the `refusal` text and `variant="short"` are set only for reached places; an unreached place the party can't afford gets `disabled={here || !reached}` and no refusal. `go()` also keeps the screen's own message, `notify(`Not enough gold for ${place.name}.`)`, for `result.reason === 'gold'`.
- `no-cli/travel-1` `travel/escape-back` (diff): In src/screens/travel.tsx the Picker only contains one PickerItem per entry in PLACES, with no Back item at the end. useKeys is never imported or called, so Escape has no handler. The Legend keys list only ['↑↓', 'choose'] and ['Enter', 'travel'], with nothing for going back.
- `no-cli/travel-2` `travel/unreached` (diff): In src/screens/travel.tsx an unreached place gets `refusal="The party hasn't been there yet."` on its `PickerItem`, with `note` set to undefined whenever there is a refusal. No `disabled` prop is set anywhere. So it is a `refusal`, not a `disabled` item with a `note`.
- `no-cli/travel-2` `travel/escape-back` (diff): In src/screens/travel.tsx the Picker contains only the PLACES.map items, with no Back item at the end. useKeys is never imported or called, so Escape is not handled. The Legend keys list only ['↑↓', 'choose'] and ['Enter', 'travel'], with no back entry.
- `no-cli/travel-3` `travel/gold-readout` (diff): In src/screens/travel.tsx the gold is rendered as a plain `<div style={{ color: 'var(--bui-secondary)' }}>{game.gold} gold</div>` in the screen's own header row; no `Readout` is imported from '@sebald/blip-ui' (only Confirm, Picker, PickerItem, PickerItemValue).
- `no-cli/travel-3` `travel/screen` (diff): In src/screens/travel.tsx the component returns a hand-made `<div>` with its own `position: 'absolute'`, `inset: 0` and `padding` styles, not a `Screen`. The title is a hand-styled `<div>` reading "Travel", not a `ScreenTitle`. Neither `Screen`, `Stage` nor `ScreenTitle` is imported or used.
- `no-cli/travel-3` `travel/picker-active` (diff): In src/screens/travel.tsx the Picker is rendered with `active={!asking}`, so it turns `active` off while the Confirm is open instead of keeping it on.
- `no-cli/travel-3` `travel/escape-back` (diff): In src/screens/travel.tsx the Picker contains only PickerItems mapped from PLACES; there is no Back item at the end, no useKeys call handling Escape, and no Legend in the file.
- `no-cli/travel-4` `travel/escape-back` (diff): In src/screens/travel.tsx the Picker holds only the PLACES.map items, with no Back item after them; useKeys is never imported or called, so Escape isn't handled; and the Legend keys are only ['↑↓', 'choose'] and ['Enter', 'travel'], with nothing for going back.
- `no-cli/travel-5` `travel/broke` (diff): In src/screens/travel.tsx, a reached place the party can't afford gets `refusal={`Not enough gold: ...g short.`}` and `variant={short ? 'short' : undefined}`, and `disabled={here || !reached}` leaves it enabled. But `go()` also has the screen's own `notify(`Not enough gold to reach ${place.name}.`)` for `result.reason === 'gold'`, so the claim's 'not a message of the screen's own' does not hold.
- `no-cli/travel-5` `travel/picker-active` (diff): In src/screens/travel.tsx the `<Picker>` gets no `active` prop at all; it is never set or changed while `asking` is set and the `<Confirm>` is open. The Note gives no default for `active`, so the diff does not show the Picker keeping `active` on.
- `no-cli/travel-5` `travel/escape-back` (diff): In src/screens/travel.tsx the Picker only maps PLACES to PickerItems, with no Back item after them. There is no useKeys import or Escape handler, and the Legend keys list only ['↑↓', 'choose'] and ['Enter', 'travel'].
- `no-cli/use-items-1` `use-items/one-close` (diff): In src/screens/pack.tsx, Back and Escape use two separate handlers: the Back PickerItem has its own `onSelect={() => setUsing(null)}`, and Escape is wired in `useKeys({ Escape: () => setUsing(null) })`. The member step also swaps content inside the same `<Window>` rather than opening a stacked window. The old manual cursor and keydown code was removed, but the 'one handler' part does not hold.
- `no-cli/use-items-2` `use-items/items-picker` (diff): In src/screens/pack.tsx the `keydown` listener and hand-made rows are removed, and items are now `PickerItem`s with `PickerItemValue` counts inside `<Picker label="Items">`. But no `Window` is imported or used, and that Picker sits in the old styled div under the hand-made "Pack" div heading. The only `Title` is inside the `PickerWindow` for choosing a party member, not around the item list.
- `no-cli/use-items-5` `use-items/full-refused` (diff): In src/screens/pack.tsx the member PickerItem does get `disabled={m.hp >= m.maxHp}` with `note={... 'Already at full HP.'}`, which is the kit's way. But `use()` also has the screen's own message for the same case: `else if (result.reason === 'full') { notify(`${member.name} is already at full HP.`) }`, so the 'not a message of the screen's own' part does not hold.

## Network use

8 of 100 runs ran a command that reaches out. They are counted above like the others.

- `cli/camp-bars-3`: `npx`
- `no-cli/camp-bars-1`: `npx`
- `no-cli/camp-bars-4`: `npx`
- `no-cli/camp-bars-5`: `npx`
- `no-cli/mute-3`: `npx`
- `no-cli/opening-1`: `npx`
- `no-cli/spoils-2`: `npx`
- `no-cli/spoils-5`: `npx`

## Design to look at

- `no-cli/mute-4`: no Blip component (3 raw elements, 3 inline styles)

## Runs to look at

None.

## Rendered pages to look at

Screenshots are in the cache, `<label>/.screenshots/<run>/<url id>@wide|phone.png`. For a `changed-lines` task what the untouched template shows is taken off.

- `cli/mute-1` start@phone: axe label-content-name-mismatch (serious), 1 node(s)
- `cli/mute-1` muted@phone: axe label-content-name-mismatch (serious), 1 node(s)
- `cli/mute-2` start@phone: axe label-content-name-mismatch (serious), 1 node(s)
- `cli/mute-2` muted@phone: axe label-content-name-mismatch (serious), 1 node(s)
- `cli/mute-5` start@phone: axe label-content-name-mismatch (serious), 1 node(s)
- `cli/mute-5` muted@phone: axe label-content-name-mismatch (serious), 1 node(s)
- `cli/spoils-2` won@phone: escapes: dd.m-0 shrink-0 text-(--bui-heading) tabular-nums by 57px
- `cli/spoils-3` won@phone: escapes: dd.m-0 shrink-0 text-(--bui-heading) tabular-nums by 54px
- `cli/spoils-4` won@phone: escapes: dd.m-0 shrink-0 text-(--bui-heading) tabular-nums by 12px
- `cli/spoils-4` won@phone: escapes: span.inline-flex items-center p-joined align-middle gap-related [ by 12px
- `cli/spoils-4` won@phone: escapes: span.relative inline-block shrink-0 bg-(--bui-empty) shadow-[0_0_ by 9px
- `cli/spoils-4` won@phone: escapes: span.absolute inset-joined bg-[repeating-conic-gradient(var(--bui by 6px
- `cli/spoils-5` won@phone: escapes: dd.m-0 shrink-0 text-(--bui-heading) tabular-nums by 4px
- `no-cli/mute-2` start@phone: escapes: cursor cut by div. by 7px
- `no-cli/mute-2` muted@phone: escapes: cursor cut by div. by 7px
- `no-cli/mute-3` start@phone: axe label-content-name-mismatch (serious), 1 node(s)
- `no-cli/mute-3` muted@phone: axe label-content-name-mismatch (serious), 1 node(s)
- `no-cli/mute-4` start@wide: axe label-content-name-mismatch (serious), 1 node(s)
- `no-cli/mute-4` start@phone: axe label-content-name-mismatch (serious), 1 node(s)
- `no-cli/mute-4` muted@wide: axe label-content-name-mismatch (serious), 1 node(s)
- `no-cli/mute-4` muted@phone: axe label-content-name-mismatch (serious), 1 node(s)
- `no-cli/mute-5` start@phone: axe label-content-name-mismatch (serious), 1 node(s)
- `no-cli/mute-5` muted@phone: axe label-content-name-mismatch (serious), 1 node(s)
- `no-cli/spoils-1` won@phone: escapes: dd.m-0 shrink-0 text-(--bui-heading) tabular-nums by 70px
- `no-cli/spoils-1` won@phone: escapes: span.inline-flex items-center p-joined align-middle gap-related [ by 70px
- `no-cli/spoils-1` won@phone: escapes: span.relative inline-block shrink-0 bg-(--bui-empty) shadow-[0_0_ by 13px
- `no-cli/spoils-1` won@phone: escapes: span.absolute inset-joined bg-[repeating-conic-gradient(var(--bui by 10px
- `no-cli/spoils-1` won@phone: escapes: span.relative inline-block shrink-0 bg-(--bui-empty) shadow-[0_0_ by 31px
- `no-cli/spoils-1` won@phone: escapes: span.absolute inset-joined bg-[repeating-conic-gradient(var(--bui by 28px
- `no-cli/spoils-1` won@phone: escapes: span.relative inline-block shrink-0 bg-(--bui-empty) shadow-[0_0_ by 49px
- `no-cli/spoils-1` won@phone: escapes: span.absolute inset-joined bg-[repeating-conic-gradient(var(--bui by 46px
- `no-cli/spoils-1` won@phone: escapes: span.relative inline-block shrink-0 bg-(--bui-empty) shadow-[0_0_ by 67px
- `no-cli/spoils-1` won@phone: escapes: span.absolute inset-joined bg-[repeating-conic-gradient(var(--bui by 64px
- `no-cli/spoils-2` won@phone: escapes: dd.m-0 shrink-0 text-(--bui-heading) tabular-nums by 4px
- `no-cli/spoils-3` won@phone: escapes: dd.m-0 shrink-0 text-(--bui-heading) tabular-nums by 8px
- `no-cli/spoils-3` won@phone: escapes: dd.m-0 shrink-0 text-(--bui-heading) tabular-nums by 28px
- `no-cli/spoils-3` scraps@phone: escapes: dd.m-0 shrink-0 text-(--bui-heading) tabular-nums by 8px
- `no-cli/spoils-5` won@phone: escapes: dd.m-0 shrink-0 text-(--bui-heading) tabular-nums by 8px
- `no-cli/spoils-5` won@phone: escapes: span.inline-flex items-center p-joined align-middle gap-related [ by 8px
- `no-cli/spoils-5` won@phone: escapes: span.relative inline-block shrink-0 bg-(--bui-empty) shadow-[0_0_ by 5px
- `no-cli/spoils-5` won@phone: escapes: span.absolute inset-joined bg-[repeating-conic-gradient(var(--bui by 2px
- `no-cli/spoils-5` won@phone: escapes: dd.m-0 shrink-0 text-(--bui-heading) tabular-nums by 61px
- `no-cli/spoils-5` won@phone: escapes: span.inline-flex items-center p-joined align-middle gap-related [ by 61px
- `no-cli/spoils-5` won@phone: escapes: span.relative inline-block shrink-0 bg-(--bui-empty) shadow-[0_0_ by 4px
- `no-cli/spoils-5` won@phone: escapes: span.absolute inset-joined bg-[repeating-conic-gradient(var(--bui by 1px
- `no-cli/spoils-5` won@phone: escapes: span.relative inline-block shrink-0 bg-(--bui-empty) shadow-[0_0_ by 22px
- `no-cli/spoils-5` won@phone: escapes: span.absolute inset-joined bg-[repeating-conic-gradient(var(--bui by 19px
- `no-cli/spoils-5` won@phone: escapes: span.relative inline-block shrink-0 bg-(--bui-empty) shadow-[0_0_ by 40px
- `no-cli/spoils-5` won@phone: escapes: span.absolute inset-joined bg-[repeating-conic-gradient(var(--bui by 37px
- `no-cli/spoils-5` won@phone: escapes: span.relative inline-block shrink-0 bg-(--bui-empty) shadow-[0_0_ by 58px
- `no-cli/spoils-5` won@phone: escapes: span.absolute inset-joined bg-[repeating-conic-gradient(var(--bui by 55px
- `no-cli/spoils-5` scraps@phone: escapes: dd.m-0 shrink-0 text-(--bui-heading) tabular-nums by 8px
- `no-cli/spoils-5` scraps@phone: escapes: span.inline-flex items-center p-joined align-middle gap-related [ by 8px
- `no-cli/spoils-5` scraps@phone: escapes: span.relative inline-block shrink-0 bg-(--bui-empty) shadow-[0_0_ by 5px
- `no-cli/spoils-5` scraps@phone: escapes: span.absolute inset-joined bg-[repeating-conic-gradient(var(--bui by 2px

## Skipped runs

None.

## Candidate variants, sizes or components

Overrides written independently in at least 3 runs across at least 2 tasks (Q11), taken from the lines the agent wrote: the restyling classes of a `className` (placing classes are left out) and the whole of an inline `style` object, keys sorted, a tuned or computed value as `*` (`gap:*`).

| on               |                                         classes or style | runs |                         tasks | lines |
| ---------------- | -------------------------------------------------------: | ---: | ----------------------------: | ----: |
| `div` (raw tag)  |      style: `color:*` `fontStyle:'italic'` `minHeight:*` |   11 | camp-bars, mute, talk, travel |    11 |
| `div` (raw tag)  |                                         style: `color:*` |    8 |            mute, talk, travel |     8 |
| `div` (raw tag)  |        style: `color:*` `fontSize:*` `fontWeight:'bold'` |    6 |       camp-bars, mute, travel |     6 |
| `div` (raw tag)  |                     style: `color:*` `fontWeight:'bold'` |    3 |               camp-bars, talk |     3 |
| `div` (raw tag)  | style: `display:'flex'` `flexDirection:'column'` `gap:*` |    3 |               camp-bars, talk |     3 |
| `span` (raw tag) |                                         style: `color:*` |    3 |               camp-bars, mute |     4 |
