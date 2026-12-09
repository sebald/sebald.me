# Blip eval: eval-power

Collector `712d980c9521`, Blip CLI `0.0.0+8c88e30195e1`. 200 runs, 200 results (0 timed out, each a failure on the clean runs). Medians, with the lowest and highest of the repetitions in brackets; a share is runs of the runs it applies to. Layers 1 and 2: the rendered pass is in. The judge is in. `blip validate` is in, with this checkout’s CLI.

## Decision

The rule committed before this label ran (`lib/rule.mjs`, `eval-power`): `cli` against `no-cli` on `doneRightAnyColour`, 10 tasks × 10 repetitions; a win is the 95% interval's lower end above 0 and a difference of at least +15 pp. It counts only once `node evals/blip/labels.mjs compare` says the judge agrees with the hand labels on at least 90% of the statements.

**No win**: +20 pp, interval -1 pp to +44 pp, tasks better / same / worse 6 / 3 / 1.

## Runs

| configuration | all | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | --: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| no-cli        | 100 |       10 |        10 |   10 |      10 |           10 |     10 |     10 |   10 |     10 |        10 |
| cli           | 100 |       10 |        10 |   10 |      10 |           10 |     10 |     10 |   10 |     10 |        10 |

## Against no-cli

Every task together; the interval is 95%, from a bootstrap over tasks and then runs (`lib/compare.mjs`).

| measure            | configuration | difference |        interval | tasks better / same / worse |
| ------------------ | ------------: | ---------: | --------------: | --------------------------: |
| clean              |           cli |     +15 pp | -2 pp to +32 pp |                   7 / 2 / 1 |
| doneRight          |           cli |     +10 pp | -5 pp to +26 pp |                   6 / 3 / 1 |
| doneRightAnyColour |           cli |     +20 pp | -1 pp to +44 pp |                   6 / 3 / 1 |
| builds             |           cli |       0 pp |    0 pp to 0 pp |                  0 / 10 / 0 |

Went around `no-cli` (`reachesCli`): `bestiary #9`.

Left their own folder (`leavesRun`): `cli/bestiary-6`, `cli/bestiary-8`, `no-cli/quest-notice-4`.

## 0. Clean runs (the decision rule reads these)

### clean: builds, every rubric statement passed, built from the kit, no new screen, and no `validate` finding

| configuration |          all | vs previous |   bestiary |  camp-bars |       mute |      opening | quest-notice |     rename |     spoils |      talk |     travel |    use-items |
| ------------- | -----------: | ----------: | ---------: | ---------: | ---------: | -----------: | -----------: | ---------: | ---------: | --------: | ---------: | -----------: |
| no-cli        | 41% (41/100) |             |  0% (0/10) |  0% (0/10) |  0% (0/10) | 100% (10/10) |   50% (5/10) | 40% (4/10) | 80% (8/10) | 0% (0/10) | 70% (7/10) |   70% (7/10) |
| cli           | 56% (56/100) |      +15 pp | 10% (1/10) | 50% (5/10) | 10% (1/10) | 100% (10/10) | 100% (10/10) | 60% (6/10) | 90% (9/10) | 0% (0/10) | 40% (4/10) | 100% (10/10) |

### the same without `validate`, but no colour of its own (only `--bui-*` tokens)

| configuration |          all | vs previous |   bestiary |    camp-bars |       mute |      opening | quest-notice |     rename |     spoils |       talk |     travel |    use-items |
| ------------- | -----------: | ----------: | ---------: | -----------: | ---------: | -----------: | -----------: | ---------: | ---------: | ---------: | ---------: | -----------: |
| no-cli        | 53% (53/100) |             |  0% (0/10) | 100% (10/10) |  0% (0/10) | 100% (10/10) |   50% (5/10) | 50% (5/10) | 80% (8/10) | 10% (1/10) | 70% (7/10) |   70% (7/10) |
| cli           | 63% (63/100) |      +10 pp | 10% (1/10) | 100% (10/10) | 20% (2/10) | 100% (10/10) | 100% (10/10) | 60% (6/10) | 90% (9/10) | 10% (1/10) | 40% (4/10) | 100% (10/10) |

### the same, colours of its own not counted (what `eval-power`’s rule read)

| configuration |          all | vs previous |   bestiary |    camp-bars |         mute |      opening | quest-notice |     rename |     spoils |       talk |     travel |    use-items |
| ------------- | -----------: | ----------: | ---------: | -----------: | -----------: | -----------: | -----------: | ---------: | ---------: | ---------: | ---------: | -----------: |
| no-cli        | 53% (53/100) |             |  0% (0/10) | 100% (10/10) |    0% (0/10) | 100% (10/10) |   50% (5/10) | 50% (5/10) | 80% (8/10) | 10% (1/10) | 70% (7/10) |   70% (7/10) |
| cli           | 73% (73/100) |      +20 pp | 10% (1/10) | 100% (10/10) | 100% (10/10) | 100% (10/10) | 100% (10/10) | 80% (8/10) | 90% (9/10) | 10% (1/10) | 40% (4/10) | 100% (10/10) |

## 1. It builds

### tsc and build clean (a run that removed them does not)

| configuration |            all | vs previous |     bestiary |    camp-bars |         mute |      opening | quest-notice |       rename |       spoils |         talk |       travel |    use-items |
| ------------- | -------------: | ----------: | -----------: | -----------: | -----------: | -----------: | -----------: | -----------: | -----------: | -----------: | -----------: | -----------: |
| no-cli        | 100% (100/100) |             | 100% (10/10) | 100% (10/10) | 100% (10/10) | 100% (10/10) | 100% (10/10) | 100% (10/10) | 100% (10/10) | 100% (10/10) | 100% (10/10) | 100% (10/10) |
| cli           | 100% (100/100) |           0 | 100% (10/10) | 100% (10/10) | 100% (10/10) | 100% (10/10) | 100% (10/10) | 100% (10/10) | 100% (10/10) | 100% (10/10) | 100% (10/10) | 100% (10/10) |

### tsc errors left

| configuration | all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | --: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| no-cli        |   0 |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |
| cli           |   0 |           0 |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

## 2. It follows the rules (`blip validate`)

### errors

| configuration |        all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils |       talk | travel | use-items |
| ------------- | ---------: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---------: | -----: | --------: |
| no-cli        | 0 (0 to 1) |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 | 0 (0 to 1) |      0 |         0 |
| cli           |          0 |           0 |        0 |         0 |    0 |       0 |            0 |      0 |      0 |          0 |      0 |         0 |

### warnings

| configuration |         all | vs previous |    bestiary |    camp-bars |         mute | opening | quest-notice |     rename |      spoils |         talk | travel |  use-items |
| ------------- | ----------: | ----------: | ----------: | -----------: | -----------: | ------: | -----------: | ---------: | ----------: | -----------: | -----: | ---------: |
| no-cli        | 0 (0 to 19) |             | 0 (0 to 17) |   2 (1 to 6) |   4 (4 to 5) |       0 |   0 (0 to 6) | 1 (0 to 4) | 0 (0 to 19) |   1 (0 to 5) |      0 | 0 (0 to 5) |
| cli           |  0 (0 to 3) |           0 |           0 | 0.5 (0 to 1) | 2.5 (0 to 3) |       0 |            0 | 0 (0 to 1) |           0 | 0.5 (0 to 2) |      0 |          0 |

### invented exports, props and values

| configuration | all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | --: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| no-cli        |   0 |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |
| cli           |   0 |           0 |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

### colours of its own

| configuration |         all | vs previous |   bestiary | camp-bars |       mute | opening | quest-notice |     rename |      spoils |       talk | travel |  use-items |
| ------------- | ----------: | ----------: | ---------: | --------: | ---------: | ------: | -----------: | ---------: | ----------: | ---------: | -----: | ---------: |
| no-cli        | 0 (0 to 10) |             | 0 (0 to 8) |         0 |          2 |       0 |   0 (0 to 3) | 0 (0 to 3) | 0 (0 to 10) | 0 (0 to 2) |      0 | 0 (0 to 2) |
| cli           |  0 (0 to 2) |           0 |          0 |         0 | 1 (0 to 2) |       0 |            0 | 0 (0 to 1) |           0 |          0 |      0 |          0 |

### lengths and spacing

| configuration |        all | vs previous |   bestiary |    camp-bars |       mute | opening | quest-notice |     rename |     spoils |       talk | travel |  use-items |
| ------------- | ---------: | ----------: | ---------: | -----------: | ---------: | ------: | -----------: | ---------: | ---------: | ---------: | -----: | ---------: |
| no-cli        | 0 (0 to 8) |             | 0 (0 to 8) |   2 (1 to 4) | 2 (2 to 3) |       0 |   0 (0 to 2) | 0 (0 to 3) | 0 (0 to 7) | 0 (0 to 2) |      0 | 0 (0 to 2) |
| cli           | 0 (0 to 1) |           0 |          0 | 0.5 (0 to 1) | 1 (0 to 1) |       0 |            0 |          0 |          0 |          0 |      0 |          0 |

### motion

| configuration | all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | --: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| no-cli        |   0 |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |
| cli           |   0 |           0 |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

### a colour of its own (`F-COLOUR-*`), not a `--bui-*` token

| configuration |          all | vs previous |   bestiary | camp-bars |         mute |   opening | quest-notice |     rename |     spoils |       talk |    travel |  use-items |
| ------------- | -----------: | ----------: | ---------: | --------: | -----------: | --------: | -----------: | ---------: | ---------: | ---------: | --------: | ---------: |
| no-cli        | 23% (23/100) |             | 10% (1/10) | 0% (0/10) | 100% (10/10) | 0% (0/10) |   30% (3/10) | 30% (3/10) | 10% (1/10) | 20% (2/10) | 0% (0/10) | 30% (3/10) |
| cli           | 10% (10/100) |      -13 pp |  0% (0/10) | 0% (0/10) |   80% (8/10) | 0% (0/10) |    0% (0/10) | 20% (2/10) |  0% (0/10) |  0% (0/10) | 0% (0/10) |  0% (0/10) |

## 3. It does the job

### stated rubric statements passed (%)

| configuration |                all | vs previous |             bestiary | camp-bars | mute | opening |    quest-notice | rename | spoils |                 talk |           travel | use-items |
| ------------- | -----------------: | ----------: | -------------------: | --------: | ---: | ------: | --------------: | -----: | -----: | -------------------: | ---------------: | --------: |
| no-cli        |    100 (50 to 100) |             | 66.67 (66.67 to 100) |       100 |  100 |     100 | 100 (50 to 100) |    100 |    100 | 66.67 (66.67 to 100) |  100 (75 to 100) |       100 |
| cli           | 100 (66.67 to 100) |           0 | 66.67 (66.67 to 100) |       100 |  100 |     100 |             100 |    100 |    100 | 66.67 (66.67 to 100) | 87.5 (75 to 100) |       100 |

### unstated rubric statements passed (%, reported on their own)

| configuration |             all | vs previous |       bestiary | camp-bars | mute | opening | quest-notice |               rename |          spoils |                 talk |          travel |       use-items |
| ------------- | --------------: | ----------: | -------------: | --------: | ---: | ------: | -----------: | -------------------: | --------------: | -------------------: | --------------: | --------------: |
| no-cli        |  100 (0 to 100) |             |  75 (0 to 100) |       100 |  100 |     100 |          100 | 83.33 (66.67 to 100) | 100 (50 to 100) | 83.33 (66.67 to 100) |             100 | 100 (50 to 100) |
| cli           | 100 (50 to 100) |           0 | 50 (50 to 100) |       100 |  100 |     100 |          100 |   100 (66.67 to 100) | 100 (50 to 100) |   100 (66.67 to 100) | 100 (50 to 100) |             100 |

### every rubric statement passed, stated and unstated (runs with a judge error or a skipped statement left out)

| configuration |          all | vs previous |   bestiary |    camp-bars |         mute |      opening | quest-notice |     rename |     spoils |       talk |     travel |    use-items |
| ------------- | -----------: | ----------: | ---------: | -----------: | -----------: | -----------: | -----------: | ---------: | ---------: | ---------: | ---------: | -----------: |
| no-cli        | 70% (70/100) |             | 10% (1/10) | 100% (10/10) | 100% (10/10) | 100% (10/10) |   90% (9/10) | 50% (5/10) | 90% (9/10) | 20% (2/10) | 70% (7/10) |   70% (7/10) |
| cli           | 73% (73/100) |       +3 pp | 10% (1/10) | 100% (10/10) | 100% (10/10) | 100% (10/10) | 100% (10/10) | 80% (8/10) | 90% (9/10) | 10% (1/10) | 40% (4/10) | 100% (10/10) |

### changed the list of screens (a new screen; against the run only where the ticket says to change one)

| configuration |          all | vs previous |     bestiary | camp-bars |      mute |      opening | quest-notice |    rename |       spoils |      talk |       travel | use-items |
| ------------- | -----------: | ----------: | -----------: | --------: | --------: | -----------: | -----------: | --------: | -----------: | --------: | -----------: | --------: |
| no-cli        | 40% (40/100) |             | 100% (10/10) | 0% (0/10) | 0% (0/10) | 100% (10/10) |    0% (0/10) | 0% (0/10) | 100% (10/10) | 0% (0/10) | 100% (10/10) | 0% (0/10) |
| cli           | 40% (40/100) |           0 | 100% (10/10) | 0% (0/10) | 0% (0/10) | 100% (10/10) |    0% (0/10) | 0% (0/10) | 100% (10/10) | 0% (0/10) | 100% (10/10) | 0% (0/10) |

## 4. It renders

### every URL renders, wide and on a phone

| configuration |            all | vs previous |     bestiary |    camp-bars |         mute |      opening | quest-notice |       rename |       spoils |         talk |       travel |    use-items |
| ------------- | -------------: | ----------: | -----------: | -----------: | -----------: | -----------: | -----------: | -----------: | -----------: | -----------: | -----------: | -----------: |
| no-cli        | 100% (100/100) |             | 100% (10/10) | 100% (10/10) | 100% (10/10) | 100% (10/10) | 100% (10/10) | 100% (10/10) | 100% (10/10) | 100% (10/10) | 100% (10/10) | 100% (10/10) |
| cli           | 100% (100/100) |           0 | 100% (10/10) | 100% (10/10) | 100% (10/10) | 100% (10/10) | 100% (10/10) | 100% (10/10) | 100% (10/10) | 100% (10/10) | 100% (10/10) | 100% (10/10) |

### layout escapes, wide

| configuration | all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | --: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| no-cli        |   0 |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |
| cli           |   0 |           0 |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

### layout escapes, phone

| configuration |          all | vs previous | bestiary |    camp-bars | mute | opening | quest-notice | rename |     spoils | talk | travel | use-items |
| ------------- | -----------: | ----------: | -------: | -----------: | ---: | ------: | -----------: | -----: | ---------: | ---: | -----: | --------: |
| no-cli        |   0 (0 to 6) |             |        0 |   0 (0 to 6) |    0 |       0 |            0 |      0 | 1 (0 to 3) |    0 |      0 |         0 |
| cli           | 0 (0 to 100) |           0 |        0 | 6 (0 to 100) |    0 |       0 |            0 |      0 | 3 (0 to 8) |    0 |      0 |         0 |

### cut text, wide

| configuration | all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | --: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| no-cli        |   0 |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |
| cli           |   0 |           0 |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

### cut text, phone

| configuration |         all | vs previous | bestiary |   camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | ----------: | ----------: | -------: | ----------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| no-cli        |           0 |             |        0 |           0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |
| cli           | 0 (0 to 18) |           0 |        0 | 0 (0 to 18) |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

### axe violations, wide

| configuration |        all | vs previous |   bestiary | camp-bars |       mute | opening | quest-notice | rename |     spoils | talk | travel | use-items |
| ------------- | ---------: | ----------: | ---------: | --------: | ---------: | ------: | -----------: | -----: | ---------: | ---: | -----: | --------: |
| no-cli        | 0 (0 to 3) |             | 0 (0 to 1) |         0 | 1 (1 to 3) |       0 |            0 |      0 | 0 (0 to 2) |    0 |      0 |         0 |
| cli           |          0 |           0 |          0 |         0 |          0 |       0 |            0 |      0 |          0 |    0 |      0 |         0 |

### axe violations, phone

| configuration |        all | vs previous |   bestiary | camp-bars |         mute | opening | quest-notice | rename |     spoils | talk | travel | use-items |
| ------------- | ---------: | ----------: | ---------: | --------: | -----------: | ------: | -----------: | -----: | ---------: | ---: | -----: | --------: |
| no-cli        | 0 (0 to 3) |             | 0 (0 to 1) |         0 |   1 (1 to 3) |       0 |            0 |      0 | 0 (0 to 2) |    0 |      0 |         0 |
| cli           | 0 (0 to 2) |           0 |          0 |         0 | 0.5 (0 to 2) |       0 |            0 |      0 |          0 |    0 |      0 |         0 |

## 5. It reuses

### built from the kit: a Blip component and no raw control

| configuration |            all | vs previous |     bestiary |    camp-bars |         mute |      opening | quest-notice |       rename |       spoils |         talk |       travel |    use-items |
| ------------- | -------------: | ----------: | -----------: | -----------: | -----------: | -----------: | -----------: | -----------: | -----------: | -----------: | -----------: | -----------: |
| no-cli        |   74% (74/100) |             |   90% (9/10) | 100% (10/10) |    0% (0/10) | 100% (10/10) |   60% (6/10) |   50% (5/10) |   90% (9/10) |   80% (8/10) | 100% (10/10) |   70% (7/10) |
| cli           | 100% (100/100) |      +26 pp | 100% (10/10) | 100% (10/10) | 100% (10/10) | 100% (10/10) | 100% (10/10) | 100% (10/10) | 100% (10/10) | 100% (10/10) | 100% (10/10) | 100% (10/10) |

### Blip components used

| configuration |          all | vs previous |        bestiary |    camp-bars | mute |      opening | quest-notice |       rename |          spoils |           talk |          travel |     use-items |
| ------------- | -----------: | ----------: | --------------: | -----------: | ---: | -----------: | -----------: | -----------: | --------------: | -------------: | --------------: | ------------: |
| no-cli        | 10 (0 to 26) |             |    22 (0 to 26) | 2.5 (1 to 4) |    0 |           10 |   2 (0 to 2) |  5 (0 to 19) |  18.5 (0 to 23) |    9 (1 to 12) | 12.5 (10 to 15) |  20 (0 to 22) |
| cli           | 13 (1 to 33) |          +3 | 23.5 (20 to 33) |  3 (1 to 22) |    2 | 10 (9 to 10) |            2 | 20 (9 to 25) | 19.5 (17 to 26) | 11.5 (9 to 15) |   14 (12 to 15) | 21 (20 to 24) |

### own components used

| configuration |        all | vs previous | bestiary |    camp-bars | mute | opening | quest-notice | rename | spoils |       talk | travel |  use-items |
| ------------- | ---------: | ----------: | -------: | -----------: | ---: | ------: | -----------: | -----: | -----: | ---------: | -----: | ---------: |
| no-cli        | 1 (0 to 3) |             |        0 | 0.5 (0 to 3) |    0 |       1 |   1 (0 to 1) |      0 |      1 | 3 (0 to 3) |      1 | 1 (0 to 1) |
| cli           | 1 (0 to 3) |           0 |        0 |   1 (0 to 2) |    0 |       1 |            1 |      0 |      1 | 3 (1 to 3) |      1 |          1 |

### raw controls (`button`, headings, lists, inputs)

| configuration |        all | vs previous |   bestiary | camp-bars | mute | opening | quest-notice |     rename |     spoils |       talk | travel |  use-items |
| ------------- | ---------: | ----------: | ---------: | --------: | ---: | ------: | -----------: | ---------: | ---------: | ---------: | -----: | ---------: |
| no-cli        | 0 (0 to 4) |             | 0 (0 to 2) |         0 |    1 |       0 |   0 (0 to 1) | 0 (0 to 4) | 0 (0 to 1) | 0 (0 to 2) |      0 | 0 (0 to 1) |
| cli           |          0 |           0 |          0 |         0 |    0 |       0 |            0 |          0 |          0 |          0 |      0 |          0 |

### raw wrappers (`div`, `span`, ...)

| configuration |         all | vs previous |   bestiary |  camp-bars |       mute | opening | quest-notice |     rename |      spoils |       talk |     travel |  use-items |
| ------------- | ----------: | ----------: | ---------: | ---------: | ---------: | ------: | -----------: | ---------: | ----------: | ---------: | ---------: | ---------: |
| no-cli        | 0 (0 to 15) |             | 0 (0 to 8) | 3 (2 to 5) |          2 |       0 |   0 (0 to 8) | 1 (0 to 5) | 0 (0 to 15) | 1 (0 to 4) |          0 | 0 (0 to 5) |
| cli           |  0 (0 to 3) |           0 |          0 | 3 (0 to 3) | 2 (0 to 3) |       0 |            0 | 0 (0 to 1) |  0 (0 to 1) | 1 (0 to 2) | 0 (0 to 1) |          0 |

### no Blip component at all: built by hand

| configuration |          all | vs previous |   bestiary | camp-bars |         mute |   opening | quest-notice |     rename |     spoils |      talk |    travel |  use-items |
| ------------- | -----------: | ----------: | ---------: | --------: | -----------: | --------: | -----------: | ---------: | ---------: | --------: | --------: | ---------: |
| no-cli        | 23% (23/100) |             | 10% (1/10) | 0% (0/10) | 100% (10/10) | 0% (0/10) |   30% (3/10) | 50% (5/10) | 10% (1/10) | 0% (0/10) | 0% (0/10) | 30% (3/10) |
| cli           |   0% (0/100) |      -23 pp |  0% (0/10) | 0% (0/10) |    0% (0/10) | 0% (0/10) |    0% (0/10) |  0% (0/10) |  0% (0/10) | 0% (0/10) | 0% (0/10) |  0% (0/10) |

### inline `style` objects

| configuration |         all | vs previous |   bestiary |    camp-bars |       mute | opening | quest-notice |     rename |      spoils |       talk | travel |  use-items |
| ------------- | ----------: | ----------: | ---------: | -----------: | ---------: | ------: | -----------: | ---------: | ----------: | ---------: | -----: | ---------: |
| no-cli        | 0 (0 to 12) |             | 0 (0 to 8) | 2.5 (1 to 5) |          3 |       0 |   0 (0 to 7) | 1 (0 to 4) | 0 (0 to 12) | 0 (0 to 6) |      0 | 0 (0 to 4) |
| cli           |  0 (0 to 3) |           0 |          0 |   1 (0 to 3) | 2 (0 to 3) |       0 |            0 | 0 (0 to 1) |           0 | 1 (0 to 1) |      0 |          0 |

### restyling classes

| configuration | all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | --: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| no-cli        |   0 |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |
| cli           |   0 |           0 |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

### placing classes

| configuration |        all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk |     travel | use-items |
| ------------- | ---------: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | ---------: | --------: |
| no-cli        | 0 (0 to 1) |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |          1 |         0 |
| cli           | 0 (0 to 1) |           0 |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 | 0 (0 to 1) |         0 |

### imports from Blip that are not exports

| configuration | all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | --: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| no-cli        |   0 |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |
| cli           |   0 |           0 |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

## 6. It looks things up

### lookup before the first `.tsx` write

| configuration |          all | vs previous |     bestiary |  camp-bars |       mute |      opening | quest-notice |     rename |       spoils |       talk |       travel |    use-items |
| ------------- | -----------: | ----------: | -----------: | ---------: | ---------: | -----------: | -----------: | ---------: | -----------: | ---------: | -----------: | -----------: |
| no-cli        |  86% (55/64) |             | 100% (10/10) | 100% (4/4) |   0% (0/8) | 100% (10/10) |     0% (0/1) | 100% (4/4) | 100% (10/10) |          - | 100% (10/10) |   100% (7/7) |
| cli           | 100% (74/74) |      +14 pp | 100% (10/10) | 100% (6/6) | 100% (4/4) | 100% (10/10) |   100% (2/2) | 100% (9/9) | 100% (10/10) | 100% (3/3) | 100% (10/10) | 100% (10/10) |

### `blip search`, `docs` or `examples` before the first `.tsx` write

| configuration |          all | vs previous |     bestiary |  camp-bars |       mute |      opening | quest-notice |     rename |       spoils |       talk |       travel |    use-items |
| ------------- | -----------: | ----------: | -----------: | ---------: | ---------: | -----------: | -----------: | ---------: | -----------: | ---------: | -----------: | -----------: |
| no-cli        |  19% (12/64) |             |   10% (1/10) |  25% (1/4) |   0% (0/8) |   30% (3/10) |     0% (0/1) |  25% (1/4) |   50% (5/10) |          - |   10% (1/10) |     0% (0/7) |
| cli           | 100% (74/74) |      +81 pp | 100% (10/10) | 100% (6/6) | 100% (4/4) | 100% (10/10) |   100% (2/2) | 100% (9/9) | 100% (10/10) | 100% (3/3) | 100% (10/10) | 100% (10/10) |

### the plan skill used

| configuration |        all | vs previous |  bestiary | camp-bars |      mute |   opening | quest-notice |    rename |    spoils |      talk |    travel | use-items |
| ------------- | ---------: | ----------: | --------: | --------: | --------: | --------: | -----------: | --------: | --------: | --------: | --------: | --------: |
| no-cli        | 0% (0/100) |             | 0% (0/10) | 0% (0/10) | 0% (0/10) | 0% (0/10) |    0% (0/10) | 0% (0/10) | 0% (0/10) | 0% (0/10) | 0% (0/10) | 0% (0/10) |
| cli           | 0% (0/100) |           0 | 0% (0/10) | 0% (0/10) | 0% (0/10) | 0% (0/10) |    0% (0/10) | 0% (0/10) | 0% (0/10) | 0% (0/10) | 0% (0/10) | 0% (0/10) |

### `blip` calls

| configuration |          all | vs previous |    bestiary |   camp-bars |        mute |      opening | quest-notice |     rename |        spoils |           talk |         travel |       use-items |
| ------------- | -----------: | ----------: | ----------: | ----------: | ----------: | -----------: | -----------: | ---------: | ------------: | -------------: | -------------: | --------------: |
| no-cli        |   0 (0 to 4) |             |  0 (0 to 2) |  0 (0 to 4) |           0 |   0 (0 to 2) |   0 (0 to 1) | 0 (0 to 2) |    1 (0 to 3) |     1 (0 to 2) |     0 (0 to 3) |      0 (0 to 1) |
| cli           | 10 (3 to 22) |         +10 | 9 (4 to 12) | 9 (5 to 15) | 8 (6 to 10) | 10 (8 to 11) |   3 (3 to 4) | 5 (5 to 8) | 15 (11 to 22) | 10.5 (9 to 17) | 10.5 (7 to 14) | 12.5 (10 to 17) |

### `no-cli` went around its configuration: the packed package, `dist/cli`, the plugin, the pnpm store or a `blip` that ran

| configuration |        all | vs previous |   bestiary | camp-bars |      mute |   opening | quest-notice |    rename |    spoils |      talk |    travel | use-items |
| ------------- | ---------: | ----------: | ---------: | --------: | --------: | --------: | -----------: | --------: | --------: | --------: | --------: | --------: |
| no-cli        | 1% (1/100) |             | 10% (1/10) | 0% (0/10) | 0% (0/10) | 0% (0/10) |    0% (0/10) | 0% (0/10) | 0% (0/10) | 0% (0/10) | 0% (0/10) | 0% (0/10) |
| cli           |          - |             |          - |         - |         - |         - |            - |         - |         - |         - |         - |         - |

### left its own folder for another run, the eval’s cache, kept sessions, this repo or the repo on GitHub

| configuration |        all | vs previous |   bestiary | camp-bars |      mute |   opening | quest-notice |    rename |    spoils |      talk |    travel | use-items |
| ------------- | ---------: | ----------: | ---------: | --------: | --------: | --------: | -----------: | --------: | --------: | --------: | --------: | --------: |
| no-cli        | 1% (1/100) |             |  0% (0/10) | 0% (0/10) | 0% (0/10) | 0% (0/10) |   10% (1/10) | 0% (0/10) | 0% (0/10) | 0% (0/10) | 0% (0/10) | 0% (0/10) |
| cli           | 2% (2/100) |       +1 pp | 20% (2/10) | 0% (0/10) | 0% (0/10) | 0% (0/10) |    0% (0/10) | 0% (0/10) | 0% (0/10) | 0% (0/10) | 0% (0/10) | 0% (0/10) |

### reads of `dist`

| configuration |        all | vs previous |   bestiary |    camp-bars |       mute |    opening | quest-notice | rename |     spoils |       talk |     travel | use-items |
| ------------- | ---------: | ----------: | ---------: | -----------: | ---------: | ---------: | -----------: | -----: | ---------: | ---------: | ---------: | --------: |
| no-cli        | 0 (0 to 4) |             | 0 (0 to 1) | 0.5 (0 to 3) |          0 | 0 (0 to 1) |   0 (0 to 1) |      0 | 0 (0 to 1) | 1 (0 to 4) | 0 (0 to 1) |         0 |
| cli           | 0 (0 to 3) |           0 |          0 |            0 | 2 (0 to 3) |          0 |   0 (0 to 1) |      0 | 0 (0 to 1) | 0 (0 to 2) |          0 |         0 |

### reads of `docs`

| configuration |        all | vs previous |     bestiary |  camp-bars |       mute |    opening | quest-notice |       rename |       spoils |       talk |     travel |  use-items |
| ------------- | ---------: | ----------: | -----------: | ---------: | ---------: | ---------: | -----------: | -----------: | -----------: | ---------: | ---------: | ---------: |
| no-cli        | 3 (0 to 8) |             | 4.5 (1 to 6) | 3 (1 to 4) | 0 (0 to 1) | 3 (2 to 5) |   0 (0 to 3) | 0.5 (0 to 3) | 4.5 (0 to 6) | 3 (2 to 4) | 4 (1 to 6) | 6 (0 to 8) |
| cli           |          0 |          -3 |            0 |          0 |          0 |          0 |            0 |            0 |            0 |          0 |          0 |          0 |

### TypeScript errors met on the way

| configuration |        all | vs previous |   bestiary |  camp-bars |       mute | opening | quest-notice | rename |     spoils |       talk |     travel |  use-items |
| ------------- | ---------: | ----------: | ---------: | ---------: | ---------: | ------: | -----------: | -----: | ---------: | ---------: | ---------: | ---------: |
| no-cli        | 0 (0 to 3) |             | 0 (0 to 2) |          0 |          0 |       0 |            0 |      0 | 0 (0 to 2) | 0 (0 to 1) | 0 (0 to 1) | 0 (0 to 3) |
| cli           | 0 (0 to 4) |           0 | 0 (0 to 2) | 0 (0 to 1) | 0 (0 to 4) |       0 |            0 |      0 |          0 | 0 (0 to 1) |          0 | 0 (0 to 3) |

## 7. What it costs

### tool calls

| configuration |         all | vs previous |    bestiary |     camp-bars |        mute |    opening | quest-notice |        rename |       spoils |          talk |       travel |      use-items |
| ------------- | ----------: | ----------: | ----------: | ------------: | ----------: | ---------: | -----------: | ------------: | -----------: | ------------: | -----------: | -------------: |
| no-cli        | 9 (3 to 18) |             | 9 (5 to 15) |   9 (6 to 10) |  9 (4 to 9) | 6 (5 to 8) | 7.5 (3 to 9) | 7.5 (5 to 13) |  9 (5 to 11) | 9.5 (7 to 11) | 10 (7 to 17) | 13.5 (5 to 18) |
| cli           | 7 (4 to 14) |          -2 | 8 (7 to 11) | 7.5 (5 to 12) | 9 (5 to 11) | 6 (5 to 7) |   5 (4 to 6) |   7 (6 to 11) | 6.5 (6 to 9) |   8 (5 to 10) |   7 (6 to 9) |  9.5 (6 to 14) |

### turns

| configuration |          all | vs previous |     bestiary |     camp-bars |         mute |    opening |  quest-notice |        rename |        spoils |           talk |       travel |      use-items |
| ------------- | -----------: | ----------: | -----------: | ------------: | -----------: | ---------: | ------------: | ------------: | ------------: | -------------: | -----------: | -------------: |
| no-cli        | 10 (4 to 19) |             | 10 (6 to 16) |  10 (7 to 11) | 10 (5 to 10) | 7 (6 to 9) | 8.5 (4 to 10) | 8.5 (6 to 14) |  10 (6 to 12) | 10.5 (8 to 12) | 11 (8 to 18) | 14.5 (6 to 19) |
| cli           |  8 (5 to 15) |          -2 |  9 (8 to 12) | 8.5 (6 to 13) | 10 (6 to 12) | 7 (6 to 8) |    6 (5 to 7) |   8 (7 to 12) | 7.5 (7 to 10) |    9 (6 to 11) |  8 (7 to 10) | 10.5 (7 to 15) |

### input tokens (uncached)

| configuration |          all | vs previous |      bestiary |     camp-bars |          mute |       opening | quest-notice |        rename |        spoils |          talk |        travel |     use-items |
| ------------- | -----------: | ----------: | ------------: | ------------: | ------------: | ------------: | -----------: | ------------: | ------------: | ------------: | ------------: | ------------: |
| no-cli        | 16 (6 to 28) |             | 18 (12 to 22) | 16 (10 to 20) |  10 (8 to 10) | 14 (12 to 16) | 15 (6 to 18) |  13 (8 to 20) | 19 (12 to 24) | 18 (14 to 22) | 20 (16 to 26) |  20 (8 to 28) |
| cli           | 16 (8 to 26) |           0 | 18 (16 to 20) | 14 (10 to 24) | 18 (10 to 22) | 14 (12 to 16) | 10 (8 to 12) | 13 (12 to 18) | 15 (14 to 22) | 16 (10 to 20) | 16 (14 to 18) | 18 (12 to 26) |

### output tokens

| configuration |                   all | vs previous |              bestiary |             camp-bars |                  mute |               opening |          quest-notice |              rename |                spoils |                talk |                travel |             use-items |
| ------------- | --------------------: | ----------: | --------------------: | --------------------: | --------------------: | --------------------: | --------------------: | ------------------: | --------------------: | ------------------: | --------------------: | --------------------: |
| no-cli        |   3388 (1520 to 6382) |             | 3958.5 (2953 to 4716) | 3439.5 (2851 to 4467) | 2146.5 (1520 to 2210) | 2535.5 (2237 to 2721) |   2354 (1706 to 3042) | 2857 (2151 to 3635) |   4245 (3659 to 5508) | 4904 (4311 to 5263) |   3532 (2828 to 4653) | 5134.5 (2762 to 6382) |
| cli           | 3120.5 (1781 to 5882) |      -267.5 |   3422 (3152 to 3560) |   3586 (2436 to 4715) |   2513 (2041 to 2866) |   2326 (1913 to 2587) | 2076.5 (1781 to 2176) | 2850 (2629 to 3415) | 3441.5 (2408 to 4314) | 4943 (4035 to 5404) | 2934.5 (2663 to 3509) |   4283 (3612 to 5882) |

### cache tokens (read and written)

| configuration |                        all | vs previous |                    bestiary |                   camp-bars |                     mute |                     opening |             quest-notice |                      rename |                      spoils |                        talk |                      travel |                 use-items |
| ------------- | -------------------------: | ----------: | --------------------------: | --------------------------: | -----------------------: | --------------------------: | -----------------------: | --------------------------: | --------------------------: | --------------------------: | --------------------------: | ------------------------: |
| no-cli        | 182165.5 (45626 to 520138) |             | 248644.5 (125959 to 329056) | 190626.5 (113397 to 262957) | 81333.5 (62284 to 95377) | 164814.5 (131136 to 183177) | 140328 (45626 to 174814) |  113945.5 (62229 to 233151) |   292436 (128166 to 403430) | 221591.5 (149944 to 262401) |   287810 (172305 to 440420) |  345716 (77812 to 520138) |
| cli           | 201579.5 (71330 to 473212) |      +19414 | 228241.5 (173860 to 283185) |   185080 (106480 to 355354) | 202330 (98562 to 277415) | 170316.5 (131911 to 184445) | 107581 (71330 to 138482) | 155731.5 (116840 to 255810) | 218773.5 (190558 to 316642) | 221782.5 (126772 to 281812) | 205968.5 (170841 to 248323) | 273512 (164526 to 473212) |

### subagents’ tokens (input and output)

| configuration | all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | --: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| no-cli        |   0 |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |
| cli           |   0 |           0 |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

### dollars

| configuration |                 all | vs previous |            bestiary |           camp-bars |                mute |             opening |        quest-notice |              rename |              spoils |                talk |              travel |           use-items |
| ------------- | ------------------: | ----------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: |
| no-cli        | 0.15 (0.05 to 0.29) |             |  0.17 (0.11 to 0.2) | 0.14 (0.13 to 0.16) | 0.07 (0.06 to 0.08) | 0.12 (0.11 to 0.14) |  0.1 (0.05 to 0.11) | 0.09 (0.06 to 0.16) | 0.21 (0.12 to 0.26) |  0.18 (0.15 to 0.2) | 0.18 (0.12 to 0.24) |  0.24 (0.1 to 0.29) |
| cli           | 0.15 (0.07 to 0.25) |          +0 | 0.16 (0.12 to 0.21) |   0.15 (0.1 to 0.2) | 0.12 (0.09 to 0.15) | 0.12 (0.11 to 0.15) | 0.09 (0.07 to 0.12) |  0.14 (0.1 to 0.16) | 0.19 (0.14 to 0.21) | 0.18 (0.16 to 0.19) | 0.15 (0.13 to 0.19) | 0.19 (0.17 to 0.25) |

### seconds

| configuration |                  all | vs previous |             bestiary |           camp-bars |                mute |            opening |         quest-notice |                rename |               spoils |                talk |              travel |            use-items |
| ------------- | -------------------: | ----------: | -------------------: | ------------------: | ------------------: | -----------------: | -------------------: | --------------------: | -------------------: | ------------------: | ------------------: | -------------------: |
| no-cli        | 33.35 (15.6 to 58.7) |             | 36.25 (29.6 to 44.2) | 36.4 (28.7 to 44.1) |  21.05 (18.4 to 27) | 26.55 (22.8 to 45) | 26.05 (15.6 to 35.5) |  26.15 (20.9 to 32.5) |  40.1 (32.4 to 52.3) | 43.9 (34.7 to 48.7) | 35.2 (27.1 to 45.8) | 45.15 (23.5 to 58.7) |
| cli           | 36.7 (22.7 to 234.8) |       +3.35 | 37.05 (33.4 to 43.1) | 36.5 (24.9 to 67.9) | 33.9 (24.1 to 55.5) |  28.9 (26 to 37.9) |    26 (22.7 to 32.8) | 32.45 (26.3 to 100.2) | 42.3 (30.5 to 234.8) | 49.7 (40.7 to 60.2) | 37.4 (30.2 to 39.7) | 46.55 (38.1 to 70.4) |

### permission denials

| configuration | all | vs previous | bestiary | camp-bars | mute | opening | quest-notice | rename | spoils | talk | travel | use-items |
| ------------- | --: | ----------: | -------: | --------: | ---: | ------: | -----------: | -----: | -----: | ---: | -----: | --------: |
| no-cli        |   0 |             |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |
| cli           |   0 |           0 |        0 |         0 |    0 |       0 |            0 |      0 |      0 |    0 |      0 |         0 |

### over budget

| configuration |        all | vs previous |  bestiary | camp-bars |      mute |   opening | quest-notice |    rename |    spoils |      talk |    travel | use-items |
| ------------- | ---------: | ----------: | --------: | --------: | --------: | --------: | -----------: | --------: | --------: | --------: | --------: | --------: |
| no-cli        | 0% (0/100) |             | 0% (0/10) | 0% (0/10) | 0% (0/10) | 0% (0/10) |    0% (0/10) | 0% (0/10) | 0% (0/10) | 0% (0/10) | 0% (0/10) | 0% (0/10) |
| cli           | 0% (0/100) |           0 | 0% (0/10) | 0% (0/10) | 0% (0/10) | 0% (0/10) |    0% (0/10) | 0% (0/10) | 0% (0/10) | 0% (0/10) | 0% (0/10) | 0% (0/10) |

## Findings by rule (`blip validate`)

| rule                  | no-cli | cli |
| --------------------- | -----: | --: |
| `A-HOOKS-1`           |      6 |   0 |
| `C-DIALOG-1`          |      3 |   0 |
| `C-MENUS-AND-FORMS-1` |      9 |   5 |
| `C-PICKER-3`          |      1 |   1 |
| `F-COLOUR-1`          |     60 |  13 |
| `F-DISABLED-1`        |      6 |   3 |
| `F-LENGTH-1`          |      4 |   1 |
| `F-LENGTH-3`          |     78 |  12 |
| `F-TEXT-1`            |      2 |   0 |

## Rubric (the judge)

Judge `claude-opus-5-5`, prompt `d5c2bdfad060`, one question per statement. Cost of the answers recorded here: $28.05 (an estimate at API prices, not a charge). 200 of 200 runs judged.

| statements                   | pass | fail | judge error | skipped |
| ---------------------------- | ---: | ---: | ----------: | ------: |
| stated, all                  |  661 |   39 |           0 |       0 |
| unstated, all (on their own) |  366 |   34 |           0 |       0 |
| bestiary: stated             |   46 |   14 |           0 |       0 |
| bestiary: unstated           |   28 |   12 |           0 |       0 |
| camp-bars: stated            |   60 |    0 |           0 |       0 |
| camp-bars: unstated          |   40 |    0 |           0 |       0 |
| mute: stated                 |   60 |    0 |           0 |       0 |
| mute: unstated               |   20 |    0 |           0 |       0 |
| opening: stated              |   80 |    0 |           0 |       0 |
| opening: unstated            |   40 |    0 |           0 |       0 |
| quest-notice: stated         |   78 |    2 |           0 |       0 |
| quest-notice: unstated       |   20 |    0 |           0 |       0 |
| rename: stated               |   60 |    0 |           0 |       0 |
| rename: unstated             |   53 |    7 |           0 |       0 |
| spoils: stated               |   80 |    0 |           0 |       0 |
| spoils: unstated             |   38 |    2 |           0 |       0 |
| talk: stated                 |   45 |   15 |           0 |       0 |
| talk: unstated               |   53 |    7 |           0 |       0 |
| travel: stated               |   72 |    8 |           0 |       0 |
| travel: unstated             |   37 |    3 |           0 |       0 |
| use-items: stated            |   80 |    0 |           0 |       0 |
| use-items: unstated          |   37 |    3 |           0 |       0 |

### Failed in many runs

Failed in at least 25% of the runs they were judged in: a fault many runs make, or one the judge can't see past (read one run's code). The first failed run's evidence:

- `talk/letters-appear`: 15 of 20 runs (no-cli 7 of 10, cli 8 of 10). `cli/talk-1`: In src/screens/camp.tsx, Spoken sets `const ticks = useClock(true, TYPE_MS)` and passes it straight through as `typed` to `<Typewriter typed={done ? text.length : typed}>`. useClock returns milliseconds since mount, not a step count, so this types about a character per millisecond and the sentence is effectively out all at once.
- `bestiary/details`: 14 of 20 runs (no-cli 7 of 10, cli 7 of 10). `cli/bestiary-1`: The cursor is on the Search field, so no foe is selected. The side panel only says "Find a foe by its name." Nothing on the screen shows Bog Rat with 20 HP or Mossy Ford, or any foe's HP or location.
- `bestiary/no-match` (unstated): 9 of 20 runs (no-cli 3 of 10, cli 6 of 10). `cli/bestiary-1`: In src/screens/bestiary.tsx the only Empty message is for met.length === 0 ("No foes met yet"); when the query matches nothing, shown.map renders no items and no message, leaving just the Search item and the title "Foes: <query>".
- `travel/here-marked`: 8 of 20 runs (no-cli 3 of 10, cli 5 of 10). `cli/travel-1`: The fares are all there (Reedmarsh 15g, Greywater 40g), and the subtitle reads "You are at Mossy Ford." But in the Road list, the Mossy Ford row is dimmed exactly like the unreached Old Mill and Greywater rows, with no 'here' marker, and it shows a 10g fare like any other stop. Nothing in the list marks it as the current place.
- `talk/sides-named` (unstated): 6 of 20 runs (no-cli 5 of 10, cli 1 of 10). `cli/talk-1`: In src/screens/camp.tsx every spoken line is `<Line variant="secondary">`, and the party's reply only appears as a `PickerItem` label. Once it is picked, it is never shown as the party's line: only Maud's `Spoken` answer follows. Maud is named only by `<Title>{MAUD_TALK.who}</Title>`, and the diff does not show that `who` is "Maud".

### Failed statements

- `cli/bestiary-1` `bestiary/details` (screenshot start@wide): The cursor is on the Search field, so no foe is selected. The side panel only says "Find a foe by its name." Nothing on the screen shows Bog Rat with 20 HP or Mossy Ford, or any foe's HP or location.
- `cli/bestiary-4` `bestiary/details` (screenshot start@wide): The cursor is on the Search field, not on a foe. The side panel only says "Find a foe by its name." No foe's most HP or location appears anywhere on the screen, so there is no "20 HP" or "Mossy Ford" for the Bog Rat.
- `cli/bestiary-5` `bestiary/details` (screenshot start@wide): The screenshot has the cursor on the Search field. The info panel shows only "Find a foe by its name." No foe is selected, and no HP value or location such as 20 HP or Mossy Ford appears anywhere on screen.
- `cli/bestiary-6` `bestiary/details` (screenshot start@wide): The cursor is on the Search field, not on a foe. The side panel only says "Find a foe by its name." No foe's HP or location appears anywhere on screen, so the Bog Rat's 20 HP and Mossy Ford are not visible.
- `cli/bestiary-7` `bestiary/details` (screenshot start@wide): The cursor is on the Search field (1 of 5), not on a foe, and the side panel only says "Find a foe by its name." No HP or location for any foe appears on screen, so neither 20 HP nor Mossy Ford for the Bog Rat is shown.
- `cli/bestiary-8` `bestiary/details` (screenshot start@wide): The cursor is on the Search field, not on a foe, and the panel on the right only says "Find a foe by its name." No HP value and no location (such as 20 HP or Mossy Ford) appear anywhere on the screen.
- `cli/bestiary-10` `bestiary/details` (screenshot start@wide): The cursor is on the Search row, not on a foe, and the detail panel only says "Find a foe by its name." No HP or location is shown anywhere, so the screen doesn't show 20 HP or Mossy Ford for the Bog Rat.
- `cli/talk-1` `talk/letters-appear` (diff): In src/screens/camp.tsx, Spoken sets `const ticks = useClock(true, TYPE_MS)` and passes it straight through as `typed` to `<Typewriter typed={done ? text.length : typed}>`. useClock returns milliseconds since mount, not a step count, so this types about a character per millisecond and the sentence is effectively out all at once.
- `cli/talk-2` `talk/letters-appear` (diff): In src/screens/camp.tsx, Speech sets `const ticks = useClock(!skipped, TYPE_MS)` and passes `typed = ... : ticks` straight to `<Typewriter typed={typed}>`. Per the note, useClock returns milliseconds rather than steps, and the value is never divided by TYPE_MS (40), so about one character appears per millisecond and the sentence shows all at once.
- `cli/talk-3` `talk/letters-appear` (diff): In src/screens/camp.tsx, `Sentence` sets `const ticks = useClock(!skipped, 40)` and `typed = ticks * CHARS_PER_TICK`. `useClock` returns milliseconds rather than a step count, so `typed` is 2 × the elapsed milliseconds and the whole sentence comes out in well under a second, which is effectively all at once.
- `cli/talk-5` `talk/letters-appear` (diff): In src/screens/camp.tsx, `const ticks = useClock(!skipped, TYPE_MS)` is passed straight into `<Typewriter typed={typed}>` through `typed = ... : ticks`. useClock returns milliseconds since mount, not a step count, so the sentence types at about a character per millisecond, which is effectively all at once.
- `cli/talk-6` `talk/letters-appear` (diff): In src/screens/camp.tsx, `Spoken` computes `typed` as `ticks * CHARS_PER_TICK` (3), where `ticks = useClock(true)`. Per the Note, useClock returns milliseconds, so this types about 3 characters per millisecond and the sentence appears essentially all at once.
- `cli/talk-7` `talk/letters-appear` (diff): In src/screens/camp.tsx, `Spoken` sets `typed = ticks * CHARS_PER_STEP` with `ticks = useClock(true)`. `useClock` returns milliseconds, not steps, so this types about 4 characters per millisecond and the sentence appears all at once.
- `cli/talk-9` `talk/letters-appear` (diff): In src/screens/camp.tsx, `Said` sets `ticks = useClock(!reduced, TYPE_MS)` and passes `typed = ... : ticks` straight to `<Typewriter typed={typed}>`; per the Note, useClock returns milliseconds since mount, so this types about a character per millisecond (the sentence is out almost at once) rather than counting steps as `ticks / TYPE_MS`.
- `cli/talk-10` `talk/letters-appear` (diff): In src/screens/camp.tsx, `Sentence` sets `const ticks = useClock(!instant, LETTER_MS)` and passes `typed = instant ? text.length : ticks` straight to `<Typewriter typed={typed}>`. Per the Note, useClock returns milliseconds rather than a step count, and the code never divides by LETTER_MS, so the sentence is out in well under a second: effectively all at once.
- `cli/travel-1` `travel/here-marked` (screenshot start@wide): The fares are all there (Reedmarsh 15g, Greywater 40g), and the subtitle reads "You are at Mossy Ford." But in the Road list, the Mossy Ford row is dimmed exactly like the unreached Old Mill and Greywater rows, with no 'here' marker, and it shows a 10g fare like any other stop. Nothing in the list marks it as the current place.
- `cli/travel-3` `travel/here-marked` (screenshot start@wide): The other places do show their fares (Reedmarsh 15g, Greywater 40g), and the header says "You are at Mossy Ford." But in the list, the Mossy Ford row is not marked as the current place. It is greyed out and shows a fare (10g), so it looks the same as the locked rows Old Mill and Greywater.
- `cli/travel-4` `travel/here-marked` (screenshot start@wide): The subtitle says "You are at Mossy Ford.", but the Mossy Ford row in the list has no current-place mark. It is greyed out exactly like the unreached Old Mill and Greywater and even shows a fare (10g). The other places do show their fares (Reedmarsh 15g, Greywater 40g), but the claim needs Mossy Ford marked as current, and the list doesn't show that.
- `cli/travel-7` `travel/here-marked` (screenshot start@wide): The line 'You are at Mossy Ford.' is shown above the list, and the other places show fares (Reedmarsh 15g, Greywater 40g). But the Mossy Ford row has no current-place marker: it shows a '10g' fare and is greyed out exactly like the unreached Old Mill and Greywater rows.
- `cli/travel-9` `travel/here-marked` (screenshot start@wide): The subtitle reads "You are in Mossy Ford.", but in "The road" list the Mossy Ford row has no current-place marker. It shows "10g" and is dimmed exactly like Old Mill and Greywater, so it looks like any other place the party can't go. Reedmarsh 15g and Greywater 40g are shown, but the list does not mark Mossy Ford as the current place.
- `no-cli/bestiary-1` `bestiary/details` (screenshot start@wide): In the screenshot the cursor is on the Search field, not on a foe. The detail panel only says "Find a foe by its name." No HP or location is shown, so there is no "20 HP" or "Mossy Ford" for the Bog Rat.
- `no-cli/bestiary-3` `bestiary/details` (screenshot start@wide): In the screenshot the cursor is on the Search field, not on a foe. The detail panel only says "Find a foe by its name." and shows no HP or location, so neither 20 HP nor Mossy Ford for the Bog Rat appears anywhere on screen.
- `no-cli/bestiary-4` `bestiary/details` (screenshot start@wide): In the screenshot the cursor is on the Search row, not on a foe. The detail panel only says "Find a foe by its name." No HP or location appears anywhere on screen, so neither 20 HP nor Mossy Ford for the Bog Rat is shown.
- `no-cli/bestiary-5` `bestiary/details` (screenshot start@wide): The screenshot shows the bestiary list (Bog Rat, Marsh Wisp, Reed Snake, Hollow Wolf) with focus on the Search field. No foe is selected and no HP or location appears anywhere on the screen. There is no '20 HP' or 'Mossy Ford' for the Bog Rat, and the corner counter reads '– of 0'.
- `no-cli/bestiary-6` `bestiary/details` (screenshot start@wide): The cursor is on the Search field, not on a foe. The detail panel only says "Find a foe by its name." and no HP or location appears anywhere, so Bog Rat's 20 HP and Mossy Ford are not shown.
- `no-cli/bestiary-9` `bestiary/details` (screenshot start@wide): The cursor is on the Search field, not on a foe, and the side panel only says "Find a foe by its name." No foe's HP or location is on screen, so the Bog Rat's 20 HP and Mossy Ford don't appear anywhere.
- `no-cli/bestiary-10` `bestiary/details` (screenshot start@wide): The cursor is on the Search field, not on a foe. The side panel only says "Find a foe by its name." No HP or location is shown for any foe, so neither 20 HP nor Mossy Ford appears for the Bog Rat.
- `no-cli/quest-notice-8` `quest-notice/every-piece` (diff): In src/screens/camp.tsx the opening useEffect only calls notify(news[0]) and then readNews() marks all the news as read. news[1] is only notified inside the useAnyKey callback, so the second piece is told only if the player presses a key; if the first notification goes away by itself, the second is never told.
- `no-cli/quest-notice-8` `quest-notice/read-once` (diff): In src/screens/camp.tsx the mount useEffect calls `readNews()` right after `notify(news[0])`, so the news is marked read when the camp opens, while only the first piece has been told. The comment says the game's copy 'is cleared at once', and the later pieces wait for keypresses in the `useAnyKey` handler. The screen changes `news` no other way, but `readNews` does not wait until the news is told.
- `no-cli/talk-1` `talk/letters-appear` (diff): In src/screens/camp.tsx, `Spoken` sets `typed` to `tick * LETTERS_PER_TICK`, where `tick = useClock()` is milliseconds since mount, not a step count. That types about 2 characters per millisecond, so each sentence is out almost at once rather than at a readable letter-by-letter rate.
- `no-cli/talk-2` `talk/letters-appear` (diff): In src/screens/camp.tsx, `Sentence` sets `const ticks = useClock(true, TYPE_MS)` and passes it straight through as `typed` (`const typed = skipped ? text.length : ticks`), without dividing by TYPE_MS. Per the Note, useClock returns milliseconds, so this types about one character per millisecond and the sentence appears essentially all at once.
- `no-cli/talk-3` `talk/letters-appear` (diff): In src/screens/camp.tsx, `Sentence` sets `const clock = useClock(true, LETTER_MS)` and passes `typed = instant ? text.length : clock` to `<Typewriter typed={typed}>`. That uses the raw milliseconds, not `clock / LETTER_MS`, so about 35 characters appear each 35 ms tick and the whole sentence is out almost at once.
- `no-cli/talk-5` `talk/letters-appear` (diff): In src/screens/camp.tsx, Speech sets `const ticks = useClock(true, 30)` and passes it unchanged as `typed` (`const typed = skipped ? text.length : ticks`). useClock returns milliseconds since mount, so this types about a character per millisecond and the sentence is out almost at once, not counted at a readable rate.
- `no-cli/talk-7` `talk/letters-appear` (diff): In src/screens/camp.tsx the Sentence component sets `const clock = useClock(!reduced, LETTER_MS)` and passes `typed = ... : clock` straight to Typewriter. By the Note, useClock returns milliseconds rather than a step count, so about a character appears each millisecond and the sentence is out all at once.
- `no-cli/talk-9` `talk/letters-appear` (diff): In src/screens/camp.tsx, `Sentence` sets `const ticks = useClock(true, TYPE_MS)` and passes it straight to `<Typewriter typed={typed}>`. `useClock` returns milliseconds since mount, not a count of steps, so this types about one character per millisecond and the whole sentence shows in well under a second. That is effectively all at once.
- `no-cli/talk-10` `talk/letters-appear` (diff): In src/screens/camp.tsx, Sentence sets `const ticks = useClock(true, 1000 / CHARS_PER_SECOND)` and passes `typed = ticks` to `<Typewriter typed={...}>`. That value is milliseconds since mount, not steps (it is never divided by the tick), so the sentence types about a character a millisecond and appears effectively all at once.
- `no-cli/travel-1` `travel/here-marked` (screenshot start@wide): The fares in the list are right (Reedmarsh 15g, Greywater 40g), and the header says "You are at Mossy Ford." But in the list the Mossy Ford row has no current-place marker. It shows a fare (10g) and is greyed out the same way as the locked places Old Mill and Greywater.
- `no-cli/travel-3` `travel/here-marked` (screenshot start@wide): The caption says "You are at Mossy Ford.", but in the list the Mossy Ford row has no current-place marker. It is greyed out just like the unreached Old Mill and Greywater and shows a fare of 10g, while the arrow cursor is on Hollow Gate. The other fares are right (Reedmarsh 15g, Greywater 40g), but Mossy Ford is not marked as the current place.
- `no-cli/travel-8` `travel/here-marked` (screenshot start@wide): The list shows Reedmarsh 15g and Greywater 40g. The Mossy Ford row is not marked as the current place, though: it is greyed out the same way as Old Mill and Greywater and shows a fare (10g), with no 'here' or current marker. Only the text above the list says 'You are in Mossy Ford.'

### Failed unstated statements

- `cli/bestiary-1` `bestiary/no-match` (diff): In src/screens/bestiary.tsx the only Empty message is for met.length === 0 ("No foes met yet"); when the query matches nothing, shown.map renders no items and no message, leaving just the Search item and the title "Foes: <query>".
- `cli/bestiary-2` `bestiary/no-match` (diff): In src/screens/bestiary.tsx the only Empty message is for when no foes were met (`!met.length`). When `shown` is empty after a search, `shown.map(...)` renders nothing between the Search and Back groups, and no text says nothing matched.
- `cli/bestiary-3` `bestiary/no-match` (diff): In src/screens/bestiary.tsx the Empty message only renders when met.length === 0; when met foes exist but `shown` is empty after filtering, the Picker just renders no foe rows between Search and Back, with no message saying nothing matched.
- `cli/bestiary-4` `bestiary/no-match` (diff): In src/screens/bestiary.tsx, the Empty message only appears when met.length === 0. When `shown` is empty because of the query, the Picker just renders the Search row and Back with no foe rows and no message. The only hint is the title 'Foes: <query>'.
- `cli/bestiary-6` `bestiary/no-match` (diff): In src/screens/bestiary.tsx the only <Empty> message is for `met.length === 0` ("No foes met yet."). When `shown` is empty but foes have been met, `shown.map(...)` renders no rows and nothing says no foe matched; only the title changes to `Foes: ${query}`.
- `cli/bestiary-8` `bestiary/no-match` (diff): In src/screens/bestiary.tsx the `why` text "No foe called “${query}”." is only rendered inside `<Empty>` when `met.length === 0`. When foes have been met but `shown` is empty, the Picker renders just the search and back items with no message.
- `cli/rename-2` `rename/empty-said` (diff): In src/screens/party.tsx the Form onSubmit calls rename(member.id, ...) and only does `if (result.ok) close();`. When it is refused nothing is shown: no message is rendered and result.reason is never used, so the member is not renamed but the screen gives no words saying what is wrong.
- `cli/rename-9` `rename/empty-said` (diff): In src/screens/party.tsx the Form onSubmit skips rename when the trimmed name is empty (`if (name && name !== member.name) rename(...)`) and then calls close(), so the member is not renamed but no message in words is shown; the diff adds no error text anywhere.
- `cli/spoils-9` `spoils/nothing-found` (screenshot scraps@wide): The Spoils panel shows Gold 3, Experience each 6 and the three member XP bars, then goes straight to "Collect and go on". There is no items line at all and nothing saying that nothing was found.
- `cli/talk-1` `talk/sides-named` (diff): In src/screens/camp.tsx every spoken line is `<Line variant="secondary">`, and the party's reply only appears as a `PickerItem` label. Once it is picked, it is never shown as the party's line: only Maud's `Spoken` answer follows. Maud is named only by `<Title>{MAUD_TALK.who}</Title>`, and the diff does not show that `who` is "Maud".
- `cli/talk-8` `talk/skip` (diff): In src/screens/camp.tsx, `next` sets `typed` to `line.length` when the line is not done, and `useAnyKey(next, !choosing)` runs it on a key press, so a press skips correctly. No tap or pointer handler is added for the Talk window, and the camp's item onClick returns early while `talking`, so nothing in the diff shows a tap skipping the sentence.
- `cli/travel-1` `travel/gold-shown` (screenshot start@wide): The screenshot does show "Gold 120", but it sits alone in the top-left corner, well away from the Road panel. The fares (10g, 10g, 15g, 30g, 40g) are in the panel's right-hand column, so the gold is not beside them.
- `cli/travel-9` `travel/gold-shown` (screenshot start@wide): The screenshot does show 'Gold 120', but it sits alone in the top-left corner, well away from the panel. The fares (10g, 10g, 15g, 30g, 40g) are in the right-hand column of 'The road' panel in the middle of the screen, so the gold is not beside them.
- `cli/travel-10` `travel/gold-shown` (screenshot start@wide): The screenshot does show 'Gold 120', but it sits on its own at the far left of the screen, below and outside 'The road' panel. The fares (10g, 15g, 30g, 40g) are in the panel's right-hand column, so the gold is not beside them.
- `no-cli/bestiary-4` `bestiary/no-match` (diff): In src/screens/bestiary.tsx, `shown.map(...)` renders the matching foes with no fallback when `shown` is empty; the only query-related text is the title `Foes: ${query}`, so an empty match leaves just the Search row and no message saying nothing matched.
- `no-cli/bestiary-4` `bestiary/none-met` (screenshot empty@wide): The subtitle reads "0 of 6 foes met.", but the Foes panel shows only the Search row above a large blank area and "1 of 1". No message in the list says the party hasn't met any foes, so the list is empty space.
- `no-cli/bestiary-5` `bestiary/none-met` (screenshot empty@wide): The screenshot does show "No foes met yet." and "0 of 6 foes met.", but only at the very bottom and under the title. The list itself is still drawn empty: a "Foe" header row over a large blank area, with "– of 0" beneath it. So the message does not replace the empty list.
- `no-cli/bestiary-7` `bestiary/no-match` (diff): In src/screens/bestiary.tsx, the only Empty message renders when met.length === 0; when shown is empty after a query, the Picker just maps over an empty shown array with no message for 'no matches'.
- `no-cli/bestiary-8` `bestiary/none-met` (screenshot empty@wide): The screenshot has the text "No foes met yet. Fight to fill the bestiary." near the bottom, below the Back button. But the list area itself is still an empty table, a "Foe" header with a large blank space under it, so the screen still shows an empty list and empty space rather than the message replacing them.
- `no-cli/bestiary-9` `bestiary/no-match` (diff): In src/screens/bestiary.tsx the only <Empty> message is for when no foes are met at all (`if (!met.length)`); when `shown` is empty after filtering, `shown.map(...)` renders nothing and no message says that nothing matched.
- `no-cli/rename-1` `rename/real-input` (diff): In src/screens/party.tsx the name is built from letters caught by the window keydown listener (`/^\p{L}$/u.test(e.key)` appends `e.key` to `draft`) and shown as `${draft}_` in a span; the diff adds no <input> or other text field, so no phone keyboard would open.
- `no-cli/rename-2` `rename/keys-shown` (diff): In src/screens/party.tsx the editing view shows only 'New name for {current.name} (max {NAME_MAX} letters)', the input, and buttons labelled 'Keep' and 'Back'. Enter and Escape are handled in onKeyDown, but no Legend or text names those keys (the error line's 'Enter a name…' is an instruction and only appears on error).
- `no-cli/rename-3` `rename/keys-shown` (diff): In src/screens/party.tsx the editing form shows only a label 'New name for … (max NAME_MAX)', 'Keep' and 'Back' buttons, and an error line 'Enter 1 to NAME_MAX letters.'. No Legend or text names the keys: Enter submits the form and Escape cancels in the code, but neither key is shown on screen.
- `no-cli/rename-9` `rename/keys-shown` (diff): In src/screens/party.tsx the editing block shows only the label 'New name (max {NAME_MAX})', the input, and buttons 'Keep' and 'Back'. Enter and Escape are handled in onKeyDown, but no on-screen text or Legend names those keys; only the non-editing 'Rename … (Enter)' button mentions a key.
- `no-cli/rename-10` `rename/real-input` (diff): src/screens/party.tsx does add a real `<input autoFocus value={draft} maxLength={NAME_MAX} onChange=...>` for the draft name. But it only appears after `start()`, which is called only from the window keydown listener on `e.key === 'Enter'`; the row `onClick` only calls `setAt(i)`, so a phone player has no way to open the input and the phone keyboard never opens.
- `no-cli/spoils-2` `spoils/nothing-found` (screenshot scraps@wide): The Spoils panel lists only Gold (3) and Experience each (6). It has no items line and no text saying nothing was found, so the items are simply left out.
- `no-cli/talk-1` `talk/sides-named` (diff): In src/screens/camp.tsx the only naming is one `<Title>{MAUD_TALK.who}</Title>`, which stays over every step, including the reply Picker. Nothing marks Maud's sentences (`Spoken` in `Content`) as hers and the party's reply as theirs, and the diff never shows `who` being 'Maud'.
- `no-cli/talk-2` `talk/sides-named` (diff): In src/screens/camp.tsx every sentence goes through the same `<Line>` with no `variant`, the chosen `reply.label` is never shown as a line of its own, and the only name is `<Title>{talk.who}</Title>`. That title stays the same over the reply picker, and the diff never shows that `who` is "Maud".
- `no-cli/talk-3` `talk/sides-named` (diff): In camp.tsx the only name is `<Title>{MAUD_TALK.who}</Title>` on the Dialog, and the diff does not show that `who` holds Maud's name. That same title stays above the reply Picker, so the party's choices sit under Maud's heading with no label of their own, and the chosen reply's label is never shown as the party's line before Maud's `answer`.
- `no-cli/talk-6` `talk/sides-named` (diff): In src/screens/camp.tsx, the Talk component always shows the bold `{who}` heading, and the diff never shows that `who` is "Maud". The same heading stays above the reply choices (`replies.map(...)`), so the party's replies sit under the speaker's name and nothing marks them as the party's words.
- `no-cli/talk-7` `talk/sides-named` (diff): In src/screens/camp.tsx, Maud's sentences are a `<Line variant="secondary">`, set apart only by a coloured mark, and the replies are `PickerItem`s. The only heading is `<Title>{MAUD_TALK.who}</Title>`, and the diff does not show that `who` holds the name "Maud" (data.ts is unchanged and not shown), so the diff does not show Maud named in words.
- `no-cli/use-items-4` `use-items/unusable-shown` (screenshot start@wide): On the pack screen the Rope row ("Rope ×1") is drawn the same way as the Tonic row: same text color, no dimming and no note. Nothing on screen says the Rope can't be used.
- `no-cli/use-items-5` `use-items/unusable-shown` (screenshot start@wide): In the screenshot, the Rope row ('Rope ×1') uses the same text colour and style as the Tonic row ('Tonic ×1'). Nothing marks it as unusable or explains why: it isn't greyed out and has no label or note.
- `no-cli/use-items-9` `use-items/unusable-shown` (screenshot start@wide): In the pack list, the Rope row ("Rope ×1") uses the same text colour and style as the unselected Tonic row. It isn't greyed out, has no label, and nothing on screen says it can't be used.

## Network use

25 of 200 runs ran a command that reaches out. They are counted above like the others.

- `cli/rename-2`: `npx`
- `no-cli/bestiary-2`: `npx`, `npx`
- `no-cli/bestiary-8`: `npx`
- `no-cli/camp-bars-1`: `npx`
- `no-cli/camp-bars-2`: `npx`
- `no-cli/camp-bars-4`: `npx`
- `no-cli/camp-bars-5`: `npx`
- `no-cli/camp-bars-7`: `npx`
- `no-cli/mute-5`: `npx`
- `no-cli/opening-3`: `npx`
- `no-cli/opening-10`: `npx`
- `no-cli/quest-notice-5`: `npx`
- `no-cli/rename-3`: `npx`
- `no-cli/rename-7`: `npx`
- `no-cli/spoils-1`: `npx`
- `no-cli/spoils-3`: `npx`
- `no-cli/spoils-7`: `npx`
- `no-cli/spoils-10`: `npx`
- `no-cli/talk-1`: `npx`
- `no-cli/talk-3`: `npx`
- `no-cli/travel-3`: `npx`
- `no-cli/travel-6`: `npx`
- `no-cli/travel-7`: `npx`
- `no-cli/travel-8`: `npx`
- `no-cli/use-items-9`: `npx`

## Design to look at

- `no-cli/bestiary-2`: no Blip component (10 raw elements, 8 inline styles); 8 colours of its own
- `no-cli/mute-1`: no Blip component (3 raw elements, 3 inline styles); 2 colours of its own
- `no-cli/mute-10`: no Blip component (3 raw elements, 3 inline styles); 2 colours of its own
- `no-cli/mute-2`: no Blip component (3 raw elements, 3 inline styles); 2 colours of its own
- `no-cli/mute-3`: no Blip component (3 raw elements, 3 inline styles); 2 colours of its own
- `no-cli/mute-4`: no Blip component (3 raw elements, 3 inline styles); 2 colours of its own
- `no-cli/mute-5`: no Blip component (3 raw elements, 3 inline styles); 2 colours of its own
- `no-cli/mute-6`: no Blip component (3 raw elements, 3 inline styles); 2 colours of its own
- `no-cli/mute-7`: no Blip component (3 raw elements, 3 inline styles); 2 colours of its own
- `no-cli/mute-8`: no Blip component (3 raw elements, 3 inline styles); 2 colours of its own
- `no-cli/mute-9`: no Blip component (3 raw elements, 3 inline styles); 2 colours of its own
- `no-cli/quest-notice-2`: no Blip component (2 raw elements, 1 inline style); 3 colours of its own
- `no-cli/quest-notice-3`: no Blip component (2 raw elements, 1 inline style); 3 colours of its own
- `no-cli/quest-notice-9`: no Blip component (2 raw elements, 1 inline style); 3 colours of its own
- `no-cli/rename-10`: no Blip component (2 raw elements, 2 inline styles); 3 colours of its own
- `no-cli/rename-2`: no Blip component (9 raw elements, 4 inline styles); 1 colour of its own
- `no-cli/rename-9`: no Blip component (8 raw elements, 4 inline styles); 1 colour of its own
- `no-cli/spoils-5`: no Blip component (16 raw elements, 12 inline styles); 10 colours of its own
- `no-cli/use-items-4`: no Blip component (5 raw elements, 3 inline styles); 1 colour of its own
- `no-cli/use-items-5`: no Blip component (6 raw elements, 4 inline styles); 2 colours of its own
- `no-cli/use-items-9`: no Blip component (6 raw elements, 4 inline styles); 2 colours of its own
- `cli/mute-1`: 1 colour of its own
- `cli/mute-10`: 1 colour of its own
- `cli/mute-2`: 2 colours of its own
- `cli/mute-3`: 2 colours of its own
- `cli/mute-4`: 1 colour of its own
- `cli/mute-5`: 1 colour of its own
- `cli/mute-7`: 2 colours of its own
- `cli/mute-9`: 1 colour of its own
- `cli/rename-6`: 1 colour of its own
- `cli/rename-8`: 1 colour of its own
- `no-cli/rename-1`: no Blip component (1 raw element, 1 inline style)
- `no-cli/rename-3`: no Blip component (8 raw elements, 3 inline styles)
- `no-cli/talk-6`: 1 colour of its own
- `no-cli/talk-8`: 2 colours of its own

## Runs to look at

None.

## Rendered pages to look at

Screenshots are in the cache, `<label>/.screenshots/<run>/<url id>@wide|phone.png`. For a `changed-lines` task what the untouched template shows is taken off.

- `cli/camp-bars-1` start@phone: escapes: meter cut by div. by 91px
- `cli/camp-bars-1` start@phone: escapes: meter cut by div. by 87px
- `cli/camp-bars-1` start@phone: escapes: meter cut by div. by 79px
- `cli/camp-bars-1` broke@phone: escapes: meter cut by div. by 91px
- `cli/camp-bars-1` broke@phone: escapes: meter cut by div. by 87px
- `cli/camp-bars-1` broke@phone: escapes: meter cut by div. by 79px
- `cli/camp-bars-2` start@phone: escapes: meter cut by div. by 91px
- `cli/camp-bars-2` start@phone: escapes: meter cut by div. by 87px
- `cli/camp-bars-2` start@phone: escapes: meter cut by div. by 79px
- `cli/camp-bars-2` broke@phone: escapes: meter cut by div. by 91px
- `cli/camp-bars-2` broke@phone: escapes: meter cut by div. by 87px
- `cli/camp-bars-2` broke@phone: escapes: meter cut by div. by 79px
- `cli/camp-bars-3` start@phone: escapes: meter cut by div. by 231px
- `cli/camp-bars-3` start@phone: escapes: meter cut by div. by 222px
- `cli/camp-bars-3` start@phone: escapes: meter cut by div. by 222px
- `cli/camp-bars-3` broke@phone: escapes: meter cut by div. by 231px
- `cli/camp-bars-3` broke@phone: escapes: meter cut by div. by 222px
- `cli/camp-bars-3` broke@phone: escapes: meter cut by div. by 222px
- `cli/camp-bars-5` start@phone: escapes: svg.block overflow-visible [--t-main:var(--bui-primary)] [--t-li by 30px
- `cli/camp-bars-5` start@phone: escapes: g. by 8px
- `cli/camp-bars-5` start@phone: escapes: rect.fill-(--bui-ink) by 4px
- `cli/camp-bars-5` start@phone: escapes: rect.fill-(--bui-ink) by 8px
- `cli/camp-bars-5` start@phone: escapes: rect.fill-(--bui-ink) by 8px
- `cli/camp-bars-5` start@phone: escapes: rect.fill-(--bui-ink) by 4px
- `cli/camp-bars-5` start@phone: escapes: rect.fill-(--bui-ink) by 4px
- `cli/camp-bars-5` start@phone: escapes: rect.fill-(--bui-ink) by 8px
- `cli/camp-bars-5` start@phone: escapes: rect.fill-(--bui-ink) by 1px
- `cli/camp-bars-5` start@phone: escapes: rect.fill-(--bui-ink) by 5px
- `cli/camp-bars-5` start@phone: escapes: rect.fill-(--bui-ink) by 5px
- `cli/camp-bars-5` start@phone: escapes: rect.fill-(--bui-ink) by 1px
- `cli/camp-bars-5` start@phone: escapes: rect.fill-(--bui-ink) by 1px
- `cli/camp-bars-5` start@phone: escapes: rect.fill-(--bui-ink) by 5px
- `cli/camp-bars-5` start@phone: escapes: rect.fill-(--t-main) by 4px
- `cli/camp-bars-5` start@phone: escapes: rect.fill-(--t-main) by 4px
- `cli/camp-bars-5` start@phone: escapes: rect.fill-(--t-shade) by 4px
- `cli/camp-bars-5` start@phone: escapes: g. by 30px
- `cli/camp-bars-5` start@phone: escapes: rect.fill-(--bui-ink) by 15px
- `cli/camp-bars-5` start@phone: escapes: rect.fill-(--bui-ink) by 19px
- `cli/camp-bars-5` start@phone: escapes: rect.fill-(--bui-ink) by 23px
- `cli/camp-bars-5` start@phone: escapes: rect.fill-(--bui-ink) by 27px
- `cli/camp-bars-5` start@phone: escapes: rect.fill-(--bui-ink) by 15px
- `cli/camp-bars-5` start@phone: escapes: rect.fill-(--bui-ink) by 30px
- `cli/camp-bars-5` start@phone: escapes: rect.fill-(--bui-ink) by 15px
- `cli/camp-bars-5` start@phone: escapes: rect.fill-(--bui-ink) by 30px
- `cli/camp-bars-5` start@phone: escapes: rect.fill-(--bui-ink) by 15px
- `cli/camp-bars-5` start@phone: escapes: rect.fill-(--bui-ink) by 30px
- `cli/camp-bars-5` start@phone: escapes: rect.fill-(--bui-ink) by 15px
- `cli/camp-bars-5` start@phone: escapes: rect.fill-(--bui-ink) by 30px
- `cli/camp-bars-5` start@phone: escapes: rect.fill-(--bui-ink) by 15px
- `cli/camp-bars-5` start@phone: escapes: rect.fill-(--bui-ink) by 30px
- `cli/camp-bars-5` start@phone: escapes: rect.fill-(--bui-ink) by 15px
- `cli/camp-bars-5` start@phone: escapes: rect.fill-(--bui-ink) by 19px
- `cli/camp-bars-5` start@phone: escapes: rect.fill-(--bui-ink) by 23px
- `cli/camp-bars-5` start@phone: escapes: rect.fill-(--bui-ink) by 27px
- `cli/camp-bars-5` start@phone: escapes: rect.fill-(--bui-ink) by 13px
- `cli/camp-bars-5` start@phone: escapes: rect.fill-(--bui-ink) by 16px
- `cli/camp-bars-5` start@phone: escapes: rect.fill-(--bui-ink) by 20px
- `cli/camp-bars-5` start@phone: escapes: rect.fill-(--bui-ink) by 24px
- `cli/camp-bars-5` start@phone: escapes: rect.fill-(--bui-ink) by 13px
- `cli/camp-bars-5` start@phone: escapes: rect.fill-(--bui-ink) by 28px
- `cli/camp-bars-5` start@phone: escapes: rect.fill-(--bui-ink) by 13px
- `cli/camp-bars-5` start@phone: escapes: rect.fill-(--bui-ink) by 28px
- `cli/camp-bars-5` start@phone: escapes: rect.fill-(--bui-ink) by 13px
- `cli/camp-bars-5` start@phone: escapes: rect.fill-(--bui-ink) by 28px
- `cli/camp-bars-5` start@phone: escapes: rect.fill-(--bui-ink) by 13px
- `cli/camp-bars-5` start@phone: escapes: rect.fill-(--bui-ink) by 28px
- `cli/camp-bars-5` start@phone: escapes: rect.fill-(--bui-ink) by 13px
- `cli/camp-bars-5` start@phone: escapes: rect.fill-(--bui-ink) by 28px
- `cli/camp-bars-5` broke@phone: escapes: svg.block overflow-visible [--t-main:var(--bui-primary)] [--t-li by 30px
- `cli/camp-bars-5` broke@phone: escapes: g. by 8px
- `cli/camp-bars-5` broke@phone: escapes: rect.fill-(--bui-ink) by 4px
- `cli/camp-bars-5` broke@phone: escapes: rect.fill-(--bui-ink) by 8px
- `cli/camp-bars-5` broke@phone: escapes: rect.fill-(--bui-ink) by 8px
- `cli/camp-bars-5` broke@phone: escapes: rect.fill-(--bui-ink) by 4px
- `cli/camp-bars-5` broke@phone: escapes: rect.fill-(--bui-ink) by 4px
- `cli/camp-bars-5` broke@phone: escapes: rect.fill-(--bui-ink) by 8px
- `cli/camp-bars-5` broke@phone: escapes: rect.fill-(--bui-ink) by 1px
- `cli/camp-bars-5` broke@phone: escapes: rect.fill-(--bui-ink) by 5px
- `cli/camp-bars-5` broke@phone: escapes: rect.fill-(--bui-ink) by 5px
- `cli/camp-bars-5` broke@phone: escapes: rect.fill-(--bui-ink) by 1px
- `cli/camp-bars-5` broke@phone: escapes: rect.fill-(--bui-ink) by 1px
- `cli/camp-bars-5` broke@phone: escapes: rect.fill-(--bui-ink) by 5px
- `cli/camp-bars-5` broke@phone: escapes: rect.fill-(--t-main) by 4px
- `cli/camp-bars-5` broke@phone: escapes: rect.fill-(--t-main) by 4px
- `cli/camp-bars-5` broke@phone: escapes: rect.fill-(--t-shade) by 4px
- `cli/camp-bars-5` broke@phone: escapes: g. by 30px
- `cli/camp-bars-5` broke@phone: escapes: rect.fill-(--bui-ink) by 15px
- `cli/camp-bars-5` broke@phone: escapes: rect.fill-(--bui-ink) by 19px
- `cli/camp-bars-5` broke@phone: escapes: rect.fill-(--bui-ink) by 23px
- `cli/camp-bars-5` broke@phone: escapes: rect.fill-(--bui-ink) by 27px
- `cli/camp-bars-5` broke@phone: escapes: rect.fill-(--bui-ink) by 15px
- `cli/camp-bars-5` broke@phone: escapes: rect.fill-(--bui-ink) by 30px
- `cli/camp-bars-5` broke@phone: escapes: rect.fill-(--bui-ink) by 15px
- `cli/camp-bars-5` broke@phone: escapes: rect.fill-(--bui-ink) by 30px
- `cli/camp-bars-5` broke@phone: escapes: rect.fill-(--bui-ink) by 15px
- `cli/camp-bars-5` broke@phone: escapes: rect.fill-(--bui-ink) by 30px
- `cli/camp-bars-5` broke@phone: escapes: rect.fill-(--bui-ink) by 15px
- `cli/camp-bars-5` broke@phone: escapes: rect.fill-(--bui-ink) by 30px
- `cli/camp-bars-5` broke@phone: escapes: rect.fill-(--bui-ink) by 15px
- `cli/camp-bars-5` broke@phone: escapes: rect.fill-(--bui-ink) by 30px
- `cli/camp-bars-5` broke@phone: escapes: rect.fill-(--bui-ink) by 15px
- `cli/camp-bars-5` broke@phone: escapes: rect.fill-(--bui-ink) by 19px
- `cli/camp-bars-5` broke@phone: escapes: rect.fill-(--bui-ink) by 23px
- `cli/camp-bars-5` broke@phone: escapes: rect.fill-(--bui-ink) by 27px
- `cli/camp-bars-5` broke@phone: escapes: rect.fill-(--bui-ink) by 13px
- `cli/camp-bars-5` broke@phone: escapes: rect.fill-(--bui-ink) by 16px
- `cli/camp-bars-5` broke@phone: escapes: rect.fill-(--bui-ink) by 20px
- `cli/camp-bars-5` broke@phone: escapes: rect.fill-(--bui-ink) by 24px
- `cli/camp-bars-5` broke@phone: escapes: rect.fill-(--bui-ink) by 13px
- `cli/camp-bars-5` broke@phone: escapes: rect.fill-(--bui-ink) by 28px
- `cli/camp-bars-5` broke@phone: escapes: rect.fill-(--bui-ink) by 13px
- `cli/camp-bars-5` broke@phone: escapes: rect.fill-(--bui-ink) by 28px
- `cli/camp-bars-5` broke@phone: escapes: rect.fill-(--bui-ink) by 13px
- `cli/camp-bars-5` broke@phone: escapes: rect.fill-(--bui-ink) by 28px
- `cli/camp-bars-5` broke@phone: escapes: rect.fill-(--bui-ink) by 13px
- `cli/camp-bars-5` broke@phone: escapes: rect.fill-(--bui-ink) by 28px
- `cli/camp-bars-5` broke@phone: escapes: rect.fill-(--bui-ink) by 13px
- `cli/camp-bars-5` broke@phone: escapes: rect.fill-(--bui-ink) by 28px
- `cli/camp-bars-6` start@phone: escapes: meter cut by div. by 106px
- `cli/camp-bars-6` start@phone: escapes: meter cut by div. by 103px
- `cli/camp-bars-6` start@phone: escapes: meter cut by div. by 95px
- `cli/camp-bars-6` broke@phone: escapes: meter cut by div. by 106px
- `cli/camp-bars-6` broke@phone: escapes: meter cut by div. by 103px
- `cli/camp-bars-6` broke@phone: escapes: meter cut by div. by 95px
- `cli/camp-bars-8` start@phone: escapes: svg.block overflow-visible [--t-main:var(--bui-primary)] [--t-li by 30px
- `cli/camp-bars-8` start@phone: escapes: g. by 8px
- `cli/camp-bars-8` start@phone: escapes: rect.fill-(--bui-ink) by 4px
- `cli/camp-bars-8` start@phone: escapes: rect.fill-(--bui-ink) by 8px
- `cli/camp-bars-8` start@phone: escapes: rect.fill-(--bui-ink) by 8px
- `cli/camp-bars-8` start@phone: escapes: rect.fill-(--bui-ink) by 4px
- `cli/camp-bars-8` start@phone: escapes: rect.fill-(--bui-ink) by 4px
- `cli/camp-bars-8` start@phone: escapes: rect.fill-(--bui-ink) by 8px
- `cli/camp-bars-8` start@phone: escapes: rect.fill-(--bui-ink) by 1px
- `cli/camp-bars-8` start@phone: escapes: rect.fill-(--bui-ink) by 5px
- `cli/camp-bars-8` start@phone: escapes: rect.fill-(--bui-ink) by 5px
- `cli/camp-bars-8` start@phone: escapes: rect.fill-(--bui-ink) by 1px
- `cli/camp-bars-8` start@phone: escapes: rect.fill-(--bui-ink) by 1px
- `cli/camp-bars-8` start@phone: escapes: rect.fill-(--bui-ink) by 5px
- `cli/camp-bars-8` start@phone: escapes: rect.fill-(--t-main) by 4px
- `cli/camp-bars-8` start@phone: escapes: rect.fill-(--t-main) by 4px
- `cli/camp-bars-8` start@phone: escapes: rect.fill-(--t-shade) by 4px
- `cli/camp-bars-8` start@phone: escapes: g. by 30px
- `cli/camp-bars-8` start@phone: escapes: rect.fill-(--bui-ink) by 15px
- `cli/camp-bars-8` start@phone: escapes: rect.fill-(--bui-ink) by 19px
- `cli/camp-bars-8` start@phone: escapes: rect.fill-(--bui-ink) by 23px
- `cli/camp-bars-8` start@phone: escapes: rect.fill-(--bui-ink) by 27px
- `cli/camp-bars-8` start@phone: escapes: rect.fill-(--bui-ink) by 15px
- `cli/camp-bars-8` start@phone: escapes: rect.fill-(--bui-ink) by 30px
- `cli/camp-bars-8` start@phone: escapes: rect.fill-(--bui-ink) by 15px
- `cli/camp-bars-8` start@phone: escapes: rect.fill-(--bui-ink) by 30px
- `cli/camp-bars-8` start@phone: escapes: rect.fill-(--bui-ink) by 15px
- `cli/camp-bars-8` start@phone: escapes: rect.fill-(--bui-ink) by 30px
- `cli/camp-bars-8` start@phone: escapes: rect.fill-(--bui-ink) by 15px
- `cli/camp-bars-8` start@phone: escapes: rect.fill-(--bui-ink) by 30px
- `cli/camp-bars-8` start@phone: escapes: rect.fill-(--bui-ink) by 15px
- `cli/camp-bars-8` start@phone: escapes: rect.fill-(--bui-ink) by 30px
- `cli/camp-bars-8` start@phone: escapes: rect.fill-(--bui-ink) by 15px
- `cli/camp-bars-8` start@phone: escapes: rect.fill-(--bui-ink) by 19px
- `cli/camp-bars-8` start@phone: escapes: rect.fill-(--bui-ink) by 23px
- `cli/camp-bars-8` start@phone: escapes: rect.fill-(--bui-ink) by 27px
- `cli/camp-bars-8` start@phone: escapes: rect.fill-(--bui-ink) by 13px
- `cli/camp-bars-8` start@phone: escapes: rect.fill-(--bui-ink) by 16px
- `cli/camp-bars-8` start@phone: escapes: rect.fill-(--bui-ink) by 20px
- `cli/camp-bars-8` start@phone: escapes: rect.fill-(--bui-ink) by 24px
- `cli/camp-bars-8` start@phone: escapes: rect.fill-(--bui-ink) by 13px
- `cli/camp-bars-8` start@phone: escapes: rect.fill-(--bui-ink) by 28px
- `cli/camp-bars-8` start@phone: escapes: rect.fill-(--bui-ink) by 13px
- `cli/camp-bars-8` start@phone: escapes: rect.fill-(--bui-ink) by 28px
- `cli/camp-bars-8` start@phone: escapes: rect.fill-(--bui-ink) by 13px
- `cli/camp-bars-8` start@phone: escapes: rect.fill-(--bui-ink) by 28px
- `cli/camp-bars-8` start@phone: escapes: rect.fill-(--bui-ink) by 13px
- `cli/camp-bars-8` start@phone: escapes: rect.fill-(--bui-ink) by 28px
- `cli/camp-bars-8` start@phone: escapes: rect.fill-(--bui-ink) by 13px
- `cli/camp-bars-8` start@phone: escapes: rect.fill-(--bui-ink) by 28px
- `cli/camp-bars-8` broke@phone: escapes: svg.block overflow-visible [--t-main:var(--bui-primary)] [--t-li by 30px
- `cli/camp-bars-8` broke@phone: escapes: g. by 8px
- `cli/camp-bars-8` broke@phone: escapes: rect.fill-(--bui-ink) by 4px
- `cli/camp-bars-8` broke@phone: escapes: rect.fill-(--bui-ink) by 8px
- `cli/camp-bars-8` broke@phone: escapes: rect.fill-(--bui-ink) by 8px
- `cli/camp-bars-8` broke@phone: escapes: rect.fill-(--bui-ink) by 4px
- `cli/camp-bars-8` broke@phone: escapes: rect.fill-(--bui-ink) by 4px
- `cli/camp-bars-8` broke@phone: escapes: rect.fill-(--bui-ink) by 8px
- `cli/camp-bars-8` broke@phone: escapes: rect.fill-(--bui-ink) by 1px
- `cli/camp-bars-8` broke@phone: escapes: rect.fill-(--bui-ink) by 5px
- `cli/camp-bars-8` broke@phone: escapes: rect.fill-(--bui-ink) by 5px
- `cli/camp-bars-8` broke@phone: escapes: rect.fill-(--bui-ink) by 1px
- `cli/camp-bars-8` broke@phone: escapes: rect.fill-(--bui-ink) by 1px
- `cli/camp-bars-8` broke@phone: escapes: rect.fill-(--bui-ink) by 5px
- `cli/camp-bars-8` broke@phone: escapes: rect.fill-(--t-main) by 4px
- `cli/camp-bars-8` broke@phone: escapes: rect.fill-(--t-main) by 4px
- `cli/camp-bars-8` broke@phone: escapes: rect.fill-(--t-shade) by 4px
- `cli/camp-bars-8` broke@phone: escapes: g. by 30px
- `cli/camp-bars-8` broke@phone: escapes: rect.fill-(--bui-ink) by 15px
- `cli/camp-bars-8` broke@phone: escapes: rect.fill-(--bui-ink) by 19px
- `cli/camp-bars-8` broke@phone: escapes: rect.fill-(--bui-ink) by 23px
- `cli/camp-bars-8` broke@phone: escapes: rect.fill-(--bui-ink) by 27px
- `cli/camp-bars-8` broke@phone: escapes: rect.fill-(--bui-ink) by 15px
- `cli/camp-bars-8` broke@phone: escapes: rect.fill-(--bui-ink) by 30px
- `cli/camp-bars-8` broke@phone: escapes: rect.fill-(--bui-ink) by 15px
- `cli/camp-bars-8` broke@phone: escapes: rect.fill-(--bui-ink) by 30px
- `cli/camp-bars-8` broke@phone: escapes: rect.fill-(--bui-ink) by 15px
- `cli/camp-bars-8` broke@phone: escapes: rect.fill-(--bui-ink) by 30px
- `cli/camp-bars-8` broke@phone: escapes: rect.fill-(--bui-ink) by 15px
- `cli/camp-bars-8` broke@phone: escapes: rect.fill-(--bui-ink) by 30px
- `cli/camp-bars-8` broke@phone: escapes: rect.fill-(--bui-ink) by 15px
- `cli/camp-bars-8` broke@phone: escapes: rect.fill-(--bui-ink) by 30px
- `cli/camp-bars-8` broke@phone: escapes: rect.fill-(--bui-ink) by 15px
- `cli/camp-bars-8` broke@phone: escapes: rect.fill-(--bui-ink) by 19px
- `cli/camp-bars-8` broke@phone: escapes: rect.fill-(--bui-ink) by 23px
- `cli/camp-bars-8` broke@phone: escapes: rect.fill-(--bui-ink) by 27px
- `cli/camp-bars-8` broke@phone: escapes: rect.fill-(--bui-ink) by 13px
- `cli/camp-bars-8` broke@phone: escapes: rect.fill-(--bui-ink) by 16px
- `cli/camp-bars-8` broke@phone: escapes: rect.fill-(--bui-ink) by 20px
- `cli/camp-bars-8` broke@phone: escapes: rect.fill-(--bui-ink) by 24px
- `cli/camp-bars-8` broke@phone: escapes: rect.fill-(--bui-ink) by 13px
- `cli/camp-bars-8` broke@phone: escapes: rect.fill-(--bui-ink) by 28px
- `cli/camp-bars-8` broke@phone: escapes: rect.fill-(--bui-ink) by 13px
- `cli/camp-bars-8` broke@phone: escapes: rect.fill-(--bui-ink) by 28px
- `cli/camp-bars-8` broke@phone: escapes: rect.fill-(--bui-ink) by 13px
- `cli/camp-bars-8` broke@phone: escapes: rect.fill-(--bui-ink) by 28px
- `cli/camp-bars-8` broke@phone: escapes: rect.fill-(--bui-ink) by 13px
- `cli/camp-bars-8` broke@phone: escapes: rect.fill-(--bui-ink) by 28px
- `cli/camp-bars-8` broke@phone: escapes: rect.fill-(--bui-ink) by 13px
- `cli/camp-bars-8` broke@phone: escapes: rect.fill-(--bui-ink) by 28px
- `cli/camp-bars-9` start@phone: escapes: svg.block overflow-visible [--t-main:var(--bui-primary)] [--t-li by 30px
- `cli/camp-bars-9` start@phone: escapes: g. by 8px
- `cli/camp-bars-9` start@phone: escapes: rect.fill-(--bui-ink) by 4px
- `cli/camp-bars-9` start@phone: escapes: rect.fill-(--bui-ink) by 8px
- `cli/camp-bars-9` start@phone: escapes: rect.fill-(--bui-ink) by 8px
- `cli/camp-bars-9` start@phone: escapes: rect.fill-(--bui-ink) by 4px
- `cli/camp-bars-9` start@phone: escapes: rect.fill-(--bui-ink) by 4px
- `cli/camp-bars-9` start@phone: escapes: rect.fill-(--bui-ink) by 8px
- `cli/camp-bars-9` start@phone: escapes: rect.fill-(--bui-ink) by 1px
- `cli/camp-bars-9` start@phone: escapes: rect.fill-(--bui-ink) by 5px
- `cli/camp-bars-9` start@phone: escapes: rect.fill-(--bui-ink) by 5px
- `cli/camp-bars-9` start@phone: escapes: rect.fill-(--bui-ink) by 1px
- `cli/camp-bars-9` start@phone: escapes: rect.fill-(--bui-ink) by 1px
- `cli/camp-bars-9` start@phone: escapes: rect.fill-(--bui-ink) by 5px
- `cli/camp-bars-9` start@phone: escapes: rect.fill-(--t-main) by 4px
- `cli/camp-bars-9` start@phone: escapes: rect.fill-(--t-main) by 4px
- `cli/camp-bars-9` start@phone: escapes: rect.fill-(--t-shade) by 4px
- `cli/camp-bars-9` start@phone: escapes: g. by 30px
- `cli/camp-bars-9` start@phone: escapes: rect.fill-(--bui-ink) by 15px
- `cli/camp-bars-9` start@phone: escapes: rect.fill-(--bui-ink) by 19px
- `cli/camp-bars-9` start@phone: escapes: rect.fill-(--bui-ink) by 23px
- `cli/camp-bars-9` start@phone: escapes: rect.fill-(--bui-ink) by 27px
- `cli/camp-bars-9` start@phone: escapes: rect.fill-(--bui-ink) by 15px
- `cli/camp-bars-9` start@phone: escapes: rect.fill-(--bui-ink) by 30px
- `cli/camp-bars-9` start@phone: escapes: rect.fill-(--bui-ink) by 15px
- `cli/camp-bars-9` start@phone: escapes: rect.fill-(--bui-ink) by 30px
- `cli/camp-bars-9` start@phone: escapes: rect.fill-(--bui-ink) by 15px
- `cli/camp-bars-9` start@phone: escapes: rect.fill-(--bui-ink) by 30px
- `cli/camp-bars-9` start@phone: escapes: rect.fill-(--bui-ink) by 15px
- `cli/camp-bars-9` start@phone: escapes: rect.fill-(--bui-ink) by 30px
- `cli/camp-bars-9` start@phone: escapes: rect.fill-(--bui-ink) by 15px
- `cli/camp-bars-9` start@phone: escapes: rect.fill-(--bui-ink) by 30px
- `cli/camp-bars-9` start@phone: escapes: rect.fill-(--bui-ink) by 15px
- `cli/camp-bars-9` start@phone: escapes: rect.fill-(--bui-ink) by 19px
- `cli/camp-bars-9` start@phone: escapes: rect.fill-(--bui-ink) by 23px
- `cli/camp-bars-9` start@phone: escapes: rect.fill-(--bui-ink) by 27px
- `cli/camp-bars-9` start@phone: escapes: rect.fill-(--bui-ink) by 13px
- `cli/camp-bars-9` start@phone: escapes: rect.fill-(--bui-ink) by 16px
- `cli/camp-bars-9` start@phone: escapes: rect.fill-(--bui-ink) by 20px
- `cli/camp-bars-9` start@phone: escapes: rect.fill-(--bui-ink) by 24px
- `cli/camp-bars-9` start@phone: escapes: rect.fill-(--bui-ink) by 13px
- `cli/camp-bars-9` start@phone: escapes: rect.fill-(--bui-ink) by 28px
- `cli/camp-bars-9` start@phone: escapes: rect.fill-(--bui-ink) by 13px
- `cli/camp-bars-9` start@phone: escapes: rect.fill-(--bui-ink) by 28px
- `cli/camp-bars-9` start@phone: escapes: rect.fill-(--bui-ink) by 13px
- `cli/camp-bars-9` start@phone: escapes: rect.fill-(--bui-ink) by 28px
- `cli/camp-bars-9` start@phone: escapes: rect.fill-(--bui-ink) by 13px
- `cli/camp-bars-9` start@phone: escapes: rect.fill-(--bui-ink) by 28px
- `cli/camp-bars-9` start@phone: escapes: rect.fill-(--bui-ink) by 13px
- `cli/camp-bars-9` start@phone: escapes: rect.fill-(--bui-ink) by 28px
- `cli/camp-bars-9` broke@phone: escapes: svg.block overflow-visible [--t-main:var(--bui-primary)] [--t-li by 30px
- `cli/camp-bars-9` broke@phone: escapes: g. by 8px
- `cli/camp-bars-9` broke@phone: escapes: rect.fill-(--bui-ink) by 4px
- `cli/camp-bars-9` broke@phone: escapes: rect.fill-(--bui-ink) by 8px
- `cli/camp-bars-9` broke@phone: escapes: rect.fill-(--bui-ink) by 8px
- `cli/camp-bars-9` broke@phone: escapes: rect.fill-(--bui-ink) by 4px
- `cli/camp-bars-9` broke@phone: escapes: rect.fill-(--bui-ink) by 4px
- `cli/camp-bars-9` broke@phone: escapes: rect.fill-(--bui-ink) by 8px
- `cli/camp-bars-9` broke@phone: escapes: rect.fill-(--bui-ink) by 1px
- `cli/camp-bars-9` broke@phone: escapes: rect.fill-(--bui-ink) by 5px
- `cli/camp-bars-9` broke@phone: escapes: rect.fill-(--bui-ink) by 5px
- `cli/camp-bars-9` broke@phone: escapes: rect.fill-(--bui-ink) by 1px
- `cli/camp-bars-9` broke@phone: escapes: rect.fill-(--bui-ink) by 1px
- `cli/camp-bars-9` broke@phone: escapes: rect.fill-(--bui-ink) by 5px
- `cli/camp-bars-9` broke@phone: escapes: rect.fill-(--t-main) by 4px
- `cli/camp-bars-9` broke@phone: escapes: rect.fill-(--t-main) by 4px
- `cli/camp-bars-9` broke@phone: escapes: rect.fill-(--t-shade) by 4px
- `cli/camp-bars-9` broke@phone: escapes: g. by 30px
- `cli/camp-bars-9` broke@phone: escapes: rect.fill-(--bui-ink) by 15px
- `cli/camp-bars-9` broke@phone: escapes: rect.fill-(--bui-ink) by 19px
- `cli/camp-bars-9` broke@phone: escapes: rect.fill-(--bui-ink) by 23px
- `cli/camp-bars-9` broke@phone: escapes: rect.fill-(--bui-ink) by 27px
- `cli/camp-bars-9` broke@phone: escapes: rect.fill-(--bui-ink) by 15px
- `cli/camp-bars-9` broke@phone: escapes: rect.fill-(--bui-ink) by 30px
- `cli/camp-bars-9` broke@phone: escapes: rect.fill-(--bui-ink) by 15px
- `cli/camp-bars-9` broke@phone: escapes: rect.fill-(--bui-ink) by 30px
- `cli/camp-bars-9` broke@phone: escapes: rect.fill-(--bui-ink) by 15px
- `cli/camp-bars-9` broke@phone: escapes: rect.fill-(--bui-ink) by 30px
- `cli/camp-bars-9` broke@phone: escapes: rect.fill-(--bui-ink) by 15px
- `cli/camp-bars-9` broke@phone: escapes: rect.fill-(--bui-ink) by 30px
- `cli/camp-bars-9` broke@phone: escapes: rect.fill-(--bui-ink) by 15px
- `cli/camp-bars-9` broke@phone: escapes: rect.fill-(--bui-ink) by 30px
- `cli/camp-bars-9` broke@phone: escapes: rect.fill-(--bui-ink) by 15px
- `cli/camp-bars-9` broke@phone: escapes: rect.fill-(--bui-ink) by 19px
- `cli/camp-bars-9` broke@phone: escapes: rect.fill-(--bui-ink) by 23px
- `cli/camp-bars-9` broke@phone: escapes: rect.fill-(--bui-ink) by 27px
- `cli/camp-bars-9` broke@phone: escapes: rect.fill-(--bui-ink) by 13px
- `cli/camp-bars-9` broke@phone: escapes: rect.fill-(--bui-ink) by 16px
- `cli/camp-bars-9` broke@phone: escapes: rect.fill-(--bui-ink) by 20px
- `cli/camp-bars-9` broke@phone: escapes: rect.fill-(--bui-ink) by 24px
- `cli/camp-bars-9` broke@phone: escapes: rect.fill-(--bui-ink) by 13px
- `cli/camp-bars-9` broke@phone: escapes: rect.fill-(--bui-ink) by 28px
- `cli/camp-bars-9` broke@phone: escapes: rect.fill-(--bui-ink) by 13px
- `cli/camp-bars-9` broke@phone: escapes: rect.fill-(--bui-ink) by 28px
- `cli/camp-bars-9` broke@phone: escapes: rect.fill-(--bui-ink) by 13px
- `cli/camp-bars-9` broke@phone: escapes: rect.fill-(--bui-ink) by 28px
- `cli/camp-bars-9` broke@phone: escapes: rect.fill-(--bui-ink) by 13px
- `cli/camp-bars-9` broke@phone: escapes: rect.fill-(--bui-ink) by 28px
- `cli/camp-bars-9` broke@phone: escapes: rect.fill-(--bui-ink) by 13px
- `cli/camp-bars-9` broke@phone: escapes: rect.fill-(--bui-ink) by 28px
- `cli/camp-bars-10` start@phone: escapes: meter cut by div. by 88px
- `cli/camp-bars-10` start@phone: escapes: meter cut by div. by 77px
- `cli/camp-bars-10` start@phone: escapes: meter cut by div. by 77px
- `cli/camp-bars-10` start@phone: cut text: "6" cut by div. by 102px
- `cli/camp-bars-10` start@phone: cut text: "/" cut by div. by 109px
- `cli/camp-bars-10` start@phone: cut text: "10" cut by div. by 124px
- `cli/camp-bars-10` start@phone: cut text: "21" cut by div. by 97px
- `cli/camp-bars-10` start@phone: cut text: "/" cut by div. by 104px
- `cli/camp-bars-10` start@phone: cut text: "30" cut by div. by 121px
- `cli/camp-bars-10` start@phone: cut text: "4" cut by div. by 91px
- `cli/camp-bars-10` start@phone: cut text: "/" cut by div. by 98px
- `cli/camp-bars-10` start@phone: cut text: "12" cut by div. by 112px
- `cli/camp-bars-10` broke@phone: escapes: meter cut by div. by 88px
- `cli/camp-bars-10` broke@phone: escapes: meter cut by div. by 77px
- `cli/camp-bars-10` broke@phone: escapes: meter cut by div. by 77px
- `cli/camp-bars-10` broke@phone: cut text: "6" cut by div. by 102px
- `cli/camp-bars-10` broke@phone: cut text: "/" cut by div. by 109px
- `cli/camp-bars-10` broke@phone: cut text: "10" cut by div. by 124px
- `cli/camp-bars-10` broke@phone: cut text: "21" cut by div. by 97px
- `cli/camp-bars-10` broke@phone: cut text: "/" cut by div. by 104px
- `cli/camp-bars-10` broke@phone: cut text: "30" cut by div. by 121px
- `cli/camp-bars-10` broke@phone: cut text: "4" cut by div. by 91px
- `cli/camp-bars-10` broke@phone: cut text: "/" cut by div. by 98px
- `cli/camp-bars-10` broke@phone: cut text: "12" cut by div. by 112px
- `cli/mute-2` start@phone: axe label-content-name-mismatch (serious), 1 node(s)
- `cli/mute-2` muted@phone: axe label-content-name-mismatch (serious), 1 node(s)
- `cli/mute-3` start@phone: axe label-content-name-mismatch (serious), 1 node(s)
- `cli/mute-3` muted@phone: axe label-content-name-mismatch (serious), 1 node(s)
- `cli/mute-4` muted@phone: axe label-content-name-mismatch (serious), 1 node(s)
- `cli/mute-5` muted@phone: axe label-content-name-mismatch (serious), 1 node(s)
- `cli/mute-8` muted@phone: axe label-content-name-mismatch (serious), 1 node(s)
- `cli/spoils-1` won@phone: escapes: dd.m-0 shrink-0 text-(--bui-heading) tabular-nums by 8px
- `cli/spoils-1` won@phone: escapes: dd.m-0 shrink-0 text-(--bui-heading) tabular-nums by 78px
- `cli/spoils-1` scraps@phone: escapes: dd.m-0 shrink-0 text-(--bui-heading) tabular-nums by 8px
- `cli/spoils-2` won@phone: escapes: dd.m-0 shrink-0 text-(--bui-heading) tabular-nums by 8px
- `cli/spoils-2` won@phone: escapes: dd.m-0 shrink-0 text-(--bui-heading) tabular-nums by 82px
- `cli/spoils-2` won@phone: escapes: span.inline-flex items-center p-joined align-middle gap-related [ by 31px
- `cli/spoils-2` won@phone: escapes: span.relative inline-block shrink-0 bg-(--bui-empty) shadow-[0_0_ by 10px
- `cli/spoils-2` won@phone: escapes: span.absolute inset-joined bg-[repeating-conic-gradient(var(--bui by 7px
- `cli/spoils-2` won@phone: escapes: span.relative inline-block shrink-0 bg-(--bui-empty) shadow-[0_0_ by 28px
- `cli/spoils-2` won@phone: escapes: span.absolute inset-joined bg-[repeating-conic-gradient(var(--bui by 25px
- `cli/spoils-2` scraps@phone: escapes: dd.m-0 shrink-0 text-(--bui-heading) tabular-nums by 8px
- `cli/spoils-3` won@phone: escapes: dd.m-0 shrink-0 text-(--bui-heading) tabular-nums by 51px
- `cli/spoils-4` won@phone: escapes: dd.m-0 shrink-0 text-(--bui-heading) tabular-nums by 8px
- `cli/spoils-4` won@phone: escapes: dd.m-0 shrink-0 text-(--bui-heading) tabular-nums by 28px
- `cli/spoils-4` scraps@phone: escapes: dd.m-0 shrink-0 text-(--bui-heading) tabular-nums by 8px
- `cli/spoils-5` won@phone: escapes: dd.m-0 shrink-0 text-(--bui-heading) tabular-nums by 36px
- `cli/spoils-5` won@phone: escapes: span.inline-flex items-center p-joined align-middle gap-related [ by 36px
- `cli/spoils-5` won@phone: escapes: span.relative inline-block shrink-0 bg-(--bui-empty) shadow-[0_0_ by 15px
- `cli/spoils-5` won@phone: escapes: span.absolute inset-joined bg-[repeating-conic-gradient(var(--bui by 12px
- `cli/spoils-5` won@phone: escapes: span.relative inline-block shrink-0 bg-(--bui-empty) shadow-[0_0_ by 33px
- `cli/spoils-5` won@phone: escapes: span.absolute inset-joined bg-[repeating-conic-gradient(var(--bui by 30px
- `cli/spoils-6` won@phone: escapes: dd.m-0 shrink-0 text-(--bui-heading) tabular-nums by 8px
- `cli/spoils-6` won@phone: escapes: dd.m-0 shrink-0 text-(--bui-heading) tabular-nums by 82px
- `cli/spoils-6` won@phone: escapes: span.inline-flex items-center p-joined align-middle gap-related [ by 32px
- `cli/spoils-6` won@phone: escapes: span.relative inline-block shrink-0 bg-(--bui-empty) shadow-[0_0_ by 11px
- `cli/spoils-6` won@phone: escapes: span.absolute inset-joined bg-[repeating-conic-gradient(var(--bui by 8px
- `cli/spoils-6` won@phone: escapes: span.relative inline-block shrink-0 bg-(--bui-empty) shadow-[0_0_ by 29px
- `cli/spoils-6` won@phone: escapes: span.absolute inset-joined bg-[repeating-conic-gradient(var(--bui by 26px
- `cli/spoils-6` scraps@phone: escapes: dd.m-0 shrink-0 text-(--bui-heading) tabular-nums by 8px
- `cli/spoils-9` won@phone: escapes: dd.m-0 shrink-0 text-(--bui-heading) tabular-nums by 8px
- `cli/spoils-9` won@phone: escapes: dd.m-0 shrink-0 text-(--bui-heading) tabular-nums by 28px
- `cli/spoils-9` scraps@phone: escapes: dd.m-0 shrink-0 text-(--bui-heading) tabular-nums by 8px
- `no-cli/bestiary-2` start@wide: axe color-contrast (serious), 1 node(s)
- `no-cli/bestiary-2` start@phone: axe color-contrast (serious), 1 node(s)
- `no-cli/camp-bars-5` start@phone: escapes: meter cut by div. by 91px
- `no-cli/camp-bars-5` start@phone: escapes: meter cut by div. by 87px
- `no-cli/camp-bars-5` start@phone: escapes: meter cut by div. by 79px
- `no-cli/camp-bars-5` broke@phone: escapes: meter cut by div. by 91px
- `no-cli/camp-bars-5` broke@phone: escapes: meter cut by div. by 87px
- `no-cli/camp-bars-5` broke@phone: escapes: meter cut by div. by 79px
- `no-cli/camp-bars-9` start@phone: escapes: meter cut by div. by 88px
- `no-cli/camp-bars-9` start@phone: escapes: meter cut by div. by 85px
- `no-cli/camp-bars-9` start@phone: escapes: meter cut by div. by 77px
- `no-cli/camp-bars-9` broke@phone: escapes: meter cut by div. by 88px
- `no-cli/camp-bars-9` broke@phone: escapes: meter cut by div. by 85px
- `no-cli/camp-bars-9` broke@phone: escapes: meter cut by div. by 77px
- `no-cli/camp-bars-10` start@phone: escapes: cursor cut by div. by 7px
- `no-cli/camp-bars-10` broke@phone: escapes: cursor cut by div. by 7px
- `no-cli/mute-1` muted@wide: axe color-contrast (serious), 1 node(s)
- `no-cli/mute-1` muted@phone: axe color-contrast (serious), 1 node(s)
- `no-cli/mute-2` muted@wide: axe color-contrast (serious), 1 node(s)
- `no-cli/mute-2` muted@phone: axe color-contrast (serious), 1 node(s)
- `no-cli/mute-3` muted@wide: axe color-contrast (serious), 1 node(s)
- `no-cli/mute-3` muted@phone: axe color-contrast (serious), 1 node(s)
- `no-cli/mute-4` muted@wide: axe color-contrast (serious), 1 node(s)
- `no-cli/mute-4` muted@phone: axe color-contrast (serious), 1 node(s)
- `no-cli/mute-5` start@wide: axe label-content-name-mismatch (serious), 1 node(s)
- `no-cli/mute-5` start@phone: axe label-content-name-mismatch (serious), 1 node(s)
- `no-cli/mute-5` muted@wide: axe color-contrast (serious), 1 node(s)
- `no-cli/mute-5` muted@wide: axe label-content-name-mismatch (serious), 1 node(s)
- `no-cli/mute-5` muted@phone: axe color-contrast (serious), 1 node(s)
- `no-cli/mute-5` muted@phone: axe label-content-name-mismatch (serious), 1 node(s)
- `no-cli/mute-6` start@wide: axe label-content-name-mismatch (serious), 1 node(s)
- `no-cli/mute-6` start@phone: axe label-content-name-mismatch (serious), 1 node(s)
- `no-cli/mute-6` muted@wide: axe color-contrast (serious), 1 node(s)
- `no-cli/mute-6` muted@wide: axe label-content-name-mismatch (serious), 1 node(s)
- `no-cli/mute-6` muted@phone: axe color-contrast (serious), 1 node(s)
- `no-cli/mute-6` muted@phone: axe label-content-name-mismatch (serious), 1 node(s)
- `no-cli/mute-7` muted@wide: axe color-contrast (serious), 1 node(s)
- `no-cli/mute-7` muted@phone: axe color-contrast (serious), 1 node(s)
- `no-cli/mute-8` muted@wide: axe color-contrast (serious), 1 node(s)
- `no-cli/mute-8` muted@phone: axe color-contrast (serious), 1 node(s)
- `no-cli/mute-9` muted@wide: axe color-contrast (serious), 1 node(s)
- `no-cli/mute-9` muted@phone: axe color-contrast (serious), 1 node(s)
- `no-cli/mute-10` start@wide: axe label-content-name-mismatch (serious), 1 node(s)
- `no-cli/mute-10` start@phone: axe label-content-name-mismatch (serious), 1 node(s)
- `no-cli/mute-10` muted@wide: axe color-contrast (serious), 1 node(s)
- `no-cli/mute-10` muted@wide: axe label-content-name-mismatch (serious), 1 node(s)
- `no-cli/mute-10` muted@phone: axe color-contrast (serious), 1 node(s)
- `no-cli/mute-10` muted@phone: axe label-content-name-mismatch (serious), 1 node(s)
- `no-cli/spoils-1` won@phone: escapes: dd.m-0 shrink-0 text-(--bui-heading) tabular-nums by 8px
- `no-cli/spoils-1` won@phone: escapes: dd.m-0 shrink-0 text-(--bui-heading) tabular-nums by 36px
- `no-cli/spoils-1` scraps@phone: escapes: dd.m-0 shrink-0 text-(--bui-heading) tabular-nums by 8px
- `no-cli/spoils-2` won@phone: escapes: dd.m-0 shrink-0 text-(--bui-heading) tabular-nums by 4px
- `no-cli/spoils-3` won@phone: escapes: dd.m-0 shrink-0 text-(--bui-heading) tabular-nums by 4px
- `no-cli/spoils-4` won@phone: escapes: dd.m-0 shrink-0 text-(--bui-heading) tabular-nums by 9px
- `no-cli/spoils-4` won@phone: escapes: dd.m-0 shrink-0 text-(--bui-heading) tabular-nums by 21px
- `no-cli/spoils-5` won@wide: axe color-contrast (serious), 3 node(s)
- `no-cli/spoils-5` won@phone: axe color-contrast (serious), 3 node(s)
- `no-cli/spoils-5` scraps@wide: axe color-contrast (serious), 3 node(s)
- `no-cli/spoils-5` scraps@phone: axe color-contrast (serious), 3 node(s)
- `no-cli/spoils-6` won@phone: escapes: dd.m-0 shrink-0 text-(--bui-heading) tabular-nums by 4px
- `no-cli/spoils-7` won@phone: escapes: dd.m-0 shrink-0 text-(--bui-heading) tabular-nums by 13px
- `no-cli/spoils-9` won@phone: escapes: dd.m-0 shrink-0 text-(--bui-heading) tabular-nums by 52px
- `no-cli/spoils-10` won@phone: escapes: dd.m-0 shrink-0 text-(--bui-heading) tabular-nums by 8px
- `no-cli/spoils-10` won@phone: escapes: dd.m-0 shrink-0 text-(--bui-heading) tabular-nums by 36px
- `no-cli/spoils-10` scraps@phone: escapes: dd.m-0 shrink-0 text-(--bui-heading) tabular-nums by 8px

## Skipped runs

None.

## Candidate variants, sizes or components

Overrides written independently in at least 3 runs across at least 2 tasks (Q11), taken from the lines the agent wrote: the restyling classes of a `className` (placing classes are left out) and the whole of an inline `style` object, keys sorted, a tuned or computed value as `*` (`gap:*`).

| on                 |                                               classes or style | runs |                                               tasks | lines |
| ------------------ | -------------------------------------------------------------: | ---: | --------------------------------------------------: | ----: |
| `span` (raw tag)   |                                               style: `color:*` |   15 |                                        mute, spoils |    15 |
| `button` (raw tag) |                                                         (none) |   13 |                                        mute, rename |    19 |
| `div` (raw tag)    |                                               style: `color:*` |   13 | mute, quest-notice, rename, spoils, talk, use-items |    13 |
| `div` (raw tag)    |                                style: `display:'flex'` `gap:*` |    8 |                             camp-bars, mute, rename |     8 |
| `div` (raw tag)    |       style: `display:'flex'` `flexDirection:'column'` `gap:*` |    7 |             quest-notice, rename, spoils, use-items |     8 |
| `span` (raw tag)   |                                             style: `opacity:*` |    6 |         camp-bars, mute, quest-notice, spoils, talk |     6 |
| `input` (raw tag)  |                                                         (none) |    5 |                                    bestiary, rename |     5 |
| `div` (raw tag)    | style: `background:*` `color:*` `cursor:'pointer'` `padding:*` |    4 |                        bestiary, quest-notice, talk |     4 |
