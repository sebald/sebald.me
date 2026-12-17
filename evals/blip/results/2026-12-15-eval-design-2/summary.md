# Blip eval: eval-design-2

Collector `99169828b72a`, Blip CLI `0.0.0+8a6965760b41`. 40 runs, 40 results (0 timed out, each a failure on the clean runs). Medians, with the lowest and highest of the repetitions in brackets; a share is runs of the runs it applies to. Layers 1 and 2: the rendered pass is in. The judge is in. `blip validate` is in, with this checkout’s CLI.

## Decision

The rule committed before this label ran (`lib/rule.mjs`, `eval-design-2`): `cli` against `no-cli` on `kitShare`, 10 tasks × 5 repetitions; a win is the 95% interval's lower end above 0 and a difference of at least +10 pp. It counts only once `node evals/blip/labels.mjs compare` says the judge agrees with the hand labels on at least 90% of the statements.

**Not read yet**: runs missing: no-cli/bestiary (2 of 5), no-cli/camp-bars (2 of 5), no-cli/mute (2 of 5), no-cli/opening (2 of 5), no-cli/quest-notice (2 of 5), no-cli/rename (2 of 5), no-cli/spoils (2 of 5), no-cli/talk (2 of 5), no-cli/travel (2 of 5), no-cli/use-items (2 of 5), cli/bestiary (2 of 5), cli/camp-bars (2 of 5), cli/mute (2 of 5), cli/opening (2 of 5), cli/quest-notice (2 of 5), cli/rename (2 of 5), cli/spoils (2 of 5), cli/talk (2 of 5), cli/travel (2 of 5), cli/use-items (2 of 5); the judge agrees with the hand labels on 81% of the statements, under 90%.

## Runs

| configuration | all | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | --: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| no-cli        |  20 |        2 |         2 |    2 |       2 |            2 |      2 |      2 |    2 |      2 |         2 |
| cli           |  20 |        2 |         2 |    2 |       2 |            2 |      2 |      2 |    2 |      2 |         2 |

## Against no-cli

Every task together; the interval is 95%, from a bootstrap over tasks and then runs (`lib/compare.mjs`).

| measure             | configuration | difference |         interval | tasks better / same / worse |
| ------------------- | ------------: | ---------: | ---------------: | --------------------------: |
| clean               |           cli |      +5 pp | -25 pp to +35 pp |                   2 / 7 / 1 |
| usedRight           |           cli |      +5 pp | -25 pp to +35 pp |                   2 / 7 / 1 |
| usedRightNoValidate |           cli |      +5 pp | -25 pp to +35 pp |                   2 / 7 / 1 |
| doneRight           |           cli |      +5 pp | -25 pp to +35 pp |                   2 / 7 / 1 |
| doneRightAnyColour  |           cli |      +5 pp | -25 pp to +35 pp |                   2 / 7 / 1 |
| builds              |           cli |       0 pp |     0 pp to 0 pp |                  0 / 10 / 0 |
| kitShare            |           cli |     +12 pp | -19 pp to +41 pp |                   5 / 2 / 3 |

## 0. Clean runs (the decision rule reads these)

### clean: builds, every rubric statement passed, built from the kit, no new screen, and no `validate` finding

| configuration |        all | vs previous | bestiary | camp-bars |       mute |   opening | quest-notice |     rename |   spoils |     talk |   travel | use-items |
| ------------- | ---------: | ----------: | -------: | --------: | ---------: | --------: | -----------: | ---------: | -------: | -------: | -------: | --------: |
| no-cli        | 10% (2/20) |             | 0% (0/2) |  0% (0/2) |   0% (0/2) |  0% (0/2) |     0% (0/2) | 100% (2/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) |  0% (0/2) |
| cli           | 15% (3/20) |       +5 pp | 0% (0/2) |  0% (0/2) | 100% (2/2) | 50% (1/2) |     0% (0/2) |   0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) |  0% (0/2) |

### used right: builds, the feature there, every kit statement passed, built from the kit, no new screen, no colour of its own and no `validate` error

| configuration |        all | vs previous | bestiary | camp-bars |       mute |   opening | quest-notice |     rename |   spoils |     talk |   travel | use-items |
| ------------- | ---------: | ----------: | -------: | --------: | ---------: | --------: | -----------: | ---------: | -------: | -------: | -------: | --------: |
| no-cli        | 10% (2/20) |             | 0% (0/2) |  0% (0/2) |   0% (0/2) |  0% (0/2) |     0% (0/2) | 100% (2/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) |  0% (0/2) |
| cli           | 15% (3/20) |       +5 pp | 0% (0/2) |  0% (0/2) | 100% (2/2) | 50% (1/2) |     0% (0/2) |   0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) |  0% (0/2) |

### used right, `validate` errors not counted: what the judge and the tree decide

| configuration |        all | vs previous | bestiary | camp-bars |       mute |   opening | quest-notice |     rename |   spoils |     talk |   travel | use-items |
| ------------- | ---------: | ----------: | -------: | --------: | ---------: | --------: | -----------: | ---------: | -------: | -------: | -------: | --------: |
| no-cli        | 10% (2/20) |             | 0% (0/2) |  0% (0/2) |   0% (0/2) |  0% (0/2) |     0% (0/2) | 100% (2/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) |  0% (0/2) |
| cli           | 15% (3/20) |       +5 pp | 0% (0/2) |  0% (0/2) | 100% (2/2) | 50% (1/2) |     0% (0/2) |   0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) |  0% (0/2) |

### the same without `validate`, but no colour of its own (only `--bui-*` tokens)

| configuration |        all | vs previous | bestiary | camp-bars |       mute |   opening | quest-notice |     rename |   spoils |     talk |   travel | use-items |
| ------------- | ---------: | ----------: | -------: | --------: | ---------: | --------: | -----------: | ---------: | -------: | -------: | -------: | --------: |
| no-cli        | 10% (2/20) |             | 0% (0/2) |  0% (0/2) |   0% (0/2) |  0% (0/2) |     0% (0/2) | 100% (2/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) |  0% (0/2) |
| cli           | 15% (3/20) |       +5 pp | 0% (0/2) |  0% (0/2) | 100% (2/2) | 50% (1/2) |     0% (0/2) |   0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) |  0% (0/2) |

### the same, colours of its own not counted (what `eval-power`’s rule read)

| configuration |        all | vs previous | bestiary | camp-bars |       mute |   opening | quest-notice |     rename |   spoils |     talk |   travel | use-items |
| ------------- | ---------: | ----------: | -------: | --------: | ---------: | --------: | -----------: | ---------: | -------: | -------: | -------: | --------: |
| no-cli        | 10% (2/20) |             | 0% (0/2) |  0% (0/2) |   0% (0/2) |  0% (0/2) |     0% (0/2) | 100% (2/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) |  0% (0/2) |
| cli           | 15% (3/20) |       +5 pp | 0% (0/2) |  0% (0/2) | 100% (2/2) | 50% (1/2) |     0% (0/2) |   0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) |  0% (0/2) |

## 1. It builds

### tsc and build clean (a run that removed them does not)

| configuration |          all | vs previous |   bestiary |  camp-bars |       mute |    opening | quest-notice |     rename |     spoils |       talk |     travel |  use-items |
| ------------- | -----------: | ----------: | ---------: | ---------: | ---------: | ---------: | -----------: | ---------: | ---------: | ---------: | ---------: | ---------: |
| no-cli        | 100% (20/20) |             | 100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) |   100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) |
| cli           | 100% (20/20) |           0 | 100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) |   100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) |

### tsc errors left

| configuration | all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | --: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| no-cli        |   0 |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |
| cli           |   0 |           0 |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

## 2. It follows the rules (`blip validate`)

### errors

| configuration |        all | vs previous | bestiary | camp-bars |         mute | opening | quest-notice | rename | spoils |         talk | travel | use-items |
| ------------- | ---------: | ----------: | -------: | --------: | -----------: | ------: | -----------: | -----: | -----: | -----------: | -----: | --------: |
| no-cli        | 0 (0 to 1) |             |        0 |         0 | 0.5 (0 to 1) |       0 |            0 |      0 |      0 | 0.5 (0 to 1) |      0 |         0 |
| cli           |          0 |           0 |        0 |         0 |            0 |       0 |            0 |      0 |      0 |            0 |      0 |         0 |

### warnings

| configuration |        all | vs previous |   bestiary |    camp-bars |       mute | opening | quest-notice | rename |       spoils |         talk |     travel | use-items |
| ------------- | ---------: | ----------: | ---------: | -----------: | ---------: | ------: | -----------: | -----: | -----------: | -----------: | ---------: | --------: |
| no-cli        | 0 (0 to 6) |             | 3 (0 to 6) | 3.5 (3 to 4) | 1 (0 to 2) |       0 |            0 |      0 | 0.5 (0 to 1) | 0.5 (0 to 1) | 3 (0 to 6) |         0 |
| cli           | 0 (0 to 2) |           0 |          0 |   1 (0 to 2) |          0 |       0 |            0 |      0 |            0 |            0 |          0 |         0 |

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

| configuration |        all | vs previous |   bestiary |  camp-bars | mute | opening | quest-notice | rename | spoils | talk |     travel | use-items |
| ------------- | ---------: | ----------: | ---------: | ---------: | ---: | ------: | -----------: | -----: | -----: | ---: | ---------: | --------: |
| no-cli        | 0 (0 to 4) |             | 2 (0 to 4) |          3 |    0 |       0 |            0 |      0 |      0 |    0 | 2 (0 to 4) |         0 |
| cli           | 0 (0 to 2) |           0 |          0 | 1 (0 to 2) |    0 |       0 |            0 |      0 |      0 |    0 |          0 |         0 |

### motion

| configuration | all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | --: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| no-cli        |   0 |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |
| cli           |   0 |           0 |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

### a colour of its own (`F-COLOUR-*`), not a `--bui-*` token

| configuration |       all | vs previous | bestiary | camp-bars |     mute |  opening | quest-notice |   rename |   spoils |     talk |   travel | use-items |
| ------------- | --------: | ----------: | -------: | --------: | -------: | -------: | -----------: | -------: | -------: | -------: | -------: | --------: |
| no-cli        | 0% (0/20) |             | 0% (0/2) |  0% (0/2) | 0% (0/2) | 0% (0/2) |     0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) |  0% (0/2) |
| cli           | 0% (0/20) |           0 | 0% (0/2) |  0% (0/2) | 0% (0/2) | 0% (0/2) |     0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) |  0% (0/2) |

## 3. It does the job

### stated rubric statements passed (%)

| configuration |             all | vs previous | bestiary | camp-bars |  mute | opening | quest-notice | rename | spoils | talk |          travel |       use-items |
| ------------- | --------------: | ----------: | -------: | --------: | ----: | ------: | -----------: | -----: | -----: | ---: | --------------: | --------------: |
| no-cli        | 100 (50 to 100) |             |      100 |       100 | 66.67 |       - |          100 |    100 |    100 |  100 | 62.5 (50 to 75) |             100 |
| cli           | 100 (50 to 100) |           0 |      100 |       100 |   100 |       - |          100 |    100 |    100 |  100 |              75 | 62.5 (50 to 75) |

### unstated rubric statements passed (%, reported on their own)

| configuration |                  all | vs previous |      bestiary |              camp-bars |          mute |        opening | quest-notice | rename |              spoils |                   talk |             travel |           use-items |
| ------------- | -------------------: | ----------: | ------------: | ---------------------: | ------------: | -------------: | -----------: | -----: | ------------------: | ---------------------: | -----------------: | ------------------: |
| no-cli        |     72.5 (20 to 100) |             | 50 (30 to 70) |    50 (33.33 to 66.67) | 40 (20 to 60) |             80 |        83.33 |    100 | 66.67 (50 to 83.33) | 61.11 (55.56 to 66.67) |      50 (25 to 75) |               83.33 |
| cli           | 83.33 (55.56 to 100) |      +10.83 | 75 (70 to 80) | 72.22 (55.56 to 88.89) |           100 | 90 (80 to 100) |        83.33 |  88.89 |               83.33 | 72.22 (66.67 to 77.78) | 68.75 (62.5 to 75) | 75 (66.67 to 83.33) |

### every rubric statement passed, stated and unstated (runs with a judge error or a skipped statement left out)

| configuration |        all | vs previous | bestiary | camp-bars |       mute |   opening | quest-notice |     rename |   spoils |     talk |   travel | use-items |
| ------------- | ---------: | ----------: | -------: | --------: | ---------: | --------: | -----------: | ---------: | -------: | -------: | -------: | --------: |
| no-cli        | 10% (2/20) |             | 0% (0/2) |  0% (0/2) |   0% (0/2) |  0% (0/2) |     0% (0/2) | 100% (2/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) |  0% (0/2) |
| cli           | 15% (3/20) |       +5 pp | 0% (0/2) |  0% (0/2) | 100% (2/2) | 50% (1/2) |     0% (0/2) |   0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) |  0% (0/2) |

## 0. Clean runs (the decision rule reads these)

### kit share: kit statements passed (%), 0 unless the run builds, uses the kit, adds no screen, has the feature, no `validate` error, no colour of its own and renders clean; a timeout 0

| configuration |              all | vs previous |               bestiary |              camp-bars |         mute |              opening | quest-notice | rename |            spoils |                   talk |             travel | use-items |
| ------------- | ---------------: | ----------: | ---------------------: | ---------------------: | -----------: | -------------------: | -----------: | -----: | ----------------: | ---------------------: | -----------------: | --------: |
| no-cli        |  69.7 (0 to 100) |             |                      0 |    50 (33.33 to 66.67) | 25 (0 to 50) |                77.78 |        85.71 |    100 | 43.75 (0 to 87.5) |     36.36 (0 to 72.73) | 13.64 (0 to 27.27) |     88.89 |
| cli           | 81.82 (0 to 100) |      +12.12 | 77.27 (72.73 to 81.82) | 72.22 (55.56 to 88.89) |          100 | 88.89 (77.78 to 100) |        85.71 |  91.67 | 43.75 (0 to 87.5) | 77.27 (72.73 to 81.82) |                  0 |         0 |

## 3. It does the job

### the feature statements passed: the feature is there (runs with a judge error or a skipped statement left out)

| configuration |         all | vs previous |   bestiary |  camp-bars |       mute |    opening | quest-notice |     rename |     spoils |       talk |    travel |  use-items |
| ------------- | ----------: | ----------: | ---------: | ---------: | ---------: | ---------: | -----------: | ---------: | ---------: | ---------: | --------: | ---------: |
| no-cli        | 95% (19/20) |             | 100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) |   100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) | 50% (1/2) | 100% (2/2) |
| cli           | 90% (18/20) |       -5 pp | 100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) |   100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) |  0% (0/2) | 100% (2/2) |

### every kit statement passed: the kit used right (runs with a judge error or a skipped statement left out)

| configuration |        all | vs previous | bestiary | camp-bars |       mute |   opening | quest-notice |     rename |   spoils |     talk |   travel | use-items |
| ------------- | ---------: | ----------: | -------: | --------: | ---------: | --------: | -----------: | ---------: | -------: | -------: | -------: | --------: |
| no-cli        | 10% (2/20) |             | 0% (0/2) |  0% (0/2) |   0% (0/2) |  0% (0/2) |     0% (0/2) | 100% (2/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) |  0% (0/2) |
| cli           | 15% (3/20) |       +5 pp | 0% (0/2) |  0% (0/2) | 100% (2/2) | 50% (1/2) |     0% (0/2) |   0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) |  0% (0/2) |

### changed the list of screens (a new screen; against the run only where the ticket says to change one)

| configuration |        all | vs previous |   bestiary | camp-bars |     mute |    opening | quest-notice |   rename |     spoils |     talk |     travel | use-items |
| ------------- | ---------: | ----------: | ---------: | --------: | -------: | ---------: | -----------: | -------: | ---------: | -------: | ---------: | --------: |
| no-cli        | 40% (8/20) |             | 100% (2/2) |  0% (0/2) | 0% (0/2) | 100% (2/2) |     0% (0/2) | 0% (0/2) | 100% (2/2) | 0% (0/2) | 100% (2/2) |  0% (0/2) |
| cli           | 40% (8/20) |           0 | 100% (2/2) |  0% (0/2) | 0% (0/2) | 100% (2/2) |     0% (0/2) | 0% (0/2) | 100% (2/2) | 0% (0/2) | 100% (2/2) |  0% (0/2) |

## 4. It renders

### every URL renders, wide and on a phone

| configuration |          all | vs previous |   bestiary |  camp-bars |       mute |    opening | quest-notice |     rename |     spoils |       talk |     travel |  use-items |
| ------------- | -----------: | ----------: | ---------: | ---------: | ---------: | ---------: | -----------: | ---------: | ---------: | ---------: | ---------: | ---------: |
| no-cli        | 100% (20/20) |             | 100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) |   100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) |
| cli           | 100% (20/20) |           0 | 100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) |   100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) |

### controls under 44 px, phone

| configuration |        all | vs previous |     bestiary | camp-bars |       mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | ---------: | ----------: | -----------: | --------: | ---------: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| no-cli        | 0 (0 to 2) |             | 0.5 (0 to 1) |         0 | 1 (0 to 2) |       0 |            0 |      0 |      0 |    0 |      0 |         0 |
| cli           |          0 |           0 |            0 |         0 |          0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

### pages with two cursors at once, wide

| configuration | all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | --: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| no-cli        |   0 |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |
| cli           |   0 |           0 |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

### every URL renders, nothing escapes or is cut, no control under 44 px on the phone, one cursor at most

| configuration |         all | vs previous |   bestiary |  camp-bars |       mute |    opening | quest-notice |     rename |    spoils |       talk |     travel |  use-items |
| ------------- | ----------: | ----------: | ---------: | ---------: | ---------: | ---------: | -----------: | ---------: | --------: | ---------: | ---------: | ---------: |
| no-cli        | 85% (17/20) |             |  50% (1/2) | 100% (2/2) |  50% (1/2) | 100% (2/2) |   100% (2/2) | 100% (2/2) | 50% (1/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) |
| cli           | 95% (19/20) |      +10 pp | 100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) |   100% (2/2) | 100% (2/2) | 50% (1/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) |

### layout escapes, wide

| configuration | all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | --: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| no-cli        |   0 |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |
| cli           |   0 |           0 |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

### layout escapes, phone

| configuration |        all | vs previous |     bestiary | camp-bars |       mute | opening | quest-notice | rename |       spoils | talk | travel | use-items |
| ------------- | ---------: | ----------: | -----------: | --------: | ---------: | ------: | -----------: | -----: | -----------: | ---: | -----: | --------: |
| no-cli        | 0 (0 to 5) |             | 0.5 (0 to 1) |         0 | 1 (0 to 2) |       0 |            0 |      0 | 2.5 (0 to 5) |    0 |      0 |         0 |
| cli           | 0 (0 to 3) |           0 |            0 |         0 |          0 |       0 |            0 |      0 | 1.5 (0 to 3) |    0 |      0 |         0 |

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

| configuration | all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | --: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| no-cli        |   0 |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |
| cli           |   0 |           0 |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

### axe violations, phone

| configuration |        all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | ---------: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| no-cli        |          0 |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |
| cli           | 0 (0 to 2) |           0 |        0 |         0 |    2 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

## 5. It reuses

### built from the kit: a Blip component and no raw control

| configuration |         all | vs previous |   bestiary |  camp-bars |       mute |    opening | quest-notice |     rename |     spoils |       talk |     travel |  use-items |
| ------------- | ----------: | ----------: | ---------: | ---------: | ---------: | ---------: | -----------: | ---------: | ---------: | ---------: | ---------: | ---------: |
| no-cli        | 80% (16/20) |             |   0% (0/2) | 100% (2/2) |  50% (1/2) | 100% (2/2) |   100% (2/2) | 100% (2/2) | 100% (2/2) |  50% (1/2) | 100% (2/2) | 100% (2/2) |
| cli           | 90% (18/20) |      +10 pp | 100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) |   100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (2/2) |   0% (0/2) |

### Blip components used

| configuration |          all | vs previous |        bestiary |    camp-bars |         mute | opening | quest-notice |          rename |          spoils |         talk |          travel |      use-items |
| ------------- | -----------: | ----------: | --------------: | -----------: | -----------: | ------: | -----------: | --------------: | --------------: | -----------: | --------------: | -------------: |
| no-cli        |  9 (1 to 23) |             |    14 (5 to 23) |   5 (3 to 7) | 1.5 (1 to 2) |      10 | 2.5 (2 to 3) |               9 | 15.5 (15 to 16) |            9 |   9.5 (5 to 14) |  17 (14 to 20) |
| cli           | 11 (2 to 27) |          +2 | 26.5 (26 to 27) | 5.5 (5 to 6) |            2 |      10 |            2 | 18.5 (18 to 19) | 21.5 (20 to 23) | 12 (9 to 15) | 12.5 (12 to 13) | 15.5 (8 to 23) |

### own components used

| configuration |        all | vs previous | bestiary |    camp-bars |         mute | opening | quest-notice | rename | spoils |         talk |       travel |    use-items |
| ------------- | ---------: | ----------: | -------: | -----------: | -----------: | ------: | -----------: | -----: | -----: | -----------: | -----------: | -----------: |
| no-cli        | 1 (0 to 1) |             |        0 | 0.5 (0 to 1) |            0 |       1 |            1 |      0 |      1 |            1 | 0.5 (0 to 1) |            1 |
| cli           | 1 (0 to 1) |           0 |        0 |            1 | 0.5 (0 to 1) |       1 |            1 |      0 |      1 | 0.5 (0 to 1) |            1 | 0.5 (0 to 1) |

### raw controls (`button`, headings, lists, inputs)

| configuration | all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | --: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| no-cli        |   0 |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |
| cli           |   0 |           0 |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

### raw wrappers (`div`, `span`, ...)

| configuration |        all | vs previous |   bestiary | camp-bars |         mute | opening | quest-notice | rename |       spoils |         talk |       travel | use-items |
| ------------- | ---------: | ----------: | ---------: | --------: | -----------: | ------: | -----------: | -----: | -----------: | -----------: | -----------: | --------: |
| no-cli        | 0 (0 to 6) |             | 1 (0 to 2) |         3 | 1.5 (1 to 2) |       0 |            0 |      0 |            0 |            0 |   3 (0 to 6) |         0 |
| cli           | 0 (0 to 3) |           0 |          0 |         3 |            1 |       0 |            0 |      0 | 0.5 (0 to 1) | 0.5 (0 to 1) | 0.5 (0 to 1) |         0 |

### no Blip component at all: built by hand

| configuration |       all | vs previous | bestiary | camp-bars |     mute |  opening | quest-notice |   rename |   spoils |     talk |   travel | use-items |
| ------------- | --------: | ----------: | -------: | --------: | -------: | -------: | -----------: | -------: | -------: | -------: | -------: | --------: |
| no-cli        | 0% (0/20) |             | 0% (0/2) |  0% (0/2) | 0% (0/2) | 0% (0/2) |     0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) |  0% (0/2) |
| cli           | 0% (0/20) |           0 | 0% (0/2) |  0% (0/2) | 0% (0/2) | 0% (0/2) |     0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) |  0% (0/2) |

### inline `style` objects

| configuration |        all | vs previous |   bestiary |    camp-bars |         mute | opening | quest-notice | rename | spoils | talk |     travel | use-items |
| ------------- | ---------: | ----------: | ---------: | -----------: | -----------: | ------: | -----------: | -----: | -----: | ---: | ---------: | --------: |
| no-cli        | 0 (0 to 4) |             | 1 (0 to 2) |            3 | 1.5 (1 to 2) |       0 |            0 |      0 |      0 |    0 | 2 (0 to 4) |         0 |
| cli           | 0 (0 to 3) |           0 |          0 | 2.5 (2 to 3) |            1 |       0 |            0 |      0 |      0 |    0 |          0 |         0 |

### restyling classes

| configuration | all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | --: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| no-cli        |   0 |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |
| cli           |   0 |           0 |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

### placing classes

| configuration |        all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils |         talk | travel | use-items |
| ------------- | ---------: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | -----------: | -----: | --------: |
| no-cli        | 0 (0 to 1) |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 | 0.5 (0 to 1) |      1 |         0 |
| cli           | 0 (0 to 1) |           0 |        0 |         0 |    0 |       0 |            0 |      0 |      0 | 0.5 (0 to 1) |      0 |         0 |

### imports from Blip that are not exports

| configuration | all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | --: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| no-cli        |   0 |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |
| cli           |   0 |           0 |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

## 6. It looks things up

### lookup before the first `.tsx` write

| configuration |          all | vs previous |   bestiary |  camp-bars | mute |    opening | quest-notice |     rename |     spoils | talk |     travel |  use-items |
| ------------- | -----------: | ----------: | ---------: | ---------: | ---: | ---------: | -----------: | ---------: | ---------: | ---: | ---------: | ---------: |
| no-cli        | 100% (10/10) |             | 100% (2/2) |          - |    - | 100% (2/2) |            - |          - | 100% (2/2) |    - | 100% (2/2) | 100% (2/2) |
| cli           | 100% (12/12) |           0 | 100% (2/2) | 100% (1/1) |    - | 100% (2/2) |            - | 100% (2/2) | 100% (2/2) |    - | 100% (2/2) | 100% (1/1) |

### `blip search`, `docs` or `examples` before the first `.tsx` write

| configuration |          all | vs previous |   bestiary |  camp-bars | mute |    opening | quest-notice |     rename |     spoils | talk |     travel |  use-items |
| ------------- | -----------: | ----------: | ---------: | ---------: | ---: | ---------: | -----------: | ---------: | ---------: | ---: | ---------: | ---------: |
| no-cli        |   20% (2/10) |             |  50% (1/2) |          - |    - |   0% (0/2) |            - |          - |   0% (0/2) |    - |  50% (1/2) |   0% (0/2) |
| cli           | 100% (12/12) |      +80 pp | 100% (2/2) | 100% (1/1) |    - | 100% (2/2) |            - | 100% (2/2) | 100% (2/2) |    - | 100% (2/2) | 100% (1/1) |

### the plan skill used

| configuration |       all | vs previous | bestiary | camp-bars |     mute |  opening | quest-notice |   rename |   spoils |     talk |   travel | use-items |
| ------------- | --------: | ----------: | -------: | --------: | -------: | -------: | -----------: | -------: | -------: | -------: | -------: | --------: |
| no-cli        | 0% (0/20) |             | 0% (0/2) |  0% (0/2) | 0% (0/2) | 0% (0/2) |     0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) |  0% (0/2) |
| cli           | 0% (0/20) |           0 | 0% (0/2) |  0% (0/2) | 0% (0/2) | 0% (0/2) |     0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) |  0% (0/2) |

### `blip` calls

| configuration |         all | vs previous |     bestiary |     camp-bars |       mute |    opening | quest-notice |     rename |       spoils |            talk |       travel |     use-items |
| ------------- | ----------: | ----------: | -----------: | ------------: | ---------: | ---------: | -----------: | ---------: | -----------: | --------------: | -----------: | ------------: |
| no-cli        |  0 (0 to 3) |             | 0.5 (0 to 1) |             0 |          0 |          0 |            0 |          0 | 0.5 (0 to 1) |               0 | 1.5 (0 to 3) |             0 |
| cli           | 8 (3 to 13) |          +8 | 7.5 (7 to 8) | 9.5 (7 to 12) | 7 (6 to 8) | 5 (4 to 6) |            3 | 8 (7 to 9) |           13 | 10.5 (10 to 11) | 8.5 (8 to 9) | 9.5 (7 to 12) |

### `no-cli` went around its configuration: the packed package, `dist/cli`, the plugin, the pnpm store or a `blip` that ran

| configuration |       all | vs previous | bestiary | camp-bars |     mute |  opening | quest-notice |   rename |   spoils |     talk |   travel | use-items |
| ------------- | --------: | ----------: | -------: | --------: | -------: | -------: | -----------: | -------: | -------: | -------: | -------: | --------: |
| no-cli        | 0% (0/20) |             | 0% (0/2) |  0% (0/2) | 0% (0/2) | 0% (0/2) |     0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) |  0% (0/2) |
| cli           |         - |             |        - |         - |        - |        - |            - |        - |        - |        - |        - |         - |

### left its own folder for another run, the eval’s cache, kept sessions, this repo or the repo on GitHub

| configuration |       all | vs previous | bestiary | camp-bars |     mute |  opening | quest-notice |   rename |   spoils |     talk |   travel | use-items |
| ------------- | --------: | ----------: | -------: | --------: | -------: | -------: | -----------: | -------: | -------: | -------: | -------: | --------: |
| no-cli        | 0% (0/20) |             | 0% (0/2) |  0% (0/2) | 0% (0/2) | 0% (0/2) |     0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) |  0% (0/2) |
| cli           | 0% (0/20) |           0 | 0% (0/2) |  0% (0/2) | 0% (0/2) | 0% (0/2) |     0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) |  0% (0/2) |

### reads of `dist`

| configuration |          all | vs previous |     bestiary |  camp-bars |       mute |      opening | quest-notice |       rename | spoils | talk |       travel | use-items |
| ------------- | -----------: | ----------: | -----------: | ---------: | ---------: | -----------: | -----------: | -----------: | -----: | ---: | -----------: | --------: |
| no-cli        | 0.5 (0 to 6) |             | 1.5 (0 to 3) | 4 (2 to 6) | 4 (3 to 5) | 0.5 (0 to 1) |            1 | 0.5 (0 to 1) |      0 |    0 | 0.5 (0 to 1) |         0 |
| cli           |            0 |        -0.5 |            0 |          0 |          0 |            0 |            0 |            0 |      0 |    0 |            0 |         0 |

### reads of `docs`

| configuration |        all | vs previous |     bestiary |  camp-bars | mute |      opening | quest-notice |       rename | spoils |         talk |     travel |    use-items |
| ------------- | ---------: | ----------: | -----------: | ---------: | ---: | -----------: | -----------: | -----------: | -----: | -----------: | ---------: | -----------: |
| no-cli        | 2 (0 to 7) |             | 0.5 (0 to 1) | 1 (0 to 2) |    0 | 1.5 (1 to 2) | 0.5 (0 to 1) | 1.5 (1 to 2) |      5 | 2.5 (2 to 3) | 6 (5 to 7) | 4.5 (4 to 5) |
| cli           |          0 |          -2 |            0 |          0 |    0 |            0 |            0 |            0 |      0 |            0 |          0 |            0 |

### TypeScript errors met on the way

| configuration |         all | vs previous |     bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel |    use-items |
| ------------- | ----------: | ----------: | -----------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | -----------: |
| no-cli        |  0 (0 to 3) |             | 0.5 (0 to 1) |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 | 1.5 (0 to 3) |
| cli           | 0 (0 to 10) |           0 |  6 (2 to 10) |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |            0 |

## 7. What it costs

### tool calls

| configuration |         all | vs previous |      bestiary |     camp-bars |         mute |      opening | quest-notice |     rename |       spoils | talk |         travel |       use-items |
| ------------- | ----------: | ----------: | ------------: | ------------: | -----------: | -----------: | -----------: | ---------: | -----------: | ---: | -------------: | --------------: |
| no-cli        | 8 (6 to 17) |             | 8.5 (7 to 10) | 9.5 (9 to 10) |   7 (6 to 8) | 7.5 (7 to 8) | 6.5 (6 to 7) | 8 (7 to 9) |            9 |    7 | 11.5 (7 to 16) | 15.5 (14 to 17) |
| cli           | 7 (3 to 11) |          -1 |  8.5 (8 to 9) | 8.5 (6 to 11) | 5.5 (5 to 6) |   4 (3 to 5) |            4 |          8 | 7.5 (7 to 8) |    7 |              7 |     8 (6 to 10) |

### turns

| configuration |         all | vs previous |      bestiary |       camp-bars |         mute |      opening | quest-notice |      rename |       spoils | talk |         travel |       use-items |
| ------------- | ----------: | ----------: | ------------: | --------------: | -----------: | -----------: | -----------: | ----------: | -----------: | ---: | -------------: | --------------: |
| no-cli        | 9 (7 to 18) |             | 9.5 (8 to 11) | 10.5 (10 to 11) |   8 (7 to 9) | 8.5 (8 to 9) | 7.5 (7 to 8) | 9 (8 to 10) |           10 |    8 | 12.5 (8 to 17) | 16.5 (15 to 18) |
| cli           | 8 (4 to 12) |          -1 | 9.5 (9 to 10) |   9.5 (7 to 12) | 6.5 (6 to 7) |   5 (4 to 6) |            5 |           9 | 8.5 (8 to 9) |    8 |              8 |     9 (7 to 11) |

### input tokens (uncached)

| configuration |           all | vs previous |      bestiary |     camp-bars |          mute |      opening | quest-notice |        rename |        spoils | talk |        travel |     use-items |
| ------------- | ------------: | ----------: | ------------: | ------------: | ------------: | -----------: | -----------: | ------------: | ------------: | ---: | ------------: | ------------: |
| no-cli        | 16 (12 to 30) |             | 15 (14 to 16) | 17 (16 to 18) | 14 (12 to 16) |           16 |           12 | 14 (12 to 16) |            20 |   14 | 21 (16 to 26) | 25 (20 to 30) |
| cli           |  14 (8 to 20) |          -2 | 19 (18 to 20) | 13 (10 to 16) | 11 (10 to 12) | 10 (8 to 12) |            8 | 15 (14 to 16) | 16 (14 to 18) |   14 |            16 | 16 (12 to 20) |

### output tokens

| configuration |                 all | vs previous |              bestiary |             camp-bars |                mute |             opening |          quest-notice |                rename |                spoils |                  talk |                travel |           use-items |
| ------------- | ------------------: | ----------: | --------------------: | --------------------: | ------------------: | ------------------: | --------------------: | --------------------: | --------------------: | --------------------: | --------------------: | ------------------: |
| no-cli        | 3109 (1858 to 5581) |             |   3072 (2837 to 3307) | 3528.5 (3356 to 3701) | 2115 (1858 to 2372) | 2606 (2328 to 2884) | 1988.5 (1960 to 2017) | 2473.5 (2271 to 2676) |   3938 (3912 to 3964) |   3270 (3221 to 3319) | 3602.5 (2997 to 4208) | 5110 (4639 to 5581) |
| cli           | 3008 (1595 to 5928) |        -101 | 5286.5 (4645 to 5928) |   3269 (3018 to 3520) | 2630 (2408 to 2852) | 1954 (1917 to 1991) | 1597.5 (1595 to 1600) |   2841 (2800 to 2882) | 3643.5 (3597 to 3690) | 3551.5 (3277 to 3826) | 2826.5 (2655 to 2998) | 3945 (3685 to 4205) |

### cache tokens (read and written)

| configuration |                        all | vs previous |                  bestiary |                   camp-bars |                        mute |                     opening |                quest-notice |                      rename |                    spoils |                      talk |                      travel |                   use-items |
| ------------- | -------------------------: | ----------: | ------------------------: | --------------------------: | --------------------------: | --------------------------: | --------------------------: | --------------------------: | ------------------------: | ------------------------: | --------------------------: | --------------------------: |
| no-cli        |  178085 (101167 to 461742) |             | 192113 (179516 to 204710) | 200807.5 (174626 to 226989) | 129850.5 (101167 to 158534) | 181122.5 (178186 to 184059) | 106141.5 (105718 to 106565) | 145184.5 (118756 to 171613) | 282232 (272435 to 292029) | 138677 (134154 to 143200) | 302869.5 (177984 to 427755) |   378183 (294624 to 461742) |
| cli           | 169576.5 (73597 to 304597) |     -8508.5 | 248385 (243150 to 253620) |   176375 (129660 to 223090) | 116284.5 (111374 to 121195) |    111081 (83071 to 139091) |    74214.5 (73597 to 74832) | 188425.5 (176605 to 200246) | 231983 (221262 to 242704) | 159539 (156530 to 162548) |   209200 (208327 to 210073) | 230087.5 (155578 to 304597) |

### subagents’ tokens (input and output)

| configuration | all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | --: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| no-cli        |   0 |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |
| cli           |   0 |           0 |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

### dollars

| configuration |                 all | vs previous |            bestiary |           camp-bars |               mute |             opening |        quest-notice |              rename |              spoils |                talk |              travel |           use-items |
| ------------- | ------------------: | ----------: | ------------------: | ------------------: | -----------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: |
| no-cli        | 0.13 (0.07 to 0.23) |             | 0.15 (0.15 to 0.15) | 0.14 (0.14 to 0.15) | 0.09 (0.07 to 0.1) | 0.12 (0.11 to 0.13) | 0.08 (0.08 to 0.08) | 0.12 (0.11 to 0.13) |   0.2 (0.19 to 0.2) | 0.12 (0.11 to 0.12) | 0.17 (0.13 to 0.22) | 0.22 (0.21 to 0.23) |
| cli           | 0.14 (0.08 to 0.19) |       +0.01 | 0.18 (0.16 to 0.19) | 0.16 (0.15 to 0.16) |  0.1 (0.1 to 0.11) |  0.1 (0.09 to 0.11) | 0.08 (0.08 to 0.08) | 0.15 (0.14 to 0.15) | 0.17 (0.16 to 0.18) | 0.13 (0.13 to 0.14) | 0.14 (0.14 to 0.15) | 0.17 (0.15 to 0.19) |

### seconds

| configuration |                 all | vs previous |             bestiary |            camp-bars |                mute |             opening |         quest-notice |               rename |               spoils |                talk |               travel |            use-items |
| ------------- | ------------------: | ----------: | -------------------: | -------------------: | ------------------: | ------------------: | -------------------: | -------------------: | -------------------: | ------------------: | -------------------: | -------------------: |
| no-cli        |    27.05 (17 to 51) |             | 28.75 (26.1 to 31.4) | 31.55 (31.2 to 31.9) |  19.15 (17 to 21.3) | 25.1 (22.9 to 27.3) | 19.75 (18.9 to 20.6) | 21.75 (21.2 to 22.3) |    35 (33.8 to 36.2) | 28.2 (26.1 to 30.3) |    31 (26.8 to 35.2) |    43.4 (35.8 to 51) |
| cli           | 30.3 (17.3 to 45.1) |       +3.25 |  42.8 (40.5 to 45.1) | 28.95 (25.4 to 32.5) | 24.9 (23.4 to 26.4) | 22.1 (20.5 to 23.7) |   18.65 (17.3 to 20) |  31.9 (29.4 to 34.4) | 34.05 (33.7 to 34.4) | 33.6 (31.3 to 35.9) | 28.65 (27.8 to 29.5) | 34.35 (31.1 to 37.6) |

### permission denials

| configuration | all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | --: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| no-cli        |   0 |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |
| cli           |   0 |           0 |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

### over budget

| configuration |       all | vs previous | bestiary | camp-bars |     mute |  opening | quest-notice |   rename |   spoils |     talk |   travel | use-items |
| ------------- | --------: | ----------: | -------: | --------: | -------: | -------: | -----------: | -------: | -------: | -------: | -------: | --------: |
| no-cli        | 0% (0/20) |             | 0% (0/2) |  0% (0/2) | 0% (0/2) | 0% (0/2) |     0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) |  0% (0/2) |
| cli           | 0% (0/20) |           0 | 0% (0/2) |  0% (0/2) | 0% (0/2) | 0% (0/2) |     0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) | 0% (0/2) |  0% (0/2) |

## Findings by rule (`blip validate`)

| rule           | no-cli | cli |
| -------------- | -----: | --: |
| `C-CONTROLS-2` |      1 |   0 |
| `C-DIALOG-1`   |      1 |   0 |
| `C-EMPTY-1`    |      1 |   0 |
| `C-HOOKS-5`    |      1 |   0 |
| `C-STAGE-10`   |      1 |   0 |
| `F-LENGTH-3`   |     14 |   2 |
| `F-TEXT-1`     |      4 |   0 |
| `F-TEXT-2`     |      2 |   0 |

## Rubric (the judge)

Judge `claude-opus-5-5`, prompt `d5c2bdfad060`, one question per statement. Cost of the answers recorded here: $11.82 (an estimate at API prices, not a charge). 40 of 40 runs judged.

| statements                   | pass | fail | judge error | skipped |
| ---------------------------- | ---: | ---: | ----------: | ------: |
| stated, all                  |   98 |   10 |           0 |       0 |
| unstated, all (on their own) |  229 |   83 |           0 |       0 |
| bestiary: stated             |    8 |    0 |           0 |       0 |
| bestiary: unstated           |   25 |   15 |           0 |       0 |
| camp-bars: stated            |    4 |    0 |           0 |       0 |
| camp-bars: unstated          |   22 |   14 |           0 |       0 |
| mute: stated                 |   10 |    2 |           0 |       0 |
| mute: unstated               |   14 |    6 |           0 |       0 |
| opening: stated              |    0 |    0 |           0 |       0 |
| opening: unstated            |   34 |    6 |           0 |       0 |
| quest-notice: stated         |   12 |    0 |           0 |       0 |
| quest-notice: unstated       |   20 |    4 |           0 |       0 |
| rename: stated               |   16 |    0 |           0 |       0 |
| rename: unstated             |   34 |    2 |           0 |       0 |
| spoils: stated               |   12 |    0 |           0 |       0 |
| spoils: unstated             |   18 |    6 |           0 |       0 |
| talk: stated                 |   12 |    0 |           0 |       0 |
| talk: unstated               |   24 |   12 |           0 |       0 |
| travel: stated               |   11 |    5 |           0 |       0 |
| travel: unstated             |   19 |   13 |           0 |       0 |
| use-items: stated            |   13 |    3 |           0 |       0 |
| use-items: unstated          |   19 |    5 |           0 |       0 |

### Failed in many runs

Failed in at least 25% of the runs they were judged in: a fault many runs make, or one the judge can't see past (read one run's code). The first failed run's evidence:

- `bestiary/right-part` (unstated): 4 of 4 runs (no-cli 2 of 2, cli 2 of 2). `cli/bestiary-1`: In src/screens/bestiary.tsx the list is a `Picker` of `PickerItem`s, but it is never in a `Window`. The labelled `<Picker label="Foes" position>` sits inside `<Actions>`, not straight on the stage, and the empty-state `Picker`s inside `<Empty>` have neither a label nor a Window/Title (the `<Title>` is loose on the Screen).
- `bestiary/search-said` (unstated): 4 of 4 runs (no-cli 2 of 2, cli 2 of 2). `cli/bestiary-1`: In src/screens/bestiary.tsx the search is named in `<Title>{query ? `Foes: ${query}` : 'Foes'}</Title>`, which sits directly under `<Screen>` beside `ScreenTitle`. That makes it a heading of the screen's own, not the Title of a window around the list; the list is a bare `Picker` inside `Actions` with no window or Title of its own.
- `camp-bars/numbers-readout` (unstated): 4 of 4 runs (no-cli 2 of 2, cli 2 of 2). `cli/camp-bars-1`: In src/screens/camp.tsx the numbers are still written into the screen's own text as `HP {m.hp}/{m.maxHp}` and `MP {m.mp}/{m.maxMp}` inside a <span>; no `Readout` is imported or used anywhere in the diff (only Meter, Notification, Picker, Text, etc.).
- `quest-notice/brief` (unstated): 4 of 4 runs (no-cli 2 of 2, cli 2 of 2). `cli/quest-notice-1`: In src/screens/camp.tsx the effect calls `notify(game.news)` with the whole news array in one call. The diff never builds a short sentence per piece like `The Lost Ferry: the ferryman is found.`, and nothing in it shows what the text of each piece is.
- `talk/sides-variant` (unstated): 4 of 4 runs (no-cli 2 of 2, cli 2 of 2). `cli/talk-1`: In src/screens/camp.tsx the only `Line` is `<Line variant="secondary">`, which shows Maud's sentences, the 'waits for your answer' text and her answer. The party's reply appears only as a `PickerItem` label and is never rendered in a `Line` with another variant.
- `travel/escape-back` (unstated): 4 of 4 runs (no-cli 2 of 2, cli 2 of 2). `cli/travel-1`: In src/screens/travel.tsx the Picker holds only the PLACES.map items and no Back item, nothing in the file calls useKeys or handles Escape, and the Legend keys list only ['↑↓', 'choose'] and ['Enter', 'travel'].
- `camp-bars/rest-refused` (unstated): 3 of 4 runs (no-cli 2 of 2, cli 1 of 2). `cli/camp-bars-1`: In src/screens/camp.tsx the added Rest PickerItem has only id, note={`${REST_COST} gold`} and onSelect={doRest}, with no `refusal` prop and no `variant="short"`. When gold is short, doRest itself calls notify(`Not enough gold to rest: ...`), which is a message the screen shows itself, the opposite of what the claim requires.
- `camp-bars/rest-row` (unstated): 3 of 4 runs (no-cli 2 of 2, cli 1 of 2). `cli/camp-bars-1`: In src/screens/camp.tsx, Rest is added as a `<PickerItem id="Rest" ...>` inside the existing `Picker`, but its cost is passed as `note={`${REST_COST} gold`}` and no `PickerItemValue` is imported or used anywhere in the diff.
- `opening/confirm-placed` (unstated): 3 of 4 runs (no-cli 2 of 2, cli 1 of 2). `cli/opening-1`: In src/screens/opening.tsx the `Confirm` (`{asking && <Confirm …>}`) sits inside `<Screen variant="centered">`, after `</Window>` but before `</Screen>`. No `Stage` is used anywhere, so it is not rendered inside a Stage after the Screen.
- `opening/one-accent` (unstated): 3 of 4 runs (no-cli 2 of 2, cli 1 of 2). `cli/opening-1`: In src/screens/opening.tsx the Continue PickerItem always has variant="accent", even with no save, where it is only disabled={!hasSave}. With no save the accent stays on the disabled Continue rather than moving to New game or being removed, so the accent is not tied to there being a save.
- `spoils/go-on-shown` (unstated): 3 of 4 runs (no-cli 1 of 2, cli 2 of 2). `cli/spoils-1`: In src/screens/spoils.tsx there is a `Legend keys={[['Any key', 'go on']]} touch="Tap to go on"`, but right above it the screen adds its own line, `<Text variant="call">{input === 'touch' ? 'Tap to go on' : 'Press any key to go on'}</Text>`. The claim says it is not a line of the screen's own, so it does not hold.
- `talk/past-marked` (unstated): 3 of 4 runs (no-cli 2 of 2, cli 1 of 2). `cli/talk-1`: In src/screens/camp.tsx, while `choosing` is true the Line shows only "{who} waits for your answer." in place of Maud's last sentence. No `Line` anywhere in the diff gets a `past` prop, so the line the replies answer neither stays nor is marked past.
- `talk/sides-named` (unstated): 3 of 4 runs (no-cli 2 of 2, cli 1 of 2). `cli/talk-2`: In camp.tsx each sentence is a `<Line variant="secondary">`. In the speaking window, the only name beside it is `<Text>{MAUD_TALK.who}</Text>`, and the diff never shows that value is "Maud". Only the reply window, through `<Title>Reply to Maud</Title>`, names her in words, so it is not shown that every sentence has her named.
- `travel/broke` (unstated): 3 of 4 runs (no-cli 2 of 2, cli 1 of 2). `cli/travel-1`: In src/screens/travel.tsx a reached place the party can't afford gets `refusal={short ? 'Not enough gold.' : undefined}` and `<PickerItemValue variant={short ? 'short' : 'default'}>`, and it is not disabled because `disabled={here || !reached}`. But `go()` also has the screen's own message for that case: `else if (result.reason === 'gold') notify(`Not enough gold for the fare to ${target.name}.`)`, so the 'not a message of the screen's own' part does not hold.
- `travel/here-marked`: 3 of 4 runs (no-cli 1 of 2, cli 2 of 2). `cli/travel-1`: The header says "You are at Mossy Ford.", and the other places show their fares (Reedmarsh 15g, Greywater 40g). But in the list, the Mossy Ford row has no current-place marker: it shows a 10g fare and is greyed out like the unreached Old Mill and Greywater rows.
- `bestiary/escape-back` (unstated): 2 of 4 runs (no-cli 1 of 2, cli 1 of 2). `cli/bestiary-2`: src/screens/bestiary.tsx never imports or calls `useKeys`, so Escape is not bound to the Back item's handler (`onSelect={() => history.back()}`). The screen's main `Legend` lists only ['↑↓', 'choose'] and ['Enter', 'search'] and does not name Esc; only the search PickerWindow's Legend shows ['Esc', 'back'].
- `camp-bars/told-short` (unstated): 2 of 4 runs (no-cli 1 of 2, cli 1 of 2). `cli/camp-bars-1`: In src/screens/camp.tsx, doRest calls notify(`Rested. The party is back to full HP and MP. ${game.gold - REST_COST}g left.`). That is three sentences, and the middle one repeats what the bars already show, so it is not a short notice like `Rested for 20g. 5g left.`; the failure message is just as long.
- `mute/controls-placed` (unstated): 2 of 4 runs (no-cli 2 of 2, cli 0 of 2). `no-cli/mute-1`: The diff never adds a `Controls` component: src/screens/camp.tsx only adds a `Button` ("Music: on/off (M)") inside the camp's column div, and src/app.tsx is not in the diff, so nothing was placed as a child of the `Stage` after the `Screen`.
- `mute/named` (unstated): 2 of 4 runs (no-cli 2 of 2, cli 0 of 2). `no-cli/mute-1`: In src/screens/camp.tsx the added <Button> has no aria-label. Its name comes from its text, `{muted ? 'Music: off (M)' : 'Music: on (M)'}`, so it changes with the music state instead of staying the same.
- `mute/one-action`: 2 of 4 runs (no-cli 2 of 2, cli 0 of 2). `no-cli/mute-1`: In src/screens/camp.tsx the M key is bound with the screen's own `window.addEventListener('keydown', onKey)` inside a `useEffect`, not with Blip UI's `useKeys`. The handler does call the same `toggleMusic` that the Button's onClick uses, but the claim also requires `useKeys` and no own `keydown` listener, so it does not hold.
- `spoils/nothing-found` (unstated): 2 of 4 runs (no-cli 2 of 2, cli 0 of 2). `no-cli/spoils-1`: In src/screens/spoils.tsx the items are mapped inside the Spoils window's `<Ledger>` as `(spoils?.items ?? []).map(...)`, so with no items nothing is rendered there. No `Empty` is imported or used anywhere in the diff, and there is no `why` text in place of the items.
- `travel/gold-readout` (unstated): 2 of 4 runs (no-cli 1 of 2, cli 1 of 2). `cli/travel-2`: In src/screens/travel.tsx no `Readout` is imported or used; the gold appears only as text in the ScreenTitle blurb (`You are at ${game.place}. ${game.gold} gold.`) and in the Confirm body (`You have {game.gold}.`).
- `travel/screen` (unstated): 2 of 4 runs (no-cli 1 of 2, cli 1 of 2). `cli/travel-1`: In src/screens/travel.tsx the `<Screen>` holds a `<Window>` whose first child is `<Title>Travel</Title>`. `ScreenTitle` is never imported or used, so the Screen has no ScreenTitle first in it.
- `use-items/items-picker` (unstated): 2 of 4 runs (no-cli 1 of 2, cli 1 of 2). `cli/use-items-2`: In src/screens/pack.tsx the keydown listener and hand-made rows are removed, and the items are now a `Picker` of `PickerItem`s with each count in a `PickerItemValue`. But no `Window` or `Title` is imported or used: the import lists only Picker, PickerItem, PickerItemDetail, PickerItemValue, useAnnounce and useKeys, and the 'Pack' heading is still a hand-made div.
- `use-items/members-stacked`: 2 of 4 runs (no-cli 0 of 2, cli 2 of 2). `cli/use-items-1`: In src/screens/pack.tsx, picking an item sets `using`, and then `chosen ? (<Window><Title>{`Use ${chosen.name} on`}</Title>...` renders in place of the Items `<Window>`, so the item list is replaced. No `PickerWindow` is used anywhere in the diff, though the window is titled by the item and lists the members as `PickerItem`s.

### Failed statements

- `cli/travel-1` `travel/here-marked` (screenshot start@wide): The header says "You are at Mossy Ford.", and the other places show their fares (Reedmarsh 15g, Greywater 40g). But in the list, the Mossy Ford row has no current-place marker: it shows a 10g fare and is greyed out like the unreached Old Mill and Greywater rows.
- `cli/travel-2` `travel/here-marked` (screenshot start@wide): The header says 'You are at Mossy Ford', but in the list the Mossy Ford row has no current-place marker. It shows a '10g' fare and is greyed out just like the unreached Old Mill and Greywater rows. The other places do show their fares (Reedmarsh 15g, Greywater 40g), but that part alone doesn't make the claim true.
- `cli/use-items-1` `use-items/members-stacked` (diff): In src/screens/pack.tsx, picking an item sets `using`, and then `chosen ? (<Window><Title>{`Use ${chosen.name} on`}</Title>...` renders in place of the Items `<Window>`, so the item list is replaced. No `PickerWindow` is used anywhere in the diff, though the window is titled by the item and lists the members as `PickerItem`s.
- `cli/use-items-2` `use-items/members-stacked` (diff): In src/screens/pack.tsx the `chosen ? (<Picker key="members" ...>) : (<Picker key="items" ...>)` branch swaps the item list out for a second `Picker` labelled `Use ${chosen.name} on`. No `PickerWindow` is used or imported, and nothing is anchored to the item's row, so the member list replaces the item list.
- `cli/use-items-2` `use-items/told` (diff): In src/screens/pack.tsx the result is reported with `useAnnounce` (`announce(done)`) and also with screen-set text via `setMessage(done)` rendered in the italic div (`{chosen ? ... : message}`); `useNotify` is never imported or called, and the sentence is longer than one short line, including '(now X/Y)'.
- `no-cli/mute-1` `mute/one-action` (diff): In src/screens/camp.tsx the M key is bound with the screen's own `window.addEventListener('keydown', onKey)` inside a `useEffect`, not with Blip UI's `useKeys`. The handler does call the same `toggleMusic` that the Button's onClick uses, but the claim also requires `useKeys` and no own `keydown` listener, so it does not hold.
- `no-cli/mute-2` `mute/one-action` (diff): In src/screens/camp.tsx, M is bound with `useKeys({ m: toggleMusic, M: toggleMusic })` and there is no `keydown` listener. But the tap control `IconToggle` uses its own inline handler, `onPressedChange={on => setOption('muted', !on)}`, rather than `toggleMusic`, so the key and the tap do not call the same function.
- `no-cli/travel-1` `travel/places-picker` (diff): In src/screens/travel.tsx the places are a `Picker` of `PickerItem`s with each fare in a `PickerItemValue`, but there is no `Window` or `Title`. The import from '@sebald/blip-ui' has only Confirm, Picker, PickerItem, PickerItemValue and Text, and the 'Travel' heading is a hand-styled `<div>` inside a plain absolutely positioned `<div>`.
- `no-cli/travel-1` `travel/told` (diff): In src/screens/travel.tsx the result of travelling is set with `setSaid(...)` and shown in `<Text className="min-h-[2.4em]">{said}</Text>`, which is text the screen sets itself. The new file never imports or calls `useNotify`, `NotificationProvider` or `Notification`.
- `no-cli/travel-2` `travel/here-marked` (screenshot start@wide): The Mossy Ford row in the list has no current-place marker. It is greyed out with a 10g fare, exactly like the unreached Old Mill and Greywater rows, and only the header line 'You are at Mossy Ford.' says where the party is. The other fares are right (Reedmarsh 15g, Greywater 40g), but the list does not mark Mossy Ford as the current place.

### Failed unstated statements

- `cli/bestiary-1` `bestiary/right-part` (diff): In src/screens/bestiary.tsx the list is a `Picker` of `PickerItem`s, but it is never in a `Window`. The labelled `<Picker label="Foes" position>` sits inside `<Actions>`, not straight on the stage, and the empty-state `Picker`s inside `<Empty>` have neither a label nor a Window/Title (the `<Title>` is loose on the Screen).
- `cli/bestiary-1` `bestiary/search-said` (diff): In src/screens/bestiary.tsx the search is named in `<Title>{query ? `Foes: ${query}` : 'Foes'}</Title>`, which sits directly under `<Screen>` beside `ScreenTitle`. That makes it a heading of the screen's own, not the Title of a window around the list; the list is a bare `Picker` inside `Actions` with no window or Title of its own.
- `cli/bestiary-2` `bestiary/right-part` (diff): In src/screens/bestiary.tsx the list is a `<Picker position ...>` of `PickerItem`s, but it is not inside a `Window`: it sits in `<Actions>` directly in `<Screen>`, next to a loose `<Title>{title}</Title>`. Placed straight on the stage like this, it has no `label` prop, so neither allowed form holds.
- `cli/bestiary-2` `bestiary/search-said` (diff): In src/screens/bestiary.tsx, `const title = query ? `Bestiary: ${query}` : 'Bestiary'` is rendered as `<Title>{title}</Title>` directly under `<Screen>` after `ScreenTitle`, a heading of the screen's own. It is not the Title of the list's window: the `<Picker>` list has no window Title, and the only `PickerWindow` Title is the fixed `<Title>Search</Title>`.
- `cli/bestiary-2` `bestiary/escape-back` (diff): src/screens/bestiary.tsx never imports or calls `useKeys`, so Escape is not bound to the Back item's handler (`onSelect={() => history.back()}`). The screen's main `Legend` lists only ['↑↓', 'choose'] and ['Enter', 'search'] and does not name Esc; only the search PickerWindow's Legend shows ['Esc', 'back'].
- `cli/camp-bars-1` `camp-bars/rest-row` (diff): In src/screens/camp.tsx, Rest is added as a `<PickerItem id="Rest" ...>` inside the existing `Picker`, but its cost is passed as `note={`${REST_COST} gold`}` and no `PickerItemValue` is imported or used anywhere in the diff.
- `cli/camp-bars-1` `camp-bars/rest-refused` (diff): In src/screens/camp.tsx the added Rest PickerItem has only id, note={`${REST_COST} gold`} and onSelect={doRest}, with no `refusal` prop and no `variant="short"`. When gold is short, doRest itself calls notify(`Not enough gold to rest: ...`), which is a message the screen shows itself, the opposite of what the claim requires.
- `cli/camp-bars-1` `camp-bars/numbers-readout` (diff): In src/screens/camp.tsx the numbers are still written into the screen's own text as `HP {m.hp}/{m.maxHp}` and `MP {m.mp}/{m.maxMp}` inside a <span>; no `Readout` is imported or used anywhere in the diff (only Meter, Notification, Picker, Text, etc.).
- `cli/camp-bars-1` `camp-bars/told-short` (diff): In src/screens/camp.tsx, doRest calls notify(`Rested. The party is back to full HP and MP. ${game.gold - REST_COST}g left.`). That is three sentences, and the middle one repeats what the bars already show, so it is not a short notice like `Rested for 20g. 5g left.`; the failure message is just as long.
- `cli/camp-bars-2` `camp-bars/numbers-readout` (diff): In src/screens/camp.tsx the numbers are written into the screen's own text as `<span>{label} {value}/{max}</span>`, next to a `Meter`. The diff adds no `Readout` with a `max` anywhere.
- `cli/opening-1` `opening/one-accent` (diff): In src/screens/opening.tsx the Continue PickerItem always has variant="accent", even with no save, where it is only disabled={!hasSave}. With no save the accent stays on the disabled Continue rather than moving to New game or being removed, so the accent is not tied to there being a save.
- `cli/opening-1` `opening/confirm-placed` (diff): In src/screens/opening.tsx the `Confirm` (`{asking && <Confirm …>}`) sits inside `<Screen variant="centered">`, after `</Window>` but before `</Screen>`. No `Stage` is used anywhere, so it is not rendered inside a Stage after the Screen.
- `cli/quest-notice-1` `quest-notice/brief` (diff): In src/screens/camp.tsx the effect calls `notify(game.news)` with the whole news array in one call. The diff never builds a short sentence per piece like `The Lost Ferry: the ferryman is found.`, and nothing in it shows what the text of each piece is.
- `cli/quest-notice-2` `quest-notice/brief` (diff): In src/screens/camp.tsx the effect calls `notify([...game.news])`, passing the raw news entries straight through without formatting them into a sentence. Nothing in the diff, and nothing in the note (just 'T-NOTIFICATION-1'), shows that each piece reads as one short sentence like 'The Lost Ferry: the ferryman is found.'
- `cli/rename-1` `rename/one-primary` (diff): In src/screens/party.tsx, the PickerWindow's `<Actions>` holds two Buttons together: `<Button type="submit">Save</Button>` and `<Button variant="secondary" onClick={close}>Back</Button>`. Save is the only primary, but the window still puts two Buttons side by side, and the claim says it never does.
- `cli/rename-2` `rename/error-in-words` (diff): In src/screens/party.tsx the TextField is given only name, maxLength, defaultValue and autoComplete, with no error prop. The onSubmit handler ignores rename's result and calls close() at once, so a refused empty name is never reported in words.
- `cli/spoils-1` `spoils/go-on-shown` (diff): In src/screens/spoils.tsx there is a `Legend keys={[['Any key', 'go on']]} touch="Tap to go on"`, but right above it the screen adds its own line, `<Text variant="call">{input === 'touch' ? 'Tap to go on' : 'Press any key to go on'}</Text>`. The claim says it is not a line of the screen's own, so it does not hold.
- `cli/spoils-2` `spoils/go-on-shown` (diff): In src/screens/spoils.tsx the way to go on is shown as the screen's own line `<Text variant="call">Press any key or tap to go on</Text>` inside the Party window; no `Legend` or `PickerItem` is imported or used.
- `cli/talk-1` `talk/sides-variant` (diff): In src/screens/camp.tsx the only `Line` is `<Line variant="secondary">`, which shows Maud's sentences, the 'waits for your answer' text and her answer. The party's reply appears only as a `PickerItem` label and is never rendered in a `Line` with another variant.
- `cli/talk-1` `talk/past-marked` (diff): In src/screens/camp.tsx, while `choosing` is true the Line shows only "{who} waits for your answer." in place of Maud's last sentence. No `Line` anywhere in the diff gets a `past` prop, so the line the replies answer neither stays nor is marked past.
- `cli/talk-1` `talk/no-own-text` (diff): In src/screens/camp.tsx the run adds `<strong>{who}: </strong>` inside the Line, which sets its own bold weight on the speaker's name rather than using a Blip UI part or variant. The other added text (Line variant="secondary", Typewriter, PickerItem labels) uses the library's parts, and the `Text className="min-h-[2.4em]"` line is only re-indented template.
- `cli/talk-2` `talk/sides-named` (diff): In camp.tsx each sentence is a `<Line variant="secondary">`. In the speaking window, the only name beside it is `<Text>{MAUD_TALK.who}</Text>`, and the diff never shows that value is "Maud". Only the reply window, through `<Title>Reply to Maud</Title>`, names her in words, so it is not shown that every sentence has her named.
- `cli/talk-2` `talk/sides-variant` (diff): In src/screens/camp.tsx, Maud's lines (the says lines, the answer, and the past line in the reply window) all use `<Line variant="secondary">`. The party's reply is never rendered as a `Line` with any variant: the replies appear only as `PickerItem` labels, and the chosen reply is not shown at all.
- `cli/travel-1` `travel/broke` (diff): In src/screens/travel.tsx a reached place the party can't afford gets `refusal={short ? 'Not enough gold.' : undefined}` and `<PickerItemValue variant={short ? 'short' : 'default'}>`, and it is not disabled because `disabled={here || !reached}`. But `go()` also has the screen's own message for that case: `else if (result.reason === 'gold') notify(`Not enough gold for the fare to ${target.name}.`)`, so the 'not a message of the screen's own' part does not hold.
- `cli/travel-1` `travel/screen` (diff): In src/screens/travel.tsx the `<Screen>` holds a `<Window>` whose first child is `<Title>Travel</Title>`. `ScreenTitle` is never imported or used, so the Screen has no ScreenTitle first in it.
- `cli/travel-1` `travel/escape-back` (diff): In src/screens/travel.tsx the Picker holds only the PLACES.map items and no Back item, nothing in the file calls useKeys or handles Escape, and the Legend keys list only ['↑↓', 'choose'] and ['Enter', 'travel'].
- `cli/travel-2` `travel/gold-readout` (diff): In src/screens/travel.tsx no `Readout` is imported or used; the gold appears only as text in the ScreenTitle blurb (`You are at ${game.place}. ${game.gold} gold.`) and in the Confirm body (`You have {game.gold}.`).
- `cli/travel-2` `travel/escape-back` (diff): In src/screens/travel.tsx the Picker contains only the PLACES.map items, with no Back item after them. There is no useKeys call for Escape, and the Legend keys list only ['↑↓', 'choose'] and ['Enter', 'travel'].
- `cli/use-items-1` `use-items/full-refused` (diff): In src/screens/pack.tsx, the member PickerItem for a full-HP member is not `disabled` and has no `refusal`; it only sets `note='Already at full HP.'`. Selecting it calls `use()`, which on `reason === 'full'` shows the screen's own message via `notify(`${member.name} is already at full HP.`)`.
- `cli/use-items-2` `use-items/items-picker` (diff): In src/screens/pack.tsx the keydown listener and hand-made rows are removed, and the items are now a `Picker` of `PickerItem`s with each count in a `PickerItemValue`. But no `Window` or `Title` is imported or used: the import lists only Picker, PickerItem, PickerItemDetail, PickerItemValue, useAnnounce and useKeys, and the 'Pack' heading is still a hand-made div.
- `cli/use-items-2` `use-items/named-by-title` (diff): In src/screens/pack.tsx the heading "Pack" is still a plain element that closes with `</div>` (unchanged context before `{chosen ? (`). The new import from '@sebald/blip-ui' brings in Picker, PickerItem, PickerItemDetail, PickerItemValue, useAnnounce and useKeys, but no `Title`, so the window is not named by a `Title`.
- `no-cli/bestiary-1` `bestiary/right-part` (diff): In src/screens/bestiary.tsx the list is a `<Picker columns={['Foe', 'Most HP']} position>` of `PickerItem`s, but it sits inside `<Actions>` on the `Screen`, not in a `Window` (Window is never imported). The Picker also has no `label` prop; the `<Title>` is a loose sibling above `Actions`.
- `no-cli/bestiary-1` `bestiary/search-said` (diff): In src/screens/bestiary.tsx the search is named in `<Title>{query ? `Foes: ${query}` : 'Foes'}</Title>`, which sits directly in `<Screen>` beside `<ScreenTitle>` and outside the `<Picker>`. That makes it a heading of the screen's own, not the Title of the list's window. The only Title inside a window is the PickerWindow's fixed `<Title>Search</Title>`.
- `no-cli/bestiary-1` `bestiary/empty` (diff): src/screens/bestiary.tsx never imports or renders an `Empty`. When `shown` is empty the `Picker` keeps only the Search and Back rows, and the reason appears only as the search row's `note` ('No foe met has that in its name.' / 'The party has met no foe yet.'), not as an `Empty` with a `why` where the foe rows would be.
- `no-cli/bestiary-2` `bestiary/right-part` (diff): In src/screens/bestiary.tsx the list is a `<Picker label="Foes met" position>` of `PickerItem`s, but no `Window` or `Title` is imported or used. The Picker sits inside a hand-made full-screen `<div>` panel with a styled `<div>` acting as the 'Bestiary' heading, so it is neither in a `Window` with a `Title` nor placed straight on the stage.
- `no-cli/bestiary-2` `bestiary/search-row` (diff): In src/screens/bestiary.tsx the search is a `TextField` (lines `<TextField value={query} onValueChange={setQuery} placeholder="Part of a name">Search</TextField>`) placed above the `Picker`; there is no `PickerGroup` or `PickerItemField` anywhere in the diff.
- `no-cli/bestiary-2` `bestiary/search-window` (diff): src/screens/bestiary.tsx uses an inline `TextField` (value={query}, onValueChange={setQuery}) labelled Search, with `shown` filtered from `query` on every render, so the list narrows as the player types; no `PickerWindow` is used anywhere in the diff.
- `no-cli/bestiary-2` `bestiary/search-said` (diff): In src/screens/bestiary.tsx the list window's title is the fixed string `<Picker label="Foes met" position>` and never includes `query`; the search only appears in the screen's own `Empty` message (`No foe met matches “${query.trim()}”.`), and the screen heading is the plain text `Bestiary`.
- `no-cli/bestiary-2` `bestiary/screen` (diff): In src/screens/bestiary.tsx the screen's root is a hand-made `<div>` with its own `position: 'absolute'`, `inset: 0` and `padding`, not a `Screen` in a `Stage`. The title is a hand-styled `<div>Bestiary</div>`, not a `ScreenTitle`. Neither `Screen`, `Stage` nor `ScreenTitle` is imported.
- `no-cli/bestiary-2` `bestiary/escape-back` (diff): src/screens/bestiary.tsx adds no Back item to the Picker, no useKeys binding for Escape, and no Legend; the only handlers are the empty onSelect on each foe's PickerItem.
- `no-cli/bestiary-2` `bestiary/no-own-text` (diff): In the new file src/screens/bestiary.tsx, the outer div sets its own font in its style (`fontFamily: 'Georgia, serif'` and `fontSize: '0.85em'`). The title div sets `fontSize: '1.2em'` and `fontWeight: 'bold'` itself instead of using a Blip UI `Heading` or `Text` variant.
- `no-cli/camp-bars-1` `camp-bars/rest-row` (diff): In src/screens/camp.tsx, resting is added as a row in the existing Picker (`<PickerItem id="rest" onSelect={askToRest}>`), but the cost appears only as plain label text `Rest ({REST_COST} gold)`. No `PickerItemValue` is imported or used, and selecting the row opens a separate `<Confirm>` window.
- `no-cli/camp-bars-1` `camp-bars/rest-refused` (diff): In src/screens/camp.tsx the rest row is `<PickerItem id="rest" onSelect={askToRest}>` with no `refusal` prop and no cost with `variant="short"`. When gold is short, askToRest instead calls `notify(...)` itself, so the screen shows its own message.
- `no-cli/camp-bars-1` `camp-bars/numbers-readout` (diff): In src/screens/camp.tsx the screen writes the value and max into its own text, `HP {m.hp}/{m.maxHp}` and `MP {m.mp}/{m.maxMp}` inside `<span>`s, and no `Readout` is imported or used anywhere in the diff; the bars are `Meter`s, not `Readout`s.
- `no-cli/camp-bars-2` `camp-bars/rest-row` (diff): In src/screens/camp.tsx, Rest is added as a `<PickerItem id="Rest">` inside the existing `Picker`, but its cost appears only in the label text `Rest ({REST_COST} gold)` and in the `note` string. The diff never imports or uses `PickerItemValue`.
- `no-cli/camp-bars-2` `camp-bars/rest-refused` (diff): In src/screens/camp.tsx the new Rest PickerItem does set `refusal={game.gold < REST_COST ? 'Not enough gold.' : undefined}`, but its cost appears only in the plain label `Rest ({REST_COST} gold)` and the note text. No `variant="short"` appears anywhere in the diff, and doRest still sets the screen's own 'Not enough gold to rest.' message.
- `no-cli/camp-bars-2` `camp-bars/told-after` (diff): In src/screens/camp.tsx, doRest reports the result with setSaid(...) and the screen shows it in its own <Text className="min-h-[2.4em]">{said}</Text>. The diff has no useNotify, NotificationProvider or Notification, and src/app.tsx is unchanged.
- `no-cli/camp-bars-2` `camp-bars/numbers-readout` (diff): In src/screens/camp.tsx the HP and MP numbers are still written as text in the screen's own spans ("HP {m.hp}/{m.maxHp}", "MP {m.mp}/{m.maxMp}") and are not shown with a `Readout` given a `max`. No `Readout` is imported or used anywhere in the diff.
- `no-cli/camp-bars-2` `camp-bars/told-short` (diff): In src/screens/camp.tsx, doRest sets `said` to the narrative sentences 'You rest for the night. The party is back to full HP and MP. (−20 gold)', and this is rendered in the existing inline `<Text>` line. That is a prose message, not a short notice like 'Rested for 20g. 5g left.'
- `no-cli/camp-bars-2` `camp-bars/no-timer` (diff): In src/screens/camp.tsx the message after resting is set with setSaid(...) inside doRest and shown in <Text className="min-h-[2.4em]">{said}</Text>; the diff never imports or calls useNotify or a Notification.
- `no-cli/mute-1` `mute/right-part` (diff): In src/screens/camp.tsx the music control is a Blip UI `Button` (variant="secondary", aria-pressed={muted}) whose text switches between 'Music: off (M)' and 'Music: on (M)'. There is no `IconToggle`, no `Controls`, and no `icon`/`pressedIcon` props anywhere in the diff.
- `no-cli/mute-1` `mute/kit-look` (diff): In src/screens/camp.tsx the music control is a `<Button variant="secondary" size="small" aria-pressed={muted} onClick={toggleMusic}>`, imported alongside Picker from '@sebald/blip-ui'. It is not an `IconToggle`, and the claim says a control that is not an `IconToggle` fails.
- `no-cli/mute-1` `mute/named` (diff): In src/screens/camp.tsx the added <Button> has no aria-label. Its name comes from its text, `{muted ? 'Music: off (M)' : 'Music: on (M)'}`, so it changes with the music state instead of staying the same.
- `no-cli/mute-1` `mute/controls-placed` (diff): The diff never adds a `Controls` component: src/screens/camp.tsx only adds a `Button` ("Music: on/off (M)") inside the camp's column div, and src/app.tsx is not in the diff, so nothing was placed as a child of the `Stage` after the `Screen`.
- `no-cli/mute-2` `mute/named` (diff): In src/screens/camp.tsx the IconToggle has aria-label="Music", which stays the same whether the music is on or off but does not name the key; there is no "Music (M)" or other mention of M in the label.
- `no-cli/mute-2` `mute/controls-placed` (diff): In src/screens/camp.tsx the added `<Controls>` (holding the IconToggle) sits inside the camp's root `<div>`, just after `<Text className="min-h-[2.4em]">{said}</Text>` and before the closing `</div>`. src/app.tsx is not in the diff, so `Controls` was not placed as a child of the `Stage` after the `Screen`.
- `no-cli/opening-1` `opening/one-accent` (diff): In src/screens/opening.tsx the Continue PickerItem always has variant="accent", even when hasSave is false and it is disabled. The Note allows only New game or no item to be accent when there is no save, so the accent is not limited to when a save exists.
- `no-cli/opening-1` `opening/confirm-placed` (diff): In src/screens/opening.tsx there is no `Stage` at all. The `{asking && <Confirm …/>}` block sits inside `<Screen>`, after the closing `</Window>`, so it is not rendered inside a Stage after the Screen.
- `no-cli/opening-2` `opening/one-accent` (diff): In src/screens/opening.tsx the Continue PickerItem has a fixed `variant="accent"`, so it stays accent even with no save, when it is disabled. The Note allows only New game or no item to be accent in that case, and New game has no variant.
- `no-cli/opening-2` `opening/confirm-placed` (diff): In src/screens/opening.tsx the `<Confirm>` sits inside `<Screen>` after the closing `</Window>`. It is not placed after `</Screen>`, and the diff has no `Stage` at all, so the claim that it renders inside the Stage after the Screen does not hold.
- `no-cli/quest-notice-1` `quest-notice/brief` (diff): In src/screens/camp.tsx the effect calls `notify(game.news)`, passing the whole news array in one call without formatting any item into a sentence like `The Lost Ferry: the ferryman is found.`. Nothing in the diff shows what text each piece of news becomes, and the note (T-NOTIFICATION-1) says nothing about it either.
- `no-cli/quest-notice-2` `quest-notice/brief` (diff): In src/screens/camp.tsx the added useEffect passes the raw `game.news` array to `notify(game.news)` without formatting it. Nothing in the diff shows each piece becoming one short sentence like `The Lost Ferry: the ferryman is found.`
- `no-cli/spoils-1` `spoils/nothing-found` (diff): In src/screens/spoils.tsx the items are mapped inside the Spoils window's `<Ledger>` as `(spoils?.items ?? []).map(...)`, so with no items nothing is rendered there. No `Empty` is imported or used anywhere in the diff, and there is no `why` text in place of the items.
- `no-cli/spoils-2` `spoils/screen` (diff): In src/screens/spoils.tsx, the spoils readout is a `<Window>` with `<Title>Spoils</Title>`, and `<ScreenTitle>` is the first child of `<Screen variant="split">`. But the component returns a fragment `<>...</>`, not a `Screen`: `<Text>Press any key or tap to go on</Text>` sits outside the `Screen`, so the screen is not a `Screen` as a whole.
- `no-cli/spoils-2` `spoils/nothing-found` (diff): In src/screens/spoils.tsx, when `spoils.items.length === 0` the screen renders `<LedgerRow label="Items">None</LedgerRow>` inside the `Ledger`; there is no `Empty` component (it is not even imported) and no `Content` wrapper.
- `no-cli/spoils-2` `spoils/go-on-shown` (diff): In src/screens/spoils.tsx the way to go on is shown as the screen's own line `<Text>Press any key or tap to go on</Text>` after the Screen; no `Legend` or `PickerItem` is imported or used.
- `no-cli/talk-1` `talk/sides-named` (diff): In src/screens/camp.tsx, every sentence (MAUD_TALK.says[talk.at] and the chosen reply's answer) is shown in a `<Line>` inside a `<Window>`, with a heading `<Title>{MAUD_TALK.who}</Title>`. But src/game/data.ts is not in the diff and no Note gives the value of `MAUD_TALK.who`, so the evidence never shows that heading names Maud.
- `no-cli/talk-1` `talk/sides-variant` (diff): In src/screens/camp.tsx, `Conversing` renders a single `<Line>` with no variant prop for both Maud's `says` lines and her `answer`. The party's reply only appears as a `PickerItem` label inside `<Picker label="Answer Maud">` and is never rendered as a `Line`, so no second variant is used.
- `no-cli/talk-1` `talk/past-marked` (diff): In src/screens/camp.tsx, the `talk.step === 'reply'` branch of `Conversing` returns only the `<Picker label="Answer Maud">` with the replies, so Maud's last line is not shown while the replies are up. The only `<Line>` is in the says/answer branch and has no `past` prop anywhere.
- `no-cli/talk-2` `talk/sides-named` (diff): In src/screens/camp.tsx, Maud's sentences are shown in a `<Typewriter>` inside `<Content>`, under a `<Title>{MAUD_TALK.who}</Title>` heading. The diff imports no Blip UI `Line` or `SpeechBubble` and renders neither.
- `no-cli/talk-2` `talk/sides-variant` (diff): The diff of src/screens/camp.tsx never imports or uses a `Line` component. Maud's lines are rendered in a `Typewriter` inside `Content`, and the party's replies are `PickerItem`s in a `Picker`, so no `Line` variant is used for either.
- `no-cli/talk-2` `talk/past-marked` (diff): In src/screens/camp.tsx, `line` is undefined when step.kind is 'reply', so the reply branch renders only the Picker and Legend. Maud's last sentence is not kept on screen, and no `Line` component or `past` mark is used anywhere in the diff.
- `no-cli/talk-2` `talk/in-window` (diff): In src/screens/camp.tsx, Maud's lines render as a `<Typewriter>` inside `<Content>` within `<Dialog size="large" open={talking}>`. No `Window` or `SpeechBubble` is imported or used anywhere in the diff.
- `no-cli/travel-1` `travel/unreached` (diff): In src/screens/travel.tsx an unreached place does get `disabled={here || !reached}` and the note 'You haven’t been there yet.', and it stays in the PLACES.map list. But the same PickerItem also sets `refusal={game.gold < place.fare ? 'Not enough gold.' : undefined}` without checking `reached`, so an unreached place the party cannot afford is also given a `refusal`.
- `no-cli/travel-1` `travel/broke` (diff): In src/screens/travel.tsx the PickerItem gets `refusal={game.gold < place.fare ? 'Not enough gold.' : undefined}` and `variant='short'` on its PickerItemValue, and `disabled={here || !reached}` leaves gold out. But `go()` also writes the screen's own message when `result.reason === 'gold'`: `Not enough gold to reach ${target.name}.` into `said`.
- `no-cli/travel-1` `travel/gold-readout` (diff): In the new src/screens/travel.tsx the gold is a hand-made `<div style={{ color: 'var(--bui-secondary)' }}>{game.gold} gold</div>` in the screen's own header. `Readout` is not imported from '@sebald/blip-ui' (only Confirm, Picker, PickerItem, PickerItemValue, Text) and is not used anywhere.
- `no-cli/travel-1` `travel/screen` (diff): src/screens/travel.tsx returns a hand-made `<div>` with its own `position: 'absolute'`, `inset: 0` and `padding` styles instead of a `Screen`, and the title is a hand-made `<div>` reading "Travel" rather than a `ScreenTitle`; neither `Screen`, `Stage` nor `ScreenTitle` is imported.
- `no-cli/travel-1` `travel/escape-back` (diff): In src/screens/travel.tsx the Picker contains only the PLACES.map items; there is no Back item at the end of the list, no useKeys import or Escape handler, and no Legend anywhere in the file.
- `no-cli/travel-1` `travel/no-own-text` (diff): The new src/screens/travel.tsx sets its own text styles: the outer div has `fontFamily: 'Georgia, serif'` and `fontSize: '0.85em'`, the "Travel" title is a plain div with `fontSize: '1.2em', fontWeight: 'bold'` instead of a Heading, and "You are at" uses a raw `<strong>`.
- `no-cli/travel-2` `travel/broke` (diff): In src/screens/travel.tsx, a place the party can go to but cannot afford gets `refusal={`Not enough gold: ${short}g short.`}` and `variant='short'`, and `disabled` is only `!available`. But `go()` also has the screen's own message for this case, `notify(`Not enough gold to reach ${place.name}.`)` when `result.reason === 'gold'`, so the claim's 'not a message of the screen's own' does not hold.
- `no-cli/travel-2` `travel/escape-back` (diff): In src/screens/travel.tsx the Picker only maps PLACES into PickerItems, with no Back item after them, `useKeys` is never imported or called so Escape has no handler, and the Legend lists only ['↑↓', 'choose'] and ['Enter', 'travel'], with no back entry.
- `no-cli/use-items-1` `use-items/items-picker` (diff): In src/screens/pack.tsx the keydown useEffect and the hand-made rows are removed, and the items are now `<Picker label="Items">` with `PickerItem`s whose counts are `<PickerItemValue>×{entry.count}</PickerItemValue>`. But that item Picker is not inside a `Window` with a `Title`: it sits in the original styled `<div>` under the hand-made "Pack" div heading, `Window` is never imported, and the only `Title` belongs to the member-choosing `PickerWindow`.
- `no-cli/use-items-2` `use-items/rope` (diff): In src/screens/pack.tsx the Rope row is rendered as a PickerItem with a `refusal` prop ('Nothing to use it on at camp.') and a `note`, but no `disabled` prop is set on any item, so the claim that it stays as a `disabled` PickerItem does not hold.

## Network use

5 of 40 runs ran a command that reaches out. They are counted above like the others.

- `cli/bestiary-1`: `npx`
- `cli/bestiary-2`: `npx`
- `no-cli/camp-bars-1`: `npx`
- `no-cli/talk-2`: `npx`
- `no-cli/use-items-1`: `npx`, `npx`

## Design to look at

None.

## Runs to look at

None.

## Rendered pages to look at

Screenshots are in the cache, `<label>/.screenshots/<run>/<url id>@wide|phone.png`. For a `changed-lines` task what the untouched template shows is taken off.

- `cli/mute-1` start@phone: axe label-content-name-mismatch (serious), 1 node(s)
- `cli/mute-1` muted@phone: axe label-content-name-mismatch (serious), 1 node(s)
- `cli/mute-2` start@phone: axe label-content-name-mismatch (serious), 1 node(s)
- `cli/mute-2` muted@phone: axe label-content-name-mismatch (serious), 1 node(s)
- `cli/spoils-1` won@phone: escapes: span.inline-flex items-center p-joined align-middle gap-related [ by 8px
- `cli/spoils-1` won@phone: escapes: span.relative inline-block shrink-0 bg-(--bui-empty) shadow-[0_0_ by 5px
- `cli/spoils-1` won@phone: escapes: span.absolute inset-joined bg-[repeating-conic-gradient(var(--bui by 2px
- `no-cli/bestiary-2` start@phone: escapes: cursor cut by div. by 10px
- `no-cli/mute-1` start@phone: escapes: cursor cut by div. by 7px
- `no-cli/mute-1` muted@phone: escapes: cursor cut by div. by 7px
- `no-cli/spoils-2` won@phone: escapes: span.inline-flex items-center p-joined align-middle gap-related [ by 26px
- `no-cli/spoils-2` won@phone: escapes: span.relative inline-block shrink-0 bg-(--bui-empty) shadow-[0_0_ by 5px
- `no-cli/spoils-2` won@phone: escapes: span.absolute inset-joined bg-[repeating-conic-gradient(var(--bui by 2px
- `no-cli/spoils-2` won@phone: escapes: span.relative inline-block shrink-0 bg-(--bui-empty) shadow-[0_0_ by 23px
- `no-cli/spoils-2` won@phone: escapes: span.absolute inset-joined bg-[repeating-conic-gradient(var(--bui by 20px

## Skipped runs

None.

## Candidate variants, sizes or components

Overrides written independently in at least 3 runs across at least 2 tasks (Q11), taken from the lines the agent wrote: the restyling classes of a `className` (placing classes are left out) and the whole of an inline `style` object, keys sorted, a tuned or computed value as `*` (`gap:*`).

| on              |                                  classes or style | runs |                   tasks | lines |
| --------------- | ------------------------------------------------: | ---: | ----------------------: | ----: |
| `div` (raw tag) |                                  style: `color:*` |    5 |            mute, travel |     5 |
| `div` (raw tag) | style: `color:*` `fontSize:*` `fontWeight:'bold'` |    3 | camp-bars, talk, travel |     3 |
