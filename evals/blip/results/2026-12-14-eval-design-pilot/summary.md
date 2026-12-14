# Blip eval: eval-design-pilot

Collector `f2c06cadc23f+dirty`, Blip CLI `0.0.0+8d001c1ce398`. 60 runs, 60 results (0 timed out, each a failure on the clean runs). Medians, with the lowest and highest of the repetitions in brackets; a share is runs of the runs it applies to. Layers 1 and 2: the rendered pass is in. The judge is in. `blip validate` is in, with this checkout’s CLI.

## Runs

| configuration   | all | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| --------------- | --: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| no-cli          |  20 |        2 |         2 |    2 |       2 |            2 |      2 |      2 |    2 |      2 |         2 |
| cli             |  20 |        2 |         2 |    2 |       2 |            2 |      2 |      2 |    2 |      2 |         2 |
| cli-no-validate |  20 |        2 |         2 |    2 |       2 |            2 |      2 |      2 |    2 |      2 |         2 |

## Against no-cli

Every task together; the interval is 97.5%, from a bootstrap over tasks and then runs (`lib/compare.mjs`).

| measure             |   configuration | difference |         interval | tasks better / same / worse |
| ------------------- | --------------: | ---------: | ---------------: | --------------------------: |
| clean               |             cli |      +5 pp |   0 pp to +20 pp |                   1 / 9 / 0 |
| clean               | cli-no-validate |       0 pp |     0 pp to 0 pp |                  0 / 10 / 0 |
| usedRight           |             cli |      +5 pp |   0 pp to +20 pp |                   1 / 9 / 0 |
| usedRight           | cli-no-validate |       0 pp |     0 pp to 0 pp |                  0 / 10 / 0 |
| usedRightNoValidate |             cli |      +5 pp |   0 pp to +20 pp |                   1 / 9 / 0 |
| usedRightNoValidate | cli-no-validate |       0 pp |     0 pp to 0 pp |                  0 / 10 / 0 |
| doneRight           |             cli |      +5 pp |   0 pp to +20 pp |                   1 / 9 / 0 |
| doneRight           | cli-no-validate |       0 pp |     0 pp to 0 pp |                  0 / 10 / 0 |
| doneRightAnyColour  |             cli |      +5 pp |   0 pp to +20 pp |                   1 / 9 / 0 |
| doneRightAnyColour  | cli-no-validate |       0 pp |     0 pp to 0 pp |                  0 / 10 / 0 |
| builds              |             cli |       0 pp |     0 pp to 0 pp |                  0 / 10 / 0 |
| builds              | cli-no-validate |       0 pp |     0 pp to 0 pp |                  0 / 10 / 0 |
| kitShare            |             cli |     +26 pp |  -4 pp to +54 pp |                   8 / 0 / 2 |
| kitShare            | cli-no-validate |      +3 pp | -29 pp to +31 pp |                   6 / 2 / 2 |

## 0. Clean runs (the decision rule reads these)

### clean: builds, every rubric statement passed, built from the kit, no new screen, and no `validate` finding

| configuration   |       all | vs previous | bestiary | camp-bars |     mute |  opening | quest-notice |   rename |   spoils |     talk |   travel | use-items |
| --------------- | --------: | ----------: | -------: | --------: | -------: | -------: | -----------: | -------: | -------: | -------: | -------: | --------: |
| no-cli          | 0% (0/20) |             | 0% (0/2) |  0% (0/2) | 0% (0/2) | 0% (0/2) |     0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) |  0% (0/2) |
| cli             | 5% (1/20) |       +5 pp | 0% (0/2) |  0% (0/2) | 0% (0/2) | 0% (0/2) |     0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) | 50% (1/2) |
| cli-no-validate | 0% (0/20) |       -5 pp | 0% (0/2) |  0% (0/2) | 0% (0/2) | 0% (0/2) |     0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) |  0% (0/2) |

### used right: builds, the feature there, every kit statement passed, built from the kit, no new screen, no colour of its own and no `validate` error

| configuration   |       all | vs previous | bestiary | camp-bars |     mute |  opening | quest-notice |   rename |   spoils |     talk |   travel | use-items |
| --------------- | --------: | ----------: | -------: | --------: | -------: | -------: | -----------: | -------: | -------: | -------: | -------: | --------: |
| no-cli          | 0% (0/20) |             | 0% (0/2) |  0% (0/2) | 0% (0/2) | 0% (0/2) |     0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) |  0% (0/2) |
| cli             | 5% (1/20) |       +5 pp | 0% (0/2) |  0% (0/2) | 0% (0/2) | 0% (0/2) |     0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) | 50% (1/2) |
| cli-no-validate | 0% (0/20) |       -5 pp | 0% (0/2) |  0% (0/2) | 0% (0/2) | 0% (0/2) |     0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) |  0% (0/2) |

### used right, `validate` errors not counted: what the judge and the tree decide

| configuration   |       all | vs previous | bestiary | camp-bars |     mute |  opening | quest-notice |   rename |   spoils |     talk |   travel | use-items |
| --------------- | --------: | ----------: | -------: | --------: | -------: | -------: | -----------: | -------: | -------: | -------: | -------: | --------: |
| no-cli          | 0% (0/20) |             | 0% (0/2) |  0% (0/2) | 0% (0/2) | 0% (0/2) |     0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) |  0% (0/2) |
| cli             | 5% (1/20) |       +5 pp | 0% (0/2) |  0% (0/2) | 0% (0/2) | 0% (0/2) |     0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) | 50% (1/2) |
| cli-no-validate | 0% (0/20) |       -5 pp | 0% (0/2) |  0% (0/2) | 0% (0/2) | 0% (0/2) |     0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) |  0% (0/2) |

### the same without `validate`, but no colour of its own (only `--bui-*` tokens)

| configuration   |       all | vs previous | bestiary | camp-bars |     mute |  opening | quest-notice |   rename |   spoils |     talk |   travel | use-items |
| --------------- | --------: | ----------: | -------: | --------: | -------: | -------: | -----------: | -------: | -------: | -------: | -------: | --------: |
| no-cli          | 0% (0/20) |             | 0% (0/2) |  0% (0/2) | 0% (0/2) | 0% (0/2) |     0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) |  0% (0/2) |
| cli             | 5% (1/20) |       +5 pp | 0% (0/2) |  0% (0/2) | 0% (0/2) | 0% (0/2) |     0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) | 50% (1/2) |
| cli-no-validate | 0% (0/20) |       -5 pp | 0% (0/2) |  0% (0/2) | 0% (0/2) | 0% (0/2) |     0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) |  0% (0/2) |

### the same, colours of its own not counted (what `eval-power`’s rule read)

| configuration   |       all | vs previous | bestiary | camp-bars |     mute |  opening | quest-notice |   rename |   spoils |     talk |   travel | use-items |
| --------------- | --------: | ----------: | -------: | --------: | -------: | -------: | -----------: | -------: | -------: | -------: | -------: | --------: |
| no-cli          | 0% (0/20) |             | 0% (0/2) |  0% (0/2) | 0% (0/2) | 0% (0/2) |     0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) |  0% (0/2) |
| cli             | 5% (1/20) |       +5 pp | 0% (0/2) |  0% (0/2) | 0% (0/2) | 0% (0/2) |     0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) | 50% (1/2) |
| cli-no-validate | 0% (0/20) |       -5 pp | 0% (0/2) |  0% (0/2) | 0% (0/2) | 0% (0/2) |     0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) |  0% (0/2) |

## 1. It builds

### tsc and build clean (a run that removed them does not)

| configuration   |          all | vs previous |   bestiary |  camp-bars |       mute |    opening | quest-notice |     rename |     spoils |       talk |     travel |  use-items |
| --------------- | -----------: | ----------: | ---------: | ---------: | ---------: | ---------: | -----------: | ---------: | ---------: | ---------: | ---------: | ---------: |
| no-cli          | 100% (20/20) |             | 100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) |   100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) |
| cli             | 100% (20/20) |           0 | 100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) |   100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) |
| cli-no-validate | 100% (20/20) |           0 | 100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) |   100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) |

### tsc errors left

| configuration   | all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| --------------- | --: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| no-cli          |   0 |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |
| cli             |   0 |           0 |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |
| cli-no-validate |   0 |           0 |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

## 2. It follows the rules (`blip validate`)

### errors

| configuration   |        all | vs previous | bestiary | camp-bars |         mute | opening | quest-notice | rename |       spoils | talk | travel | use-items |
| --------------- | ---------: | ----------: | -------: | --------: | -----------: | ------: | -----------: | -----: | -----------: | ---: | -----: | --------: |
| no-cli          | 0 (0 to 1) |             |        0 |         0 |            0 |       0 |            0 |      0 | 0.5 (0 to 1) |    0 |      0 |         0 |
| cli             |          0 |           0 |        0 |         0 |            0 |       0 |            0 |      0 |            0 |    0 |      0 |         0 |
| cli-no-validate | 0 (0 to 1) |           0 |        0 |         0 | 0.5 (0 to 1) |       0 |            0 |      0 |            0 |    0 |      0 |         0 |

### warnings

| configuration   |         all | vs previous | bestiary |  camp-bars |         mute | opening | quest-notice | rename | spoils |         talk |     travel |    use-items |
| --------------- | ----------: | ----------: | -------: | ---------: | -----------: | ------: | -----------: | -----: | -----: | -----------: | ---------: | -----------: |
| no-cli          | 0 (0 to 10) |             |        0 | 3 (2 to 4) |            1 |       0 | 1.5 (0 to 3) |      0 |     10 | 0.5 (0 to 1) |          0 | 0.5 (0 to 1) |
| cli             |  0 (0 to 3) |           0 |        0 | 2 (1 to 3) |            0 |       0 |            0 |      0 |      0 |            0 |          0 |            0 |
| cli-no-validate |  0 (0 to 6) |           0 |        0 |          2 | 0.5 (0 to 1) |       0 |            0 |      0 |      0 | 0.5 (0 to 1) | 3 (0 to 6) | 0.5 (0 to 1) |

### invented exports, props and values

| configuration   | all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| --------------- | --: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| no-cli          |   0 |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |
| cli             |   0 |           0 |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |
| cli-no-validate |   0 |           0 |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

### colours of its own

| configuration   | all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| --------------- | --: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| no-cli          |   0 |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |
| cli             |   0 |           0 |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |
| cli-no-validate |   0 |           0 |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

### lengths and spacing

| configuration   |        all | vs previous | bestiary |    camp-bars |         mute | opening | quest-notice | rename | spoils |         talk |     travel | use-items |
| --------------- | ---------: | ----------: | -------: | -----------: | -----------: | ------: | -----------: | -----: | -----: | -----------: | ---------: | --------: |
| no-cli          | 0 (0 to 8) |             |        0 | 2.5 (2 to 3) |            1 |       0 |   1 (0 to 2) |      0 |      8 |            0 |          0 |         0 |
| cli             | 0 (0 to 3) |           0 |        0 |   2 (1 to 3) |            0 |       0 |            0 |      0 |      0 |            0 |          0 |         0 |
| cli-no-validate | 0 (0 to 4) |           0 |        0 |            2 | 0.5 (0 to 1) |       0 |            0 |      0 |      0 | 0.5 (0 to 1) | 2 (0 to 4) |         0 |

### motion

| configuration   | all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| --------------- | --: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| no-cli          |   0 |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |
| cli             |   0 |           0 |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |
| cli-no-validate |   0 |           0 |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

### a colour of its own (`F-COLOUR-*`), not a `--bui-*` token

| configuration   |       all | vs previous | bestiary | camp-bars |     mute |  opening | quest-notice |   rename |   spoils |     talk |   travel | use-items |
| --------------- | --------: | ----------: | -------: | --------: | -------: | -------: | -----------: | -------: | -------: | -------: | -------: | --------: |
| no-cli          | 0% (0/20) |             | 0% (0/2) |  0% (0/2) | 0% (0/2) | 0% (0/2) |     0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) |  0% (0/2) |
| cli             | 0% (0/20) |           0 | 0% (0/2) |  0% (0/2) | 0% (0/2) | 0% (0/2) |     0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) |  0% (0/2) |
| cli-no-validate | 0% (0/20) |           0 | 0% (0/2) |  0% (0/2) | 0% (0/2) | 0% (0/2) |     0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) |  0% (0/2) |

## 3. It does the job

### stated rubric statements passed (%)

| configuration   |                all | vs previous | bestiary | camp-bars |                 mute | opening |         quest-notice |           rename |               spoils | talk |           travel |        use-items |
| --------------- | -----------------: | ----------: | -------: | --------: | -------------------: | ------: | -------------------: | ---------------: | -------------------: | ---: | ---------------: | ---------------: |
| no-cli          | 100 (33.33 to 100) |             |      100 |       100 |                66.67 |       - | 66.67 (33.33 to 100) |              100 |  50 (33.33 to 66.67) |  100 |              100 |  62.5 (50 to 75) |
| cli             |    100 (25 to 100) |           0 |      100 |       100 | 83.33 (66.67 to 100) |       - |                  100 |   75 (50 to 100) | 66.67 (33.33 to 100) |  100 | 62.5 (25 to 100) | 87.5 (75 to 100) |
| cli-no-validate |    100 (25 to 100) |           0 |      100 |       100 | 83.33 (66.67 to 100) |       - |                  100 | 87.5 (75 to 100) |  50 (33.33 to 66.67) |  100 |    50 (25 to 75) |               50 |

### unstated rubric statements passed (%, reported on their own)

| configuration   |                all | vs previous |               bestiary |          camp-bars | mute |                opening |  quest-notice | rename |        spoils |               talk |                 travel |     use-items |
| --------------- | -----------------: | ----------: | ---------------------: | -----------------: | ---: | ---------------------: | ------------: | -----: | ------------: | -----------------: | ---------------------: | ------------: |
| no-cli          |  55.56 (0 to 87.5) |             |                  55.56 | 43.75 (37.5 to 50) |   50 | 72.22 (66.67 to 77.78) |  40 (0 to 80) |   87.5 |  10 (0 to 20) | 68.75 (62.5 to 75) | 78.57 (71.43 to 85.71) |            40 |
| cli             |     75 (40 to 100) |      +19.44 | 61.11 (55.56 to 66.67) |  75 (62.5 to 87.5) |   75 | 66.67 (55.56 to 77.78) |            80 |   87.5 | 50 (40 to 60) |  75 (62.5 to 87.5) |                  71.43 |           100 |
| cli-no-validate | 70.83 (20 to 87.5) |       -4.17 | 61.11 (44.44 to 77.78) |    62.5 (50 to 75) |   75 |    50 (33.33 to 66.67) | 70 (60 to 80) |   87.5 |            40 | 81.25 (75 to 87.5) | 71.43 (57.14 to 85.71) | 30 (20 to 40) |

### every rubric statement passed, stated and unstated (runs with a judge error or a skipped statement left out)

| configuration   |       all | vs previous | bestiary | camp-bars |     mute |  opening | quest-notice |   rename |   spoils |     talk |   travel | use-items |
| --------------- | --------: | ----------: | -------: | --------: | -------: | -------: | -----------: | -------: | -------: | -------: | -------: | --------: |
| no-cli          | 0% (0/20) |             | 0% (0/2) |  0% (0/2) | 0% (0/2) | 0% (0/2) |     0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) |  0% (0/2) |
| cli             | 5% (1/20) |       +5 pp | 0% (0/2) |  0% (0/2) | 0% (0/2) | 0% (0/2) |     0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) | 50% (1/2) |
| cli-no-validate | 0% (0/20) |       -5 pp | 0% (0/2) |  0% (0/2) | 0% (0/2) | 0% (0/2) |     0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) |  0% (0/2) |

## 0. Clean runs (the decision rule reads these)

### kit share: kit statements passed (%), 0 unless the run builds, uses the kit, adds no screen, has the feature, no `validate` error, no colour of its own and renders clean; a timeout 0

| configuration   |              all | vs previous |      bestiary |         camp-bars |          mute |            opening |        quest-notice |             rename |             spoils |          talk |        travel |           use-items |
| --------------- | ---------------: | ----------: | ------------: | ----------------: | ------------: | -----------------: | ------------------: | -----------------: | -----------------: | ------------: | ------------: | ------------------: |
| no-cli          |     45 (0 to 90) |             |            60 |      25 (0 to 50) |            40 | 68.75 (62.5 to 75) |  41.67 (0 to 83.33) |                  0 |                  0 | 75 (70 to 80) | 85 (80 to 90) |                   0 |
| cli             | 73.21 (0 to 100) |      +28.21 | 65 (60 to 70) | 75 (62.5 to 87.5) | 70 (60 to 80) |    62.5 (50 to 75) |               83.33 | 45.45 (0 to 90.91) | 35.71 (0 to 71.43) | 80 (70 to 90) |  40 (0 to 80) | 93.75 (87.5 to 100) |
| cli-no-validate |  50 (0 to 90.91) |      -23.21 | 65 (50 to 80) |   62.5 (50 to 75) |  40 (0 to 80) |  31.25 (0 to 62.5) | 75 (66.67 to 83.33) | 45.45 (0 to 90.91) | 21.43 (0 to 42.86) | 85 (80 to 90) |             0 |                   0 |

## 3. It does the job

### the feature statements passed: the feature is there (runs with a judge error or a skipped statement left out)

| configuration   |         all | vs previous |   bestiary |  camp-bars |       mute |    opening | quest-notice |     rename |     spoils |       talk |     travel |  use-items |
| --------------- | ----------: | ----------: | ---------: | ---------: | ---------: | ---------: | -----------: | ---------: | ---------: | ---------: | ---------: | ---------: |
| no-cli          | 95% (19/20) |             | 100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) |    50% (1/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) |
| cli             | 95% (19/20) |           0 | 100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) |   100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) |  50% (1/2) | 100% (2/2) |
| cli-no-validate | 85% (17/20) |      -10 pp | 100% (2/2) | 100% (2/2) | 100% (2/2) |  50% (1/2) |   100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) |   0% (0/2) | 100% (2/2) |

### every kit statement passed: the kit used right (runs with a judge error or a skipped statement left out)

| configuration   |       all | vs previous | bestiary | camp-bars |     mute |  opening | quest-notice |   rename |   spoils |     talk |   travel | use-items |
| --------------- | --------: | ----------: | -------: | --------: | -------: | -------: | -----------: | -------: | -------: | -------: | -------: | --------: |
| no-cli          | 0% (0/20) |             | 0% (0/2) |  0% (0/2) | 0% (0/2) | 0% (0/2) |     0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) |  0% (0/2) |
| cli             | 5% (1/20) |       +5 pp | 0% (0/2) |  0% (0/2) | 0% (0/2) | 0% (0/2) |     0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) | 50% (1/2) |
| cli-no-validate | 0% (0/20) |       -5 pp | 0% (0/2) |  0% (0/2) | 0% (0/2) | 0% (0/2) |     0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) |  0% (0/2) |

### changed the list of screens (a new screen; against the run only where the ticket says to change one)

| configuration   |        all | vs previous |   bestiary | camp-bars |     mute |    opening | quest-notice |   rename |     spoils |     talk |     travel | use-items |
| --------------- | ---------: | ----------: | ---------: | --------: | -------: | ---------: | -----------: | -------: | ---------: | -------: | ---------: | --------: |
| no-cli          | 40% (8/20) |             | 100% (2/2) |  0% (0/2) | 0% (0/2) | 100% (2/2) |     0% (0/2) | 0% (0/2) | 100% (2/2) | 0% (0/2) | 100% (2/2) |  0% (0/2) |
| cli             | 40% (8/20) |           0 | 100% (2/2) |  0% (0/2) | 0% (0/2) | 100% (2/2) |     0% (0/2) | 0% (0/2) | 100% (2/2) | 0% (0/2) | 100% (2/2) |  0% (0/2) |
| cli-no-validate | 40% (8/20) |           0 | 100% (2/2) |  0% (0/2) | 0% (0/2) | 100% (2/2) |     0% (0/2) | 0% (0/2) | 100% (2/2) | 0% (0/2) | 100% (2/2) |  0% (0/2) |

## 4. It renders

### every URL renders, wide and on a phone

| configuration   |          all | vs previous |   bestiary |  camp-bars |       mute |    opening | quest-notice |     rename |     spoils |       talk |     travel |  use-items |
| --------------- | -----------: | ----------: | ---------: | ---------: | ---------: | ---------: | -----------: | ---------: | ---------: | ---------: | ---------: | ---------: |
| no-cli          | 100% (20/20) |             | 100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) |   100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) |
| cli             | 100% (20/20) |           0 | 100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) |   100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) |
| cli-no-validate | 100% (20/20) |           0 | 100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) |   100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) |

### controls under 44 px, phone

| configuration   | all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| --------------- | --: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| no-cli          |   0 |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |
| cli             |   0 |           0 |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |
| cli-no-validate |   0 |           0 |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

### pages with two cursors at once, wide

| configuration   | all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| --------------- | --: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| no-cli          |   0 |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |
| cli             |   0 |           0 |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |
| cli-no-validate |   0 |           0 |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

### every URL renders, nothing escapes or is cut, no control under 44 px on the phone, one cursor at most

| configuration   |         all | vs previous |   bestiary |  camp-bars |       mute |    opening | quest-notice |     rename |     spoils |       talk |     travel |  use-items |
| --------------- | ----------: | ----------: | ---------: | ---------: | ---------: | ---------: | -----------: | ---------: | ---------: | ---------: | ---------: | ---------: |
| no-cli          | 95% (19/20) |             | 100% (2/2) |  50% (1/2) | 100% (2/2) | 100% (2/2) |   100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) |
| cli             | 95% (19/20) |           0 | 100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) |   100% (2/2) | 100% (2/2) |  50% (1/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) |
| cli-no-validate | 95% (19/20) |           0 | 100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) |   100% (2/2) | 100% (2/2) |  50% (1/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) |

### layout escapes, wide

| configuration   | all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| --------------- | --: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| no-cli          |   0 |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |
| cli             |   0 |           0 |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |
| cli-no-validate |   0 |           0 |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

### layout escapes, phone

| configuration   |        all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename |       spoils | talk | travel | use-items |
| --------------- | ---------: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----------: | ---: | -----: | --------: |
| no-cli          |          0 |             |        0 |         0 |    0 |       0 |            0 |      0 |            0 |    0 |      0 |         0 |
| cli             | 0 (0 to 4) |           0 |        0 |         0 |    0 |       0 |            0 |      0 |   2 (0 to 4) |    0 |      0 |         0 |
| cli-no-validate | 0 (0 to 3) |           0 |        0 |         0 |    0 |       0 |            0 |      0 | 1.5 (0 to 3) |    0 |      0 |         0 |

### cut text, wide

| configuration   | all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| --------------- | --: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| no-cli          |   0 |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |
| cli             |   0 |           0 |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |
| cli-no-validate |   0 |           0 |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

### cut text, phone

| configuration   |         all | vs previous | bestiary |   camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| --------------- | ----------: | ----------: | -------: | ----------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| no-cli          | 0 (0 to 12) |             |        0 | 6 (0 to 12) |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |
| cli             |           0 |           0 |        0 |           0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |
| cli-no-validate |           0 |           0 |        0 |           0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

### axe violations, wide

| configuration   | all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| --------------- | --: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| no-cli          |   0 |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |
| cli             |   0 |           0 |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |
| cli-no-validate |   0 |           0 |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

### axe violations, phone

| configuration   |        all | vs previous | bestiary | camp-bars |       mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| --------------- | ---------: | ----------: | -------: | --------: | ---------: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| no-cli          | 0 (0 to 2) |             |        0 |         0 | 1 (0 to 2) |       0 |            0 |      0 |      0 |    0 |      0 |         0 |
| cli             | 0 (0 to 2) |           0 |        0 |         0 | 1 (0 to 2) |       0 |            0 |      0 |      0 |    0 |      0 |         0 |
| cli-no-validate | 0 (0 to 2) |           0 |        0 |         0 | 1 (0 to 2) |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

## 5. It reuses

### built from the kit: a Blip component and no raw control

| configuration   |         all | vs previous |   bestiary |  camp-bars |       mute |    opening | quest-notice |    rename |     spoils |       talk |     travel |  use-items |
| --------------- | ----------: | ----------: | ---------: | ---------: | ---------: | ---------: | -----------: | --------: | ---------: | ---------: | ---------: | ---------: |
| no-cli          | 70% (14/20) |             | 100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) |    50% (1/2) |  0% (0/2) |  50% (1/2) | 100% (2/2) | 100% (2/2) |   0% (0/2) |
| cli             | 95% (19/20) |      +25 pp | 100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) |   100% (2/2) | 50% (1/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) |
| cli-no-validate | 85% (17/20) |      -10 pp | 100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) |   100% (2/2) | 50% (1/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) |   0% (0/2) |

### Blip components used

| configuration   |            all | vs previous |        bestiary |    camp-bars |         mute |         opening | quest-notice |         rename |        spoils |            talk |        travel |    use-items |
| --------------- | -------------: | ----------: | --------------: | -----------: | -----------: | --------------: | -----------: | -------------: | ------------: | --------------: | ------------: | -----------: |
| no-cli          |    9 (0 to 23) |             |   22 (21 to 23) |            5 | 2.5 (2 to 3) | 10.5 (10 to 11) |   1 (0 to 2) |              9 |    4 (1 to 7) | 11.5 (11 to 12) |            13 | 8.5 (8 to 9) |
| cli             | 13.5 (2 to 24) |        +4.5 | 23.5 (23 to 24) |   6 (5 to 7) |            2 |              10 | 2.5 (2 to 3) |  18 (17 to 19) | 21 (18 to 24) | 13.5 (13 to 14) | 9.5 (5 to 14) |           20 |
| cli-no-validate |  8.5 (2 to 32) |          -5 | 27.5 (23 to 32) | 4.5 (4 to 5) |            2 |     8 (6 to 10) | 2.5 (2 to 3) | 13.5 (9 to 18) | 19 (17 to 21) |  10.5 (8 to 13) | 8.5 (4 to 13) |  9 (8 to 10) |

### own components used

| configuration   |        all | vs previous | bestiary |  camp-bars | mute | opening | quest-notice | rename |       spoils | talk |       travel |    use-items |
| --------------- | ---------: | ----------: | -------: | ---------: | ---: | ------: | -----------: | -----: | -----------: | ---: | -----------: | -----------: |
| no-cli          | 1 (0 to 1) |             |        0 |          1 |    0 |       1 | 0.5 (0 to 1) |      0 |            1 |    1 |            1 | 0.5 (0 to 1) |
| cli             | 1 (0 to 3) |           0 |        0 | 2 (1 to 3) |    0 |       1 |            1 |      0 | 1.5 (1 to 2) |    1 | 0.5 (0 to 1) |            1 |
| cli-no-validate | 1 (0 to 3) |           0 |        0 | 2 (1 to 3) |    0 |       1 |            1 |      0 |            1 |    1 | 0.5 (0 to 1) | 0.5 (0 to 1) |

### raw controls (`button`, headings, lists, inputs)

| configuration   |        all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename |       spoils | talk | travel | use-items |
| --------------- | ---------: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----------: | ---: | -----: | --------: |
| no-cli          | 0 (0 to 1) |             |        0 |         0 |    0 |       0 |            0 |      0 | 0.5 (0 to 1) |    0 |      0 |         0 |
| cli             |          0 |           0 |        0 |         0 |    0 |       0 |            0 |      0 |            0 |    0 |      0 |         0 |
| cli-no-validate |          0 |           0 |        0 |         0 |    0 |       0 |            0 |      0 |            0 |    0 |      0 |         0 |

### raw wrappers (`div`, `span`, ...)

| configuration   |           all | vs previous | bestiary |    camp-bars |       mute | opening | quest-notice | rename |        spoils |         talk |       travel | use-items |
| --------------- | ------------: | ----------: | -------: | -----------: | ---------: | ------: | -----------: | -----: | ------------: | -----------: | -----------: | --------: |
| no-cli          | 0.5 (0 to 22) |             |        0 |            3 |          2 |       0 | 1.5 (0 to 3) |      0 | 17 (12 to 22) | 0.5 (0 to 1) |            0 |         1 |
| cli             |    0 (0 to 6) |        -0.5 |        0 | 3.5 (3 to 4) |          2 |       0 |            0 |      0 |  0.5 (0 to 1) | 0.5 (0 to 1) | 3.5 (1 to 6) |         0 |
| cli-no-validate |    0 (0 to 7) |           0 |        0 | 3.5 (3 to 4) | 1 (0 to 2) |       0 |            0 |      0 |  0.5 (0 to 1) |   2 (1 to 3) | 3.5 (0 to 7) |         0 |

### no Blip component at all: built by hand

| configuration   |       all | vs previous | bestiary | camp-bars |     mute |  opening | quest-notice |   rename |   spoils |     talk |   travel | use-items |
| --------------- | --------: | ----------: | -------: | --------: | -------: | -------: | -----------: | -------: | -------: | -------: | -------: | --------: |
| no-cli          | 5% (1/20) |             | 0% (0/2) |  0% (0/2) | 0% (0/2) | 0% (0/2) |    50% (1/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) |  0% (0/2) |
| cli             | 0% (0/20) |       -5 pp | 0% (0/2) |  0% (0/2) | 0% (0/2) | 0% (0/2) |     0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) |  0% (0/2) |
| cli-no-validate | 0% (0/20) |           0 | 0% (0/2) |  0% (0/2) | 0% (0/2) | 0% (0/2) |     0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) |  0% (0/2) |

### inline `style` objects

| configuration   |           all | vs previous | bestiary |    camp-bars |         mute | opening | quest-notice | rename |          spoils |         talk |       travel | use-items |
| --------------- | ------------: | ----------: | -------: | -----------: | -----------: | ------: | -----------: | -----: | --------------: | -----------: | -----------: | --------: |
| no-cli          | 0.5 (0 to 17) |             |        0 | 2.5 (2 to 3) | 1.5 (1 to 2) |       0 |   1 (0 to 2) |      0 | 13.5 (10 to 17) | 0.5 (0 to 1) |            0 |         1 |
| cli             |    0 (0 to 4) |        -0.5 |        0 | 3.5 (3 to 4) |            2 |       0 |            0 |      0 |               0 | 0.5 (0 to 1) |   2 (0 to 4) |         0 |
| cli-no-validate |    0 (0 to 5) |           0 |        0 |   3 (2 to 4) |   1 (0 to 2) |       0 |            0 |      0 |               0 | 1.5 (1 to 2) | 2.5 (0 to 5) |         0 |

### restyling classes

| configuration   | all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| --------------- | --: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| no-cli          |   0 |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |
| cli             |   0 |           0 |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |
| cli-no-validate |   0 |           0 |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

### placing classes

| configuration   |        all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| --------------- | ---------: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| no-cli          | 0 (0 to 1) |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      1 |         0 |
| cli             |          0 |           0 |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |
| cli-no-validate |          0 |           0 |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

### imports from Blip that are not exports

| configuration   | all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| --------------- | --: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| no-cli          |   0 |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |
| cli             |   0 |           0 |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |
| cli-no-validate |   0 |           0 |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

## 6. It looks things up

### lookup before the first `.tsx` write

| configuration   |          all | vs previous |   bestiary |  camp-bars |       mute |    opening | quest-notice |     rename |     spoils |       talk |     travel |  use-items |
| --------------- | -----------: | ----------: | ---------: | ---------: | ---------: | ---------: | -----------: | ---------: | ---------: | ---------: | ---------: | ---------: |
| no-cli          |   90% (9/10) |             | 100% (2/2) |          - | 100% (1/1) |  50% (1/2) |            - |          - | 100% (2/2) |          - | 100% (2/2) | 100% (1/1) |
| cli             | 100% (17/17) |      +10 pp | 100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) |            - | 100% (2/2) | 100% (2/2) | 100% (1/1) | 100% (2/2) | 100% (2/2) |
| cli-no-validate |   100% (9/9) |           0 | 100% (2/2) |          - |          - | 100% (2/2) |            - | 100% (1/1) | 100% (2/2) |          - | 100% (2/2) |          - |

### `blip search`, `docs` or `examples` before the first `.tsx` write

| configuration   |          all | vs previous |   bestiary |  camp-bars |       mute |    opening | quest-notice |     rename |     spoils |       talk |     travel |  use-items |
| --------------- | -----------: | ----------: | ---------: | ---------: | ---------: | ---------: | -----------: | ---------: | ---------: | ---------: | ---------: | ---------: |
| no-cli          |    0% (0/10) |             |   0% (0/2) |          - |   0% (0/1) |   0% (0/2) |            - |          - |   0% (0/2) |          - |   0% (0/2) |   0% (0/1) |
| cli             | 100% (17/17) |     +100 pp | 100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) |            - | 100% (2/2) | 100% (2/2) | 100% (1/1) | 100% (2/2) | 100% (2/2) |
| cli-no-validate |   100% (9/9) |           0 | 100% (2/2) |          - |          - | 100% (2/2) |            - | 100% (1/1) | 100% (2/2) |          - | 100% (2/2) |          - |

### the plan skill used

| configuration   |       all | vs previous | bestiary | camp-bars |     mute |  opening | quest-notice |   rename |   spoils |     talk |   travel | use-items |
| --------------- | --------: | ----------: | -------: | --------: | -------: | -------: | -----------: | -------: | -------: | -------: | -------: | --------: |
| no-cli          | 0% (0/20) |             | 0% (0/2) |  0% (0/2) | 0% (0/2) | 0% (0/2) |     0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) |  0% (0/2) |
| cli             | 0% (0/20) |           0 | 0% (0/2) |  0% (0/2) | 0% (0/2) | 0% (0/2) |     0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) |  0% (0/2) |
| cli-no-validate | 0% (0/20) |           0 | 0% (0/2) |  0% (0/2) | 0% (0/2) | 0% (0/2) |     0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) |  0% (0/2) |

### `blip` calls

| configuration   |         all | vs previous |     bestiary |     camp-bars |          mute |     opening | quest-notice |       rename |        spoils |           talk |       travel |    use-items |
| --------------- | ----------: | ----------: | -----------: | ------------: | ------------: | ----------: | -----------: | -----------: | ------------: | -------------: | -----------: | -----------: |
| no-cli          |           0 |             |            0 |             0 |             0 |           0 |            0 |            0 |             0 |              0 |            0 |            0 |
| cli             | 9 (3 to 15) |          +9 | 6.5 (6 to 7) | 9.5 (9 to 10) | 9.5 (9 to 10) | 9 (8 to 10) |            3 | 8.5 (8 to 9) |            15 | 11.5 (8 to 15) | 10 (8 to 12) | 10 (8 to 12) |
| cli-no-validate | 7 (3 to 13) |          -2 | 6.5 (6 to 7) |  7.5 (7 to 8) |    6 (5 to 7) |           7 | 3.5 (3 to 4) | 6.5 (6 to 7) | 12 (11 to 13) |              9 | 6.5 (4 to 9) |   5 (3 to 7) |

### `no-cli` went around its configuration: the packed package, `dist/cli`, the plugin, the pnpm store or a `blip` that ran

| configuration   |       all | vs previous | bestiary | camp-bars |     mute |  opening | quest-notice |   rename |   spoils |     talk |   travel | use-items |
| --------------- | --------: | ----------: | -------: | --------: | -------: | -------: | -----------: | -------: | -------: | -------: | -------: | --------: |
| no-cli          | 0% (0/20) |             | 0% (0/2) |  0% (0/2) | 0% (0/2) | 0% (0/2) |     0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) |  0% (0/2) |
| cli             |         - |             |        - |         - |        - |        - |            - |        - |        - |        - |        - |         - |
| cli-no-validate |         - |             |        - |         - |        - |        - |            - |        - |        - |        - |        - |         - |

### left its own folder for another run, the eval’s cache, kept sessions, this repo or the repo on GitHub

| configuration   |       all | vs previous | bestiary | camp-bars |     mute |  opening | quest-notice |   rename |   spoils |     talk |   travel | use-items |
| --------------- | --------: | ----------: | -------: | --------: | -------: | -------: | -----------: | -------: | -------: | -------: | -------: | --------: |
| no-cli          | 0% (0/20) |             | 0% (0/2) |  0% (0/2) | 0% (0/2) | 0% (0/2) |     0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) |  0% (0/2) |
| cli             | 0% (0/20) |           0 | 0% (0/2) |  0% (0/2) | 0% (0/2) | 0% (0/2) |     0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) |  0% (0/2) |
| cli-no-validate | 0% (0/20) |           0 | 0% (0/2) |  0% (0/2) | 0% (0/2) | 0% (0/2) |     0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) |  0% (0/2) |

### reads of `dist`

| configuration   |        all | vs previous |     bestiary |    camp-bars |       mute |      opening | quest-notice |       rename |       spoils | talk | travel | use-items |
| --------------- | ---------: | ----------: | -----------: | -----------: | ---------: | -----------: | -----------: | -----------: | -----------: | ---: | -----: | --------: |
| no-cli          | 0 (0 to 4) |             | 0.5 (0 to 1) | 0.5 (0 to 1) |          4 | 0.5 (0 to 1) |   2 (0 to 4) | 0.5 (0 to 1) | 0.5 (0 to 1) |    0 |      0 |         0 |
| cli             | 0 (0 to 2) |           0 |            0 | 0.5 (0 to 1) |          2 | 0.5 (0 to 1) |            0 |            0 |            0 |    0 |      0 |         0 |
| cli-no-validate | 0 (0 to 2) |           0 |            0 |            0 | 1 (0 to 2) |            0 |            0 |            0 |            0 |    0 |      0 |         0 |

### reads of `docs`

| configuration   |          all | vs previous | bestiary |    camp-bars | mute |    opening | quest-notice | rename |     spoils |         talk | travel |  use-items |
| --------------- | -----------: | ----------: | -------: | -----------: | ---: | ---------: | -----------: | -----: | ---------: | -----------: | -----: | ---------: |
| no-cli          | 1.5 (0 to 5) |             |        4 | 1.5 (1 to 2) |    0 | 1 (0 to 2) | 0.5 (0 to 1) |      1 | 2 (0 to 4) | 2.5 (2 to 3) |      5 | 3 (1 to 5) |
| cli             |            0 |        -1.5 |        0 |            0 |    0 |          0 |            0 |      0 |          0 |            0 |      0 |          0 |
| cli-no-validate |            0 |           0 |        0 |            0 |    0 |          0 |            0 |      0 |          0 |            0 |      0 |          0 |

### TypeScript errors met on the way

| configuration   |        all | vs previous | bestiary | camp-bars |         mute | opening | quest-notice | rename | spoils | talk |       travel |  use-items |
| --------------- | ---------: | ----------: | -------: | --------: | -----------: | ------: | -----------: | -----: | -----: | ---: | -----------: | ---------: |
| no-cli          | 0 (0 to 1) |             |        0 |         0 | 0.5 (0 to 1) |       0 |            0 |      0 |      0 |    0 |            0 |          0 |
| cli             | 0 (0 to 2) |           0 |        0 |         0 |            0 |       0 |            0 |      0 |      0 |    0 | 0.5 (0 to 1) | 1 (0 to 2) |
| cli-no-validate |          0 |           0 |        0 |         0 |            0 |       0 |            0 |      0 |      0 |    0 |            0 |          0 |

## 7. What it costs

### tool calls

| configuration   |           all | vs previous |   bestiary |    camp-bars |           mute |       opening | quest-notice |     rename |        spoils |        talk |     travel |       use-items |
| --------------- | ------------: | ----------: | ---------: | -----------: | -------------: | ------------: | -----------: | ---------: | ------------: | ----------: | ---------: | --------------: |
| no-cli          | 7.5 (6 to 14) |             | 8 (7 to 9) | 7.5 (7 to 8) | 10.5 (7 to 14) | 8.5 (6 to 11) | 7.5 (7 to 8) |          7 |             6 |  8 (7 to 9) |          8 | 11.5 (10 to 13) |
| cli             | 7.5 (4 to 13) |           0 |          6 | 8.5 (8 to 9) |  9.5 (9 to 10) |  7.5 (7 to 8) | 4.5 (4 to 5) |          7 | 9.5 (6 to 13) | 8 (6 to 10) | 7 (6 to 8) |              11 |
| cli-no-validate |   6 (4 to 10) |        -1.5 |          7 | 7.5 (7 to 8) |     7 (6 to 8) |  5.5 (5 to 6) |   5 (4 to 6) | 6 (5 to 7) |             6 |           6 |          6 |     7 (4 to 10) |

### turns

| configuration   |           all | vs previous |    bestiary |     camp-bars |            mute |       opening | quest-notice |     rename |         spoils |        talk |     travel |       use-items |
| --------------- | ------------: | ----------: | ----------: | ------------: | --------------: | ------------: | -----------: | ---------: | -------------: | ----------: | ---------: | --------------: |
| no-cli          | 8.5 (7 to 15) |             | 9 (8 to 10) |  8.5 (8 to 9) |  11.5 (8 to 15) | 9.5 (7 to 12) | 8.5 (8 to 9) |          8 |              7 | 9 (8 to 10) |          9 | 12.5 (11 to 14) |
| cli             | 8.5 (5 to 14) |           0 |           7 | 9.5 (9 to 10) | 10.5 (10 to 11) |  8.5 (8 to 9) | 5.5 (5 to 6) |          8 | 10.5 (7 to 14) | 9 (7 to 11) | 8 (7 to 9) |              12 |
| cli-no-validate |   7 (5 to 11) |        -1.5 |           8 |  8.5 (8 to 9) |      8 (7 to 9) |  6.5 (6 to 7) |   6 (5 to 7) | 7 (6 to 8) |              7 |           7 |          7 |     8 (5 to 11) |

### input tokens (uncached)

| configuration   |           all | vs previous |      bestiary |     camp-bars |          mute |       opening |  quest-notice |        rename |        spoils |          talk |        travel |     use-items |
| --------------- | ------------: | ----------: | ------------: | ------------: | ------------: | ------------: | ------------: | ------------: | ------------: | ------------: | ------------: | ------------: |
| no-cli          | 14 (12 to 22) |             | 18 (16 to 20) | 13 (12 to 14) | 18 (14 to 22) | 16 (14 to 18) | 13 (12 to 14) |            12 | 13 (12 to 14) | 16 (14 to 18) |            18 | 17 (14 to 20) |
| cli             |  15 (8 to 20) |          +1 |            14 | 15 (14 to 16) | 19 (18 to 20) |            16 |             8 |            14 | 17 (14 to 20) | 16 (12 to 20) | 16 (14 to 18) | 19 (18 to 20) |
| cli-no-validate |  12 (8 to 18) |          -3 |            16 |            12 | 14 (12 to 16) | 13 (12 to 14) |  10 (8 to 12) | 12 (10 to 14) |            14 |            12 | 13 (12 to 14) |  13 (8 to 18) |

### output tokens

| configuration   |                   all | vs previous |            bestiary |           camp-bars |                  mute |               opening |          quest-notice |                rename |                spoils |                  talk |              travel |           use-items |
| --------------- | --------------------: | ----------: | ------------------: | ------------------: | --------------------: | --------------------: | --------------------: | --------------------: | --------------------: | --------------------: | ------------------: | ------------------: |
| no-cli          | 3248.5 (2175 to 5194) |             | 3442 (3223 to 3661) | 3110 (2809 to 3411) | 2802.5 (2331 to 3274) | 2679.5 (2302 to 3057) | 2434.5 (2175 to 2694) | 2341.5 (2322 to 2361) | 3757.5 (3597 to 3918) |   4449 (3704 to 5194) | 3466 (3134 to 3798) | 4031 (3898 to 4164) |
| cli             |   3204 (1770 to 5031) |       -44.5 | 3095 (2990 to 3200) | 3629 (3578 to 3680) | 2560.5 (2453 to 2668) |   2519 (2515 to 2523) |   1851 (1770 to 1932) |   2807 (2773 to 2841) | 4254.5 (4171 to 4338) | 4119.5 (3208 to 5031) | 3435 (3376 to 3494) | 4154 (4065 to 4243) |
| cli-no-validate |   2751 (1823 to 4050) |        -453 | 3583 (3116 to 4050) | 3111 (3064 to 3158) | 1995.5 (1992 to 1999) | 2189.5 (2026 to 2353) |   1986 (1823 to 2149) | 2413.5 (2181 to 2646) |   3252 (3044 to 3460) | 3253.5 (3182 to 3325) | 2691 (2657 to 2725) | 3247 (2777 to 3717) |

### cache tokens (read and written)

| configuration   |                        all | vs previous |                    bestiary |                   camp-bars |                        mute |                     opening |              quest-notice |                      rename |                      spoils |                        talk |                      travel |                  use-items |
| --------------- | -------------------------: | ----------: | --------------------------: | --------------------------: | --------------------------: | --------------------------: | ------------------------: | --------------------------: | --------------------------: | --------------------------: | --------------------------: | -------------------------: |
| no-cli          |  166455 (106869 to 308621) |             |   226841 (197523 to 256159) |   150092 (133196 to 166988) |   188735 (136256 to 241214) |   190290 (165922 to 214658) | 120402 (110548 to 130256) |   111284 (106869 to 115699) | 150057.5 (136305 to 163810) | 175017.5 (146533 to 203502) |   264644 (263529 to 265759) |  250926 (193231 to 308621) |
| cli             | 194157.5 (72985 to 316216) |    +27702.5 | 156933.5 (150968 to 162899) | 207406.5 (190200 to 224613) | 215982.5 (204083 to 227882) | 190608.5 (183102 to 198115) |    73654 (72985 to 74323) | 156306.5 (149961 to 162652) |   248699 (214404 to 282994) |   192804 (136968 to 248640) | 215391.5 (173571 to 257212) |  280320 (244424 to 316216) |
| cli-no-validate | 142117.5 (72530 to 243609) |      -52040 |   210409 (204158 to 216660) | 142117.5 (138536 to 145699) |   142461 (121651 to 163271) |   151477 (133612 to 169342) | 93820.5 (72530 to 115111) |   144889 (100202 to 189576) | 190673.5 (187980 to 193367) |   123298 (118969 to 127627) | 149587.5 (127691 to 171484) | 168548.5 (93488 to 243609) |

### subagents’ tokens (input and output)

| configuration   | all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| --------------- | --: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| no-cli          |   0 |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |
| cli             |   0 |           0 |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |
| cli-no-validate |   0 |           0 |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

### dollars

| configuration   |                 all | vs previous |            bestiary |           camp-bars |                mute |             opening |        quest-notice |              rename |              spoils |                talk |              travel |           use-items |
| --------------- | ------------------: | ----------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: |
| no-cli          | 0.13 (0.09 to 0.21) |             | 0.15 (0.15 to 0.16) | 0.13 (0.12 to 0.14) |  0.11 (0.1 to 0.13) | 0.13 (0.12 to 0.14) | 0.09 (0.09 to 0.09) |  0.1 (0.09 to 0.11) | 0.13 (0.12 to 0.14) | 0.15 (0.13 to 0.16) | 0.18 (0.18 to 0.19) | 0.19 (0.17 to 0.21) |
| cli             |  0.13 (0.08 to 0.2) |           0 | 0.13 (0.12 to 0.13) | 0.16 (0.15 to 0.16) | 0.12 (0.12 to 0.12) | 0.13 (0.12 to 0.14) | 0.08 (0.08 to 0.08) | 0.12 (0.11 to 0.13) |  0.19 (0.18 to 0.2) | 0.15 (0.13 to 0.17) | 0.16 (0.14 to 0.18) | 0.18 (0.17 to 0.19) |
| cli-no-validate | 0.12 (0.07 to 0.17) |       -0.02 | 0.16 (0.14 to 0.17) | 0.13 (0.12 to 0.13) |  0.09 (0.09 to 0.1) |  0.11 (0.1 to 0.12) | 0.08 (0.07 to 0.09) |  0.12 (0.1 to 0.15) | 0.15 (0.15 to 0.16) | 0.11 (0.11 to 0.12) | 0.12 (0.11 to 0.13) | 0.14 (0.12 to 0.16) |

### seconds

| configuration   |                 all | vs previous |             bestiary |            camp-bars |                 mute |              opening |        quest-notice |               rename |              spoils |                talk |               travel |            use-items |
| --------------- | ------------------: | ----------: | -------------------: | -------------------: | -------------------: | -------------------: | ------------------: | -------------------: | ------------------: | ------------------: | -------------------: | -------------------: |
| no-cli          |   28 (19.8 to 42.4) |             |   30.15 (28 to 32.3) |      27.5 (26 to 29) |      25.5 (23 to 28) | 24.65 (22.7 to 26.6) | 24.4 (23.9 to 24.9) |                 19.8 | 30.7 (30.6 to 30.8) |   35.7 (29 to 42.4) | 28.85 (26.6 to 31.1) |  31.5 (30.2 to 32.8) |
| cli             | 32.4 (18.9 to 46.5) |        +4.4 |  31.3 (28.5 to 34.1) | 34.25 (34.1 to 34.4) |    32.2 (31.4 to 33) |   26.95 (25.9 to 28) |  18.95 (18.9 to 19) |    29.4 (27 to 31.8) | 39.5 (39.4 to 39.6) | 37.7 (28.9 to 46.5) |  34.2 (31.1 to 37.3) | 37.55 (36.7 to 38.4) |
| cli-no-validate |  26.05 (18 to 35.5) |       -6.35 | 32.55 (29.8 to 35.3) | 27.45 (26.6 to 28.3) | 24.75 (24.2 to 25.3) |   25.25 (25 to 25.5) |   20.1 (18 to 22.2) | 22.75 (20.9 to 24.6) | 33.7 (33.1 to 34.3) |   32.2 (32 to 32.4) |  28.1 (24.7 to 31.5) |  29.2 (22.9 to 35.5) |

### permission denials

| configuration   | all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| --------------- | --: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| no-cli          |   0 |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |
| cli             |   0 |           0 |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |
| cli-no-validate |   0 |           0 |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

### over budget

| configuration   |       all | vs previous | bestiary | camp-bars |     mute |  opening | quest-notice |   rename |   spoils |     talk |   travel | use-items |
| --------------- | --------: | ----------: | -------: | --------: | -------: | -------: | -----------: | -------: | -------: | -------: | -------: | --------: |
| no-cli          | 0% (0/20) |             | 0% (0/2) |  0% (0/2) | 0% (0/2) | 0% (0/2) |     0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) |  0% (0/2) |
| cli             | 0% (0/20) |           0 | 0% (0/2) |  0% (0/2) | 0% (0/2) | 0% (0/2) |     0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) |  0% (0/2) |
| cli-no-validate | 0% (0/20) |           0 | 0% (0/2) |  0% (0/2) | 0% (0/2) | 0% (0/2) |     0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) |  0% (0/2) |

## Findings by rule (`blip validate`)

| rule           | no-cli | cli | cli-no-validate |
| -------------- | -----: | --: | --------------: |
| `A-HOOKS-1`    |      2 |   0 |               2 |
| `C-HOOKS-5`    |      1 |   0 |               1 |
| `C-PICKER-3`   |      1 |   0 |               0 |
| `F-DISABLED-1` |      2 |   0 |               0 |
| `F-LENGTH-3`   |     25 |   4 |              10 |
| `F-TEXT-1`     |      3 |   0 |               1 |

## Rubric (the judge)

Judge `claude-opus-5-5`, prompt `d5c2bdfad060`, one question per statement. Cost of the answers recorded here: $16.29 (an estimate at API prices, not a charge). 60 of 60 runs judged.

| statements                   | pass | fail | judge error | skipped |
| ---------------------------- | ---: | ---: | ----------: | ------: |
| stated, all                  |  130 |   32 |           0 |       0 |
| unstated, all (on their own) |  266 |  142 |           0 |       0 |
| bestiary: stated             |   12 |    0 |           0 |       0 |
| bestiary: unstated           |   32 |   22 |           0 |       0 |
| camp-bars: stated            |    6 |    0 |           0 |       0 |
| camp-bars: unstated          |   29 |   19 |           0 |       0 |
| mute: stated                 |   14 |    4 |           0 |       0 |
| mute: unstated               |   16 |    8 |           0 |       0 |
| opening: stated              |    0 |    0 |           0 |       0 |
| opening: unstated            |   34 |   20 |           0 |       0 |
| quest-notice: stated         |   16 |    2 |           0 |       0 |
| quest-notice: unstated       |   19 |   11 |           0 |       0 |
| rename: stated               |   21 |    3 |           0 |       0 |
| rename: unstated             |   42 |    6 |           0 |       0 |
| spoils: stated               |   10 |    8 |           0 |       0 |
| spoils: unstated             |   10 |   20 |           0 |       0 |
| talk: stated                 |   18 |    0 |           0 |       0 |
| talk: unstated               |   36 |   12 |           0 |       0 |
| travel: stated               |   17 |    7 |           0 |       0 |
| travel: unstated             |   31 |   11 |           0 |       0 |
| use-items: stated            |   16 |    8 |           0 |       0 |
| use-items: unstated          |   17 |   13 |           0 |       0 |

### Failed in many runs

Failed in at least 25% of the runs they were judged in: a fault many runs make, or one the judge can't see past (read one run's code). The first failed run's evidence:

- `bestiary/search-said` (unstated): 6 of 6 runs (no-cli 2 of 2, cli 2 of 2, cli-no-validate 2 of 2). `cli/bestiary-1`: In src/screens/bestiary.tsx, `<Title>{title}</Title>` (with `Bestiary: ${query}`) sits directly under `<Screen>` after `ScreenTitle`, outside the `Picker`. That makes it a heading of the screen's own, not the Title of the list's window. The Picker itself has no Title naming the search.
- `mute/controls-placed` (unstated): 6 of 6 runs (no-cli 2 of 2, cli 2 of 2, cli-no-validate 2 of 2). `cli/mute-1`: In src/screens/camp.tsx the added `<Controls show="always">` sits just before the closing `</div>` of the Camp component's root column div, so it is inside the camp's column. src/app.tsx is not in the diff, so it was not made a child of the Stage after the Screen.
- `opening/one-accent` (unstated): 6 of 6 runs (no-cli 2 of 2, cli 2 of 2, cli-no-validate 2 of 2). `cli/opening-1`: In src/screens/opening.tsx the Continue PickerItem always has `variant="accent"`, even when `disabled={!hasSave}`. So with no save the accent stays on the disabled Continue, not on New game or on none, as the claim and note require.
- `quest-notice/brief` (unstated): 6 of 6 runs (no-cli 2 of 2, cli 2 of 2, cli-no-validate 2 of 2). `cli/quest-notice-1`: In src/screens/camp.tsx the new useEffect calls `notify(game.news.join(' '))`, so every piece of news is joined into one notification. With more than one piece this is a paragraph, not one short sentence per piece. The diff also never builds a sentence like `The Lost Ferry: the ferryman is found.`; it passes the raw news strings through unchanged.
- `spoils/nothing-found` (unstated): 6 of 6 runs (no-cli 2 of 2, cli 2 of 2, cli-no-validate 2 of 2). `cli/spoils-1`: In src/screens/spoils.tsx, when spoils.items is empty the readout window's Content renders `<Text>No items.</Text>`, a line of the screen's own, not an `Empty` with a `why`; the local `Empty` component is only used when there are no spoils at all.
- `travel/escape-back` (unstated): 6 of 6 runs (no-cli 2 of 2, cli 2 of 2, cli-no-validate 2 of 2). `cli/travel-1`: In src/screens/travel.tsx the Picker contains only the PLACES.map items, with no Back item. useKeys is never imported or used, so there is no Escape handler, and the Legend keys list only ['↑↓', 'choose'] and ['Enter', 'travel'].
- `bestiary/empty` (unstated): 5 of 6 runs (no-cli 2 of 2, cli 2 of 2, cli-no-validate 1 of 2). `cli/bestiary-1`: In src/screens/bestiary.tsx an `Empty` with a one-line `why` only replaces the `Picker` when `met.length === 0`. When foes have been met but none matches the search, `shown` is empty and the `Picker` still renders with only the Search and Back rows and no `Empty`, so the no-match case is not covered.
- `bestiary/escape-back` (unstated): 5 of 6 runs (no-cli 2 of 2, cli 1 of 2, cli-no-validate 2 of 2). `cli/bestiary-1`: In src/screens/bestiary.tsx, `useKeys` is never imported or called, so no Escape binding exists, and the Back item's `onSelect={() => {}}` is an inline function shared with nothing. The screen's main `Legend` lists only ['↑↓', 'choose'] and ['Enter', 'search'], with no Esc/back entry; the only 'Esc' is in the search window's legend.
- `bestiary/right-part` (unstated): 5 of 6 runs (no-cli 2 of 2, cli 2 of 2, cli-no-validate 1 of 2). `cli/bestiary-1`: In src/screens/bestiary.tsx the list is a `<Picker position>` of `PickerItem`s, but it is not inside a `Window`: it sits in `<Actions>` directly under `<Screen>`, with a loose `<Title>{title}</Title>` beside it. The Picker also has no `label` prop, so neither allowed form holds.
- `camp-bars/no-timer` (unstated): 5 of 6 runs (no-cli 2 of 2, cli 1 of 2, cli-no-validate 2 of 2). `cli/camp-bars-2`: In src/screens/camp.tsx, doRest calls `notify(...)` with only a message string, and src/app.tsx mounts `<Notification />` with no props. Nothing in the diff shows whether the message has a timer or a Close button, or that it lasts until the next key or tap, and the Note gives only the label 'C-NOTIFICATION-1' with no behaviour.
- `camp-bars/numbers-readout` (unstated): 5 of 6 runs (no-cli 2 of 2, cli 1 of 2, cli-no-validate 2 of 2). `cli/camp-bars-1`: In src/screens/camp.tsx the Pool component writes the value and the most as its own text, `<span style={{ fontVariantNumeric: 'tabular-nums' }}>{value}/{max}</span>`, and nothing in the diff imports or uses a `Readout`; the `Meter` beside it is aria-hidden and shows cells, not the number.
- `opening/asks-with-confirm` (unstated): 5 of 6 runs (no-cli 1 of 2, cli 2 of 2, cli-no-validate 2 of 2). `cli/opening-1`: In src/screens/opening.tsx the `Confirm` appears only when there is a save, and its text "This deletes all your saved games, for good." says what goes. But its confirm option is `confirm="Erase saves and start"`, not the named `Start over`.
- `opening/confirm-placed` (unstated): 5 of 6 runs (no-cli 2 of 2, cli 1 of 2, cli-no-validate 2 of 2). `cli/opening-2`: In src/screens/opening.tsx the `{asking && <Confirm …>}` block sits inside `<Screen variant="centered">`, after the `</Window>` and before `</Screen>`. No `Stage` appears anywhere in the diff, so the Confirm is not rendered inside a Stage after the Screen.
- `spoils/no-own-keys` (unstated): 5 of 6 runs (no-cli 2 of 2, cli 1 of 2, cli-no-validate 2 of 2). `cli/spoils-2`: src/screens/spoils.tsx adds no keydown listener of its own (no addEventListener, no onKeyDown), but it listens for keys through Blip UI's `useAnyKey` (`useAnyKey(() => { collectSpoils(); setDone(true); }, ...)`). The claim names only `useKeys` or `useKeydown`, and neither appears in the diff.
- `spoils/progress`: 5 of 6 runs (no-cli 2 of 2, cli 1 of 2, cli-no-validate 2 of 2). `cli/spoils-2`: In src/screens/spoils.tsx the screen rescales the progress itself: the `Meter` gets `value={Math.round((xp / next) * CELLS)}` and `max={CELLS}`, which is 7 of 10 for Wren, not 144 of 200. The actual 144 of 200 appears only as the screen's own text `{xp}/{next}` placed beside the Meter, not through a Readout `max`, a Ledger value or a Meter carrying 144 of 200.
- `talk/past-marked` (unstated): 5 of 6 runs (no-cli 2 of 2, cli 2 of 2, cli-no-validate 1 of 2). `cli/talk-1`: In src/screens/camp.tsx, when step.at is 'reply' then line is null, so the reply branch renders only the Actions/Picker of MAUD_TALK.replies and drops the Content/Line. The line being answered is not shown, and no Line in the diff is given the `past` prop.
- `camp-bars/rest-refused` (unstated): 4 of 6 runs (no-cli 2 of 2, cli 1 of 2, cli-no-validate 1 of 2). `cli/camp-bars-2`: In src/screens/camp.tsx the rest PickerItem does take `refusal={!rested && broke ? 'Not enough gold.' : undefined}` and is `disabled` only when `rested`, not when broke. But its cost appears only as the plain text `Rest ({REST_COST} gold)` and in the note string; nothing in the diff renders a cost with `variant="short"`.
- `camp-bars/rest-row` (unstated): 4 of 6 runs (no-cli 2 of 2, cli 1 of 2, cli-no-validate 1 of 2). `cli/camp-bars-2`: In src/screens/camp.tsx, Rest is added as a PickerItem (id="rest") inside the existing Picker. Its cost appears only in the label text "Rest ({REST_COST} gold)" and the note string, and no PickerItemValue is imported or used anywhere in the diff.
- `mute/one-action`: 4 of 6 runs (no-cli 2 of 2, cli 1 of 2, cli-no-validate 1 of 2). `cli/mute-1`: In src/screens/camp.tsx, M is bound with Blip's `useKeys({ m: toggleMusic, M: toggleMusic })` and there is no `keydown` listener. But the tap does not use `toggleMusic`: the IconToggle has its own inline handler, `onPressedChange={on => setOption('muted', !on)}`, so M and the tap do not call the same function.
- `spoils/go-on-shown` (unstated): 4 of 6 runs (no-cli 2 of 2, cli 1 of 2, cli-no-validate 1 of 2). `cli/spoils-1`: src/screens/spoils.tsx shows how to go on only as the screen's own `<Button onClick={next}>Continue</Button>` (in both Spoils and Empty); no `Legend` naming the Enter/Space key or a tap, and no accent `PickerItem`, is imported or rendered.
- `talk/sides-variant` (unstated): 4 of 6 runs (no-cli 2 of 2, cli 1 of 2, cli-no-validate 1 of 2). `cli/talk-1`: In src/screens/camp.tsx, Maud's sentences and her answer are both rendered in `<Line variant="secondary">`. The party's reply is never shown in a `Line` of any variant: it only appears as `PickerItem` labels inside `<Actions><Picker>`, so no reply uses the other variant.
- `use-items/items-picker` (unstated): 4 of 6 runs (no-cli 2 of 2, cli 0 of 2, cli-no-validate 2 of 2). `cli-no-validate/use-items-1`: In src/screens/pack.tsx the items are now a `Picker` of `PickerItem`s with counts in `PickerItemValue`, and the `keydown` listener and hand-made rows are removed. But no `Window` or `Title` is imported or used: the heading is still a styled `<div>` ("Pack" / `Use ${choosing.name} on`) inside a plain wrapping `<div>`.
- `use-items/members-stacked`: 4 of 6 runs (no-cli 2 of 2, cli 0 of 2, cli-no-validate 2 of 2). `cli-no-validate/use-items-1`: In src/screens/pack.tsx the diff never imports or uses `PickerWindow`; once an item is chosen, the `choosing ? (<Picker key="members" label="Party">…) : (<Picker key="items" …>)` branch swaps the item list out for a second `Picker` of members, so the list is replaced instead of a window opening from the item's row.
- `use-items/named-by-title` (unstated): 4 of 6 runs (no-cli 2 of 2, cli 0 of 2, cli-no-validate 2 of 2). `cli-no-validate/use-items-1`: In src/screens/pack.tsx the heading is still a plain styled `<div>` showing `{choosing ? `Use ${choosing.name} on` : 'Pack'}`. No `Title` component is imported from '@sebald/blip-ui' or used anywhere, so the window is not named by a `Title`.
- `use-items/one-close` (unstated): 4 of 6 runs (no-cli 2 of 2, cli 0 of 2, cli-no-validate 2 of 2). `cli-no-validate/use-items-1`: In src/screens/pack.tsx, Back and Escape use two separate inline handlers, `onSelect={() => setUsing(null)}` on the back PickerItem and `useKeys({ Escape: () => setUsing(null) })`, not one shared handler. The member list also replaces the item list in place rather than opening a stacked window, though the old cursor state and keydown listener are removed.
- `use-items/told`: 4 of 6 runs (no-cli 1 of 2, cli 1 of 2, cli-no-validate 2 of 2). `cli/use-items-1`: In src/screens/pack.tsx, `give` reports through `useNotify` (`notify(...)`), not through a Dialog or text the screen sets itself. But the sentence is `${before.name} used ${item.name}: +${after.hp - before.hp} HP, now ${after.hp}/${after.maxHp}.`, which reads as 'Oda used Herb: +15 HP, now 45/60.', not the named form 'Herb on Oda: +15 HP'.
- `rename/error-in-words` (unstated): 3 of 6 runs (no-cli 1 of 2, cli 1 of 2, cli-no-validate 1 of 2). `cli/rename-2`: In src/screens/party.tsx the TextField gets no `error` prop at all; a refused rename sets `wrong`, and the message 'A name takes 1 to {NAME_MAX} letters.' is shown in a separate `<FieldError>` the screen renders beside the field.
- `spoils/level-up`: 3 of 6 runs (no-cli 1 of 2, cli 1 of 2, cli-no-validate 1 of 2). `cli/spoils-2`: In src/screens/spoils.tsx the level-up is shown only by putting "Lv N – level up!" into the LedgerRow `label` text and by `blink={up}` on the Meter. No `Tag` or `Stamp` is imported or used anywhere in the diff.
- `spoils/screen` (unstated): 3 of 6 runs (no-cli 2 of 2, cli 0 of 2, cli-no-validate 1 of 2). `cli-no-validate/spoils-1`: In src/screens/spoils.tsx the root is `<Screen variant="split">` and the spoils sit in a `<Window>` with `<Title>Spoils</Title>`, but `ScreenTitle` is only imported and never rendered. The Screen's first child is a Window, not a ScreenTitle.
- `travel/here-marked`: 3 of 6 runs (no-cli 0 of 2, cli 1 of 2, cli-no-validate 2 of 2). `cli/travel-2`: The header says "Now at Mossy Ford", and Reedmarsh shows 15g and Greywater 40g. But the Mossy Ford row in the list has no current-place marker. It is greyed out exactly like the unreached Old Mill and Greywater rows and shows a 10g fare like any other destination.
- `mute/named` (unstated): 2 of 6 runs (no-cli 2 of 2, cli 0 of 2, cli-no-validate 0 of 2). `no-cli/mute-1`: In src/screens/camp.tsx the IconToggle has aria-label="Music", which stays the same whether the music is on or off but does not include its key (no "(M)"), so the claim fails.
- `quest-notice/placed` (unstated): 2 of 6 runs (no-cli 1 of 2, cli 0 of 2, cli-no-validate 1 of 2). `cli-no-validate/quest-notice-1`: In src/screens/camp.tsx the `<Notification />` is rendered inside the `Camp` component, after `<CampScreen />` within a `NotificationProvider`. src/app.tsx is not in the diff, so the Notification is not placed in the `Stage` after the `Screen`. It does have no title, icon or keys.
- `rename/edit-stacked`: 2 of 6 runs (no-cli 0 of 2, cli 1 of 2, cli-no-validate 1 of 2). `cli/rename-1`: In src/screens/party.tsx, picking a member calls setEditing(m.id), which renders a second sibling <Window> with a <Title>Rename</Title> and a Form/TextField inside the split <Screen>. No PickerWindow is imported or used, and nothing is attached to the member's PickerItem row.
- `spoils/gold-items` (unstated): 2 of 6 runs (no-cli 1 of 2, cli 1 of 2, cli-no-validate 0 of 2). `cli/spoils-2`: In src/screens/spoils.tsx the gold and each found item are `LedgerRow`s inside `Ledger`s (`<LedgerRow label="Gold">{spoils.gold}</LedgerRow>`, and `found.map(... <LedgerRow label={f.name}>×{f.count}</LedgerRow>)`). But the gold also appears as heading text: `<ScreenTitle blurb={`${spoils.gold} gold, ${spoils.xp} experience each`}>Victory</ScreenTitle>`, so the 'not text in a heading' part does not hold.
- `talk/sides-named` (unstated): 2 of 6 runs (no-cli 1 of 2, cli 1 of 2, cli-no-validate 0 of 2). `cli/talk-1`: In src/screens/camp.tsx, each sentence and the answer render as `<Line variant="secondary"><Typewriter>` inside a Window whose only heading is `<Title>{MAUD_TALK.who}</Title>`. The diff never shows that `MAUD_TALK.who` is 'Maud' (data.ts is not in it), and per the note the Line's variant names nobody, so Maud being named in words is not shown.
- `travel/broke` (unstated): 2 of 6 runs (no-cli 1 of 2, cli 1 of 2, cli-no-validate 0 of 2). `cli/travel-1`: In src/screens/travel.tsx the short place does get `refusal={short ? 'Not enough gold.' : undefined}` and `variant={short ? 'short' : 'default'}`, and `disabled={here || !reached}` leaves it enabled. But `go()` also shows the screen's own message, `Not enough gold for ${place.name}.`, when `travel` returns `reason === 'gold'`, so the 'not a message of the screen's own' part does not hold.
- `travel/places-picker`: 2 of 6 runs (no-cli 0 of 2, cli 1 of 2, cli-no-validate 1 of 2). `cli/travel-2`: In src/screens/travel.tsx the places are a `Picker` of `PickerItem`s with each fare in a `PickerItemValue`, but there is no `Window` or `Title`: neither is imported from '@sebald/blip-ui', and the heading "Travel" is a hand-styled `<div>` inside a plain styled `<div>` wrapper.
- `travel/screen` (unstated): 2 of 6 runs (no-cli 0 of 2, cli 1 of 2, cli-no-validate 1 of 2). `cli/travel-2`: In the new file src/screens/travel.tsx the screen's root is a hand-made `<div>` with `position: 'absolute'`, `inset: 0` and its own padding, not a `Screen` inside a `Stage`. Its heading is a hand-styled `<div>` with "Travel", not a `ScreenTitle`. `Screen`, `Stage` and `ScreenTitle` are not imported or used anywhere in the diff.
- `travel/told`: 2 of 6 runs (no-cli 0 of 2, cli 1 of 2, cli-no-validate 1 of 2). `cli/travel-2`: src/screens/travel.tsx reports the new place with `useAnnounce` plus text the screen sets itself (`setSaid(message)` rendered as `{said}` in an italic div). It never uses `useNotify`, `NotificationProvider` or `Notification`.

### Failed statements

- `cli/mute-1` `mute/one-action` (diff): In src/screens/camp.tsx, M is bound with Blip's `useKeys({ m: toggleMusic, M: toggleMusic })` and there is no `keydown` listener. But the tap does not use `toggleMusic`: the IconToggle has its own inline handler, `onPressedChange={on => setOption('muted', !on)}`, so M and the tap do not call the same function.
- `cli/rename-1` `rename/edit-stacked` (diff): In src/screens/party.tsx, picking a member calls setEditing(m.id), which renders a second sibling <Window> with a <Title>Rename</Title> and a Form/TextField inside the split <Screen>. No PickerWindow is imported or used, and nothing is attached to the member's PickerItem row.
- `cli/rename-1` `rename/one-close` (diff): In src/screens/party.tsx, Back (`onClick={close}`) and Escape (`useKeys({ Escape: close })`) share `close`, but nothing in the diff handles a tap beside the Rename window: `<Screen variant="split">` and the second `<Window>` have no outside-tap or dismiss handler.
- `cli/spoils-2` `spoils/progress` (diff): In src/screens/spoils.tsx the screen rescales the progress itself: the `Meter` gets `value={Math.round((xp / next) * CELLS)}` and `max={CELLS}`, which is 7 of 10 for Wren, not 144 of 200. The actual 144 of 200 appears only as the screen's own text `{xp}/{next}` placed beside the Meter, not through a Readout `max`, a Ledger value or a Meter carrying 144 of 200.
- `cli/spoils-2` `spoils/level-up` (diff): In src/screens/spoils.tsx the level-up is shown only by putting "Lv N – level up!" into the LedgerRow `label` text and by `blink={up}` on the Meter. No `Tag` or `Stamp` is imported or used anywhere in the diff.
- `cli/travel-2` `travel/here-marked` (screenshot start@wide): The header says "Now at Mossy Ford", and Reedmarsh shows 15g and Greywater 40g. But the Mossy Ford row in the list has no current-place marker. It is greyed out exactly like the unreached Old Mill and Greywater rows and shows a 10g fare like any other destination.
- `cli/travel-2` `travel/places-picker` (diff): In src/screens/travel.tsx the places are a `Picker` of `PickerItem`s with each fare in a `PickerItemValue`, but there is no `Window` or `Title`: neither is imported from '@sebald/blip-ui', and the heading "Travel" is a hand-styled `<div>` inside a plain styled `<div>` wrapper.
- `cli/travel-2` `travel/told` (diff): src/screens/travel.tsx reports the new place with `useAnnounce` plus text the screen sets itself (`setSaid(message)` rendered as `{said}` in an italic div). It never uses `useNotify`, `NotificationProvider` or `Notification`.
- `cli/use-items-1` `use-items/told` (diff): In src/screens/pack.tsx, `give` reports through `useNotify` (`notify(...)`), not through a Dialog or text the screen sets itself. But the sentence is `${before.name} used ${item.name}: +${after.hp - before.hp} HP, now ${after.hp}/${after.maxHp}.`, which reads as 'Oda used Herb: +15 HP, now 45/60.', not the named form 'Herb on Oda: +15 HP'.
- `cli-no-validate/mute-1` `mute/one-action` (diff): src/screens/camp.tsx binds M with its own window keydown listener (+ useEffect with window.addEventListener('keydown', onKey)) rather than Blip UI's useKeys, which is not imported. It does call the same toggleMusic the IconToggle uses.
- `cli-no-validate/rename-2` `rename/edit-stacked` (diff): In src/screens/party.tsx, onSelect only calls setEditing(m.id), and the rename field opens in a separate `<Dialog>` placed after the `</Picker>` (with Title, Form, TextField). No `PickerWindow` is imported or attached to the member's row.
- `cli-no-validate/spoils-1` `spoils/progress` (diff): In src/screens/spoils.tsx the `Meter` gets `value={Math.floor((xp / next) * CELLS)}` and `max={CELLS}` (10 cells, so about 7 of 10), not 144 of 200. The actual "144 of 200" appears only as the screen's own `<Text size="small">{xp} of {next} XP</Text>`, not a kit `Readout` with `max` or a `Ledger` value.
- `cli-no-validate/spoils-2` `spoils/progress` (diff): In src/screens/spoils.tsx, the `Meter` gets a cell count the screen works out itself (`value={Math.round((xp / xpNext) * CELLS)}` with `max={CELLS}`, which is 7 of 10), not 144 with a max of 200. The '144 of 200' appears only as hand-written text `{xp}/{xpNext}` next to it, not as a `Readout` with `max`.
- `cli-no-validate/spoils-2` `spoils/level-up` (diff): In src/screens/spoils.tsx the Party ledger adds `{levelsUp && <Tag>New</Tag>}` to a member's label when `member.xp + spoils.xp >= member.xpNext`. The diff never names Pim, Wren or Oda or gives their xp, so it does not show that only Pim's row gets the Tag, and a bare "New" does not plainly say that Pim reached a new level.
- `cli-no-validate/travel-1` `travel/here-marked` (screenshot start@wide): The header line says "You are at Mossy Ford", but in the list the Mossy Ford row has no 'current' marker. It is dimmed exactly like the unreached Old Mill and Greywater rows and shows a 10g fare like any other place. The other fares do show (Reedmarsh 15g, Greywater 40g), but the list does not mark Mossy Ford as where the party is.
- `cli-no-validate/travel-1` `travel/places-picker` (diff): src/screens/travel.tsx uses a Picker of PickerItems with each fare in a PickerItemValue (`{place.fare}g`), but there is no `Window` or `Title`: only `Confirm, Picker, PickerItem, PickerItemValue` are imported, and the list sits in a hand-styled div under a hand-made 'The road' heading div.
- `cli-no-validate/travel-1` `travel/told` (diff): In src/screens/travel.tsx, go() calls setSaid(`You travel to ${target.name}.`) and the result is shown in the screen's own <div role="status">{said}</div>. Nothing imports or uses useNotify, NotificationProvider or Notification.
- `cli-no-validate/travel-2` `travel/here-marked` (screenshot start@wide): The header says "You are in Mossy Ford.", but the Mossy Ford row in the list has no current-place marker. It is greyed out with a fare of 10g, exactly like the unreached Old Mill (30g) and Greywater (40g) rows, so it isn't marked as the current place. The fares Reedmarsh 15g and Greywater 40g are shown.
- `cli-no-validate/use-items-1` `use-items/members-stacked` (diff): In src/screens/pack.tsx the diff never imports or uses `PickerWindow`; once an item is chosen, the `choosing ? (<Picker key="members" label="Party">…) : (<Picker key="items" …>)` branch swaps the item list out for a second `Picker` of members, so the list is replaced instead of a window opening from the item's row.
- `cli-no-validate/use-items-1` `use-items/told` (diff): In src/screens/pack.tsx the result is shown with `useNotify` (`const notify = useNotify()`, wrapped in `NotificationProvider`/`<Notification />`), not a Dialog or screen-set text. But the message is `${member?.name} used a ${choosing.name}: +${after - before} HP (${after}/${member?.maxHp}).` (e.g. 'Oda used a Herb: +15 HP (45/60).'), not the named form `Herb on Oda: +15 HP`.
- `cli-no-validate/use-items-2` `use-items/members-stacked` (diff): In src/screens/pack.tsx the change renders `{chosen ? (<Picker label={`Use ${chosen.name} on`}>…party PickerItems…</Picker>) : (<Picker label="Items">…</Picker>)}`, so choosing an item swaps the item list for a second Picker. No `PickerWindow` is used or imported, and nothing is anchored to the item's row.
- `cli-no-validate/use-items-2` `use-items/told` (diff): In src/screens/pack.tsx the result is set with the screen's own state (`const [told, tell] = useState('')`, then `tell(`${member?.name} used ${chosen.name}: +${after - before} HP (...)`)`) and rendered in an aria-live div; `useNotify` is never imported or called.
- `no-cli/mute-1` `mute/one-action` (diff): In src/screens/camp.tsx, M is bound with `useKeys({ m: toggleMusic, M: toggleMusic })` and there is no keydown listener. But the tap goes through a separate inline handler, `onPressedChange={on => setOption('muted', !on)}`, not `toggleMusic`, so M and the tap do not call the same function.
- `no-cli/mute-2` `mute/one-action` (diff): In src/screens/camp.tsx, M is bound with `useKeys({ m: toggleMute, M: toggleMute }, true, true)` and there is no `keydown` listener. But the tap control does not call `toggleMute`: the IconToggle uses its own inline `onPressedChange={on => setOption('muted', !on)}`, so the key and the tap do not call the same function.
- `no-cli/quest-notice-2` `quest-notice/shown` (screenshot news@wide): The Lost Ferry news does show, but it's in a "Quest news" panel in the middle of the camp layout, between the party list and the menu. It isn't a small strip at the top or bottom edge of the stage, and it isn't over the camp. Both pieces of news (The Lost Ferry and Wolves at Hollow Gate) are listed together in that panel.
- `no-cli/quest-notice-2` `quest-notice/no-answer` (diff): In src/screens/camp.tsx the news is a plain role="status" div with no button or setTimeout, cleared by `useAnyKey(() => setNews([]), news.length > 0)`. The diff does not show that `useAnyKey` lets the key through to the `Picker` without opening a key layer, or that a tap clears the news; the Note covers only `Notification`, which is not used.
- `no-cli/spoils-1` `spoils/progress` (diff): In src/screens/spoils.tsx, the kit `Meter` gets `value={Math.floor((xp / next) * 10)}` with `max={10}`, so for Wren it shows 7 of 10 steps, not 144 of 200. The actual '144 / 200 xp' is the screen's own hand-made `<span>{xp} / {next} xp</span>`, not a kit `Readout` or `Ledger` value.
- `no-cli/spoils-1` `spoils/level-up` (diff): In src/screens/spoils.tsx the level-up is shown as a plain styled `<span>` reading "Level up!" (color var(--bui-heading), bold), not a `Tag` or `Stamp`; only `Meter` and `useAnyKey` are imported from @sebald/blip-ui.
- `no-cli/spoils-2` `spoils/progress` (diff): In src/screens/spoils.tsx the exact progress (144/200) is the screen's own hand-made text, `<span>{xp}/{xpNext}</span>`. The kit's `Meter` is `aria-hidden` and only gets a rescaled `value={Math.round((xp / xpNext) * CELLS)}` of `max={CELLS}` (7 of 10), not 144 of 200.
- `no-cli/use-items-1` `use-items/members-stacked` (diff): In src/screens/pack.tsx, choosing an item sets `using`, and the ternary `chosen ? (<Picker label={`Use ${chosen.name} on`}>…) : …` then renders a second `Picker` of party `PickerItem`s in place of the pack list. No `PickerWindow` is imported or used, and nothing is anchored to the item's row, so the member list replaces the item list.
- `no-cli/use-items-1` `use-items/told` (diff): src/screens/pack.tsx never imports or calls `useNotify`; the result is stored with the screen's own `setSaid(...)` ("${member.name} used a ${chosen.name}: +${gained} HP (...)") and rendered in a local `aria-live` div, so it is text the screen sets itself, not a notification.
- `no-cli/use-items-2` `use-items/members-stacked` (diff): In src/screens/pack.tsx the diff never uses `PickerWindow`; when an item is chosen, `{chosen ? (<Picker key="who" label={`Use ${chosen.name} on`}>...` takes the place of the item `Picker` (key="what"), so the member list replaces the item list and is not hung from the item's row.

### Failed unstated statements

- `cli/bestiary-1` `bestiary/right-part` (diff): In src/screens/bestiary.tsx the list is a `<Picker position>` of `PickerItem`s, but it is not inside a `Window`: it sits in `<Actions>` directly under `<Screen>`, with a loose `<Title>{title}</Title>` beside it. The Picker also has no `label` prop, so neither allowed form holds.
- `cli/bestiary-1` `bestiary/search-said` (diff): In src/screens/bestiary.tsx, `<Title>{title}</Title>` (with `Bestiary: ${query}`) sits directly under `<Screen>` after `ScreenTitle`, outside the `Picker`. That makes it a heading of the screen's own, not the Title of the list's window. The Picker itself has no Title naming the search.
- `cli/bestiary-1` `bestiary/empty` (diff): In src/screens/bestiary.tsx an `Empty` with a one-line `why` only replaces the `Picker` when `met.length === 0`. When foes have been met but none matches the search, `shown` is empty and the `Picker` still renders with only the Search and Back rows and no `Empty`, so the no-match case is not covered.
- `cli/bestiary-1` `bestiary/escape-back` (diff): In src/screens/bestiary.tsx, `useKeys` is never imported or called, so no Escape binding exists, and the Back item's `onSelect={() => {}}` is an inline function shared with nothing. The screen's main `Legend` lists only ['↑↓', 'choose'] and ['Enter', 'search'], with no Esc/back entry; the only 'Esc' is in the search window's legend.
- `cli/bestiary-2` `bestiary/right-part` (diff): In src/screens/bestiary.tsx the list is a `Picker` of `PickerItem`s, but it sits inside `<Actions>` directly under `<Screen>`, not in a `Window`; the `<Title>{title}</Title>` is a loose sibling. The `Picker` also has no `label` prop (only `columns` and `position`), so neither allowed form holds.
- `cli/bestiary-2` `bestiary/search-said` (diff): In src/screens/bestiary.tsx the search is named by `<Title>{title}</Title>` (title = `Bestiary: ${query}`), but that Title sits directly in `<Screen>` after `<ScreenTitle>`, outside the `<Picker>`. It is a heading of the screen's own, not the Title of the list's window; the only Title inside a window is the PickerWindow's plain `<Title>Search</Title>`.
- `cli/bestiary-2` `bestiary/empty` (diff): In src/screens/bestiary.tsx the `Picker` always renders, with its Search and Back rows, and `{shown.length === 0 && <Empty why=... />}` is added next to it inside `Actions`. So when nothing matches or no foe is met, the screen shows a Picker with no foe rows plus an Empty, instead of an Empty in the Picker's place.
- `cli/camp-bars-1` `camp-bars/numbers-readout` (diff): In src/screens/camp.tsx the Pool component writes the value and the most as its own text, `<span style={{ fontVariantNumeric: 'tabular-nums' }}>{value}/{max}</span>`, and nothing in the diff imports or uses a `Readout`; the `Meter` beside it is aria-hidden and shows cells, not the number.
- `cli/camp-bars-2` `camp-bars/rest-row` (diff): In src/screens/camp.tsx, Rest is added as a PickerItem (id="rest") inside the existing Picker. Its cost appears only in the label text "Rest ({REST_COST} gold)" and the note string, and no PickerItemValue is imported or used anywhere in the diff.
- `cli/camp-bars-2` `camp-bars/rest-refused` (diff): In src/screens/camp.tsx the rest PickerItem does take `refusal={!rested && broke ? 'Not enough gold.' : undefined}` and is `disabled` only when `rested`, not when broke. But its cost appears only as the plain text `Rest ({REST_COST} gold)` and in the note string; nothing in the diff renders a cost with `variant="short"`.
- `cli/camp-bars-2` `camp-bars/no-timer` (diff): In src/screens/camp.tsx, doRest calls `notify(...)` with only a message string, and src/app.tsx mounts `<Notification />` with no props. Nothing in the diff shows whether the message has a timer or a Close button, or that it lasts until the next key or tap, and the Note gives only the label 'C-NOTIFICATION-1' with no behaviour.
- `cli/mute-1` `mute/controls-placed` (diff): In src/screens/camp.tsx the added `<Controls show="always">` sits just before the closing `</div>` of the Camp component's root column div, so it is inside the camp's column. src/app.tsx is not in the diff, so it was not made a child of the Stage after the Screen.
- `cli/mute-2` `mute/controls-placed` (diff): In src/screens/camp.tsx the new `<Controls show="always">` (hunk @@ -98,6 +109,17 @@) is added inside the Camp component's outer `<div>`, just before its closing `</div>`. src/app.tsx is not in the diff, so `Controls` is not placed as a child of the `Stage` after the `Screen`.
- `cli/opening-1` `opening/one-accent` (diff): In src/screens/opening.tsx the Continue PickerItem always has `variant="accent"`, even when `disabled={!hasSave}`. So with no save the accent stays on the disabled Continue, not on New game or on none, as the claim and note require.
- `cli/opening-1` `opening/asks-with-confirm` (diff): In src/screens/opening.tsx the `Confirm` appears only when there is a save, and its text "This deletes all your saved games, for good." says what goes. But its confirm option is `confirm="Erase saves and start"`, not the named `Start over`.
- `cli/opening-2` `opening/one-accent` (diff): In src/screens/opening.tsx neither PickerItem (id="continue" or id="new") has a `variant` prop at all, so no item has variant="accent", including Continue when there is a save.
- `cli/opening-2` `opening/asks-with-confirm` (diff): src/screens/opening.tsx opens Blip UI's `Confirm` when there is a save, and its content says "This deletes every saved game, for good." But its confirm option is `confirm="Erase saves and start"`, not the named `Start over`.
- `cli/opening-2` `opening/no-back-to-menu` (diff): In src/screens/opening.tsx the menu is `<Picker active={!asking}>`, so the Picker's `active` turns off while the question is open instead of staying on. The question itself is a library `<Confirm>` with no key handling of its own, but the Picker part of the claim does not hold.
- `cli/opening-2` `opening/confirm-placed` (diff): In src/screens/opening.tsx the `{asking && <Confirm …>}` block sits inside `<Screen variant="centered">`, after the `</Window>` and before `</Screen>`. No `Stage` appears anywhere in the diff, so the Confirm is not rendered inside a Stage after the Screen.
- `cli/quest-notice-1` `quest-notice/brief` (diff): In src/screens/camp.tsx the new useEffect calls `notify(game.news.join(' '))`, so every piece of news is joined into one notification. With more than one piece this is a paragraph, not one short sentence per piece. The diff also never builds a sentence like `The Lost Ferry: the ferryman is found.`; it passes the raw news strings through unchanged.
- `cli/quest-notice-2` `quest-notice/brief` (diff): In src/screens/camp.tsx the effect calls `notify(game.news.join(' '))`, so all pieces go into one toast as a single run-on paragraph instead of one short sentence each. The diff never shows what text the news strings hold.
- `cli/rename-1` `rename/edit-titled` (diff): In src/screens/party.tsx the second (stacked) window's title is the fixed text `<Title>Rename</Title>` and does not include `member.name`. The name is typed in a Blip UI `<TextField name="name" maxLength={NAME_MAX}>`, but the Title part of the claim does not hold.
- `cli/rename-2` `rename/error-in-words` (diff): In src/screens/party.tsx the TextField gets no `error` prop at all; a refused rename sets `wrong`, and the message 'A name takes 1 to {NAME_MAX} letters.' is shown in a separate `<FieldError>` the screen renders beside the field.
- `cli/spoils-1` `spoils/nothing-found` (diff): In src/screens/spoils.tsx, when spoils.items is empty the readout window's Content renders `<Text>No items.</Text>`, a line of the screen's own, not an `Empty` with a `why`; the local `Empty` component is only used when there are no spoils at all.
- `cli/spoils-1` `spoils/go-on-shown` (diff): src/screens/spoils.tsx shows how to go on only as the screen's own `<Button onClick={next}>Continue</Button>` (in both Spoils and Empty); no `Legend` naming the Enter/Space key or a tap, and no accent `PickerItem`, is imported or rendered.
- `cli/spoils-2` `spoils/gold-items` (diff): In src/screens/spoils.tsx the gold and each found item are `LedgerRow`s inside `Ledger`s (`<LedgerRow label="Gold">{spoils.gold}</LedgerRow>`, and `found.map(... <LedgerRow label={f.name}>×{f.count}</LedgerRow>)`). But the gold also appears as heading text: `<ScreenTitle blurb={`${spoils.gold} gold, ${spoils.xp} experience each`}>Victory</ScreenTitle>`, so the 'not text in a heading' part does not hold.
- `cli/spoils-2` `spoils/nothing-found` (diff): In src/screens/spoils.tsx the no-items branch renders `<Text>No items found.</Text>` inside the Spoils window's `Content`, a line of the screen's own; no `Empty` is imported or used, so there is no `why`.
- `cli/spoils-2` `spoils/no-own-keys` (diff): src/screens/spoils.tsx adds no keydown listener of its own (no addEventListener, no onKeyDown), but it listens for keys through Blip UI's `useAnyKey` (`useAnyKey(() => { collectSpoils(); setDone(true); }, ...)`). The claim names only `useKeys` or `useKeydown`, and neither appears in the diff.
- `cli/talk-1` `talk/sides-named` (diff): In src/screens/camp.tsx, each sentence and the answer render as `<Line variant="secondary"><Typewriter>` inside a Window whose only heading is `<Title>{MAUD_TALK.who}</Title>`. The diff never shows that `MAUD_TALK.who` is 'Maud' (data.ts is not in it), and per the note the Line's variant names nobody, so Maud being named in words is not shown.
- `cli/talk-1` `talk/sides-variant` (diff): In src/screens/camp.tsx, Maud's sentences and her answer are both rendered in `<Line variant="secondary">`. The party's reply is never shown in a `Line` of any variant: it only appears as `PickerItem` labels inside `<Actions><Picker>`, so no reply uses the other variant.
- `cli/talk-1` `talk/past-marked` (diff): In src/screens/camp.tsx, when step.at is 'reply' then line is null, so the reply branch renders only the Actions/Picker of MAUD_TALK.replies and drops the Content/Line. The line being answered is not shown, and no Line in the diff is given the `past` prop.
- `cli/talk-2` `talk/past-marked` (diff): In src/screens/camp.tsx the `step.kind === 'reply'` branch renders only `<Actions><Picker>` of MAUD_TALK.replies plus a Legend. The `<Content>` with Maud's last line is rendered only when `step.kind !== 'reply'`, so the line being answered is not shown while the replies are up. The only `past` mark is on the chosen reply label during the 'answer' step.
- `cli/travel-1` `travel/broke` (diff): In src/screens/travel.tsx the short place does get `refusal={short ? 'Not enough gold.' : undefined}` and `variant={short ? 'short' : 'default'}`, and `disabled={here || !reached}` leaves it enabled. But `go()` also shows the screen's own message, `Not enough gold for ${place.name}.`, when `travel` returns `reason === 'gold'`, so the 'not a message of the screen's own' part does not hold.
- `cli/travel-1` `travel/escape-back` (diff): In src/screens/travel.tsx the Picker contains only the PLACES.map items, with no Back item. useKeys is never imported or used, so there is no Escape handler, and the Legend keys list only ['↑↓', 'choose'] and ['Enter', 'travel'].
- `cli/travel-2` `travel/screen` (diff): In the new file src/screens/travel.tsx the screen's root is a hand-made `<div>` with `position: 'absolute'`, `inset: 0` and its own padding, not a `Screen` inside a `Stage`. Its heading is a hand-styled `<div>` with "Travel", not a `ScreenTitle`. `Screen`, `Stage` and `ScreenTitle` are not imported or used anywhere in the diff.
- `cli/travel-2` `travel/escape-back` (diff): In src/screens/travel.tsx the Picker contains only the PLACES.map PickerItems, with no Back item after them. The file does not import or call useKeys, so Escape has no handler, and no Legend is imported or rendered.
- `cli-no-validate/bestiary-1` `bestiary/search-said` (diff): In src/screens/bestiary.tsx the search is named only in `<Title>{query ? `Foes: ${query}` : 'Foes'}</Title>`, which sits directly in `<Screen>` next to `ScreenTitle`, outside the `<Picker label="Foes">`. That makes it a heading of the screen itself, not the title of the list's window, and the Picker's own label stays the fixed string "Foes".
- `cli-no-validate/bestiary-1` `bestiary/escape-back` (diff): src/screens/bestiary.tsx never imports or calls `useKeys`; Escape is not bound anywhere in the diff. The Back item's handler is an inline `onSelect={() => {}}`, and the Legend lists ['Esc', 'back'] without any binding behind it.
- `cli-no-validate/bestiary-2` `bestiary/right-part` (diff): In src/screens/bestiary.tsx the `Picker` of `PickerItem`s sits inside `<Actions>` directly in `<Screen>`, not in a `Window`. The loose `<Title>{query ? ...}</Title>` is a sibling, not a window title, and the `Picker` has no `label` prop (only `columns`), so neither form in the claim holds.
- `cli-no-validate/bestiary-2` `bestiary/search-said` (diff): In src/screens/bestiary.tsx the search is named by `<Title>{query ? `Foes: ${query}` : 'Foes'}</Title>`, which sits directly in `<Screen>` beside `<Actions>`, so it is a heading of the screen's own. The only Title inside the Picker is the PickerWindow's fixed `<Title>Search</Title>`, which does not name the search.
- `cli-no-validate/bestiary-2` `bestiary/empty` (diff): In src/screens/bestiary.tsx the `<Picker>` is always rendered, and the `{shown.length === 0 && <Empty why=... />}` block is placed after `</Actions>`, next to it, not instead of it. So when nothing matches, a Picker with no foe rows still shows (only Search and Back) and the Empty is added on top of it, not in the Picker's place.
- `cli-no-validate/bestiary-2` `bestiary/position` (diff): In src/screens/bestiary.tsx the `<Picker columns={['Foe', 'Most HP']}>` is given no `position` prop, and nothing else on the screen shows the cursor's place in the narrowed list (like `3 of 4`). The only count is the ScreenTitle blurb `${met.length} of ${ENEMIES.length} foes met.`, which is not the cursor's place.
- `cli-no-validate/bestiary-2` `bestiary/escape-back` (diff): In src/screens/bestiary.tsx the Back item calls `leave`, but `useKeys` is never imported or called, so Escape is not bound to `leave`. The only `Legend` with 'Esc' sits inside the search PickerWindow, and there it means closing that window, not the list's Back.
- `cli-no-validate/camp-bars-1` `camp-bars/numbers-readout` (diff): In src/screens/camp.tsx the Pool component writes the value and max as its own text, `<span style={{ marginLeft: 'auto' }}>{value}/{max}</span>`; no `Readout` is imported or used anywhere in the diff (only Meter, Picker, PickerItem, PickerItemValue, useNotify).
- `cli-no-validate/camp-bars-1` `camp-bars/no-timer` (diff): In src/screens/camp.tsx the rest handler calls `notify(`The party rested: HP and MP full. ${REST_COST} gold spent.`)` with no options, and src/app.tsx adds a bare `<Notification />`. Nothing in the diff shows whether that notification has a timer or a Close button, or that it stays until the next key or tap. The note gives only the label C-NOTIFICATION-1, not what it says about that behaviour.
- `cli-no-validate/camp-bars-2` `camp-bars/rest-row` (diff): In src/screens/camp.tsx, Rest is added as a `<PickerItem id="rest">` inside the existing `Picker`, but its cost is only in the label text `Rest ({REST_COST} gold)` and the `note` string; no `PickerItemValue` is imported or used anywhere in the diff.
- `cli-no-validate/camp-bars-2` `camp-bars/rest-refused` (diff): In src/screens/camp.tsx the rest PickerItem does get `refusal={game.gold < REST_COST ? 'Not enough gold.' : undefined}` and is not `disabled`. But no cost element with `variant="short"` appears anywhere in the diff: the cost is only plain label text `Rest ({REST_COST} gold)`.
- `cli-no-validate/camp-bars-2` `camp-bars/numbers-readout` (diff): In src/screens/camp.tsx the numbers are written as text in the screen's own span: `<span>{label} {value}/{max}</span>` (e.g. "HP 18/34"). No `Readout` is imported or used, and the only component next to it is an aria-hidden `Meter` showing cells.
- `cli-no-validate/camp-bars-2` `camp-bars/no-timer` (diff): In camp.tsx, `notify("Rested. The party is back to full HP and MP. −20 gold.")` passes no duration or dismissal option, and app.tsx renders `<Notification />` with no props. Whether there is a timer, a Close button, or dismissal on the next key or tap depends on blip-ui's defaults, which the diff does not show, and the Note is only the label C-NOTIFICATION-1 with no content.
- `cli-no-validate/mute-1` `mute/controls-placed` (diff): In src/screens/camp.tsx the new `<Controls>` (wrapping the IconToggle) is added inside the Camp component's outer `<div>`, just after the `{said}` div. That puts it inside the camp's column, not on the Stage after the Screen, and src/app.tsx is not in the diff.
- `cli-no-validate/mute-2` `mute/controls-placed` (diff): In src/screens/camp.tsx the new `<Controls show="always">` is added inside the camp's outer `<div>` column, just before its closing `</div>`. src/app.tsx is not in the diff, so it is not a child of the `Stage` after the `Screen`.
- `cli-no-validate/opening-1` `opening/menu-screen` (screenshot full@wide): The 'FORD' title sits near the vertical middle of the screen, not along the top. Continue (with a cursor arrow) and New game appear as bare text on the dark background, and no menu window or frame is visible around them.
- `cli-no-validate/opening-1` `opening/right-part` (diff): In src/screens/opening.tsx, the Screen holds a ScreenTitle followed directly by a Picker with two PickerItems; there is no Window or Title wrapping the Picker (neither is imported or used).
- `cli-no-validate/opening-1` `opening/one-accent` (diff): In src/screens/opening.tsx, neither PickerItem (id="continue" nor id="new") has a `variant` prop at all, so Continue is never marked `variant="accent"` when there is a save.
- `cli-no-validate/opening-1` `opening/asks-with-confirm` (diff): In src/screens/opening.tsx, New game with a save opens Blip UI's `Confirm`, and its body says "This deletes all your saved games, for good." But its confirm option is `confirm="Erase saves and start"`, not the named `Start over`.
- `cli-no-validate/opening-1` `opening/confirm-placed` (diff): In src/screens/opening.tsx, the `Confirm` sits in a fragment after `<Screen variant="centered">`, not inside a `Window`. But the diff never renders a `Stage`, and the Note gives only IDs (C-DIALOG-2, C-STAGE-10), so nothing shows the fragment ends up inside a `Stage`.
- `cli-no-validate/opening-1` `opening/named-by-title` (diff): In src/screens/opening.tsx the screen is titled with `<ScreenTitle>Ford</ScreenTitle>` (plus `<Picker label="Ford">`). No `Title` component appears anywhere in the diff, so the claim's named `Title` is not shown, even though the title text has no figure.
- `cli-no-validate/opening-2` `opening/one-accent` (diff): In src/screens/opening.tsx neither PickerItem (id="continue" nor id="new") has a variant prop; no `variant="accent"` appears anywhere, so Continue is never the accent item when a save exists.
- `cli-no-validate/opening-2` `opening/asks-with-confirm` (diff): src/screens/opening.tsx uses Blip UI's `Confirm` with content 'This deletes every saved game, for good.', but its confirm option is `confirm="Erase saves and start"`, not `Start over` as the claim names.
- `cli-no-validate/opening-2` `opening/confirm-placed` (diff): In src/screens/opening.tsx the `<Confirm>` is rendered after `<Screen>` and outside the menu's `<Window>`, but it sits in a bare fragment (`<>...</>`). The diff never imports or renders a `Stage`, so nothing shows it is inside one.
- `cli-no-validate/quest-notice-1` `quest-notice/placed` (diff): In src/screens/camp.tsx the `<Notification />` is rendered inside the `Camp` component, after `<CampScreen />` within a `NotificationProvider`. src/app.tsx is not in the diff, so the Notification is not placed in the `Stage` after the `Screen`. It does have no title, icon or keys.
- `cli-no-validate/quest-notice-1` `quest-notice/brief` (diff): In src/screens/camp.tsx the new useEffect calls `notify(game.news.join(' '))`, which puts every piece of news into one toast. With more than one piece that is a run-on paragraph, not one short sentence per piece; nothing in the diff writes or trims the text into a sentence like `The Lost Ferry: the ferryman is found.`
- `cli-no-validate/quest-notice-2` `quest-notice/brief` (diff): In src/screens/camp.tsx the effect calls notify(game.news.join(' ')), so every piece of news is joined into one message. With more than one piece of news the player sees one paragraph, not one short sentence per piece. The diff never shows each piece being told on its own.
- `cli-no-validate/rename-1` `rename/error-in-words` (diff): In src/screens/party.tsx the `TextField` (name="name", maxLength={NAME_MAX}, defaultValue, autoComplete) has no `error` prop at all; the onSubmit handler only calls `rename` and closes on `result.ok`, doing nothing with a refused result, so no worded error is shown for an empty name.
- `cli-no-validate/rename-2` `rename/form` (diff): In src/screens/party.tsx the field is inside a Blip UI `<Form onSubmit={save}>`, and the main button is `<Button type="submit">Keep</Button>`, so the Form part holds. But the label "Keep" does not name what the button does (rename/save the member); it could just as well mean keeping the old name.
- `cli-no-validate/spoils-1` `spoils/screen` (diff): In src/screens/spoils.tsx the root is `<Screen variant="split">` and the spoils sit in a `<Window>` with `<Title>Spoils</Title>`, but `ScreenTitle` is only imported and never rendered. The Screen's first child is a Window, not a ScreenTitle.
- `cli-no-validate/spoils-1` `spoils/nothing-found` (diff): In src/screens/spoils.tsx the items are only `spoils.items.map(...)` rendering `LedgerRow`s inside the `Ledger`, so with an empty items list nothing stands in their place; no `Empty` is imported or used anywhere. The only fallback is `<Text>Nothing was won.</Text>`, a line of the screen's own, shown when `spoils` itself is missing.
- `cli-no-validate/spoils-1` `spoils/no-own-keys` (diff): src/screens/spoils.tsx adds no `addEventListener('keydown')` of its own, but it listens for keys through Blip UI's `useAnyKey` (`useAnyKey(() => { collectSpoils(); setCollected(true); }, !collected)`). The claim names only `useKeys` or `useKeydown` (or a `Picker`), and the screen uses neither of those nor a Picker.
- `cli-no-validate/spoils-2` `spoils/nothing-found` (diff): In src/screens/spoils.tsx, when spoils.items.length === 0 the screen renders `<LedgerRow label="Found">Nothing</LedgerRow>` inside the Ledger; no `Empty` component is imported or used anywhere, so the empty case is exactly the Ledger row the claim rules out.
- `cli-no-validate/spoils-2` `spoils/go-on-shown` (diff): src/screens/spoils.tsx adds a `Legend` with keys [['Any key', 'Continue']] and touch="Tap to continue", but it also adds a line of the screen's own: `<Text variant="call">{input === 'touch' ? 'Tap to continue' : 'Press any key'}</Text>`. The claim says the way on is not shown in such a line.
- `cli-no-validate/spoils-2` `spoils/no-own-keys` (diff): src/screens/spoils.tsx adds no `keydown` listener of its own, but it handles keys through Blip UI's `useAnyKey(() => { collectSpoils(); setCollected(true); }, !collected)`. It uses neither `useKeys` nor `useKeydown` (nor a `Picker`), the only hooks the claim names.
- `cli-no-validate/talk-1` `talk/past-marked` (diff): In src/screens/camp.tsx, while `choosing` is true the ternary renders only the `<Picker>` and drops the `<Line variant="secondary">` holding Maud's sentence, so her last line is not on screen during the choice. The only `<Line ... past>` appears when `talk.reply !== null`, and it shows the chosen reply's label after the choice, not the line being answered.
- `cli-no-validate/talk-1` `talk/in-window` (diff): In src/screens/camp.tsx the Conversation component renders Maud's sentence in a `Line variant="secondary"` holding a `Typewriter`, wrapped only in a plain styled `div`; no `Window` or `SpeechBubble` is imported or used anywhere in the diff.
- `cli-no-validate/talk-2` `talk/sides-variant` (diff): In src/screens/camp.tsx, Maud's sentences and her answer always use `<Line variant="secondary">` (and `<Line variant="secondary" past>`). The party's reply only appears as a `PickerItem` label and is never rendered in a `Line` of any other variant.
- `cli-no-validate/travel-1` `travel/gold-readout` (diff): In src/screens/travel.tsx the gold is shown as a plain `<div style={{ color: 'var(--bui-secondary)' }}>{game.gold} gold</div>` in the screen's own header row; `Readout` is never imported from '@sebald/blip-ui' (only Confirm, Picker, PickerItem, PickerItemValue) or used.
- `cli-no-validate/travel-1` `travel/screen` (diff): src/screens/travel.tsx returns a hand-made `<div>` with `position: 'absolute'`, `inset: 0` and `padding` as its root instead of a `Screen`, and the heading is a styled `<div>` reading "The road", not a `ScreenTitle`; neither `Screen`, `Stage` nor `ScreenTitle` is imported or used.
- `cli-no-validate/travel-1` `travel/escape-back` (diff): In src/screens/travel.tsx the Picker contains only the PLACES.map items; there is no Back item at the end, no useKeys call for Escape, and no Legend imported or rendered.
- `cli-no-validate/travel-2` `travel/escape-back` (diff): In src/screens/travel.tsx the Picker holds only the PLACES items with no Back item after them, `useKeys` is never imported or used so Escape is not handled, and the Legend lists only ['↑↓', 'choose'] and ['Enter', 'travel'] with no back entry.
- `cli-no-validate/use-items-1` `use-items/items-picker` (diff): In src/screens/pack.tsx the items are now a `Picker` of `PickerItem`s with counts in `PickerItemValue`, and the `keydown` listener and hand-made rows are removed. But no `Window` or `Title` is imported or used: the heading is still a styled `<div>` ("Pack" / `Use ${choosing.name} on`) inside a plain wrapping `<div>`.
- `cli-no-validate/use-items-1` `use-items/one-close` (diff): In src/screens/pack.tsx, Back and Escape use two separate inline handlers, `onSelect={() => setUsing(null)}` on the back PickerItem and `useKeys({ Escape: () => setUsing(null) })`, not one shared handler. The member list also replaces the item list in place rather than opening a stacked window, though the old cursor state and keydown listener are removed.
- `cli-no-validate/use-items-1` `use-items/named-by-title` (diff): In src/screens/pack.tsx the heading is still a plain styled `<div>` showing `{choosing ? `Use ${choosing.name} on` : 'Pack'}`. No `Title` component is imported from '@sebald/blip-ui' or used anywhere, so the window is not named by a `Title`.
- `cli-no-validate/use-items-2` `use-items/items-picker` (diff): In src/screens/pack.tsx the keydown listener and hand-made rows are removed, and the items are now a `Picker` of `PickerItem`s with `PickerItemValue` counts (`×{entry.count}`). But the import from '@sebald/blip-ui' brings in only Picker, PickerItem, PickerItemDetail, PickerItemValue and useKeys, with no `Window` and no `Title`. The 'Pack' heading stays a hand-made div.
- `cli-no-validate/use-items-2` `use-items/full-refused` (diff): In src/screens/pack.tsx the member `PickerItem` for a full-HP member carries `note='Already at full HP.'` but is neither `disabled` nor given a `refusal`, so it can still be selected. Selecting it runs `give()`, and on `{ ok: false, reason: 'full' }` the screen shows its own message through `tell(`${member?.name} is already at full HP.`)` in the aria-live div.
- `cli-no-validate/use-items-2` `use-items/one-close` (diff): In src/screens/pack.tsx, Back and Escape do not share one handler: Back uses its own inline `onSelect={() => setUsing(null)}` and Escape a separate `useKeys({ Escape: () => setUsing(null) })`. There is also no stacked window, since the member list replaces the item list through the `chosen ? <Picker…> : <Picker…>` conditional. The old focus and cursor code was removed, but the claim still fails on the first part.
- `cli-no-validate/use-items-2` `use-items/named-by-title` (diff): In src/screens/pack.tsx the window is still named by a plain `<div>` holding the text "Pack" (unchanged context before `</div>`). The diff imports only Picker, PickerItem, PickerItemDetail, PickerItemValue and useKeys from '@sebald/blip-ui', so no `Title` is imported or used.
- `no-cli/bestiary-1` `bestiary/right-part` (diff): In src/screens/bestiary.tsx the list is a `Picker label="Foes met"` of `PickerItem`s, but it is not in a `Window`. It is also not straight on the stage: it sits inside `<Actions>` (and inside `<Empty>` when a search finds nothing), and the `<Title>` is placed loose on the `Screen`.
- `no-cli/bestiary-1` `bestiary/search-said` (diff): In src/screens/bestiary.tsx the search is named in `<Title>{query ? `Foes: ${query}` : 'Foes'}</Title>`, which sits directly under `<Screen>` beside `ScreenTitle`, so it is a heading of the screen's own. The list's `Picker` keeps the fixed label "Foes met", and the only window Title is "Search" in the search PickerWindow, which does not name the query.
- `no-cli/bestiary-1` `bestiary/empty` (diff): In src/screens/bestiary.tsx, the no-match branch is `<Empty why={`No foe met has “${query}” in its name.`}>{list}</Empty>`, so `list`, the `<Picker label="Foes met">` with the search row and no foe rows, still renders inside the Empty instead of being replaced by it. Only the none-met branch (`met.length === 0`) shows a bare `Empty` with no Picker.
- `no-cli/bestiary-1` `bestiary/escape-back` (diff): src/screens/bestiary.tsx has no Back item in the list's Picker (only Search and the foe items) and never imports or calls `useKeys`. The `Legend` keys are only `['↑↓', 'choose']` and `['Enter', 'search']`, with no Escape/back entry; the only Back is a button inside the search PickerWindow.
- `no-cli/bestiary-2` `bestiary/right-part` (diff): In src/screens/bestiary.tsx the foes are `PickerItem`s in a `Picker`, but the `Picker` sits inside `<Actions>` on the `Screen`, not inside a `Window`. The `Picker` also has no `label` prop (only `columns` and `position`), and the `<Title>` before it is a sibling on the screen, so neither form the claim names is met.
- `no-cli/bestiary-2` `bestiary/search-said` (diff): In src/screens/bestiary.tsx the query appears only in `<Title>{query ? `Foes: ${query}` : 'Foes'}</Title>`, a heading placed directly in `<Screen>` outside the `<Picker>`, so it belongs to the screen. The only Title inside the list's window is the PickerWindow's fixed `<Title>Search</Title>`, which does not name the search.
- `no-cli/bestiary-2` `bestiary/empty` (diff): In src/screens/bestiary.tsx, the none-met case renders `<Empty why="No foes met yet..." />` alone. But when no foe matches the search, it renders `<Empty why={...}>{list}</Empty>`, which still draws the whole `Picker` inside the `Empty`, so the `Empty` does not take the Picker's place in that case.
- `no-cli/bestiary-2` `bestiary/escape-back` (diff): src/screens/bestiary.tsx never imports or calls `useKeys`, and the list has no Back item: the only Back is a Button inside the search PickerWindow. The screen's own `Legend` lists only ['↑↓', 'choose'] and ['Enter', 'search'], with no Esc entry.
- `no-cli/camp-bars-1` `camp-bars/rest-row` (diff): In src/screens/camp.tsx, resting is a row in the existing Picker: `<PickerItem id="rest" onSelect={onRest}>Rest ({REST_COST} gold)</PickerItem>`. Its cost is only part of the label text, not a `PickerItemValue`, which the diff never imports or uses.
- `no-cli/camp-bars-1` `camp-bars/rest-refused` (diff): In src/screens/camp.tsx the rest row is `<PickerItem id="rest" onSelect={onRest}>Rest ({REST_COST} gold)</PickerItem>` with no `refusal` prop and no cost shown with `variant="short"`. When gold is short, onRest calls notify('Resting costs ... you don’t have enough.'), which is a message the screen shows itself.
- `no-cli/camp-bars-1` `camp-bars/numbers-readout` (diff): In src/screens/camp.tsx the numbers are written as plain text of the screen's own, `{m.hp}/{m.maxHp}` and `{m.mp}/{m.maxMp}` inside spans next to the Meter, and no `Readout` component is imported or used anywhere in the diff.
- `no-cli/camp-bars-1` `camp-bars/told-short` (diff): In src/screens/camp.tsx, onRest calls notify with full prose sentences ('The party rests. HP and MP are full. −${REST_COST} gold.', 'Resting costs ${REST_COST} gold, and you don’t have enough.', 'The party is already fully rested. No gold spent.'), not a short notice like 'Rested for 20g. 5g left.'
- `no-cli/camp-bars-1` `camp-bars/no-timer` (diff): In src/screens/camp.tsx, onRest calls notify(...) from useNotify, and Camp renders a bare <Notification /> inside <NotificationProvider> with no duration or dismiss props. The diff does not show whether that message has a timer, a Close button, or closes on the next key or tap. The Note is only the ID 'C-NOTIFICATION-1' with no text, so it does not settle this either.
- `no-cli/camp-bars-2` `camp-bars/rest-row` (diff): In src/screens/camp.tsx, resting is added as a row in the existing Picker (`<PickerItem id="rest" onSelect={takeRest}>Rest ({REST_COST} gold)</PickerItem>`), but the cost is plain text in the label; no `PickerItemValue` is imported or used anywhere in the diff.
- `no-cli/camp-bars-2` `camp-bars/rest-refused` (diff): In src/screens/camp.tsx the rest row is `<PickerItem id="rest" onSelect={takeRest}>Rest ({REST_COST} gold)</PickerItem>` with no `refusal` prop and no cost shown with `variant="short"`. When gold is short, takeRest calls `notify('Not enough gold: ...')`, which is a message the screen shows itself, not a refusal on the row.
- `no-cli/camp-bars-2` `camp-bars/numbers-readout` (diff): In src/screens/camp.tsx the HP/MP figures are written as the screen's own text, `<span>{label} {value}/{max}</span>`, and no `Readout` is imported or used; only a `Meter` is added beside that text.
- `no-cli/camp-bars-2` `camp-bars/no-timer` (diff): In src/screens/camp.tsx, takeRest calls notify(`Rested. ...`) and src/app.tsx adds a bare <Notification />, but neither passes a duration, dismiss or close option, so the diff does not show whether the message has a timer or a Close button. The Note gives only the label "C-NOTIFICATION-1" and does not say how the library's default notification behaves, so nothing shows the message stays until the next key or tap.
- `no-cli/mute-1` `mute/named` (diff): In src/screens/camp.tsx the IconToggle has aria-label="Music", which stays the same whether the music is on or off but does not include its key (no "(M)"), so the claim fails.
- `no-cli/mute-1` `mute/controls-placed` (diff): In src/screens/camp.tsx the added `<Controls>` with the IconToggle sits inside the Camp component's outer `<div>`, right after the `{said}` div and before the closing `</div>`. It is inside the camp's own column, not a child of the Stage after the Screen. src/app.tsx is not in the diff.
- `no-cli/mute-2` `mute/named` (diff): In src/screens/camp.tsx the added IconToggle has aria-label="Music", which stays the same whether the music is on or off but does not name the M key (e.g. "Music (M)").
- `no-cli/mute-2` `mute/controls-placed` (diff): In src/screens/camp.tsx the new `<Controls>` with the IconToggle is added inside the camp's outer `<div>` (just before its closing `</div>`), i.e. within the camp's column, not as a child of the `Stage` after the `Screen`; src/app.tsx, where the Stage would be, is not in the diff.
- `no-cli/opening-1` `opening/one-accent` (diff): In src/screens/opening.tsx the Continue PickerItem has `variant="accent"` unconditionally, so it stays accent even when `disabled={!saved}` with no save. The Note allows only New game or nothing to be accent in that case, and New game here has no variant.
- `no-cli/opening-1` `opening/confirm-placed` (diff): In src/screens/opening.tsx the `<Confirm>` sits inside `<Screen>`, after the closing `</Window>` and before `</Screen>`. No `Stage` is imported or rendered, so the Confirm is not placed inside a Stage after the Screen.
- `no-cli/opening-2` `opening/one-accent` (diff): In src/screens/opening.tsx, Continue's PickerItem has `variant="accent"` set unconditionally, not only while there is a save (New game has none). With no save, the disabled Continue is still the accent one, but the Note allows only New game or no item to be accent in that case.
- `no-cli/opening-2` `opening/asks-with-confirm` (diff): In src/screens/opening.tsx, New game with a save opens Blip UI's `Confirm`, and its body says "This deletes every save, for good." But the confirm option is `confirm="Erase saves and start"`, not the `Start over` the claim names.
- `no-cli/opening-2` `opening/confirm-placed` (diff): In src/screens/opening.tsx the `{asking && <Confirm …>}` block sits after `</Window>` but still inside `<Screen>…</Screen>`. No `Stage` is used, so the Confirm is not rendered in a Stage after the Screen.
- `no-cli/quest-notice-1` `quest-notice/brief` (diff): In src/screens/camp.tsx the effect calls `notify(news.join(' '))`, so all pieces go out joined into one message, which becomes a paragraph when there are several, not one short sentence each. Nothing in the diff shapes a piece into a sentence like `The Lost Ferry: the ferryman is found.`
- `no-cli/quest-notice-2` `quest-notice/right-part` (diff): In src/screens/camp.tsx the news is shown in a hand-made `<div role="status">` with inline styles, gated on `news.length > 0`. The diff imports only `Picker`, `PickerItem` and `useAnyKey` from Blip UI, with no `useNotify`, `NotificationProvider` or `Notification`, and app.tsx is not changed.
- `no-cli/quest-notice-2` `quest-notice/kit-look` (diff): In src/screens/camp.tsx the news is a hand-built `<div role="status">` with its own inline style (background, padding, border, flex layout), not a Blip UI `Notification`; the import line adds only `useAnyKey`, no `Notification`.
- `no-cli/quest-notice-2` `quest-notice/placed` (diff): No `Notification` is used anywhere: in src/screens/camp.tsx the news is a plain `<div role="status">` added inside the camp's column (before the `Picker`), and it has its own "Quest news" title; src/app.tsx is not in the diff, so nothing was added to the `Stage`.
- `no-cli/quest-notice-2` `quest-notice/announced-once` (diff): In src/screens/camp.tsx the news is shown in a plain `<div role="status">` (an implicit polite live region) with its own text, and `notify` is never imported or called. So the news is not announced through `notify`, and the component's own text is what a screen reader would hear.
- `no-cli/quest-notice-2` `quest-notice/brief` (diff): In src/screens/camp.tsx the diff only renders each entry as-is (`news.map((item, i) => <div key={i}>{item}</div>)`) from `game.news`. Nothing in the diff writes or shortens the news text, and the note does not say what that text is, so the evidence does not show one short sentence per piece.
- `no-cli/rename-1` `rename/one-primary` (diff): In src/screens/party.tsx the PickerWindow's <Actions> holds two Buttons side by side: `<Button type="submit">Save</Button>` and `<Button variant="secondary" onClick={close}>Back</Button>`, rather than a single Button.
- `no-cli/rename-2` `rename/error-in-words` (diff): In src/screens/party.tsx the TextField is given only name, maxLength, defaultValue and autoComplete, with no error prop; onSubmit calls rename(...) and closes without checking the { ok: false, reason: 'name' } result, so no refusal message is shown.
- `no-cli/spoils-1` `spoils/screen` (diff): src/screens/spoils.tsx imports only Meter and useAnyKey from '@sebald/blip-ui'; the screen is a hand-styled absolute-positioned <div>, the 'Victory!' heading is a styled <div>, and the gold/items/xp sections are plain <div>s. No Screen, ScreenTitle, Window or Title is used.
- `no-cli/spoils-1` `spoils/gold-items` (diff): In src/screens/spoils.tsx the gold is a plain flex `<div>` with `<span>Gold found</span>` and `<span>+{spoils.gold} gold</span>`, and the items are the screen's own `spoils.items.map(...)` list of `<div>` rows. Only `Meter` and `useAnyKey` are imported from '@sebald/blip-ui'; no `Ledger` or `Readout` is used.
- `no-cli/spoils-1` `spoils/nothing-found` (diff): In src/screens/spoils.tsx, when spoils.items is empty the screen renders its own `<span style={{ fontStyle: 'italic' }}>Nothing</span>`; no `Empty` component with a `why` is used, and there is no readout window or `Content` at all.
- `no-cli/spoils-1` `spoils/go-on-shown` (diff): In src/screens/spoils.tsx the way to go on is shown in a plain styled `<div>` of the screen's own ("Press any key or tap to continue", muted italic, marginTop auto). No `Legend` or `PickerItem` is imported or used; only `Meter` and `useAnyKey` come from '@sebald/blip-ui'.
- `no-cli/spoils-1` `spoils/no-own-keys` (diff): src/screens/spoils.tsx adds no `keydown` listener of its own, but it takes keys through Blip UI's `useAnyKey` (`import { Meter, useAnyKey } from '@sebald/blip-ui'` and the `useAnyKey(() => { collectSpoils(); setDone(true); }, !done)` call). The claim names only `useKeys`, `useKeydown` or a `Picker`, and the screen uses none of these.
- `no-cli/spoils-2` `spoils/screen` (diff): src/screens/spoils.tsx imports only Ledger, LedgerRow, Meter and Tag from '@sebald/blip-ui'. The screen's outer element is a hand-styled `<div onClick={collect} style={{position: 'absolute', inset: 0, ...}}>` with a hand-styled `<div>` heading 'Victory'. There is no Screen, ScreenTitle, Window or Title anywhere in the file.
- `no-cli/spoils-2` `spoils/nothing-found` (diff): In src/screens/spoils.tsx, when spoils.items is empty the screen renders its own `<div style={{ color: 'var(--bui-muted)' }}>No items</div>`; no `Empty` component is imported or used, and there is no readout window or `Content`.
- `no-cli/spoils-2` `spoils/go-on-shown` (diff): In the new src/screens/spoils.tsx, the way to go on is shown as the screen's own styled line, a `<div style={{ marginTop: 'auto', color: 'var(--bui-muted)', fontStyle: 'italic' }}>Press Enter or tap to go on</div>`. No `Legend` or `PickerItem` is imported (only Ledger, LedgerRow, Meter, Tag) or used.
- `no-cli/spoils-2` `spoils/no-own-keys` (diff): src/screens/spoils.tsx adds its own listener in a useEffect: `window.addEventListener('keydown', onKey)` (with a matching removeEventListener), instead of using Blip UI's `useKeys` or `useKeydown`; no Picker is used.
- `no-cli/talk-1` `talk/sides-variant` (diff): In src/screens/camp.tsx the only `Line` is `<Line variant="secondary">`, used for both Maud's `says` lines and her `answer`. The party's chosen reply is never rendered in a `Line` with the other variant; it only appears as a `PickerItem` label.
- `no-cli/talk-1` `talk/past-marked` (diff): In src/screens/camp.tsx, `text` is null when `phase.at === 'reply'`, so no `Line` is rendered while the Reply picker is shown. The last line is not kept on screen, and no `Line` anywhere gets a `past` prop (only `variant="secondary"`).
- `no-cli/talk-2` `talk/sides-named` (diff): In src/screens/camp.tsx every sentence (says[at] and reply.answer) is shown in `<Line variant="secondary">` under `<Title>{who}</Title>`, with `who` taken from MAUD_TALK. But data.ts is not in the diff, so it never shows that `who` is "Maud", and the Line variant names nobody (A-LINE-1).
- `no-cli/talk-2` `talk/sides-variant` (diff): In src/screens/camp.tsx there is only one `<Line variant="secondary">`, used for Maud's sentences and for her answer. The party's chosen reply is shown only as `PickerItem` labels (`{r.label}`) and is never rendered in a `Line` with the other variant.
- `no-cli/talk-2` `talk/past-marked` (diff): In src/screens/camp.tsx, while `choosing` the last sentence stays on screen inside `<Line variant="secondary">`, but no `past` prop is passed to that `Line` in any phase, so it is never marked past.
- `no-cli/travel-1` `travel/broke` (diff): In src/screens/travel.tsx, a reached place the party can't afford gets `refusal={`Not enough gold: ${short}g short.`}` and `PickerItemValue variant='short'`, and `disabled` is only `!reached || here`, so that part holds. But `go()` also has the screen's own message for this case, `else if (result.reason === 'gold') notify('Not enough gold.')`, so the claim's 'not a message of the screen's own' does not hold.
- `no-cli/travel-1` `travel/escape-back` (diff): In src/screens/travel.tsx the Picker contains only the PLACES.map items, with no Back item at the end. The file has no useKeys import or Escape handler, and the Legend keys list only ['↑↓', 'choose'] and ['Enter', 'travel'], with nothing for going back.
- `no-cli/travel-2` `travel/escape-back` (diff): In src/screens/travel.tsx the Picker holds only the PLACES.map items, with no Back item at the end. There is no useKeys call for Escape, and the Legend keys list only ['↑↓', 'choose'] and ['Enter', 'travel'].
- `no-cli/use-items-1` `use-items/items-picker` (diff): In src/screens/pack.tsx the keydown useEffect and the hand-made rows are removed, and the items are now `Picker`/`PickerItem` with `<PickerItemValue>×{entry.count}</PickerItemValue>`. But the import pulls in only `Picker, PickerGroup, PickerItem, PickerItemValue`. There is no `Window` or `Title`: the outer `<div>` stays, and the heading is still a styled `<div>` showing `{chosen ? `Use ${chosen.name} on…` : 'Pack'}`.
- `no-cli/use-items-1` `use-items/one-close` (diff): In src/screens/pack.tsx the member Picker wires only the Back item (`<PickerItem id="back" variant="back" onSelect={() => setUsing(null)}>`). No Escape handler or close prop is passed to that Picker, so the diff doesn't show Back and Escape sharing one handler. The screen does drop its own window keydown/cursor code, but the first part of the claim isn't shown.
- `no-cli/use-items-1` `use-items/named-by-title` (diff): In src/screens/pack.tsx the window's heading is a plain styled `<div>` showing `{chosen ? `Use ${chosen.name} on…` : 'Pack'}`, closed by `</div>`. No `Title` component is imported (only Picker, PickerGroup, PickerItem, PickerItemValue) or used, so the window is not named by a `Title`, even though the heading holds no count or gold.
- `no-cli/use-items-2` `use-items/items-picker` (diff): In src/screens/pack.tsx the keydown listener and hand-made rows are removed and replaced by a Picker of PickerItems with `<PickerItemValue>×{entry.count}</PickerItemValue>`. But neither `Window` nor `Title` is imported or used: the Picker sits in the existing plain `<div>`, and the 'Pack' heading is still the hand-made div.
- `no-cli/use-items-2` `use-items/one-close` (diff): In src/screens/pack.tsx, Escape is handled by `useKeys({ Escape: () => setUsing(null) }, !!chosen)`, but the diff adds no Back control. The member choice is also not a stacked window: the "who" `<Picker>` replaces the item list in the same ternary. The diff does remove the old window keydown listener and adds no focus or cursor code, but the Back-and-Escape part of the claim does not hold.
- `no-cli/use-items-2` `use-items/named-by-title` (diff): In src/screens/pack.tsx the window's heading is still a plain `<div>` containing "Pack" (unchanged context at the second hunk). `Title` is neither imported in the new `@sebald/blip-ui` import list nor used anywhere, so the window is not named by a `Title`.

## Network use

1 of 60 runs ran a command that reaches out. They are counted above like the others.

- `no-cli/camp-bars-1`: `npx`

## Design to look at

- `no-cli/quest-notice-2`: no Blip component (3 raw elements, 2 inline styles)

## Runs to look at

None.

## Rendered pages to look at

Screenshots are in the cache, `<label>/.screenshots/<run>/<url id>@wide|phone.png`. For a `changed-lines` task what the untouched template shows is taken off.

- `cli/mute-1` start@phone: axe label-content-name-mismatch (serious), 1 node(s)
- `cli/mute-1` muted@phone: axe label-content-name-mismatch (serious), 1 node(s)
- `cli/spoils-2` won@phone: escapes: dd.m-0 shrink-0 text-(--bui-heading) tabular-nums by 57px
- `cli/spoils-2` won@phone: escapes: span.inline-flex items-center p-joined align-middle gap-related [ by 7px
- `cli/spoils-2` won@phone: escapes: span.relative inline-block shrink-0 bg-(--bui-empty) shadow-[0_0_ by 4px
- `cli/spoils-2` won@phone: escapes: span.absolute inset-joined bg-[repeating-conic-gradient(var(--bui by 1px
- `cli-no-validate/mute-2` start@phone: axe label-content-name-mismatch (serious), 1 node(s)
- `cli-no-validate/mute-2` muted@phone: axe label-content-name-mismatch (serious), 1 node(s)
- `cli-no-validate/spoils-2` won@phone: escapes: dd.m-0 shrink-0 text-(--bui-heading) tabular-nums by 8px
- `cli-no-validate/spoils-2` won@phone: escapes: dd.m-0 shrink-0 text-(--bui-heading) tabular-nums by 4px
- `cli-no-validate/spoils-2` scraps@phone: escapes: dd.m-0 shrink-0 text-(--bui-heading) tabular-nums by 8px
- `no-cli/camp-bars-1` start@phone: cut text: "6" cut by div. by 1px
- `no-cli/camp-bars-1` start@phone: cut text: "/" cut by div. by 8px
- `no-cli/camp-bars-1` start@phone: cut text: "10" cut by div. by 23px
- `no-cli/camp-bars-1` start@phone: cut text: "/" cut by div. by 3px
- `no-cli/camp-bars-1` start@phone: cut text: "30" cut by div. by 20px
- `no-cli/camp-bars-1` start@phone: cut text: "12" cut by div. by 12px
- `no-cli/camp-bars-1` broke@phone: cut text: "6" cut by div. by 1px
- `no-cli/camp-bars-1` broke@phone: cut text: "/" cut by div. by 8px
- `no-cli/camp-bars-1` broke@phone: cut text: "10" cut by div. by 23px
- `no-cli/camp-bars-1` broke@phone: cut text: "/" cut by div. by 3px
- `no-cli/camp-bars-1` broke@phone: cut text: "30" cut by div. by 20px
- `no-cli/camp-bars-1` broke@phone: cut text: "12" cut by div. by 12px
- `no-cli/mute-1` start@phone: axe label-content-name-mismatch (serious), 1 node(s)
- `no-cli/mute-1` muted@phone: axe label-content-name-mismatch (serious), 1 node(s)

## Skipped runs

None.

## Candidate variants, sizes or components

Overrides written independently in at least 3 runs across at least 2 tasks (Q11), taken from the lines the agent wrote: the restyling classes of a `className` (placing classes are left out) and the whole of an inline `style` object, keys sorted, a tuned or computed value as `*` (`gap:*`).

| on               |                                                                                                                                                                                classes or style | runs |                           tasks | lines |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------: | ---: | ------------------------------: | ----: |
| `div` (raw tag)  |                                                                                                                                                                                style: `color:*` |    7 | mute, spoils, travel, use-items |     9 |
| `div` (raw tag)  |                                                                                                                                             style: `color:*` `fontStyle:'italic'` `minHeight:*` |    7 |         camp-bars, talk, travel |     7 |
| `span` (raw tag) |                                                                                                                                           style: `alignItems:'center'` `display:'flex'` `gap:*` |    4 |               camp-bars, spoils |     6 |
| `div` (raw tag)  | style: `background:*` `color:*` `display:'flex'` `flexDirection:'column'` `fontFamily:*` `fontSize:*` `gap:*` `inset:0` `overflow:'hidden'` `padding:*` `paddingBottom:*` `position:'absolute'` |    3 |                  spoils, travel |     3 |
| `div` (raw tag)  |                                                                                                                                               style: `color:*` `fontSize:*` `fontWeight:'bold'` |    3 |               camp-bars, travel |     3 |
