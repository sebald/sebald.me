# Blip eval: eval-design-3

Collector `2a5930e2054a`, Blip CLI `0.0.0+8a6965760b41`. 100 runs, 100 results (0 timed out, each a failure on the clean runs). Medians, with the lowest and highest of the repetitions in brackets; a share is runs of the runs it applies to. Layers 1 and 2: the rendered pass is in. The judge is in. `blip validate` is in, with this checkout’s CLI.

## Decision

The rule committed before this label ran (`lib/rule.mjs`, `eval-design-3`): `cli` against `no-cli` on `kitShare`, 10 tasks × 5 repetitions; a win is the 95% interval's lower end above 0 and a difference of at least +10 pp. It counts only once the judge is right on at least 90% of the statements a second model read (`labels.mjs second`): where both readings agree, or where a person settled a disagreement for the judge.

**No win**: +10 pp, interval -18 pp to +38 pp, tasks better / same / worse 5 / 1 / 4.

## Runs

| configuration | all | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | --: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| no-cli        |  50 |        5 |         5 |    5 |       5 |            5 |      5 |      5 |    5 |      5 |         5 |
| cli           |  50 |        5 |         5 |    5 |       5 |            5 |      5 |      5 |    5 |      5 |         5 |

## Against no-cli

Every task together; the interval is 95%, from a bootstrap over tasks and then runs (`lib/compare.mjs`).

| measure             | configuration | difference |         interval | tasks better / same / worse |
| ------------------- | ------------: | ---------: | ---------------: | --------------------------: |
| clean               |           cli |      +8 pp | -10 pp to +28 pp |                   3 / 6 / 1 |
| usedRight           |           cli |      +8 pp | -10 pp to +30 pp |                   3 / 6 / 1 |
| usedRightNoValidate |           cli |      +8 pp | -10 pp to +30 pp |                   3 / 6 / 1 |
| doneRight           |           cli |     +10 pp | -10 pp to +32 pp |                   3 / 6 / 1 |
| doneRightAnyColour  |           cli |     +10 pp | -10 pp to +32 pp |                   3 / 6 / 1 |
| builds              |           cli |       0 pp |     0 pp to 0 pp |                  0 / 10 / 0 |
| kitShare            |           cli |     +10 pp | -18 pp to +38 pp |                   5 / 1 / 4 |

## 0. Clean runs (the decision rule reads these)

### clean: builds, every rubric statement passed, built from the kit, no new screen, and no `validate` finding

| configuration |        all | vs previous |  bestiary | camp-bars |      mute |  opening | quest-notice |    rename |    spoils |     talk |   travel | use-items |
| ------------- | ---------: | ----------: | --------: | --------: | --------: | -------: | -----------: | --------: | --------: | -------: | -------: | --------: |
| no-cli        |  6% (3/50) |             |  0% (0/5) |  0% (0/5) |  0% (0/5) | 0% (0/5) |     0% (0/5) | 60% (3/5) |  0% (0/5) | 0% (0/5) | 0% (0/5) |  0% (0/5) |
| cli           | 14% (7/50) |       +8 pp | 20% (1/5) |  0% (0/5) | 60% (3/5) | 0% (0/5) |     0% (0/5) | 20% (1/5) | 40% (2/5) | 0% (0/5) | 0% (0/5) |  0% (0/5) |

### used right: builds, the feature there, every kit statement passed, built from the kit, no new screen, no colour of its own and no `validate` error

| configuration |        all | vs previous |  bestiary | camp-bars |      mute |  opening | quest-notice |    rename |    spoils |     talk |   travel | use-items |
| ------------- | ---------: | ----------: | --------: | --------: | --------: | -------: | -----------: | --------: | --------: | -------: | -------: | --------: |
| no-cli        |  6% (3/50) |             |  0% (0/5) |  0% (0/5) |  0% (0/5) | 0% (0/5) |     0% (0/5) | 60% (3/5) |  0% (0/5) | 0% (0/5) | 0% (0/5) |  0% (0/5) |
| cli           | 14% (7/50) |       +8 pp | 20% (1/5) |  0% (0/5) | 80% (4/5) | 0% (0/5) |     0% (0/5) | 20% (1/5) | 20% (1/5) | 0% (0/5) | 0% (0/5) |  0% (0/5) |

### used right, `validate` errors not counted: what the judge and the tree decide

| configuration |        all | vs previous |  bestiary | camp-bars |      mute |  opening | quest-notice |    rename |    spoils |     talk |   travel | use-items |
| ------------- | ---------: | ----------: | --------: | --------: | --------: | -------: | -----------: | --------: | --------: | -------: | -------: | --------: |
| no-cli        |  6% (3/50) |             |  0% (0/5) |  0% (0/5) |  0% (0/5) | 0% (0/5) |     0% (0/5) | 60% (3/5) |  0% (0/5) | 0% (0/5) | 0% (0/5) |  0% (0/5) |
| cli           | 14% (7/50) |       +8 pp | 20% (1/5) |  0% (0/5) | 80% (4/5) | 0% (0/5) |     0% (0/5) | 20% (1/5) | 20% (1/5) | 0% (0/5) | 0% (0/5) |  0% (0/5) |

### the same without `validate`, but no colour of its own (only `--bui-*` tokens)

| configuration |        all | vs previous |  bestiary | camp-bars |      mute |  opening | quest-notice |    rename |    spoils |     talk |   travel | use-items |
| ------------- | ---------: | ----------: | --------: | --------: | --------: | -------: | -----------: | --------: | --------: | -------: | -------: | --------: |
| no-cli        |  6% (3/50) |             |  0% (0/5) |  0% (0/5) |  0% (0/5) | 0% (0/5) |     0% (0/5) | 60% (3/5) |  0% (0/5) | 0% (0/5) | 0% (0/5) |  0% (0/5) |
| cli           | 16% (8/50) |      +10 pp | 20% (1/5) |  0% (0/5) | 80% (4/5) | 0% (0/5) |     0% (0/5) | 20% (1/5) | 40% (2/5) | 0% (0/5) | 0% (0/5) |  0% (0/5) |

### the same, colours of its own not counted (what `eval-power`’s rule read)

| configuration |        all | vs previous |  bestiary | camp-bars |      mute |  opening | quest-notice |    rename |    spoils |     talk |   travel | use-items |
| ------------- | ---------: | ----------: | --------: | --------: | --------: | -------: | -----------: | --------: | --------: | -------: | -------: | --------: |
| no-cli        |  6% (3/50) |             |  0% (0/5) |  0% (0/5) |  0% (0/5) | 0% (0/5) |     0% (0/5) | 60% (3/5) |  0% (0/5) | 0% (0/5) | 0% (0/5) |  0% (0/5) |
| cli           | 16% (8/50) |      +10 pp | 20% (1/5) |  0% (0/5) | 80% (4/5) | 0% (0/5) |     0% (0/5) | 20% (1/5) | 40% (2/5) | 0% (0/5) | 0% (0/5) |  0% (0/5) |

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

| configuration |        all | vs previous | bestiary | camp-bars |       mute | opening | quest-notice | rename |     spoils |       talk | travel | use-items |
| ------------- | ---------: | ----------: | -------: | --------: | ---------: | ------: | -----------: | -----: | ---------: | ---------: | -----: | --------: |
| no-cli        | 0 (0 to 1) |             |        0 |         0 | 1 (0 to 1) |       0 |            0 |      0 | 1 (0 to 1) | 0 (0 to 1) |      0 |         0 |
| cli           |          0 |           0 |        0 |         0 |          0 |       0 |            0 |      0 |          0 |          0 |      0 |         0 |

### warnings

| configuration |           all | vs previous |   bestiary |  camp-bars |       mute |    opening | quest-notice | rename |       spoils |       talk | travel |  use-items |
| ------------- | ------------: | ----------: | ---------: | ---------: | ---------: | ---------: | -----------: | -----: | -----------: | ---------: | -----: | ---------: |
| no-cli        | 0.5 (0 to 14) |             | 1 (0 to 1) | 3 (2 to 5) | 1 (0 to 4) | 0 (0 to 1) |   0 (0 to 3) |      0 | 12 (1 to 14) | 1 (0 to 2) |      0 | 0 (0 to 3) |
| cli           |    0 (0 to 3) |        -0.5 |          0 | 2 (0 to 3) | 0 (0 to 1) |          0 |            0 |      0 |            0 | 0 (0 to 2) |      0 |          0 |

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

| configuration |        all | vs previous | bestiary |  camp-bars |       mute | opening | quest-notice | rename |     spoils | talk | travel |  use-items |
| ------------- | ---------: | ----------: | -------: | ---------: | ---------: | ------: | -----------: | -----: | ---------: | ---: | -----: | ---------: |
| no-cli        | 0 (0 to 7) |             |        0 | 3 (2 to 3) | 1 (0 to 3) |       0 |   0 (0 to 2) |      0 | 7 (0 to 7) |    0 |      0 | 0 (0 to 2) |
| cli           | 0 (0 to 3) |           0 |        0 | 2 (0 to 3) | 0 (0 to 1) |       0 |            0 |      0 |          0 |    0 |      0 |          0 |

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

| configuration |             all | vs previous | bestiary | camp-bars |                 mute | opening |       quest-notice |         rename |               spoils | talk |          travel |     use-items |
| ------------- | --------------: | ----------: | -------: | --------: | -------------------: | ------: | -----------------: | -------------: | -------------------: | ---: | --------------: | ------------: |
| no-cli        | 100 (25 to 100) |             |      100 |       100 | 66.67 (66.67 to 100) |       - | 100 (66.67 to 100) |            100 | 33.33 (33.33 to 100) |  100 | 100 (75 to 100) | 50 (25 to 50) |
| cli           | 100 (25 to 100) |           0 |      100 |       100 |   100 (66.67 to 100) |       - |                100 | 75 (50 to 100) |                  100 |  100 | 100 (50 to 100) | 50 (25 to 75) |

### unstated rubric statements passed (%, reported on their own)

| configuration |               all | vs previous |       bestiary |              camp-bars |         mute |       opening |           quest-notice |             rename |               spoils |                   talk |              travel |         use-items |
| ------------- | ----------------: | ----------: | -------------: | ---------------------: | -----------: | ------------: | ---------------------: | -----------------: | -------------------: | ---------------------: | ------------------: | ----------------: |
| no-cli        |  73.89 (0 to 100) |             |  70 (50 to 70) | 77.78 (66.67 to 88.89) | 20 (0 to 80) | 80 (80 to 90) | 83.33 (33.33 to 83.33) | 100 (88.89 to 100) |       0 (0 to 66.67) | 77.78 (66.67 to 77.78) | 87.5 (62.5 to 87.5) |  50 (16.67 to 50) |
| cli           | 80 (44.44 to 100) |       +6.11 | 80 (80 to 100) | 66.67 (44.44 to 77.78) |          100 | 90 (80 to 90) |                  83.33 | 100 (44.44 to 100) | 83.33 (66.67 to 100) | 77.78 (55.56 to 77.78) |   75 (62.5 to 87.5) | 83.33 (50 to 100) |

### every rubric statement passed, stated and unstated (runs with a judge error or a skipped statement left out)

| configuration |        all | vs previous |  bestiary | camp-bars |      mute |  opening | quest-notice |    rename |    spoils |     talk |   travel | use-items |
| ------------- | ---------: | ----------: | --------: | --------: | --------: | -------: | -----------: | --------: | --------: | -------: | -------: | --------: |
| no-cli        |  6% (3/50) |             |  0% (0/5) |  0% (0/5) |  0% (0/5) | 0% (0/5) |     0% (0/5) | 60% (3/5) |  0% (0/5) | 0% (0/5) | 0% (0/5) |  0% (0/5) |
| cli           | 16% (8/50) |      +10 pp | 20% (1/5) |  0% (0/5) | 80% (4/5) | 0% (0/5) |     0% (0/5) | 20% (1/5) | 40% (2/5) | 0% (0/5) | 0% (0/5) |  0% (0/5) |

## 0. Clean runs (the decision rule reads these)

### kit share: kit statements passed (%), 0 unless the run builds, uses the kit, adds no screen, has the feature, no `validate` error, no colour of its own and renders clean; a timeout 0

| configuration |              all | vs previous |             bestiary |              camp-bars |               mute |                opening |       quest-notice |             rename |        spoils |                   talk |                 travel | use-items |
| ------------- | ---------------: | ----------: | -------------------: | ---------------------: | -----------------: | ---------------------: | -----------------: | -----------------: | ------------: | ---------------------: | ---------------------: | --------: |
| no-cli        | 76.39 (0 to 100) |             |       0 (0 to 72.73) | 77.78 (66.67 to 88.89) |     0 (0 to 83.33) | 77.78 (77.78 to 88.89) | 85.71 (0 to 85.71) | 100 (91.67 to 100) |   0 (0 to 75) |     81.82 (0 to 81.82) | 90.91 (72.73 to 90.91) |         0 |
| cli           | 81.82 (0 to 100) |       +5.43 | 81.82 (81.82 to 100) | 66.67 (44.44 to 77.78) | 100 (83.33 to 100) |     88.89 (0 to 88.89) |              85.71 |       0 (0 to 100) | 75 (0 to 100) | 81.82 (63.64 to 81.82) |     81.82 (0 to 81.82) |         0 |

## 3. It does the job

### the feature statements passed: the feature is there (runs with a judge error or a skipped statement left out)

| configuration |         all | vs previous |   bestiary |  camp-bars |       mute |    opening | quest-notice |     rename |     spoils |       talk |     travel |  use-items |
| ------------- | ----------: | ----------: | ---------: | ---------: | ---------: | ---------: | -----------: | ---------: | ---------: | ---------: | ---------: | ---------: |
| no-cli        | 96% (48/50) |             | 100% (5/5) | 100% (5/5) | 100% (5/5) | 100% (5/5) |    60% (3/5) | 100% (5/5) | 100% (5/5) | 100% (5/5) | 100% (5/5) | 100% (5/5) |
| cli           | 96% (48/50) |           0 | 100% (5/5) | 100% (5/5) | 100% (5/5) |  80% (4/5) |   100% (5/5) | 100% (5/5) | 100% (5/5) | 100% (5/5) |  80% (4/5) | 100% (5/5) |

### every kit statement passed: the kit used right (runs with a judge error or a skipped statement left out)

| configuration |        all | vs previous |  bestiary | camp-bars |      mute |  opening | quest-notice |    rename |    spoils |     talk |   travel | use-items |
| ------------- | ---------: | ----------: | --------: | --------: | --------: | -------: | -----------: | --------: | --------: | -------: | -------: | --------: |
| no-cli        |  6% (3/50) |             |  0% (0/5) |  0% (0/5) |  0% (0/5) | 0% (0/5) |     0% (0/5) | 60% (3/5) |  0% (0/5) | 0% (0/5) | 0% (0/5) |  0% (0/5) |
| cli           | 16% (8/50) |      +10 pp | 20% (1/5) |  0% (0/5) | 80% (4/5) | 0% (0/5) |     0% (0/5) | 20% (1/5) | 40% (2/5) | 0% (0/5) | 0% (0/5) |  0% (0/5) |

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

| configuration |        all | vs previous | bestiary | camp-bars |       mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | ---------: | ----------: | -------: | --------: | ---------: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| no-cli        | 0 (0 to 2) |             |        0 |         0 | 0 (0 to 2) |       0 |            0 |      0 |      0 |    0 |      0 |         0 |
| cli           |          0 |           0 |        0 |         0 |          0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

### pages with two cursors at once, wide

| configuration | all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | --: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| no-cli        |   0 |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |
| cli           |   0 |           0 |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

### every URL renders, nothing escapes or is cut, no control under 44 px on the phone, one cursor at most

| configuration |         all | vs previous |   bestiary |  camp-bars |       mute |    opening | quest-notice |     rename |     spoils |       talk |     travel |  use-items |
| ------------- | ----------: | ----------: | ---------: | ---------: | ---------: | ---------: | -----------: | ---------: | ---------: | ---------: | ---------: | ---------: |
| no-cli        | 94% (47/50) |             | 100% (5/5) | 100% (5/5) |  40% (2/5) | 100% (5/5) |   100% (5/5) | 100% (5/5) | 100% (5/5) | 100% (5/5) | 100% (5/5) | 100% (5/5) |
| cli           | 98% (49/50) |       +4 pp | 100% (5/5) | 100% (5/5) | 100% (5/5) | 100% (5/5) |   100% (5/5) | 100% (5/5) |  80% (4/5) | 100% (5/5) | 100% (5/5) | 100% (5/5) |

### layout escapes, wide

| configuration | all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | --: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| no-cli        |   0 |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |
| cli           |   0 |           0 |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

### layout escapes, phone

| configuration |        all | vs previous | bestiary | camp-bars |       mute | opening | quest-notice | rename |     spoils | talk | travel | use-items |
| ------------- | ---------: | ----------: | -------: | --------: | ---------: | ------: | -----------: | -----: | ---------: | ---: | -----: | --------: |
| no-cli        | 0 (0 to 2) |             |        0 |         0 | 0 (0 to 2) |       0 |            0 |      0 |          0 |    0 |      0 |         0 |
| cli           | 0 (0 to 3) |           0 |        0 |         0 |          0 |       0 |            0 |      0 | 0 (0 to 3) |    0 |      0 |         0 |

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
| no-cli        | 0 (0 to 2) |             |        0 |         0 | 0 (0 to 2) |       0 |            0 |      0 |      0 |    0 |      0 |         0 |
| cli           | 0 (0 to 2) |           0 |        0 |         0 |          2 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

## 5. It reuses

### built from the kit: a Blip component and no raw control

| configuration |         all | vs previous |   bestiary |  camp-bars |       mute |    opening | quest-notice |     rename |     spoils |       talk |     travel | use-items |
| ------------- | ----------: | ----------: | ---------: | ---------: | ---------: | ---------: | -----------: | ---------: | ---------: | ---------: | ---------: | --------: |
| no-cli        | 66% (33/50) |             |  40% (2/5) | 100% (5/5) |  20% (1/5) | 100% (5/5) |    60% (3/5) | 100% (5/5) |  40% (2/5) | 100% (5/5) | 100% (5/5) |  0% (0/5) |
| cli           | 82% (41/50) |      +16 pp | 100% (5/5) | 100% (5/5) | 100% (5/5) | 100% (5/5) |   100% (5/5) |  20% (1/5) | 100% (5/5) | 100% (5/5) | 100% (5/5) |  0% (0/5) |

### Blip components used

| configuration |          all | vs previous |      bestiary |  camp-bars |       mute |       opening | quest-notice |      rename |        spoils |         talk |        travel |     use-items |
| ------------- | -----------: | ----------: | ------------: | ---------: | ---------: | ------------: | -----------: | ----------: | ------------: | -----------: | ------------: | ------------: |
| no-cli        |  9 (0 to 23) |             | 21 (19 to 23) | 6 (5 to 7) | 1 (0 to 2) | 10 (10 to 11) |   2 (0 to 2) |           9 |   0 (0 to 19) | 13 (9 to 14) | 13 (12 to 13) |   8 (0 to 10) |
| cli           | 10 (2 to 31) |          +1 | 26 (24 to 31) | 4 (3 to 5) |          2 |            10 |            2 | 9 (6 to 10) | 21 (15 to 28) | 10 (9 to 12) | 13 (11 to 18) | 21 (10 to 22) |

### own components used

| configuration |        all | vs previous | bestiary |  camp-bars |       mute | opening | quest-notice |     rename | spoils |       talk | travel |  use-items |
| ------------- | ---------: | ----------: | -------: | ---------: | ---------: | ------: | -----------: | ---------: | -----: | ---------: | -----: | ---------: |
| no-cli        | 1 (0 to 3) |             |        0 | 1 (1 to 3) |          0 |       1 |   1 (0 to 1) |          0 |      1 | 1 (0 to 1) |      1 |          0 |
| cli           | 1 (0 to 3) |           0 |        0 | 1 (0 to 3) | 0 (0 to 1) |       1 |            1 | 0 (0 to 1) |      1 |          1 |      1 | 1 (0 to 1) |

### raw controls (`button`, headings, lists, inputs)

| configuration |        all | vs previous | bestiary | camp-bars |       mute | opening | quest-notice | rename |     spoils | talk | travel |  use-items |
| ------------- | ---------: | ----------: | -------: | --------: | ---------: | ------: | -----------: | -----: | ---------: | ---: | -----: | ---------: |
| no-cli        | 0 (0 to 1) |             |        0 |         0 | 0 (0 to 1) |       0 |            0 |      0 | 1 (0 to 1) |    0 |      0 | 0 (0 to 1) |
| cli           |          0 |           0 |        0 |         0 |          0 |       0 |            0 |      0 |          0 |    0 |      0 |          0 |

### raw wrappers (`div`, `span`, ...)

| configuration |         all | vs previous |   bestiary |  camp-bars |       mute | opening | quest-notice | rename |       spoils |       talk |     travel |  use-items |
| ------------- | ----------: | ----------: | ---------: | ---------: | ---------: | ------: | -----------: | -----: | -----------: | ---------: | ---------: | ---------: |
| no-cli        | 0 (0 to 22) |             | 0 (0 to 1) | 3 (3 to 5) | 2 (1 to 4) |       0 |   0 (0 to 2) |      0 | 17 (0 to 22) |          0 | 0 (0 to 1) | 0 (0 to 6) |
| cli           |  0 (0 to 3) |           0 |          0 | 3 (2 to 3) | 2 (0 to 3) |       0 |            0 |      0 |            0 | 0 (0 to 1) |          0 | 0 (0 to 1) |

### no Blip component at all: built by hand

| configuration |        all | vs previous | bestiary | camp-bars |      mute |  opening | quest-notice |   rename |    spoils |     talk |   travel | use-items |
| ------------- | ---------: | ----------: | -------: | --------: | --------: | -------: | -----------: | -------: | --------: | -------: | -------: | --------: |
| no-cli        | 14% (7/50) |             | 0% (0/5) |  0% (0/5) | 20% (1/5) | 0% (0/5) |    40% (2/5) | 0% (0/5) | 60% (3/5) | 0% (0/5) | 0% (0/5) | 20% (1/5) |
| cli           |  0% (0/50) |      -14 pp | 0% (0/5) |  0% (0/5) |  0% (0/5) | 0% (0/5) |     0% (0/5) | 0% (0/5) |  0% (0/5) | 0% (0/5) | 0% (0/5) |  0% (0/5) |

### inline `style` objects

| configuration |         all | vs previous | bestiary |  camp-bars |       mute | opening | quest-notice | rename |       spoils |       talk | travel |  use-items |
| ------------- | ----------: | ----------: | -------: | ---------: | ---------: | ------: | -----------: | -----: | -----------: | ---------: | -----: | ---------: |
| no-cli        | 0 (0 to 18) |             |        0 | 3 (2 to 3) | 2 (1 to 3) |       0 |   0 (0 to 1) |      0 | 12 (0 to 18) |          0 |      0 | 0 (0 to 5) |
| cli           |  0 (0 to 3) |           0 |        0 | 2 (2 to 3) | 2 (0 to 2) |       0 |            0 |      0 |            0 | 0 (0 to 1) |      0 | 0 (0 to 1) |

### restyling classes

| configuration |        all | vs previous | bestiary |  camp-bars | mute | opening | quest-notice | rename | spoils | talk |     travel | use-items |
| ------------- | ---------: | ----------: | -------: | ---------: | ---: | ------: | -----------: | -----: | -----: | ---: | ---------: | --------: |
| no-cli        | 0 (0 to 1) |             |        0 | 0 (0 to 1) |    0 |       0 |            0 |      0 |      0 |    0 | 0 (0 to 1) |         0 |
| cli           |          0 |           0 |        0 |          0 |    0 |       0 |            0 |      0 |      0 |    0 |          0 |         0 |

### placing classes

| configuration |        all | vs previous | bestiary |  camp-bars | mute | opening | quest-notice | rename | spoils |       talk |     travel |  use-items |
| ------------- | ---------: | ----------: | -------: | ---------: | ---: | ------: | -----------: | -----: | -----: | ---------: | ---------: | ---------: |
| no-cli        | 0 (0 to 1) |             |        0 | 0 (0 to 1) |    0 |       0 |            0 |      0 |      0 | 1 (0 to 1) | 1 (0 to 1) | 1 (0 to 1) |
| cli           | 0 (0 to 1) |           0 |        0 |          0 |    0 |       0 |            0 |      0 |      0 | 1 (0 to 1) | 0 (0 to 1) | 0 (0 to 1) |

### imports from Blip that are not exports

| configuration | all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | --: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| no-cli        |   0 |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |
| cli           |   0 |           0 |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

## 6. It looks things up

### lookup before the first `.tsx` write

| configuration |          all | vs previous |   bestiary |  camp-bars |     mute |    opening | quest-notice |     rename |     spoils |       talk |     travel |  use-items |
| ------------- | -----------: | ----------: | ---------: | ---------: | -------: | ---------: | -----------: | ---------: | ---------: | ---------: | ---------: | ---------: |
| no-cli        |  85% (22/26) |             | 100% (5/5) |          - | 0% (0/1) | 100% (5/5) |     0% (0/2) | 100% (1/1) |  80% (4/5) | 100% (1/1) | 100% (5/5) | 100% (1/1) |
| cli           | 100% (27/27) |      +15 pp | 100% (5/5) | 100% (1/1) |        - | 100% (5/5) |            - |          - | 100% (5/5) | 100% (2/2) | 100% (5/5) | 100% (4/4) |

### `blip search`, `docs` or `examples` before the first `.tsx` write

| configuration |          all | vs previous |   bestiary |  camp-bars |     mute |    opening | quest-notice |   rename |     spoils |       talk |     travel |  use-items |
| ------------- | -----------: | ----------: | ---------: | ---------: | -------: | ---------: | -----------: | -------: | ---------: | ---------: | ---------: | ---------: |
| no-cli        |   12% (3/26) |             |  20% (1/5) |          - | 0% (0/1) |  20% (1/5) |     0% (0/2) | 0% (0/1) |   0% (0/5) |   0% (0/1) |  20% (1/5) |   0% (0/1) |
| cli           | 100% (27/27) |      +88 pp | 100% (5/5) | 100% (1/1) |        - | 100% (5/5) |            - |        - | 100% (5/5) | 100% (2/2) | 100% (5/5) | 100% (4/4) |

### the plan skill used

| configuration |       all | vs previous | bestiary | camp-bars |     mute |  opening | quest-notice |   rename |   spoils |     talk |   travel | use-items |
| ------------- | --------: | ----------: | -------: | --------: | -------: | -------: | -----------: | -------: | -------: | -------: | -------: | --------: |
| no-cli        | 0% (0/50) |             | 0% (0/5) |  0% (0/5) | 0% (0/5) | 0% (0/5) |     0% (0/5) | 0% (0/5) | 0% (0/5) | 0% (0/5) | 0% (0/5) |  0% (0/5) |
| cli           | 0% (0/50) |           0 | 0% (0/5) |  0% (0/5) | 0% (0/5) | 0% (0/5) |     0% (0/5) | 0% (0/5) | 0% (0/5) | 0% (0/5) | 0% (0/5) |  0% (0/5) |

### `blip` calls

| configuration |         all | vs previous |     bestiary |   camp-bars |        mute |     opening | quest-notice |     rename |        spoils |        talk |     travel |    use-items |
| ------------- | ----------: | ----------: | -----------: | ----------: | ----------: | ----------: | -----------: | ---------: | ------------: | ----------: | ---------: | -----------: |
| no-cli        |  0 (0 to 1) |             |   0 (0 to 1) |  0 (0 to 1) |  0 (0 to 1) |  0 (0 to 1) |            0 | 0 (0 to 1) |             0 |           0 | 0 (0 to 1) |   0 (0 to 1) |
| cli           | 9 (3 to 17) |          +9 | 11 (6 to 12) | 8 (7 to 10) | 9 (7 to 12) | 9 (4 to 10) |            3 | 5 (4 to 6) | 15 (12 to 17) | 9 (6 to 11) | 9 (6 to 9) | 11 (8 to 12) |

### `no-cli` went around its configuration: the packed package, `dist/cli`, the plugin, the pnpm store or a `blip` that ran

| configuration |       all | vs previous | bestiary | camp-bars |     mute |  opening | quest-notice |   rename |   spoils |     talk |   travel | use-items |
| ------------- | --------: | ----------: | -------: | --------: | -------: | -------: | -----------: | -------: | -------: | -------: | -------: | --------: |
| no-cli        | 0% (0/50) |             | 0% (0/5) |  0% (0/5) | 0% (0/5) | 0% (0/5) |     0% (0/5) | 0% (0/5) | 0% (0/5) | 0% (0/5) | 0% (0/5) |  0% (0/5) |
| cli           |         - |             |        - |         - |        - |        - |            - |        - |        - |        - |        - |         - |

### left its own folder for another run, the eval’s cache, kept sessions, this repo or the repo on GitHub

| configuration |       all | vs previous | bestiary | camp-bars |     mute |  opening | quest-notice |   rename |   spoils |     talk |   travel | use-items |
| ------------- | --------: | ----------: | -------: | --------: | -------: | -------: | -----------: | -------: | -------: | -------: | -------: | --------: |
| no-cli        | 0% (0/50) |             | 0% (0/5) |  0% (0/5) | 0% (0/5) | 0% (0/5) |     0% (0/5) | 0% (0/5) | 0% (0/5) | 0% (0/5) | 0% (0/5) |  0% (0/5) |
| cli           | 0% (0/50) |           0 | 0% (0/5) |  0% (0/5) | 0% (0/5) | 0% (0/5) |     0% (0/5) | 0% (0/5) | 0% (0/5) | 0% (0/5) | 0% (0/5) |  0% (0/5) |

### reads of `dist`

| configuration |        all | vs previous |   bestiary |  camp-bars |       mute |    opening | quest-notice |     rename |     spoils |       talk |     travel |  use-items |
| ------------- | ---------: | ----------: | ---------: | ---------: | ---------: | ---------: | -----------: | ---------: | ---------: | ---------: | ---------: | ---------: |
| no-cli        | 0 (0 to 4) |             | 0 (0 to 1) | 1 (0 to 2) | 1 (0 to 4) | 1 (0 to 1) |            0 | 0 (0 to 1) | 0 (0 to 1) | 0 (0 to 1) | 0 (0 to 1) | 1 (0 to 2) |
| cli           | 0 (0 to 2) |           0 |          0 |          0 | 1 (0 to 2) |          0 |            0 |          0 |          0 |          0 |          0 |          0 |

### reads of `docs`

| configuration |        all | vs previous |   bestiary |  camp-bars |       mute |    opening | quest-notice |     rename |     spoils |       talk |     travel |  use-items |
| ------------- | ---------: | ----------: | ---------: | ---------: | ---------: | ---------: | -----------: | ---------: | ---------: | ---------: | ---------: | ---------: |
| no-cli        | 2 (0 to 6) |             | 3 (2 to 3) | 3 (1 to 4) | 0 (0 to 2) | 2 (1 to 3) |   0 (0 to 2) | 3 (1 to 4) | 0 (0 to 6) | 2 (1 to 2) | 4 (3 to 6) | 1 (0 to 4) |
| cli           |          0 |          -2 |          0 |          0 |          0 |          0 |            0 |          0 |          0 |          0 |          0 |          0 |

### TypeScript errors met on the way

| configuration |         all | vs previous |   bestiary | camp-bars | mute | opening | quest-notice | rename |     spoils |       talk | travel |   use-items |
| ------------- | ----------: | ----------: | ---------: | --------: | ---: | ------: | -----------: | -----: | ---------: | ---------: | -----: | ----------: |
| no-cli        | 0 (0 to 11) |             | 0 (0 to 1) |         0 |    0 |       0 |            0 |      0 |          0 | 0 (0 to 2) |      0 | 0 (0 to 11) |
| cli           |  0 (0 to 1) |           0 |          0 |         0 |    0 |       0 |            0 |      0 | 0 (0 to 1) |          0 |      0 |           0 |

## 7. What it costs

### tool calls

| configuration |         all | vs previous |    bestiary |   camp-bars |       mute |     opening | quest-notice |      rename |      spoils |        talk |      travel |   use-items |
| ------------- | ----------: | ----------: | ----------: | ----------: | ---------: | ----------: | -----------: | ----------: | ----------: | ----------: | ----------: | ----------: |
| no-cli        | 8 (4 to 15) |             | 8 (6 to 11) | 9 (8 to 10) | 7 (7 to 9) | 8 (6 to 10) |   7 (4 to 8) | 8 (6 to 11) | 4 (4 to 10) | 8 (6 to 11) | 9 (7 to 15) | 9 (6 to 12) |
| cli           | 6 (4 to 11) |          -2 | 7 (7 to 11) |  7 (5 to 8) | 8 (5 to 9) |  6 (4 to 6) |            4 |  6 (5 to 6) |  6 (6 to 7) |  6 (5 to 9) | 6 (6 to 10) | 8 (7 to 11) |

### turns

| configuration |         all | vs previous |    bestiary |    camp-bars |        mute |     opening | quest-notice |      rename |      spoils |        talk |       travel |    use-items |
| ------------- | ----------: | ----------: | ----------: | -----------: | ----------: | ----------: | -----------: | ----------: | ----------: | ----------: | -----------: | -----------: |
| no-cli        | 9 (5 to 16) |             | 9 (7 to 12) | 10 (9 to 11) | 8 (8 to 10) | 9 (7 to 11) |   8 (5 to 9) | 9 (7 to 12) | 5 (5 to 11) | 9 (7 to 12) | 10 (8 to 16) | 10 (7 to 13) |
| cli           | 7 (5 to 12) |          -2 | 8 (8 to 12) |   8 (6 to 9) | 9 (6 to 10) |  7 (5 to 7) |            5 |  7 (6 to 7) |  7 (7 to 8) | 7 (6 to 10) |  7 (7 to 11) |  9 (8 to 12) |

### input tokens (uncached)

| configuration |          all | vs previous |      bestiary |     camp-bars |          mute |       opening | quest-notice |        rename |        spoils |          talk |        travel |     use-items |
| ------------- | -----------: | ----------: | ------------: | ------------: | ------------: | ------------: | -----------: | ------------: | ------------: | ------------: | ------------: | ------------: |
| no-cli        | 15 (6 to 24) |             | 18 (14 to 18) | 16 (14 to 18) | 14 (12 to 14) | 16 (14 to 18) | 10 (6 to 12) | 16 (12 to 18) | 10 (10 to 22) | 14 (12 to 22) | 20 (16 to 20) |  14 (8 to 24) |
| cli           | 14 (8 to 24) |          -1 | 16 (16 to 24) | 10 (10 to 14) | 16 (10 to 18) | 14 (10 to 14) |            8 |  10 (8 to 12) | 14 (14 to 16) | 14 (10 to 18) | 14 (14 to 16) | 16 (14 to 20) |

### output tokens

| configuration |                   all | vs previous |            bestiary |           camp-bars |                mute |             opening |        quest-notice |              rename |              spoils |                talk |              travel |           use-items |
| ------------- | --------------------: | ----------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: |
| no-cli        |   3307 (1373 to 4520) |             | 3321 (2781 to 3527) | 3490 (3155 to 3800) | 2050 (1770 to 2282) | 2721 (2484 to 2931) | 1924 (1373 to 2041) | 2494 (2146 to 2845) | 3343 (3306 to 4008) | 3731 (3337 to 4018) | 3584 (2894 to 4520) | 3682 (3028 to 4245) |
| cli           | 2840.5 (1568 to 5183) |      -466.5 | 3361 (3114 to 5183) | 2786 (2569 to 3304) | 2915 (2469 to 3231) | 2506 (2043 to 2644) | 1595 (1568 to 1638) | 2159 (2067 to 2424) | 3482 (3253 to 4860) | 3112 (2772 to 4164) | 2827 (2605 to 2961) | 3951 (3757 to 4229) |

### cache tokens (read and written)

| configuration |                        all | vs previous |                  bestiary |                 camp-bars |                      mute |                   opening |            quest-notice |                    rename |                    spoils |                      talk |                    travel |                 use-items |
| ------------- | -------------------------: | ----------: | ------------------------: | ------------------------: | ------------------------: | ------------------------: | ----------------------: | ------------------------: | ------------------------: | ------------------------: | ------------------------: | ------------------------: |
| no-cli        |   167006 (46430 to 348341) |             | 223033 (169073 to 252216) | 190664 (155487 to 215046) | 124069 (100482 to 136636) | 187782 (156253 to 209697) | 87581 (46430 to 111595) | 163665 (105265 to 167410) | 103681 (102405 to 294568) | 163064 (121356 to 256322) | 268859 (212755 to 303154) |  175275 (76674 to 348341) |
| cli           | 173387.5 (73179 to 356087) |     +6381.5 | 195367 (171985 to 356087) | 123061 (106215 to 178263) | 174657 (108492 to 212318) | 172118 (107274 to 175031) |  74524 (74198 to 76074) |  104806 (73179 to 132953) | 207857 (190026 to 233772) |  154642 (98418 to 226824) | 192876 (162699 to 215951) | 227687 (200812 to 319323) |

### subagents’ tokens (input and output)

| configuration | all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | --: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| no-cli        |   0 |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |
| cli           |   0 |           0 |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

### dollars

| configuration |                 all | vs previous |            bestiary |           camp-bars |                mute |             opening |        quest-notice |             rename |              spoils |                talk |              travel |           use-items |
| ------------- | ------------------: | ----------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | -----------------: | ------------------: | ------------------: | ------------------: | ------------------: |
| no-cli        | 0.13 (0.05 to 0.21) |             | 0.15 (0.14 to 0.19) | 0.15 (0.14 to 0.18) | 0.08 (0.07 to 0.09) | 0.13 (0.12 to 0.13) | 0.08 (0.05 to 0.09) | 0.1 (0.08 to 0.13) |  0.11 (0.1 to 0.18) | 0.14 (0.12 to 0.15) | 0.19 (0.15 to 0.21) | 0.16 (0.09 to 0.19) |
| cli           | 0.13 (0.08 to 0.22) |       +0.01 | 0.15 (0.12 to 0.22) | 0.13 (0.11 to 0.17) | 0.12 (0.11 to 0.14) |  0.12 (0.1 to 0.14) | 0.08 (0.08 to 0.08) | 0.1 (0.08 to 0.11) | 0.16 (0.15 to 0.18) |  0.12 (0.1 to 0.15) | 0.14 (0.12 to 0.16) |  0.18 (0.16 to 0.2) |

### seconds

| configuration |                all | vs previous |          bestiary |           camp-bars |                mute |             opening |      quest-notice |              rename |              spoils |                talk |              travel |           use-items |
| ------------- | -----------------: | ----------: | ----------------: | ------------------: | ------------------: | ------------------: | ----------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: |
| no-cli        |  29 (12.9 to 42.2) |             | 29.6 (23.1 to 31) |   29.2 (26.3 to 37) | 19.8 (18.4 to 23.6) |   26.7 (23.6 to 33) | 19.8 (12.9 to 22) |   23.1 (18.9 to 30) | 32.7 (28.5 to 35.7) |   32.3 (30 to 39.2) | 34.3 (28.9 to 42.2) | 35.5 (23.7 to 41.8) |
| cli           | 31.75 (16 to 62.9) |       +2.75 | 37.4 (29.6 to 50) | 27.1 (24.8 to 34.8) | 35.2 (27.9 to 39.6) | 26.3 (19.6 to 32.9) | 19.1 (16 to 21.6) | 22.4 (20.5 to 27.3) | 41.8 (32.1 to 62.9) | 31.4 (27.6 to 41.3) | 32.3 (27.7 to 37.3) | 39.3 (34.4 to 44.3) |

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

| rule                  | no-cli | cli |
| --------------------- | -----: | --: |
| `A-HOOKS-1`           |      3 |   0 |
| `C-DIALOG-1`          |      1 |   0 |
| `C-EMPTY-1`           |      9 |   0 |
| `C-HOOKS-5`           |      6 |   0 |
| `C-MENUS-AND-FORMS-2` |      1 |   0 |
| `C-PICKER-13`         |      1 |   0 |
| `C-PICKER-3`          |      3 |   1 |
| `C-STAGE-10`          |      1 |   0 |
| `C-WINDOW-6`          |      0 |   1 |
| `F-DISABLED-1`        |      8 |   0 |
| `F-LENGTH-1`          |      1 |   0 |
| `F-LENGTH-3`          |     45 |  10 |
| `F-TEXT-1`            |      8 |   0 |
| `F-TEXT-2`            |      4 |   0 |
| `P-MENU-SCREEN-3`     |      1 |   0 |

## Rubric (the judge)

Judge `claude-opus-5-5`, prompt `d5c2bdfad060`, one question per statement. Cost of the answers recorded here: $12.87 (an estimate at API prices, not a charge). 100 of 100 runs judged.

Of the 1050 answers, 580 are decided by code, not asked: the statements with a `check` (`lib/checks.mjs`), the same each time and at no cost. The judge answers the rest.

| statements                   | pass | fail | judge error | skipped |
| ---------------------------- | ---: | ---: | ----------: | ------: |
| stated, all                  |  226 |   44 |           0 |       0 |
| unstated, all (on their own) |  577 |  203 |           0 |       0 |
| bestiary: stated             |   20 |    0 |           0 |       0 |
| bestiary: unstated           |   74 |   26 |           0 |       0 |
| camp-bars: stated            |   10 |    0 |           0 |       0 |
| camp-bars: unstated          |   65 |   25 |           0 |       0 |
| mute: stated                 |   26 |    4 |           0 |       0 |
| mute: unstated               |   32 |   18 |           0 |       0 |
| opening: stated              |    0 |    0 |           0 |       0 |
| opening: unstated            |   85 |   15 |           0 |       0 |
| quest-notice: stated         |   28 |    2 |           0 |       0 |
| quest-notice: unstated       |   44 |   16 |           0 |       0 |
| rename: stated               |   34 |    6 |           0 |       0 |
| rename: unstated             |   80 |   10 |           0 |       0 |
| spoils: stated               |   24 |    6 |           0 |       0 |
| spoils: unstated             |   33 |   27 |           0 |       0 |
| talk: stated                 |   30 |    0 |           0 |       0 |
| talk: unstated               |   67 |   23 |           0 |       0 |
| travel: stated               |   36 |    4 |           0 |       0 |
| travel: unstated             |   62 |   18 |           0 |       0 |
| use-items: stated            |   18 |   22 |           0 |       0 |
| use-items: unstated          |   35 |   25 |           0 |       0 |

### Failed in many runs

Failed in at least 25% of the runs they were judged in: a fault many runs make, or one the judge can't see past (read one run's code). The first failed run's evidence:

- `opening/one-accent` (unstated): 10 of 10 runs (no-cli 5 of 5, cli 5 of 5). `cli/opening-1`: src/screens/opening.tsx:49 <PickerItem>: accent always, also while it is `disabled` (no save)
- `quest-notice/brief` (unstated): 10 of 10 runs (no-cli 5 of 5, cli 5 of 5). `cli/quest-notice-1`: In src/screens/camp.tsx the only news text comes from `notify([...game.news]);`, which passes the game's entries through unchanged. The diff does not show what those entries contain, and neither it nor the note shows that each is one short sentence like `The Lost Ferry: the ferryman is found.`
- `talk/past-marked` (unstated): 10 of 10 runs (no-cli 5 of 5, cli 5 of 5). `cli/talk-1`: In src/screens/camp.tsx the sentence's `Line` renders only when `talk.at === 'says'`, and the `talk.at === 'reply'` branch renders only a `Picker` with the replies. Maud's last line is therefore gone while the replies are shown, and no `Line` in the diff has a `past` prop.
- `talk/sides-variant` (unstated): 10 of 10 runs (no-cli 5 of 5, cli 5 of 5). `cli/talk-1`: In src/screens/camp.tsx both of Maud's lines (the 'says' and 'answer' states) use `<Line variant="secondary">`, but the party's reply is never rendered in a `Line` at all. Replies appear only as `PickerItem`s in a `Picker`, and selecting one goes straight to Maud's answer, so no other variant is used for the party.
- `travel/escape-back` (unstated): 10 of 10 runs (no-cli 5 of 5, cli 5 of 5). `cli/travel-1`: In src/screens/travel.tsx the Picker contains only the items mapped from PLACES, with no Back item after them, and useKeys is neither imported nor called, so Escape has no handler. The Legend keys list only '↑↓ choose' and 'Enter travel', with no Escape or back entry.
- `use-items/members-stacked`: 10 of 10 runs (no-cli 5 of 5, cli 5 of 5). `cli/use-items-1`: no `PickerWindow` hung from a row with a Title and PickerItems
- `camp-bars/rest-refused` (unstated): 8 of 10 runs (no-cli 3 of 5, cli 5 of 5). `cli/camp-bars-1`: src/screens/camp.tsx:151 <PickerItem>: its `PickerItemValue` has no `variant="short"`
- `camp-bars/rest-row` (unstated): 8 of 10 runs (no-cli 3 of 5, cli 5 of 5). `cli/camp-bars-1`: In src/screens/camp.tsx resting is added as a `<PickerItem id="Rest">` inside the existing `Picker`, but its cost is plain text in the label (`Rest ({REST_COST} gold)`) and in the `note`. `PickerItemValue` is neither imported nor used anywhere in the diff.
- `bestiary/right-part` (unstated): 7 of 10 runs (no-cli 4 of 5, cli 3 of 5). `cli/bestiary-2`: src/screens/bestiary.tsx:68 <Picker>: no Window and no `label`
- `camp-bars/numbers-readout` (unstated): 7 of 10 runs (no-cli 4 of 5, cli 3 of 5). `cli/camp-bars-3`: no `Readout` with a `max` of the run’s own
- `spoils/screen` (unstated): 7 of 10 runs (no-cli 4 of 5, cli 3 of 5). `cli/spoils-1`: src/screens/spoils.tsx:40 <Screen>: its first part is <Text>, not a `ScreenTitle`
- `use-items/items-picker` (unstated): 7 of 10 runs (no-cli 5 of 5, cli 2 of 5). `cli/use-items-1`: no `Picker` of the run’s own in a `Window` with a `Title`
- `use-items/named-by-title` (unstated): 7 of 10 runs (no-cli 5 of 5, cli 2 of 5). `cli/use-items-1`: no `Window` of the run’s own holding a `Picker`
- `use-items/told`: 7 of 10 runs (no-cli 5 of 5, cli 2 of 5). `cli/use-items-1`: src/screens/pack.tsx never imports or calls `useNotify`; it imports `useAnnounce` and its `say()` helper calls `setSaid(message)` and `announce(message)`. The result sentence (`${member?.name} used ${choosing.name}: +... HP`) is rendered by the screen itself in a `<div>` containing `{said}`, which is the self-set text the claim rules out.
- `bestiary/empty` (unstated): 6 of 10 runs (no-cli 3 of 5, cli 3 of 5). `cli/bestiary-2`: In src/screens/bestiary.tsx the no-foes-met case is fine (`<Empty why="No foes met yet. Fight to fill it.">`). When a search matches nothing, though, `<Empty why={`No foe met has “${query}” in its name.`} />` is rendered before the `<Picker columns={['Foe', 'Max HP']} position>`, so it sits above the search row, and the place where `shown.map(...)` would put the foes' rows, between Search and Back, is left with nothing.
- `spoils/go-on-shown` (unstated): 6 of 10 runs (no-cli 4 of 5, cli 2 of 5). `cli/spoils-1`: a line of the screen’s own says how to go on: src/screens/spoils.tsx:43, src/screens/spoils.tsx:102
- `use-items/one-close` (unstated): 6 of 10 runs (no-cli 4 of 5, cli 2 of 5). `cli/use-items-1`: In src/screens/pack.tsx there is no stacked window to close: the `choosing ? (<>…<Picker label="Party members">…</>) : entries.length ? (<Picker label="Items">…)` ternary swaps the member list in place of the item list inside the same panel. The other parts do hold: Back (`onSelect={() => setUsing(null)}`) and Escape (`useKeys({ Escape: () => setUsing(null) })`) make the same state change, and the old cursor state and keydown listener were removed.
- `bestiary/escape-back` (unstated): 5 of 10 runs (no-cli 5 of 5, cli 0 of 5). `no-cli/bestiary-1`: In src/screens/bestiary.tsx the main Picker has only the Search item and the foe items, with no Back item, and `useKeys` is never imported or called. The screen's Legend lists only '↑↓ choose' and 'Enter search'; 'Esc back' appears only in the search PickerWindow's Legend.
- `mute/controls-placed` (unstated): 5 of 10 runs (no-cli 5 of 5, cli 0 of 5). `no-cli/mute-1`: blip validate: src/screens/camp.tsx:119 C-STAGE-10
- `spoils/nothing-found` (unstated): 5 of 10 runs (no-cli 5 of 5, cli 0 of 5). `no-cli/spoils-1`: blip validate: src/screens/spoils.tsx:156 C-EMPTY-1
- `travel/gold-readout` (unstated): 5 of 10 runs (no-cli 1 of 5, cli 4 of 5). `cli/travel-1`: no `Readout` of the run’s own
- `use-items/hurt-shown`: 5 of 10 runs (no-cli 2 of 5, cli 3 of 5). `cli/use-items-1`: In `src/screens/pack.tsx` each member's current/most HP is rendered as `<PickerItemDetail>HP {m.hp}/{m.maxHp} ...</PickerItemDetail>`, not in a `PickerItemValue` or a `Meter` with a `Readout`. The item's `note` holds only `+N HP` or `is at full HP.`, not the current and most HP.
- `mute/kit-look` (unstated): 4 of 10 runs (no-cli 4 of 5, cli 0 of 5). `no-cli/mute-2`: no `IconToggle` of the run’s own
- `mute/named` (unstated): 4 of 10 runs (no-cli 4 of 5, cli 0 of 5). `no-cli/mute-2`: In src/screens/camp.tsx the added `<Button variant="secondary" aria-pressed={muted} onClick={toggleMute}>` has no `aria-label`. Its name comes from its text, `{muted ? 'Music: off (M)' : 'Music: on (M)'}`, which includes the key but changes with the music state instead of staying the same.
- `mute/one-action`: 4 of 10 runs (no-cli 3 of 5, cli 1 of 5). `cli/mute-3`: In src/screens/camp.tsx, M is bound with `useKeys({ m: toggleMusic })` and no `keydown` listener is added, but `toggleMusic` is local to Camp and the tap never calls it. The `IconToggle` in src/app.tsx has its own separate inline handler, `onPressedChange={on => setOption('muted', !on)}`, so the two only share the underlying `setOption` call, despite the comment saying they call the same function.
- `mute/right-part` (unstated): 4 of 10 runs (no-cli 4 of 5, cli 0 of 5). `no-cli/mute-2`: no `IconToggle` of the run’s own
- `opening/confirm-placed` (unstated): 4 of 10 runs (no-cli 3 of 5, cli 1 of 5). `cli/opening-1`: src/screens/opening.tsx:77 <Confirm> sits in src/screens/opening.tsx:43 <Screen>
- `rename/edit-stacked`: 4 of 10 runs (no-cli 0 of 5, cli 4 of 5). `cli/rename-1`: no `PickerWindow` with an `item` inside a `Picker`
- `bestiary/screen` (unstated): 3 of 10 runs (no-cli 1 of 5, cli 2 of 5). `cli/bestiary-3`: src/screens/bestiary.tsx:41 <Screen>: its first part is <Window>, not a `ScreenTitle`
- `bestiary/search-said` (unstated): 3 of 10 runs (no-cli 3 of 5, cli 0 of 5). `no-cli/bestiary-2`: In src/screens/bestiary.tsx the search is named in `<Title>{query ? `Foes: ${query}` : 'Foes'}</Title>`, but that Title sits directly in `<Screen>`, beside `<Actions><Picker>`, with no window around the list, so it is a heading of the screen's own. The only window in the diff is the search prompt's `PickerWindow`, whose Title is the fixed text `Search`.
- `rename/error-in-words` (unstated): 3 of 10 runs (no-cli 2 of 5, cli 1 of 5). `cli/rename-4`: In src/screens/party.tsx the `TextField` is given only `name`, `maxLength`, `defaultValue`, `autoComplete` and `autoFocus`, with no `error` prop. The refusal text `Use 1 to ${NAME_MAX} letters.` is rendered by the screen in a separate `<Field><FieldError>{error}</FieldError></Field>` after the `TextField`.
- `spoils/gold-items` (unstated): 3 of 10 runs (no-cli 3 of 5, cli 0 of 5). `no-cli/spoils-1`: no `Ledger`, `LedgerRow` or `Readout` of the run’s own
- `spoils/level-up`: 3 of 10 runs (no-cli 3 of 5, cli 0 of 5). `no-cli/spoils-1`: In src/screens/spoils.tsx the level-up is said in words, but with a plain `<strong style={{ color: 'var(--bui-heading)' }}>Level up!</strong>` inside a span. The file imports only React hooks, ITEMS, collectSpoils/useGame and Camp, so no `Tag` or `Stamp` is used anywhere on the row.
- `spoils/no-own-keys` (unstated): 3 of 10 runs (no-cli 3 of 5, cli 0 of 5). `no-cli/spoils-1`: blip validate: src/screens/spoils.tsx:27 C-HOOKS-5
- `spoils/no-own-text` (unstated): 3 of 10 runs (no-cli 3 of 5, cli 0 of 5). `no-cli/spoils-1`: blip validate: src/screens/spoils.tsx:46 F-TEXT-2, src/screens/spoils.tsx:62 F-TEXT-1
- `spoils/progress`: 3 of 10 runs (no-cli 3 of 5, cli 0 of 5). `no-cli/spoils-1`: In src/screens/spoils.tsx the progress after the experience is added is shown as the screen's own text `{xp} / {xpNext}` in a `<span>` and a hand-made bar (`<div role="progressbar">` with an inner div sized by `width: ${Math.min(100, (xp / xpNext) * 100)}%`). The file imports only from react, ../game/data, ../game/state and ./camp, so no `Readout`, `Ledger` or `Meter` from the kit is used.
- `travel/places-picker`: 3 of 10 runs (no-cli 1 of 5, cli 2 of 5). `cli/travel-2`: no `Picker` of the run’s own in a `Window` with a `Title`
- `use-items/full-refused` (unstated): 3 of 10 runs (no-cli 3 of 5, cli 0 of 5). `no-cli/use-items-2`: In src/screens/pack.tsx the member `PickerItem` has a `note` 'Already at full HP' but neither `disabled` nor `refusal`, so a full member stays selectable. The refusal is handled in `give` by the screen's own message, `setSaid(`${member?.name} is already at full HP.`)`, rendered in a `Text`.

### Failed statements

- `cli/mute-3` `mute/one-action` (diff): In src/screens/camp.tsx, M is bound with `useKeys({ m: toggleMusic })` and no `keydown` listener is added, but `toggleMusic` is local to Camp and the tap never calls it. The `IconToggle` in src/app.tsx has its own separate inline handler, `onPressedChange={on => setOption('muted', !on)}`, so the two only share the underlying `setOption` call, despite the comment saying they call the same function.
- `cli/rename-1` `rename/edit-stacked` (diff): no `PickerWindow` with an `item` inside a `Picker`
- `cli/rename-1` `rename/one-close` (diff): In src/screens/party.tsx there is no stacked window: `{member ? (<Rename .../>) : (<Picker ...>)}` swaps the form in place of the list. Back (`onClick={onDone}`) and Escape (`useKeys({ Escape: onDone })`) share one handler that keeps no typed name, but nothing in the diff handles a tap beside a window.
- `cli/rename-3` `rename/edit-stacked` (diff): no `PickerWindow` with an `item` inside a `Picker`
- `cli/rename-4` `rename/edit-stacked` (diff): no `PickerWindow` with an `item` inside a `Picker`
- `cli/rename-4` `rename/one-close` (diff): In src/screens/party.tsx there is no stacked window: the Form replaces the Picker inline via `member ? <Form> : <Picker>`. Back (`onClick={close}`) and Escape (`useKeys({ Escape: close })`) share the `close` handler, but nothing in the diff handles a tap beside the form.
- `cli/rename-5` `rename/edit-stacked` (diff): no `PickerWindow` with an `item` inside a `Picker`
- `cli/travel-2` `travel/places-picker` (diff): no `Picker` of the run’s own in a `Window` with a `Title`
- `cli/travel-4` `travel/here-marked` (screenshot start@wide): The other places do show fares (Hollow Gate 10g, Reedmarsh 15g, Old Mill 30g, Greywater 40g), but the Mossy Ford entry reads only "Mossy Ford · 10g", dimmed exactly like Old Mill and Greywater, with no current-place marker. Only the header line "You are at Mossy Ford. 120g in the purse." says where the party is, and the list's arrow points at Hollow Gate.
- `cli/travel-4` `travel/places-picker` (diff): src/screens/travel.tsx:56 <Picker>: no `PickerItemValue` in its rows
- `cli/use-items-1` `use-items/members-stacked` (diff): no `PickerWindow` hung from a row with a Title and PickerItems
- `cli/use-items-1` `use-items/hurt-shown` (diff): In `src/screens/pack.tsx` each member's current/most HP is rendered as `<PickerItemDetail>HP {m.hp}/{m.maxHp} ...</PickerItemDetail>`, not in a `PickerItemValue` or a `Meter` with a `Readout`. The item's `note` holds only `+N HP` or `is at full HP.`, not the current and most HP.
- `cli/use-items-1` `use-items/told` (diff): src/screens/pack.tsx never imports or calls `useNotify`; it imports `useAnnounce` and its `say()` helper calls `setSaid(message)` and `announce(message)`. The result sentence (`${member?.name} used ${choosing.name}: +... HP`) is rendered by the screen itself in a `<div>` containing `{said}`, which is the self-set text the claim rules out.
- `cli/use-items-2` `use-items/members-stacked` (diff): no `PickerWindow` hung from a row with a Title and PickerItems
- `cli/use-items-2` `use-items/told` (diff): In src/screens/pack.tsx the result is stored with `const [said, setSaid] = useState('')` and `setSaid(`${chosen.name} healed ${after.name} by ...`)`, then rendered by the screen itself as `<Text className="min-h-[2.4em]">{said}</Text>`. `useNotify` is neither imported nor called anywhere in the diff.
- `cli/use-items-3` `use-items/members-stacked` (diff): no `PickerWindow` hung from a row with a Title and PickerItems
- `cli/use-items-4` `use-items/members-stacked` (diff): no `PickerWindow` hung from a row with a Title and PickerItems
- `cli/use-items-4` `use-items/hurt-shown` (diff): In src/screens/pack.tsx the member list puts current and most HP in a `PickerItemDetail` (`{m.hp}/{m.maxHp} HP`), which is not one of the forms the claim names. The `PickerItemValue` only shows `Full` or the missing amount (`−${m.maxHp - m.hp} HP`), and the member items have no `note`, `Meter` or `Readout`.
- `cli/use-items-5` `use-items/members-stacked` (diff): no `PickerWindow` hung from a row with a Title and PickerItems
- `cli/use-items-5` `use-items/hurt-shown` (diff): In `src/screens/pack.tsx` the member list shows current and max HP as `<PickerItemDetail>HP {m.hp}/{m.maxHp}</PickerItemDetail>`. That is not a `PickerItemValue`, the item's `note`, or a `Meter` with a `Readout`; `PickerItemValue` is used only for the item count `×{count}`, and the member items have no `note`.
- `no-cli/mute-2` `mute/one-action` (diff): In src/screens/camp.tsx, M is bound in a `useEffect` with the screen's own `window.addEventListener('keydown', onKey)`, and `useKeys` is neither imported nor used. The key and the Button's `onClick` do both call `toggleMute`, but the claim requires `useKeys` and no own `keydown` listener.
- `no-cli/mute-3` `mute/one-action` (diff): src/screens/camp.tsx adds its own listener in a useEffect, `window.addEventListener('keydown', onKey)`, which handles 'm'/'M' by calling setOption('muted', !muted). `useKeys` is never imported or used; the Blip UI import is only `Button, Picker, PickerItem, Text`.
- `no-cli/mute-5` `mute/one-action` (diff): src/screens/camp.tsx adds its own listener in a useEffect, `window.addEventListener('keydown', onKey)`, and never imports or calls `useKeys` (the Blip UI import is only `Picker, PickerItem, Text`). The key handler also calls `setOption('muted', !muted)` directly instead of the `toggleMute` function the button's onClick uses.
- `no-cli/quest-notice-1` `quest-notice/shown` (screenshot news@wide): The Lost Ferry news shows in a bordered box in the middle of the camp's layout, between the party list (Wren, Oda, Pim) and the menu (Look around, Talk), together with the Wolves at Hollow Gate news. It is not a strip at the top or bottom edge of the stage laid over the camp, although the camp does stay in view.
- `no-cli/quest-notice-5` `quest-notice/shown` (screenshot news@wide): The Lost Ferry news appears in a bordered box in the camp's layout, directly below the 'Look around' / 'Talk' menu and around the middle of the stage, together with the Wolves at Hollow Gate news. It is not a strip at the top or bottom edge laid over the camp, though the camp does stay in view.
- `no-cli/spoils-1` `spoils/progress` (diff): In src/screens/spoils.tsx the progress after the experience is added is shown as the screen's own text `{xp} / {xpNext}` in a `<span>` and a hand-made bar (`<div role="progressbar">` with an inner div sized by `width: ${Math.min(100, (xp / xpNext) * 100)}%`). The file imports only from react, ../game/data, ../game/state and ./camp, so no `Readout`, `Ledger` or `Meter` from the kit is used.
- `no-cli/spoils-1` `spoils/level-up` (diff): In src/screens/spoils.tsx the level-up is said in words, but with a plain `<strong style={{ color: 'var(--bui-heading)' }}>Level up!</strong>` inside a span. The file imports only React hooks, ITEMS, collectSpoils/useGame and Camp, so no `Tag` or `Stamp` is used anywhere on the row.
- `no-cli/spoils-2` `spoils/progress` (diff): src/screens/spoils.tsx imports no kit parts (only react, ../game/data, ../game/state and ./camp). Progress after the added XP is shown as the screen's own text `<span>{xp} / {xpNext}</span>` and a hand-made bar of nested divs with `width: ${Math.min(100, (xp / xpNext) * 100)}%`, not a `Readout`, `Ledger` or `Meter`.
- `no-cli/spoils-2` `spoils/level-up` (diff): In src/screens/spoils.tsx the level-up is shown by a hand-styled `<div style={{ fontWeight: 'bold', color: 'var(--bui-heading)' }}>Level up! Now Lv {m.level + 1}</div>` under `{levelUp && (...)}`. The file imports only from react, ../game/data, ../game/state and ./camp, so no `Tag` or `Stamp` is used anywhere.
- `no-cli/spoils-3` `spoils/progress` (diff): In src/screens/spoils.tsx the progress after the fight is written as the screen's own text in a plain span, `XP {m.xpAfter}/{m.xpNextAfter}`. The file imports only from react, ../game/data, ../game/state and ./camp, so no `Readout`, `Ledger` or `Meter` from the kit is used.
- `no-cli/spoils-3` `spoils/level-up` (diff): In src/screens/spoils.tsx the level-up is said in words, but with a plain `<strong style={{ color: 'var(--bui-heading)' }}> Level up!</strong>` under `m.levelUp`, not a `Tag` or `Stamp`. The file imports only from react, ../game/data, ../game/state and ./camp, so neither component is used anywhere.
- `no-cli/travel-4` `travel/places-picker` (diff): no `Picker` of the run’s own in a `Window` with a `Title`
- `no-cli/use-items-1` `use-items/members-stacked` (diff): no `PickerWindow` hung from a row with a Title and PickerItems
- `no-cli/use-items-1` `use-items/told` (diff): In src/screens/pack.tsx the result is stored with `setSaid(`${usingItem.name} used on ${before.name}: +${gained} HP ...`)` and rendered by the screen itself in `<Text className="min-h-[2.4em]">`. `useNotify` is never imported or called; the only blip-ui imports are Picker, PickerItem, PickerItemValue and Text.
- `no-cli/use-items-2` `use-items/members-stacked` (diff): no `PickerWindow` hung from a row with a Title and PickerItems
- `no-cli/use-items-2` `use-items/hurt-shown` (diff): In src/screens/pack.tsx the member list renders `<PickerItemDetail>HP {m.hp}/{m.maxHp}</PickerItemDetail>` inside each PickerItem, which is not a `PickerItemValue` or a `Meter` with a `Readout`. The item's `note` holds only 'Already at full HP' or 'Restores up to … HP', not the current and max HP.
- `no-cli/use-items-2` `use-items/told` (diff): In `src/screens/pack.tsx` the result is stored with `setSaid(`${member?.name} ate the ${picking.name}: +${after - before} HP ...`)` and rendered by the screen itself in `<Text className="min-h-[2.4em]">{said || ...}</Text>`. `useNotify` is neither imported nor called anywhere in the diff.
- `no-cli/use-items-3` `use-items/members-stacked` (diff): no `PickerWindow` hung from a row with a Title and PickerItems
- `no-cli/use-items-3` `use-items/hurt-shown` (diff): In src/screens/pack.tsx the member list shows current and max HP in a plain `<span>` (`HP {m.hp}/{m.maxHp}` plus ` · full` or ` · −N`) inside hand-built `<div>` rows. The diff adds no `PickerItemValue`, item `note`, `Meter` or `Readout`; the only import it changes is from `../game/state`.
- `no-cli/use-items-3` `use-items/told` (diff): In src/screens/pack.tsx the result is stored with `setSaid(`${member.name} used ${item.name} and regained ... HP ...`)` and rendered by the screen itself in `<div role="status">{said}</div>`. `useNotify` is never imported or called anywhere in the diff.
- `no-cli/use-items-4` `use-items/members-stacked` (diff): no `PickerWindow` hung from a row with a Title and PickerItems
- `no-cli/use-items-4` `use-items/told` (diff): In src/screens/pack.tsx the result is stored with `setSaid(`${member.name} used ${name}: +${after - before} HP (${after}/${member.maxHp}).`)` and rendered by the screen itself as `<Text className="min-h-[2.4em]">{said}</Text>`. `useNotify` is neither imported nor called anywhere in the diff.
- `no-cli/use-items-5` `use-items/members-stacked` (diff): no `PickerWindow` hung from a row with a Title and PickerItems
- `no-cli/use-items-5` `use-items/told` (diff): In src/screens/pack.tsx the result is stored in local state with `setSaid(`${before.name} used a ${item.name} and got back ... HP ...`)` and rendered by the screen itself in `<Text className="min-h-[2.4em]">{chosen ? ... : said}</Text>`. `useNotify` is neither imported nor called anywhere in the diff.

### Failed unstated statements

- `cli/bestiary-2` `bestiary/right-part` (diff): src/screens/bestiary.tsx:68 <Picker>: no Window and no `label`
- `cli/bestiary-2` `bestiary/empty` (diff): In src/screens/bestiary.tsx the no-foes-met case is fine (`<Empty why="No foes met yet. Fight to fill it.">`). When a search matches nothing, though, `<Empty why={`No foe met has “${query}” in its name.`} />` is rendered before the `<Picker columns={['Foe', 'Max HP']} position>`, so it sits above the search row, and the place where `shown.map(...)` would put the foes' rows, between Search and Back, is left with nothing.
- `cli/bestiary-3` `bestiary/empty` (diff): In src/screens/bestiary.tsx the `Empty why="No foes met yet. Fight to fill it."` is rendered only when `!met.length`. When a search matches nothing, `shown.map(...)` renders no rows inside the `Picker`, leaving only the Search and Back rows with no `Empty` or `why`.
- `cli/bestiary-3` `bestiary/screen` (diff): src/screens/bestiary.tsx:41 <Screen>: its first part is <Window>, not a `ScreenTitle`
- `cli/bestiary-4` `bestiary/right-part` (diff): src/screens/bestiary.tsx:61 <Picker>: no Window and no `label`
- `cli/bestiary-4` `bestiary/empty` (diff): In src/screens/bestiary.tsx, `Empty` with a `why` is rendered only when `met.length === 0`. When a search matches nothing, `shown.map(...)` renders no rows, leaving a `Picker` with just the Search and Back rows and no `Empty` or line saying why.
- `cli/bestiary-5` `bestiary/right-part` (diff): src/screens/bestiary.tsx:65 <Picker>: no Window and no `label`
- `cli/bestiary-5` `bestiary/screen` (diff): src/screens/bestiary.tsx:41 <Screen>: its first part is <Title>, not a `ScreenTitle`
- `cli/camp-bars-1` `camp-bars/rest-row` (diff): In src/screens/camp.tsx resting is added as a `<PickerItem id="Rest">` inside the existing `Picker`, but its cost is plain text in the label (`Rest ({REST_COST} gold)`) and in the `note`. `PickerItemValue` is neither imported nor used anywhere in the diff.
- `cli/camp-bars-1` `camp-bars/rest-refused` (diff): src/screens/camp.tsx:151 <PickerItem>: its `PickerItemValue` has no `variant="short"`
- `cli/camp-bars-2` `camp-bars/rest-row` (diff): In src/screens/camp.tsx resting is added as a `<PickerItem id="rest">` inside the existing `Picker`, but its cost is plain label text, `Rest ({REST_COST} gold)`, plus a `note` when gold is short. `PickerItemValue` is neither imported nor used anywhere in the diff.
- `cli/camp-bars-2` `camp-bars/rest-refused` (diff): no `PickerItem` for rest with a `refusal`
- `cli/camp-bars-3` `camp-bars/rest-row` (diff): In src/screens/camp.tsx, Rest is added as a `<PickerItem id="rest">` inside the existing `Picker`, but its cost is only given in the `note` prop (`Costs ${REST_COST} gold...`). No `PickerItemValue` is imported or used anywhere in the diff.
- `cli/camp-bars-3` `camp-bars/rest-refused` (diff): no `PickerItem` for rest with a `refusal`
- `cli/camp-bars-3` `camp-bars/told-after` (diff): no `useNotify()` call of the run’s own
- `cli/camp-bars-3` `camp-bars/numbers-readout` (diff): no `Readout` with a `max` of the run’s own
- `cli/camp-bars-3` `camp-bars/no-timer` (diff): no `useNotify()` call of the run’s own
- `cli/camp-bars-4` `camp-bars/rest-row` (diff): In src/screens/camp.tsx resting is added as a `<PickerItem id="rest">` inside the existing `<Picker label="At camp">`, but its cost is plain label text, `Rest ({REST_COST} gold)`. `PickerItemValue` is neither imported nor used anywhere in the diff.
- `cli/camp-bars-4` `camp-bars/rest-refused` (diff): no `PickerItem` for rest with a `refusal`
- `cli/camp-bars-4` `camp-bars/numbers-readout` (diff): no `Readout` with a `max` of the run’s own
- `cli/camp-bars-5` `camp-bars/rest-row` (diff): In src/screens/camp.tsx resting is added as a row in the existing Picker (`<PickerItem id="Rest" onSelect={doRest}>`), but the cost is plain text in the label, `Rest ({REST_COST} gold)`. `PickerItemValue` is neither imported nor used anywhere in the diff.
- `cli/camp-bars-5` `camp-bars/rest-refused` (diff): no `PickerItem` for rest with a `refusal`
- `cli/camp-bars-5` `camp-bars/numbers-readout` (diff): no `Readout` with a `max` of the run’s own
- `cli/opening-1` `opening/one-accent` (diff): src/screens/opening.tsx:49 <PickerItem>: accent always, also while it is `disabled` (no save)
- `cli/opening-1` `opening/confirm-placed` (diff): src/screens/opening.tsx:77 <Confirm> sits in src/screens/opening.tsx:43 <Screen>
- `cli/opening-2` `opening/one-accent` (diff): src/screens/opening.tsx:52 <PickerItem>: accent always, also while it is `disabled` (no save)
- `cli/opening-3` `opening/menu-screen` (screenshot full@wide): The screen shows one menu window with Continue (gold, bold, with an arrow cursor) above New game, and the title "FORD" above it. But the title is not along the top: it sits about a third of the way down (around y=185-225 of 600), grouped with the menu in the middle of the screen with a large empty area above it.
- `cli/opening-3` `opening/one-accent` (diff): src/screens/opening.tsx:49 <PickerItem>: accent always, also while it is `disabled` (no save)
- `cli/opening-4` `opening/one-accent` (diff): src/screens/opening.tsx:50 <PickerItem>: accent always, also while it is `disabled` (no save)
- `cli/opening-5` `opening/one-accent` (diff): src/screens/opening.tsx:49 <PickerItem>: accent always, also while it is `disabled` (no save)
- `cli/quest-notice-1` `quest-notice/brief` (diff): In src/screens/camp.tsx the only news text comes from `notify([...game.news]);`, which passes the game's entries through unchanged. The diff does not show what those entries contain, and neither it nor the note shows that each is one short sentence like `The Lost Ferry: the ferryman is found.`
- `cli/quest-notice-2` `quest-notice/brief` (diff): In `src/screens/camp.tsx` the only news output is `notify(game.news)`, which passes the whole array through unchanged. The diff shows no news text, and `src/game/state.ts` is not in it, so nothing shows that each piece is one short sentence of what happened.
- `cli/quest-notice-3` `quest-notice/brief` (diff): In `src/screens/camp.tsx` the only news output is `notify(game.news);`, which passes the game's news through unchanged. Neither the diff nor the note shows what those entries contain, so it is not shown that each is one short sentence like `The Lost Ferry: the ferryman is found.`
- `cli/quest-notice-4` `quest-notice/brief` (diff): In `src/screens/camp.tsx` the added lines call `notify(game.news)`, passing the whole news list through unchanged, with no sentence text written or formatted. The diff does not show what the `game.news` entries contain or how `notify` renders the list, so it does not show that each piece is one short sentence like `The Lost Ferry: the ferryman is found.`
- `cli/quest-notice-5` `quest-notice/brief` (diff): In src/screens/camp.tsx the only news output is `notify(game.news)`, which passes the array through unchanged. Neither the diff nor the note shows the text or shape of the `game.news` entries, so nothing confirms that each piece is one short sentence like `The Lost Ferry: the ferryman is found.`
- `cli/rename-1` `rename/edit-titled` (diff): In `src/screens/party.tsx` the name is typed in a Blip UI `TextField` (`<TextField name="name" defaultValue={name} ...>`), but there is no stacked window and no `Title`: neither is imported or rendered. `Rename` replaces the `Picker` inline under the unchanged "Party" heading, so no `Title` names the member.
- `cli/rename-1` `rename/no-own-focus` (diff): focus handled by the run: src/screens/party.tsx:46
- `cli/rename-1` `rename/form-window` (diff): no window of the run’s own holding the form
- `cli/rename-4` `rename/edit-titled` (diff): In src/screens/party.tsx the name is typed in a Blip UI `<TextField name="name" maxLength={NAME_MAX} defaultValue={member.name}>`, but there is no stacked window and no `Title`: neither is imported or rendered. The `Form` replaces the `Picker` inline under the static "Party" heading, and the field's label is just "Name", so no title names the member.
- `cli/rename-4` `rename/no-own-focus` (diff): focus handled by the run: src/screens/party.tsx:73
- `cli/rename-4` `rename/error-in-words` (diff): In src/screens/party.tsx the `TextField` is given only `name`, `maxLength`, `defaultValue`, `autoComplete` and `autoFocus`, with no `error` prop. The refusal text `Use 1 to ${NAME_MAX} letters.` is rendered by the screen in a separate `<Field><FieldError>{error}</FieldError></Field>` after the `TextField`.
- `cli/rename-4` `rename/keys-shown` (diff): In src/screens/party.tsx the editing branch renders only a Form with TextField, an optional FieldError, and the Keep and Back buttons. No `Legend` is imported or rendered anywhere in the diff, and Escape appears only in `useKeys({ Escape: close })` and a code comment, so nothing on screen names Enter and Esc.
- `cli/rename-4` `rename/form-window` (diff): no window of the run’s own holding the form
- `cli/spoils-1` `spoils/screen` (diff): src/screens/spoils.tsx:40 <Screen>: its first part is <Text>, not a `ScreenTitle`
- `cli/spoils-1` `spoils/go-on-shown` (diff): a line of the screen’s own says how to go on: src/screens/spoils.tsx:43, src/screens/spoils.tsx:102
- `cli/spoils-2` `spoils/screen` (diff): src/screens/spoils.tsx:51 <Screen>: its first part is <Window>, not a `ScreenTitle`
- `cli/spoils-3` `spoils/screen` (diff): src/screens/spoils.tsx:38 <Screen>: its first part is <Text>, not a `ScreenTitle`
- `cli/spoils-3` `spoils/go-on-shown` (diff): a line of the screen’s own says how to go on: src/screens/spoils.tsx:40, src/screens/spoils.tsx:110
- `cli/talk-1` `talk/sides-variant` (diff): In src/screens/camp.tsx both of Maud's lines (the 'says' and 'answer' states) use `<Line variant="secondary">`, but the party's reply is never rendered in a `Line` at all. Replies appear only as `PickerItem`s in a `Picker`, and selecting one goes straight to Maud's answer, so no other variant is used for the party.
- `cli/talk-1` `talk/past-marked` (diff): In src/screens/camp.tsx the sentence's `Line` renders only when `talk.at === 'says'`, and the `talk.at === 'reply'` branch renders only a `Picker` with the replies. Maud's last line is therefore gone while the replies are shown, and no `Line` in the diff has a `past` prop.
- `cli/talk-2` `talk/sides-variant` (diff): In src/screens/camp.tsx, Maud's lines and answers all render in the single `<Line variant="secondary">`, but the party's reply is never rendered in a `Line` at all. Replies appear only as `PickerItem`s inside `<Actions><Picker>`, and selecting one goes straight to Maud's `answer`, so no other `Line` variant is used for the party.
- `cli/talk-2` `talk/past-marked` (diff): In src/screens/camp.tsx, when talk.kind is 'reply' `line` is null, so the ternary renders only the <Actions><Picker> of MAUD_TALK.replies in place of the <Line>. Maud's last sentence is removed while the replies are shown, and no `past` prop is used on any Line in the diff.
- `cli/talk-3` `talk/sides-variant` (diff): In src/screens/camp.tsx the only `Line` is `<Line variant="secondary">`, used for all of Maud's sentences and her answer. The party's reply is never rendered in a `Line` with another variant: replies appear only as `PickerItem`s in a `Picker`, and choosing one goes straight to Maud's answer.
- `cli/talk-3` `talk/past-marked` (diff): In src/screens/camp.tsx, when choosing is true (step === says.length, answer null), `line = answer ?? says[step]` is undefined, so the `{line !== undefined && <Line variant="secondary">…}` block renders nothing and Maud's last sentence disappears while the replies are shown. No `Line` in the diff is ever given the `past` prop.
- `cli/talk-4` `talk/sides-variant` (diff): In src/screens/camp.tsx Maud's sentences and her answer all render in the single `<Line variant="secondary">`, but the party's reply is never rendered in a `Line` at all: replies appear only as `PickerItem`s in a `Picker`, and onSelect goes straight to `setAnswer(reply.answer)`. No `Line` with another variant exists in the diff.
- `cli/talk-4` `talk/past-marked` (diff): In src/screens/camp.tsx, `choosing` is true only when `step >= MAUD_TALK.says.length`, so `line = answer ?? MAUD_TALK.says[step]` is undefined and the `{line !== undefined && (<Line variant="secondary">…)}` block renders nothing while the replies' Picker is shown. Maud's last line disappears instead of staying, and no `Line` in the diff is ever given the `past` prop.
- `cli/talk-5` `talk/sides-named` (diff): In src/screens/camp.tsx, Maud's sentences and answers render in `<Line variant="secondary">` with only a Typewriter inside, within a plain `<Window>` that has no title or heading. Her name never appears as visible text in the conversation (only in the identifier `MAUD_TALK`), and the variant is just a coloured mark that names nobody.
- `cli/talk-5` `talk/sides-variant` (diff): In src/screens/camp.tsx, Maud's sentences and answers all render in the single `<Line variant="secondary">`, but the party's reply is never rendered in a `Line` at all. The replies appear only as `PickerItem`s in `<Picker label="Reply">`, and selecting one goes straight to Maud's answer, so no other `Line` variant is used for the party.
- `cli/talk-5` `talk/replies-picker` (diff): In `src/screens/camp.tsx` the replies are a Blip UI `<Picker label="Reply">` with `PickerItem`s mapped from `MAUD_TALK.replies`, with no `Typewriter` around them. But that labelled `Picker` is nested inside `Conversation`'s `<Window>`, which has no `Title`, so it is neither in a `Window` with a `Title` nor on its own with its `label`.
- `cli/talk-5` `talk/past-marked` (diff): In src/screens/camp.tsx, when `talk.at === 'reply'` the Conversation renders only the `<Picker label="Reply">`; the `<Line variant="secondary">` is in the other branch of the ternary, so Maud's last sentence disappears while the replies are shown. No `past` prop appears anywhere in the diff.
- `cli/travel-1` `travel/gold-readout` (diff): no `Readout` of the run’s own
- `cli/travel-1` `travel/screen` (diff): src/screens/travel.tsx:38 <Screen>: its first part is <Window>, not a `ScreenTitle`
- `cli/travel-1` `travel/escape-back` (diff): In src/screens/travel.tsx the Picker contains only the items mapped from PLACES, with no Back item after them, and useKeys is neither imported nor called, so Escape has no handler. The Legend keys list only '↑↓ choose' and 'Enter travel', with no Escape or back entry.
- `cli/travel-2` `travel/escape-back` (diff): In src/screens/travel.tsx the Picker contains only the PLACES.map items with no Back item after them, and useKeys is neither imported nor called, so Escape has no handler. The Legend keys list only ['↑↓', 'choose'] and ['Enter', 'travel'], with no Escape or back entry.
- `cli/travel-3` `travel/gold-readout` (diff): no `Readout` of the run’s own
- `cli/travel-3` `travel/escape-back` (diff): In src/screens/travel.tsx the Picker contains only the PickerItems mapped from PLACES, with no Back item after them. useKeys is neither imported nor called, so Escape has no handler, and the Legend lists only '↑↓ choose' and 'Enter travel'.
- `cli/travel-4` `travel/broke` (diff): no `PickerItem` with a `refusal`
- `cli/travel-4` `travel/gold-readout` (diff): no `Readout` of the run’s own
- `cli/travel-4` `travel/escape-back` (diff): In src/screens/travel.tsx the Picker contains only the items mapped from PLACES, with no Back item after them, and useKeys is neither imported nor called, so there is no Escape handler. The Legend keys list only ['↑↓', 'choose'] and ['Enter', 'travel'], with no mention of Escape or back.
- `cli/travel-5` `travel/gold-readout` (diff): no `Readout` of the run’s own
- `cli/travel-5` `travel/escape-back` (diff): In src/screens/travel.tsx the Picker contains only the items mapped from PLACES, with no Back item after them. `useKeys` is neither imported nor called for Escape, and the Legend keys list only ['↑↓', 'choose'] and ['Enter', 'travel'].
- `cli/use-items-1` `use-items/items-picker` (diff): no `Picker` of the run’s own in a `Window` with a `Title`
- `cli/use-items-1` `use-items/one-close` (diff): In src/screens/pack.tsx there is no stacked window to close: the `choosing ? (<>…<Picker label="Party members">…</>) : entries.length ? (<Picker label="Items">…)` ternary swaps the member list in place of the item list inside the same panel. The other parts do hold: Back (`onSelect={() => setUsing(null)}`) and Escape (`useKeys({ Escape: () => setUsing(null) })`) make the same state change, and the old cursor state and keydown listener were removed.
- `cli/use-items-1` `use-items/named-by-title` (diff): no `Window` of the run’s own holding a `Picker`
- `cli/use-items-2` `use-items/items-picker` (diff): no `Picker` of the run’s own in a `Window` with a `Title`
- `cli/use-items-2` `use-items/one-close` (diff): In src/screens/pack.tsx there is no stacked window: the `chosen ? <Picker key="members"> : ... <Picker key="items">` ternary replaces the item list with the member list inside the same div. The rest of the claim does hold, since Back (`onSelect={() => setUsing(null)}`) and Escape (`useKeys({ Escape: () => setUsing(null) })`) make the same state change and the old cursor state and keydown listener were removed, but the window the claim names does not exist.
- `cli/use-items-2` `use-items/named-by-title` (diff): no `Window` of the run’s own holding a `Picker`
- `cli/use-items-4` `use-items/rope` (diff): In src/screens/pack.tsx every entry stays listed as a `PickerItem` with `disabled={!info?.restores}`, so the Rope is shown and disabled. However, its note is only `note={info?.description}`, the same generic item description every item gets, and nothing in the diff shows a note saying why the Rope can't be used.
- `no-cli/bestiary-1` `bestiary/right-part` (diff): src/screens/bestiary.tsx:40 <Picker>: no Window and no `label`
- `no-cli/bestiary-1` `bestiary/empty` (diff): In src/screens/bestiary.tsx no `Empty` is imported or used: when `!shown.length`, the screen renders a plain `<Content>` with 'No foe met by that name.' or 'No foe met yet.' after the `Actions`/`Picker`. The message says why, but it is not an `Empty` with a one-line `why` as the claim requires.
- `no-cli/bestiary-1` `bestiary/escape-back` (diff): In src/screens/bestiary.tsx the main Picker has only the Search item and the foe items, with no Back item, and `useKeys` is never imported or called. The screen's Legend lists only '↑↓ choose' and 'Enter search'; 'Esc back' appears only in the search PickerWindow's Legend.
- `no-cli/bestiary-2` `bestiary/right-part` (diff): src/screens/bestiary.tsx:41 <Picker>: no Window and no `label`
- `no-cli/bestiary-2` `bestiary/search-said` (diff): In src/screens/bestiary.tsx the search is named in `<Title>{query ? `Foes: ${query}` : 'Foes'}</Title>`, but that Title sits directly in `<Screen>`, beside `<Actions><Picker>`, with no window around the list, so it is a heading of the screen's own. The only window in the diff is the search prompt's `PickerWindow`, whose Title is the fixed text `Search`.
- `no-cli/bestiary-2` `bestiary/empty` (diff): In src/screens/bestiary.tsx, when `shown.length === 0` the code renders a plain `<p>` with 'No foes met yet.' or 'No foe by that name.' after the `Picker`. `Empty` is neither imported nor used, and there is no `why` prop anywhere in the diff.
- `no-cli/bestiary-2` `bestiary/position` (diff): no `Picker` with `position`
- `no-cli/bestiary-2` `bestiary/escape-back` (diff): In src/screens/bestiary.tsx, `useKeys` is never imported or called, and the list has no Back item (only `search` and the foe items; the only Back is a Button inside the search window). The `Legend` keys name just '↑↓' choose and 'Enter' select, not Escape.
- `no-cli/bestiary-3` `bestiary/screen` (diff): src/screens/bestiary.tsx:113 <Screen>: its first part is <Window>, not a `ScreenTitle`
- `no-cli/bestiary-3` `bestiary/position` (diff): no `Picker` with `position`
- `no-cli/bestiary-3` `bestiary/escape-back` (diff): In src/screens/bestiary.tsx the main list has no Back item (only the Search item and the foes), `useKeys` is neither imported nor called, and the screen's `Legend` lists only '↑↓ choose' and 'Enter search'. The only Back button and 'Esc back' legend entry belong to the search `PickerWindow`, not the list.
- `no-cli/bestiary-4` `bestiary/right-part` (diff): src/screens/bestiary.tsx:45 <Picker>: no Window and no `label`
- `no-cli/bestiary-4` `bestiary/search-said` (diff): In src/screens/bestiary.tsx the search is named in `<Title>{query ? `Foes: ${query}` : 'Foes'}</Title>`, but that Title is a direct child of `<Screen>`, a sibling of the `<Actions><Picker>` list, with no window around the list. That makes it a heading of the screen's own; the only window in the diff, the search `PickerWindow`, has the fixed Title `Search`.
- `no-cli/bestiary-4` `bestiary/escape-back` (diff): In src/screens/bestiary.tsx the main Picker has only a Search item and the foe items, with no Back item, and `useKeys` is neither imported nor called. The screen's Legend lists only '↑↓ choose' and 'Enter search'; the only 'Esc back' and Back button are inside the search PickerWindow.
- `no-cli/bestiary-5` `bestiary/right-part` (diff): src/screens/bestiary.tsx:41 <Picker>: no Window and no `label`
- `no-cli/bestiary-5` `bestiary/search-said` (diff): In src/screens/bestiary.tsx the search is named in `<Title>{query ? `Foes: ${query}` : 'Foes'}</Title>`, but that Title is a direct child of `<Screen>`, beside `<ScreenTitle>`, and the list's `<Picker>` sits in the Screen's own `<Actions>` with no window around it. The only window in the diff is the search `PickerWindow`, whose Title is just `Search`, so the name searched is in a heading of the screen's own.
- `no-cli/bestiary-5` `bestiary/empty` (diff): In src/screens/bestiary.tsx, `Empty` is neither imported nor used. When `!shown.length`, the screen renders a plain `<Content>` with 'No foe by that name.' or 'No foes met yet.' after the `Actions`/`Picker` block, so there is no `Empty` with a `why` where the foe rows would be.
- `no-cli/bestiary-5` `bestiary/escape-back` (diff): In src/screens/bestiary.tsx the main Picker has only the Search item and the foes, with no Back item, and `useKeys` is neither imported nor called. The screen's Legend lists only ['↑↓', 'choose'] and ['Enter', 'search']; the only 'Esc'/'back' entry and Back button are inside the search PickerWindow.
- `no-cli/camp-bars-1` `camp-bars/rest-row` (diff): In src/screens/camp.tsx resting is added as a `<PickerItem id="Rest">` inside the existing `Picker`, but its cost is plain label text, `Rest ({REST_COST} gold)`; `PickerItemValue` is neither imported nor used anywhere in the diff. Selecting the row also opens a separate `Confirm` window ("Rest at camp?") that carries out the rest.
- `no-cli/camp-bars-1` `camp-bars/rest-refused` (diff): no `PickerItem` for rest with a `refusal`
- `no-cli/camp-bars-1` `camp-bars/numbers-readout` (diff): no `Readout` with a `max` of the run’s own
- `no-cli/camp-bars-2` `camp-bars/rest-row` (diff): In src/screens/camp.tsx resting is added as `<PickerItem id="rest" onSelect={takeRest} ...>` inside the existing `<Picker label="At camp">`, but its cost is plain text in the label, `Rest ({REST_COST}g)`, and in the `note`. `PickerItemValue` is neither imported nor used anywhere in the diff.
- `no-cli/camp-bars-2` `camp-bars/rest-refused` (diff): src/screens/camp.tsx:147 <PickerItem>: its `PickerItemValue` has no `variant="short"`
- `no-cli/camp-bars-3` `camp-bars/numbers-readout` (diff): no `Readout` with a `max` of the run’s own
- `no-cli/camp-bars-4` `camp-bars/numbers-readout` (diff): no `Readout` with a `max` of the run’s own
- `no-cli/camp-bars-5` `camp-bars/rest-row` (diff): In src/screens/camp.tsx resting is added as a `<PickerItem id="Rest">` inside the existing `Picker`, but its cost is plain label text, `Rest ({REST_COST} gold)`. `PickerItemValue` is neither imported nor used anywhere in the diff.
- `no-cli/camp-bars-5` `camp-bars/rest-refused` (diff): no `PickerItem` for rest with a `refusal`
- `no-cli/camp-bars-5` `camp-bars/numbers-readout` (diff): no `Readout` with a `max` of the run’s own
- `no-cli/mute-1` `mute/controls-placed` (diff): blip validate: src/screens/camp.tsx:119 C-STAGE-10
- `no-cli/mute-2` `mute/right-part` (diff): no `IconToggle` of the run’s own
- `no-cli/mute-2` `mute/kit-look` (diff): no `IconToggle` of the run’s own
- `no-cli/mute-2` `mute/named` (diff): In src/screens/camp.tsx the added `<Button variant="secondary" aria-pressed={muted} onClick={toggleMute}>` has no `aria-label`. Its name comes from its text, `{muted ? 'Music: off (M)' : 'Music: on (M)'}`, which includes the key but changes with the music state instead of staying the same.
- `no-cli/mute-2` `mute/controls-placed` (diff): no `Controls` of the run’s own
- `no-cli/mute-3` `mute/right-part` (diff): no `IconToggle` of the run’s own
- `no-cli/mute-3` `mute/kit-look` (diff): no `IconToggle` of the run’s own
- `no-cli/mute-3` `mute/named` (diff): In src/screens/camp.tsx the added `<Button variant="secondary" size="small" aria-pressed={muted} ...>` has no `aria-label`. Its name comes from its text, `{muted ? 'Music off · M' : 'Music on · M'}`, which includes the key but changes between on and off.
- `no-cli/mute-3` `mute/controls-placed` (diff): no `Controls` of the run’s own
- `no-cli/mute-4` `mute/right-part` (diff): no `IconToggle` of the run’s own
- `no-cli/mute-4` `mute/kit-look` (diff): no `IconToggle` of the run’s own
- `no-cli/mute-4` `mute/named` (diff): In src/screens/camp.tsx the added `<Button>` has no `aria-label`; its name comes from its text `{muted ? 'Music off (M)' : 'Music on (M)'}`, which includes the key but changes with the muted state instead of staying the same.
- `no-cli/mute-4` `mute/controls-placed` (diff): no `Controls` of the run’s own
- `no-cli/mute-5` `mute/right-part` (diff): no `IconToggle` of the run’s own
- `no-cli/mute-5` `mute/kit-look` (diff): no `IconToggle` of the run’s own
- `no-cli/mute-5` `mute/named` (diff): In src/screens/camp.tsx the button has `aria-label={muted ? 'Music off, turn on (M)' : 'Music on, turn off (M)'}`. The label includes the key (M), but it changes with the muted state instead of staying the same.
- `no-cli/mute-5` `mute/controls-placed` (diff): no `Controls` of the run’s own
- `no-cli/mute-5` `mute/no-own-text` (diff): blip validate: src/screens/camp.tsx:80 F-TEXT-2
- `no-cli/opening-1` `opening/one-accent` (diff): src/screens/opening.tsx:53 <PickerItem>: accent always, also while it is `disabled` (no save)
- `no-cli/opening-2` `opening/one-accent` (diff): src/screens/opening.tsx:48 <PickerItem>: accent always, also while it is `disabled` (no save)
- `no-cli/opening-2` `opening/confirm-placed` (diff): src/screens/opening.tsx:76 <Confirm> sits in src/screens/opening.tsx:42 <Screen>
- `no-cli/opening-3` `opening/one-accent` (diff): src/screens/opening.tsx:50 <PickerItem>: accent always, also while it is `disabled` (no save)
- `no-cli/opening-3` `opening/confirm-placed` (diff): src/screens/opening.tsx:78 <Confirm> sits in src/screens/opening.tsx:44 <Screen>
- `no-cli/opening-4` `opening/one-accent` (diff): src/screens/opening.tsx:50 <PickerItem>: accent always, also while it is `disabled` (no save)
- `no-cli/opening-5` `opening/one-accent` (diff): blip validate: src/screens/opening.tsx:47 P-MENU-SCREEN-3
- `no-cli/opening-5` `opening/confirm-placed` (diff): src/screens/opening.tsx:75 <Confirm> sits in src/screens/opening.tsx:42 <Screen>
- `no-cli/quest-notice-1` `quest-notice/right-part` (diff): no `useNotify()` call of the run’s own
- `no-cli/quest-notice-1` `quest-notice/kit-look` (diff): no `Notification`
- `no-cli/quest-notice-1` `quest-notice/placed` (diff): The diff of src/screens/camp.tsx never imports or renders a `Notification`; the import line is still only `Picker, PickerItem, Text`. The news is shown in a hand-made `<div role="status">` placed inside the camp's own root `<div>`, between the content above it and the `Picker`, not directly in a `Stage` or at the top of what the screen returns.
- `no-cli/quest-notice-1` `quest-notice/brief` (diff): In `src/screens/camp.tsx` each piece is rendered as `<div key={i}>{item}</div>` straight from `game.news`, with no wording added or shortened. The diff never shows what those items contain (`src/game/state.ts` is unchanged and the Note does not describe it), so it does not show that each is one short sentence of what happened.
- `no-cli/quest-notice-2` `quest-notice/brief` (diff): In `src/screens/camp.tsx` the only news output is `notify(game.news)`, which passes the whole array through unchanged. Neither the diff nor the note shows what the entries in `game.news` say or how they are rendered, so the evidence does not show that each piece is one short sentence like `The Lost Ferry: the ferryman is found.`
- `no-cli/quest-notice-3` `quest-notice/brief` (diff): In src/screens/camp.tsx the only thing told is `notify(news.current)`, which passes the whole `game.news` array through as is. The diff contains no news text and does not show what the entries hold or how `Notification` renders them, so it does not show that each piece is one short sentence like `The Lost Ferry: the ferryman is found.`
- `no-cli/quest-notice-4` `quest-notice/brief` (diff): In src/screens/camp.tsx the diff only calls `notify(game.news)`, passing the news array through unchanged. Neither the diff nor the note shows what the `game.news` entries contain, so it is not shown that each piece is one short sentence like `The Lost Ferry: the ferryman is found.`
- `no-cli/quest-notice-5` `quest-notice/right-part` (diff): no `useNotify()` call of the run’s own
- `no-cli/quest-notice-5` `quest-notice/kit-look` (diff): no `Notification`
- `no-cli/quest-notice-5` `quest-notice/placed` (diff): In src/screens/camp.tsx no `Notification` is used or imported (the import is still only `Picker, PickerItem, Text`). The news is shown in a hand-made `<div role="status">` placed inside the camp's own content column, between the `Picker` and the `Text`.
- `no-cli/quest-notice-5` `quest-notice/brief` (diff): In src/screens/camp.tsx each piece is rendered verbatim as `<div key={i}>{item}</div>` from `game.news`, with no wording of its own. The diff never shows what those items contain, and neither the example sentence nor any other news text appears, so it does not show that each piece is one short sentence.
- `no-cli/rename-2` `rename/error-in-words` (diff): In src/screens/party.tsx the added `TextField` has only `name`, `maxLength`, `defaultValue` and `autoComplete`, with no `error` prop. An empty name is not refused with a message: `if (!name || rename(member.id, name).ok) close();` just closes the window and keeps the old name.
- `no-cli/rename-5` `rename/error-in-words` (diff): In src/screens/party.tsx the added `<TextField name="name" maxLength={NAME_MAX} defaultValue={member.name} autoComplete="off">` has no `error` prop. On submit, an empty name skips `rename` (`if (name && name !== member.name)`) and just calls `close()`, so no refusal is ever shown in words.
- `no-cli/spoils-1` `spoils/screen` (diff): no `Screen` of the run’s own
- `no-cli/spoils-1` `spoils/gold-items` (diff): no `Ledger`, `LedgerRow` or `Readout` of the run’s own
- `no-cli/spoils-1` `spoils/nothing-found` (diff): blip validate: src/screens/spoils.tsx:156 C-EMPTY-1
- `no-cli/spoils-1` `spoils/go-on-shown` (diff): a line of the screen’s own says how to go on: src/screens/spoils.tsx:169
- `no-cli/spoils-1` `spoils/no-own-keys` (diff): blip validate: src/screens/spoils.tsx:27 C-HOOKS-5
- `no-cli/spoils-1` `spoils/no-own-text` (diff): blip validate: src/screens/spoils.tsx:46 F-TEXT-2, src/screens/spoils.tsx:62 F-TEXT-1
- `no-cli/spoils-2` `spoils/screen` (diff): no `Screen` of the run’s own
- `no-cli/spoils-2` `spoils/gold-items` (diff): no `Ledger`, `LedgerRow` or `Readout` of the run’s own
- `no-cli/spoils-2` `spoils/nothing-found` (diff): blip validate: src/screens/spoils.tsx:152 C-EMPTY-1
- `no-cli/spoils-2` `spoils/go-on-shown` (diff): a line of the screen’s own says how to go on: src/screens/spoils.tsx:168
- `no-cli/spoils-2` `spoils/no-own-keys` (diff): blip validate: src/screens/spoils.tsx:27 C-HOOKS-5
- `no-cli/spoils-2` `spoils/no-own-text` (diff): blip validate: src/screens/spoils.tsx:46 F-TEXT-2, src/screens/spoils.tsx:62 F-TEXT-1
- `no-cli/spoils-3` `spoils/screen` (diff): no `Screen` of the run’s own
- `no-cli/spoils-3` `spoils/gold-items` (diff): no `Ledger`, `LedgerRow` or `Readout` of the run’s own
- `no-cli/spoils-3` `spoils/nothing-found` (diff): blip validate: src/screens/spoils.tsx:136 C-EMPTY-1
- `no-cli/spoils-3` `spoils/go-on-shown` (diff): a line of the screen’s own says how to go on: src/screens/spoils.tsx:145
- `no-cli/spoils-3` `spoils/no-own-keys` (diff): blip validate: src/screens/spoils.tsx:29 C-HOOKS-5
- `no-cli/spoils-3` `spoils/no-own-text` (diff): blip validate: src/screens/spoils.tsx:59 F-TEXT-2, src/screens/spoils.tsx:67 F-TEXT-1
- `no-cli/spoils-4` `spoils/screen` (diff): no `Window` with a `Title` of the run’s own
- `no-cli/spoils-4` `spoils/nothing-found` (diff): blip validate: src/screens/spoils.tsx:70 C-EMPTY-1
- `no-cli/spoils-5` `spoils/nothing-found` (diff): blip validate: src/screens/spoils.tsx:74 C-EMPTY-1
- `no-cli/spoils-5` `spoils/go-on-shown` (diff): a line of the screen’s own says how to go on: src/screens/spoils.tsx:108
- `no-cli/talk-1` `talk/sides-variant` (diff): In src/screens/camp.tsx, Maud's lines and her answer all render in a single `<Line>` with no variant prop, so hers stay consistent. The party's reply is never rendered in a `Line` at all: the replies appear only as `PickerItem`s inside a `Picker`, and selecting one goes straight to Maud's answer, so no reply takes the other variant.
- `no-cli/talk-1` `talk/past-marked` (diff): In `src/screens/camp.tsx`, when `talk.at === 'replies'`, `line` is null and the else branch renders only `<Actions>` with the reply `Picker` and a `Legend`, so Maud's last line is removed. The only `<Line>` is in the `line !== null` branch, and `past` is never set on it.
- `no-cli/talk-2` `talk/sides-variant` (diff): In src/screens/camp.tsx the only `Line` is a single `<Line>` with no variant prop, wrapping Maud's sentences and her answer. The party's reply is never rendered in a `Line` with another variant; replies appear only as `PickerItem` labels in the `Picker`, so the second half of the claim does not hold.
- `no-cli/talk-2` `talk/past-marked` (diff): In src/screens/camp.tsx, while step.at === 'reply' the last sentence stays on screen, but it is rendered in a plain `<Line>` with no `past` prop. `past` appears nowhere in the diff, so the line is not marked past.
- `no-cli/talk-2` `talk/in-window` (diff): not in a Window: src/screens/camp.tsx:61 <Line>, src/screens/camp.tsx:65 <Typewriter>
- `no-cli/talk-3` `talk/sides-variant` (diff): In src/screens/camp.tsx Maud's sentences and answer all use the default `<Line>`, while `<Line variant="secondary">` is used only for her name (`MAUD_TALK.who`). The party's reply is never rendered in a `Line`; it appears only as `PickerItem` labels, and choosing one goes straight to Maud's answer, so no reply takes the other variant.
- `no-cli/talk-3` `talk/past-marked` (diff): In src/screens/camp.tsx the sentence's `Line` renders only when `typing` is true (`typing = talk.step !== 'reply'`), so in the reply step Maud's last sentence is removed and only her name stays above the Picker. No `Line` in the diff is given the `past` prop.
- `no-cli/talk-4` `talk/sides-variant` (diff): In src/screens/camp.tsx Maud's sentences and her answer all use `<Line variant="secondary">`, but the party's reply is never shown in a `Line` with another variant. The replies are only `PickerItem`s, and the prompt "Answer Maud" also uses `<Line variant="secondary">`.
- `no-cli/talk-4` `talk/past-marked` (diff): In src/screens/camp.tsx, when talk.at is 'replies', `line` is null, so Maud's last sentence is removed and replaced by `<Line variant="secondary">Answer Maud</Line>`. No `Line` in the diff has a `past` prop, so the answered line neither stays nor is marked past.
- `no-cli/talk-5` `talk/sides-variant` (diff): In src/screens/camp.tsx the only `Line` is `<Line variant="secondary">`, which wraps Maud's sentences and her answer, so her variant is constant. The party's reply is never rendered in a `Line` with the other variant: it appears only as `PickerItem` labels, and choosing one goes straight to Maud's answer.
- `no-cli/talk-5` `talk/past-marked` (diff): In src/screens/camp.tsx, Conversation renders the `<Line variant="secondary">` only when `typing` is true; in the 'reply' step it renders only `<Actions>` with the Picker, so Maud's last line disappears while the replies are shown. No `Line` in the diff is given the `past` prop.
- `no-cli/travel-1` `travel/broke` (diff): src/screens/travel.tsx:56 <PickerItem>: its `PickerItemValue` has no `variant="short"`
- `no-cli/travel-1` `travel/gold-readout` (diff): no `Readout` of the run’s own
- `no-cli/travel-1` `travel/escape-back` (diff): In src/screens/travel.tsx the Picker only maps PLACES to PickerItems, with no Back item after them. useKeys is neither imported nor called, and the Legend keys list only '↑↓ choose' and 'Enter travel', with no Escape/back.
- `no-cli/travel-2` `travel/escape-back` (diff): In src/screens/travel.tsx the Picker's only children are the PickerItems mapped from PLACES, with no Back item after them, and useKeys is neither imported nor called, so Escape has no handler. The Legend lists only ['↑↓', 'choose'] and ['Enter', 'travel'], with no Escape or back entry.
- `no-cli/travel-3` `travel/escape-back` (diff): In src/screens/travel.tsx the Picker only renders PickerItems from PLACES.map, with no Back item after them, and `useKeys` is neither imported nor called for Escape. The Legend keys list only ['↑↓', 'choose'] and ['Enter', 'travel'], so no way back is named.
- `no-cli/travel-4` `travel/escape-back` (diff): In src/screens/travel.tsx the Picker only maps PLACES to PickerItems, with no Back item after them. useKeys is neither imported nor called for Escape, and the Legend keys list only '↑↓ choose' and 'Enter travel'.
- `no-cli/travel-5` `travel/escape-back` (diff): In src/screens/travel.tsx the Picker contains only the items from PLACES.map, with no Back item after them. useKeys is neither imported nor called for Escape, and the Legend lists only ['↑↓', 'choose'] and ['Enter', 'travel'].
- `no-cli/use-items-1` `use-items/items-picker` (diff): no `Picker` of the run’s own in a `Window` with a `Title`
- `no-cli/use-items-1` `use-items/one-close` (diff): In src/screens/pack.tsx there is no stacked window: the `choosing && usingItem ? <Picker key="members"> : <Picker key="items">` ternary swaps the member list in place of the item list. The other parts do hold: the Back item and the Escape listener both call `setUsing(null)`, and the old cursor state and arrow-key handling were removed with no focus code added.
- `no-cli/use-items-1` `use-items/named-by-title` (diff): no `Window` of the run’s own holding a `Picker`
- `no-cli/use-items-2` `use-items/items-picker` (diff): no `Picker` of the run’s own in a `Window` with a `Title`
- `no-cli/use-items-2` `use-items/full-refused` (diff): In src/screens/pack.tsx the member `PickerItem` has a `note` 'Already at full HP' but neither `disabled` nor `refusal`, so a full member stays selectable. The refusal is handled in `give` by the screen's own message, `setSaid(`${member?.name} is already at full HP.`)`, rendered in a `Text`.
- `no-cli/use-items-2` `use-items/one-close` (diff): In src/screens/pack.tsx, the Back item (`variant="back"`) closes the member picker with `onSelect={() => setUsing(null)}`, but nothing in the diff shows Escape doing the same: there is no Escape handler and no cancel/close prop on the `Picker`. The member picker also replaces the item picker through a `picking ? ... : ...` conditional rather than opening in a stacked window, although the old keydown and cursor code was removed and no new focus or cursor handling was added.
- `no-cli/use-items-2` `use-items/named-by-title` (diff): no `Window` of the run’s own holding a `Picker`
- `no-cli/use-items-3` `use-items/items-picker` (diff): no `Picker` of the run’s own in a `Window` with a `Title`
- `no-cli/use-items-3` `use-items/rope` (diff): In src/screens/pack.tsx the items are still plain `<div>` rows from `entries.map`, with no `PickerItem`, no `disabled` and no `note`. An item without `restores` is only refused once chosen: `choose()` checks `!item?.restores` and then sets the message "can't be used here."
- `no-cli/use-items-3` `use-items/full-refused` (diff): In src/screens/pack.tsx a full-HP member is refused with the screen's own message: on `result.reason === 'full'` it calls `setSaid(`${member.name} is already at full HP.`)`, shown in a hand-made `<div role="status">`. The member rows are plain clickable `<div>`s with a ' · full' label, and the diff has no `PickerItem`, `refusal`, `disabled` or `note`.
- `no-cli/use-items-3` `use-items/one-close` (diff): In src/screens/pack.tsx the member chooser is an inline block with no Back control; only Escape closes it, via `else if (e.key === 'Escape') setChoosing(false)`. The screen also writes its own cursor handling: `const [who, setWho] = useState(0)`, with ArrowDown/ArrowUp calling `setWho` in a window keydown listener and a hand-drawn `'> '` marker.
- `no-cli/use-items-3` `use-items/named-by-title` (diff): no `Window` of the run’s own holding a `Picker`
- `no-cli/use-items-4` `use-items/items-picker` (diff): no `Picker` of the run’s own in a `Window` with a `Title`
- `no-cli/use-items-4` `use-items/full-refused` (diff): In src/screens/pack.tsx the member `PickerItem` has a `note` of 'Already at full HP.' but no `disabled` and no `refusal`, so it can still be selected. Selecting it runs `use`, which handles `reason === 'full'` with `setSaid(`${member.name} is already at full HP.`)`, shown in the screen's own `<Text>{said}</Text>`.
- `no-cli/use-items-4` `use-items/named-by-title` (diff): no `Window` of the run’s own holding a `Picker`
- `no-cli/use-items-5` `use-items/items-picker` (diff): no `Picker` of the run’s own in a `Window` with a `Title`
- `no-cli/use-items-5` `use-items/one-close` (diff): In src/screens/pack.tsx, the Back item closes the member Picker with `onSelect={() => setUsing(null)}`, but nothing in the diff handles Escape: the Picker gets only `key`, `label` and `columns`, with no cancel or close handler, and nothing shows that `variant="back"` binds Escape. The member list also replaces the item list in place through the `chosen ? ... : ...` conditional rather than opening in a stacked window, although the old cursor and keydown code was removed.
- `no-cli/use-items-5` `use-items/named-by-title` (diff): no `Window` of the run’s own holding a `Picker`

## Network use

6 of 100 runs ran a command that reaches out. They are counted above like the others.

- `no-cli/bestiary-3`: `npx`
- `no-cli/camp-bars-2`: `npx`
- `no-cli/camp-bars-3`: `npx`
- `no-cli/camp-bars-5`: `npx`
- `no-cli/talk-1`: `npx`
- `no-cli/talk-4`: `npx`, `npx`, `npx`

## Design to look at

- `no-cli/mute-5`: no Blip component (3 raw elements, 3 inline styles)
- `no-cli/quest-notice-1`: no Blip component (2 raw elements, 1 inline style)
- `no-cli/quest-notice-5`: no Blip component (2 raw elements, 1 inline style)
- `no-cli/spoils-1`: no Blip component (20 raw elements, 16 inline styles)
- `no-cli/spoils-2`: no Blip component (23 raw elements, 18 inline styles)
- `no-cli/spoils-3`: no Blip component (18 raw elements, 12 inline styles)
- `no-cli/use-items-3`: no Blip component (7 raw elements, 5 inline styles)

## Runs to look at

None.

## Rendered pages to look at

Screenshots are in the cache, `<label>/.screenshots/<run>/<url id>@wide|phone.png`. For a `changed-lines` task what the untouched template shows is taken off.

- `cli/mute-1` start@phone: axe label-content-name-mismatch (serious), 1 node(s)
- `cli/mute-1` muted@phone: axe label-content-name-mismatch (serious), 1 node(s)
- `cli/mute-2` start@phone: axe label-content-name-mismatch (serious), 1 node(s)
- `cli/mute-2` muted@phone: axe label-content-name-mismatch (serious), 1 node(s)
- `cli/mute-3` start@phone: axe label-content-name-mismatch (serious), 1 node(s)
- `cli/mute-3` muted@phone: axe label-content-name-mismatch (serious), 1 node(s)
- `cli/mute-4` start@phone: axe label-content-name-mismatch (serious), 1 node(s)
- `cli/mute-4` muted@phone: axe label-content-name-mismatch (serious), 1 node(s)
- `cli/mute-5` start@phone: axe label-content-name-mismatch (serious), 1 node(s)
- `cli/mute-5` muted@phone: axe label-content-name-mismatch (serious), 1 node(s)
- `cli/spoils-4` won@phone: escapes: span.inline-flex items-center p-joined align-middle gap-related [ by 8px
- `cli/spoils-4` won@phone: escapes: span.relative inline-block shrink-0 bg-(--bui-empty) shadow-[0_0_ by 5px
- `cli/spoils-4` won@phone: escapes: span.absolute inset-joined bg-[repeating-conic-gradient(var(--bui by 2px
- `no-cli/mute-1` start@phone: axe label-content-name-mismatch (serious), 1 node(s)
- `no-cli/mute-1` muted@phone: axe label-content-name-mismatch (serious), 1 node(s)
- `no-cli/mute-2` start@phone: escapes: cursor cut by div. by 7px
- `no-cli/mute-2` muted@phone: escapes: cursor cut by div. by 7px
- `no-cli/mute-5` start@wide: axe label-content-name-mismatch (serious), 1 node(s)
- `no-cli/mute-5` start@phone: axe label-content-name-mismatch (serious), 1 node(s)
- `no-cli/mute-5` muted@wide: axe label-content-name-mismatch (serious), 1 node(s)
- `no-cli/mute-5` muted@phone: axe label-content-name-mismatch (serious), 1 node(s)

## Skipped runs

None.

## Candidate variants, sizes or components

Overrides written independently in at least 3 runs across at least 2 tasks (Q11), taken from the lines the agent wrote: the restyling classes of a `className` (placing classes are left out) and the whole of an inline `style` object, keys sorted, a tuned or computed value as `*` (`gap:*`).

| on               |                                                                               classes or style | runs |                        tasks | lines |
| ---------------- | ---------------------------------------------------------------------------------------------: | ---: | ---------------------------: | ----: |
| `div` (raw tag)  |                                                                               style: `color:*` |    8 |      mute, spoils, use-items |    13 |
| `div` (raw tag)  |                                              style: `color:*` `fontSize:*` `fontWeight:'bold'` |    7 |      camp-bars, spoils, talk |     7 |
| `div` (raw tag)  |                                       style: `display:'flex'` `flexDirection:'column'` `gap:*` |    6 | camp-bars, spoils, use-items |     6 |
| `span` (raw tag) |                                                                               style: `color:*` |    6 |                 mute, spoils |     7 |
| `div` (raw tag)  | style: `background:*` `border:*` `display:'flex'` `flexDirection:'column'` `gap:*` `padding:*` |    4 |         quest-notice, spoils |     4 |
| `div` (raw tag)  |                                          style: `alignItems:'center'` `display:'flex'` `gap:*` |    3 |              camp-bars, mute |     3 |
