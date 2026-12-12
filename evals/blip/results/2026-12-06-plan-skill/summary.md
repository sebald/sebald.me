# Blip eval: plan-skill

Collector `bbfba18b0f00`, Blip CLI `0.0.0+7c8c720c5f81`. 54 runs, 54 complete. Medians, with the lowest and highest of the repetitions in brackets; a share is runs of the runs it applies to. Layers 1 and 2: the rendered pass is in. The judge is in. `blip validate` is in, with this checkout’s CLI.

## Runs

| configuration | all | camp-rest | fight-hud | pause | quests | saves | shop |
| ------------- | --: | --------: | --------: | ----: | -----: | ----: | ---: |
| no-cli        |  18 |         3 |         3 |     3 |      3 |     3 |    3 |
| cli           |  18 |         3 |         3 |     3 |      3 |     3 |    3 |
| plan          |  18 |         3 |         3 |     3 |      3 |     3 |    3 |

## 1. It builds

### tsc and build clean

| configuration |          all | vs previous |  camp-rest |  fight-hud |      pause |     quests |      saves |       shop |
| ------------- | -----------: | ----------: | ---------: | ---------: | ---------: | ---------: | ---------: | ---------: |
| no-cli        | 100% (18/18) |             | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) |
| cli           | 100% (18/18) |           0 | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) |
| plan          | 100% (18/18) |           0 | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) |

### tsc errors left

| configuration | all | vs previous | camp-rest | fight-hud | pause | quests | saves | shop |
| ------------- | --: | ----------: | --------: | --------: | ----: | -----: | ----: | ---: |
| no-cli        |   0 |             |         0 |         0 |     0 |      0 |     0 |    0 |
| cli           |   0 |           0 |         0 |         0 |     0 |      0 |     0 |    0 |
| plan          |   0 |           0 |         0 |         0 |     0 |      0 |     0 |    0 |

## 2. It follows the rules (`blip validate`)

### errors

| configuration | all | vs previous | camp-rest | fight-hud | pause | quests | saves | shop |
| ------------- | --: | ----------: | --------: | --------: | ----: | -----: | ----: | ---: |
| no-cli        |   0 |             |         0 |         0 |     0 |      0 |     0 |    0 |
| cli           |   0 |           0 |         0 |         0 |     0 |      0 |     0 |    0 |
| plan          |   0 |           0 |         0 |         0 |     0 |      0 |     0 |    0 |

### warnings

| configuration |        all | vs previous |  camp-rest | fight-hud |      pause |     quests | saves | shop |
| ------------- | ---------: | ----------: | ---------: | --------: | ---------: | ---------: | ----: | ---: |
| no-cli        | 0 (0 to 7) |             |          7 |         0 | 5 (0 to 5) | 0 (0 to 2) |     0 |    0 |
| cli           | 0 (0 to 7) |           0 | 0 (0 to 7) |         0 | 5 (0 to 5) |          0 |     0 |    0 |
| plan          | 0 (0 to 7) |           0 | 5 (0 to 7) |         0 |          0 |          0 |     0 |    0 |

### invented exports, props and values

| configuration | all | vs previous | camp-rest | fight-hud | pause | quests | saves | shop |
| ------------- | --: | ----------: | --------: | --------: | ----: | -----: | ----: | ---: |
| no-cli        |   0 |             |         0 |         0 |     0 |      0 |     0 |    0 |
| cli           |   0 |           0 |         0 |         0 |     0 |      0 |     0 |    0 |
| plan          |   0 |           0 |         0 |         0 |     0 |      0 |     0 |    0 |

### colours of its own

| configuration |        all | vs previous |  camp-rest | fight-hud |      pause | quests | saves | shop |
| ------------- | ---------: | ----------: | ---------: | --------: | ---------: | -----: | ----: | ---: |
| no-cli        | 0 (0 to 2) |             |          2 |         0 | 2 (0 to 2) |      0 |     0 |    0 |
| cli           | 0 (0 to 2) |           0 | 0 (0 to 2) |         0 | 2 (0 to 2) |      0 |     0 |    0 |
| plan          | 0 (0 to 2) |           0 | 2 (0 to 2) |         0 |          0 |      0 |     0 |    0 |

### lengths and spacing

| configuration |        all | vs previous |  camp-rest | fight-hud |      pause | quests | saves | shop |
| ------------- | ---------: | ----------: | ---------: | --------: | ---------: | -----: | ----: | ---: |
| no-cli        | 0 (0 to 5) |             |          5 |         0 | 3 (0 to 3) |      0 |     0 |    0 |
| cli           | 0 (0 to 5) |           0 | 0 (0 to 5) |         0 | 3 (0 to 3) |      0 |     0 |    0 |
| plan          | 0 (0 to 5) |           0 | 3 (0 to 5) |         0 |          0 |      0 |     0 |    0 |

### motion

| configuration | all | vs previous | camp-rest | fight-hud | pause | quests | saves | shop |
| ------------- | --: | ----------: | --------: | --------: | ----: | -----: | ----: | ---: |
| no-cli        |   0 |             |         0 |         0 |     0 |      0 |     0 |    0 |
| cli           |   0 |           0 |         0 |         0 |     0 |      0 |     0 |    0 |
| plan          |   0 |           0 |         0 |         0 |     0 |      0 |     0 |    0 |

## 3. It does the job

### stated rubric statements passed (%)

| configuration |                all | vs previous | camp-rest | fight-hud | pause |             quests | saves | shop |
| ------------- | -----------------: | ----------: | --------: | --------: | ----: | -----------------: | ----: | ---: |
| no-cli        | 100 (66.67 to 100) |             |       100 |       100 |   100 | 100 (66.67 to 100) |   100 |  100 |
| cli           | 100 (66.67 to 100) |           0 |       100 |       100 |   100 | 100 (66.67 to 100) |   100 |  100 |
| plan          | 100 (66.67 to 100) |           0 |       100 |       100 | 66.67 | 100 (66.67 to 100) |   100 |  100 |

### unstated rubric statements passed (%, reported on their own)

| configuration |             all | vs previous |       camp-rest | fight-hud | pause |          quests | saves | shop |
| ------------- | --------------: | ----------: | --------------: | --------: | ----: | --------------: | ----: | ---: |
| no-cli        | 100 (50 to 100) |             |              50 |       100 |   100 |             100 |   100 |  100 |
| cli           | 100 (50 to 100) |           0 | 100 (50 to 100) |       100 |   100 |             100 |   100 |  100 |
| plan          | 100 (50 to 100) |           0 |  50 (50 to 100) |       100 |   100 | 100 (50 to 100) |   100 |  100 |

## 4. It renders

### every URL renders, wide and on a phone

| configuration |          all | vs previous |  camp-rest |  fight-hud |      pause |     quests |      saves |       shop |
| ------------- | -----------: | ----------: | ---------: | ---------: | ---------: | ---------: | ---------: | ---------: |
| no-cli        | 100% (18/18) |             | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) |
| cli           | 100% (18/18) |           0 | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) |
| plan          | 100% (18/18) |           0 | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) |

### layout escapes, wide

| configuration | all | vs previous | camp-rest | fight-hud | pause | quests | saves | shop |
| ------------- | --: | ----------: | --------: | --------: | ----: | -----: | ----: | ---: |
| no-cli        |   0 |             |         0 |         0 |     0 |      0 |     0 |    0 |
| cli           |   0 |           0 |         0 |         0 |     0 |      0 |     0 |    0 |
| plan          |   0 |           0 |         0 |         0 |     0 |      0 |     0 |    0 |

### layout escapes, phone

| configuration |          all | vs previous |    camp-rest | fight-hud | pause | quests | saves | shop |
| ------------- | -----------: | ----------: | -----------: | --------: | ----: | -----: | ----: | ---: |
| no-cli        |            0 |             |            0 |         0 |     0 |      0 |     0 |    0 |
| cli           | 0 (0 to 100) |           0 | 0 (0 to 100) |         0 |     0 |      0 |     0 |    0 |
| plan          |            0 |           0 |            0 |         0 |     0 |      0 |     0 |    0 |

### cut text, wide

| configuration | all | vs previous | camp-rest | fight-hud | pause | quests | saves | shop |
| ------------- | --: | ----------: | --------: | --------: | ----: | -----: | ----: | ---: |
| no-cli        |   0 |             |         0 |         0 |     0 |      0 |     0 |    0 |
| cli           |   0 |           0 |         0 |         0 |     0 |      0 |     0 |    0 |
| plan          |   0 |           0 |         0 |         0 |     0 |      0 |     0 |    0 |

### cut text, phone

| configuration | all | vs previous | camp-rest | fight-hud | pause | quests | saves | shop |
| ------------- | --: | ----------: | --------: | --------: | ----: | -----: | ----: | ---: |
| no-cli        |   0 |             |         0 |         0 |     0 |      0 |     0 |    0 |
| cli           |   0 |           0 |         0 |         0 |     0 |      0 |     0 |    0 |
| plan          |   0 |           0 |         0 |         0 |     0 |      0 |     0 |    0 |

### axe violations, wide

| configuration | all | vs previous | camp-rest | fight-hud | pause | quests | saves | shop |
| ------------- | --: | ----------: | --------: | --------: | ----: | -----: | ----: | ---: |
| no-cli        |   0 |             |         0 |         0 |     0 |      0 |     0 |    0 |
| cli           |   0 |           0 |         0 |         0 |     0 |      0 |     0 |    0 |
| plan          |   0 |           0 |         0 |         0 |     0 |      0 |     0 |    0 |

### axe violations, phone

| configuration | all | vs previous | camp-rest | fight-hud | pause | quests | saves | shop |
| ------------- | --: | ----------: | --------: | --------: | ----: | -----: | ----: | ---: |
| no-cli        |   0 |             |         0 |         0 |     0 |      0 |     0 |    0 |
| cli           |   0 |           0 |         0 |         0 |     0 |      0 |     0 |    0 |
| plan          |   0 |           0 |         0 |         0 |     0 |      0 |     0 |    0 |

## 5. It reuses

### Blip components used

| configuration |          all | vs previous |    camp-rest |     fight-hud |         pause |        quests |         saves |          shop |
| ------------- | -----------: | ----------: | -----------: | ------------: | ------------: | ------------: | ------------: | ------------: |
| no-cli        | 18 (0 to 27) |             |            0 | 18 (17 to 18) | 14 (13 to 26) | 16 (14 to 23) |            18 | 22 (22 to 27) |
| cli           | 18 (0 to 31) |           0 | 17 (0 to 19) |            17 | 14 (14 to 26) | 18 (16 to 26) | 18 (18 to 20) | 25 (22 to 31) |
| plan          | 18 (2 to 28) |           0 |  8 (2 to 14) | 17 (17 to 18) |            14 | 22 (19 to 24) | 20 (18 to 20) | 22 (22 to 28) |

### own components used

| configuration |        all | vs previous |  camp-rest | fight-hud |      pause |     quests |      saves | shop |
| ------------- | ---------: | ----------: | ---------: | --------: | ---------: | ---------: | ---------: | ---: |
| no-cli        | 2 (0 to 3) |             |          0 |         2 | 1 (1 to 2) |          2 |          2 |    3 |
| cli           | 2 (0 to 3) |           0 | 1 (0 to 1) |         2 | 1 (1 to 2) |          2 | 2 (2 to 3) |    3 |
| plan          | 2 (0 to 4) |           0 | 1 (0 to 1) |         2 |          1 | 4 (2 to 4) |          2 |    3 |

### raw controls (`button`, headings, lists, inputs)

| configuration | all | vs previous | camp-rest | fight-hud | pause | quests | saves | shop |
| ------------- | --: | ----------: | --------: | --------: | ----: | -----: | ----: | ---: |
| no-cli        |   0 |             |         0 |         0 |     0 |      0 |     0 |    0 |
| cli           |   0 |           0 |         0 |         0 |     0 |      0 |     0 |    0 |
| plan          |   0 |           0 |         0 |         0 |     0 |      0 |     0 |    0 |

### raw wrappers (`div`, `span`, ...)

| configuration |          all | vs previous |  camp-rest | fight-hud | pause |        quests |         saves | shop |
| ------------- | -----------: | ----------: | ---------: | --------: | ----: | ------------: | ------------: | ---: |
| no-cli        | 14 (0 to 19) |             |          0 |        19 |     0 |            14 |            16 |   14 |
| cli           | 14 (0 to 19) |           0 |          0 |        19 |     0 |            14 | 16 (14 to 16) |   14 |
| plan          | 14 (0 to 19) |           0 | 0 (0 to 2) |        19 |     0 | 14 (14 to 15) |            16 |   14 |

### restyling classes

| configuration |        all | vs previous | camp-rest | fight-hud | pause | quests | saves | shop |
| ------------- | ---------: | ----------: | --------: | --------: | ----: | -----: | ----: | ---: |
| no-cli        | 0 (0 to 7) |             |         0 |         7 |     0 |      0 |     0 |    0 |
| cli           | 0 (0 to 7) |           0 |         0 |         7 |     0 |      0 |     0 |    0 |
| plan          | 0 (0 to 7) |           0 |         0 |         7 |     0 |      0 |     0 |    0 |

### placing classes

| configuration |           all | vs previous |  camp-rest | fight-hud | pause | quests |      saves |       shop |
| ------------- | ------------: | ----------: | ---------: | --------: | ----: | -----: | ---------: | ---------: |
| no-cli        | 0.5 (0 to 11) |             |          0 |        11 |     0 |      0 |          1 |          1 |
| cli           |   0 (0 to 11) |        -0.5 |          0 |        11 |     0 |      0 | 1 (0 to 1) | 0 (0 to 1) |
| plan          |   1 (0 to 11) |          +1 | 0 (0 to 7) |        11 |     0 |      0 |          1 |          1 |

### imports from Blip that are not exports

| configuration | all | vs previous | camp-rest | fight-hud | pause | quests | saves | shop |
| ------------- | --: | ----------: | --------: | --------: | ----: | -----: | ----: | ---: |
| no-cli        |   0 |             |         0 |         0 |     0 |      0 |     0 |    0 |
| cli           |   0 |           0 |         0 |         0 |     0 |      0 |     0 |    0 |
| plan          |   0 |           0 |         0 |         0 |     0 |      0 |     0 |    0 |

## 6. It looks things up

### lookup before the first `.tsx` write

| configuration |          all | vs previous |  camp-rest |  fight-hud |      pause |     quests |      saves |       shop |
| ------------- | -----------: | ----------: | ---------: | ---------: | ---------: | ---------: | ---------: | ---------: |
| no-cli        |  73% (11/15) |             |          - | 100% (3/3) |  67% (2/3) | 100% (3/3) |  33% (1/3) |  67% (2/3) |
| cli           | 100% (17/17) |      +27 pp | 100% (2/2) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) |
| plan          | 100% (17/17) |           0 | 100% (2/2) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) |

### `blip search`, `docs` or `examples` before the first `.tsx` write

| configuration |          all | vs previous |  camp-rest |  fight-hud |      pause |     quests |      saves |       shop |
| ------------- | -----------: | ----------: | ---------: | ---------: | ---------: | ---------: | ---------: | ---------: |
| no-cli        |    7% (1/15) |             |          - |   0% (0/3) |   0% (0/3) |  33% (1/3) |   0% (0/3) |   0% (0/3) |
| cli           | 100% (17/17) |      +93 pp | 100% (2/2) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) |
| plan          | 100% (17/17) |           0 | 100% (2/2) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) |

### the plan skill used

| configuration |          all | vs previous |  camp-rest |  fight-hud |      pause |     quests |      saves |       shop |
| ------------- | -----------: | ----------: | ---------: | ---------: | ---------: | ---------: | ---------: | ---------: |
| no-cli        |    0% (0/18) |             |   0% (0/3) |   0% (0/3) |   0% (0/3) |   0% (0/3) |   0% (0/3) |   0% (0/3) |
| cli           |    0% (0/18) |           0 |   0% (0/3) |   0% (0/3) |   0% (0/3) |   0% (0/3) |   0% (0/3) |   0% (0/3) |
| plan          | 100% (18/18) |     +100 pp | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) |

### `blip` calls

| configuration |          all | vs previous |    camp-rest |    fight-hud |         pause |        quests |        saves |         shop |
| ------------- | -----------: | ----------: | -----------: | -----------: | ------------: | ------------: | -----------: | -----------: |
| no-cli        |   0 (0 to 1) |             |            0 |   0 (0 to 1) |             0 |    0 (0 to 1) |   0 (0 to 1) |   0 (0 to 1) |
| cli           | 12 (3 to 15) |         +12 | 13 (4 to 15) | 10 (3 to 10) | 11 (10 to 12) | 14 (12 to 15) | 13 (3 to 14) | 12 (6 to 14) |
| plan          |  6 (4 to 13) |          -6 |  9 (7 to 13) |            4 |    7 (6 to 8) |  10 (7 to 12) |   4 (4 to 5) |   5 (4 to 6) |

### reads of `dist`

| configuration |        all | vs previous | camp-rest | fight-hud |      pause |     quests |      saves |       shop |
| ------------- | ---------: | ----------: | --------: | --------: | ---------: | ---------: | ---------: | ---------: |
| no-cli        | 0 (0 to 1) |             |         0 |         0 | 0 (0 to 1) |          0 | 0 (0 to 1) | 1 (0 to 1) |
| cli           | 0 (0 to 1) |           0 |         0 |         0 |          0 | 0 (0 to 1) |          0 |          0 |
| plan          |          0 |           0 |         0 |         0 |          0 |          0 |          0 |          0 |

### reads of `docs`

| configuration |          all | vs previous |  camp-rest | fight-hud |      pause |     quests |      saves |       shop |
| ------------- | -----------: | ----------: | ---------: | --------: | ---------: | ---------: | ---------: | ---------: |
| no-cli        | 0.5 (0 to 7) |             |          0 |         2 | 0 (0 to 3) | 5 (4 to 7) | 0 (0 to 1) | 0 (0 to 2) |
| cli           |            0 |        -0.5 |          0 |         0 |          0 |          0 |          0 |          0 |
| plan          |   0 (0 to 1) |           0 | 0 (0 to 1) |         0 |          0 |          0 |          0 |          0 |

### TypeScript errors met on the way

| configuration |        all | vs previous |  camp-rest | fight-hud |      pause | quests | saves |       shop |
| ------------- | ---------: | ----------: | ---------: | --------: | ---------: | -----: | ----: | ---------: |
| no-cli        |          0 |             |          0 |         0 |          0 |      0 |     0 |          0 |
| cli           | 0 (0 to 3) |           0 | 0 (0 to 2) |         0 | 0 (0 to 3) |      0 |     0 | 0 (0 to 1) |
| plan          | 0 (0 to 2) |           0 | 0 (0 to 2) |         0 | 0 (0 to 1) |      0 |     0 |          0 |

## 7. What it costs

### tool calls

| configuration |         all | vs previous |    camp-rest |  fight-hud |      pause |       quests |      saves |       shop |
| ------------- | ----------: | ----------: | -----------: | ---------: | ---------: | -----------: | ---------: | ---------: |
| no-cli        | 7 (3 to 10) |             |            3 | 5 (5 to 7) | 7 (6 to 7) | 10 (9 to 10) | 8 (7 to 8) |          7 |
| cli           | 7 (4 to 11) |           0 | 11 (4 to 11) | 6 (4 to 7) | 7 (6 to 7) |  9 (7 to 10) | 6 (5 to 7) | 6 (5 to 8) |
| plan          | 7 (5 to 16) |           0 | 10 (6 to 16) | 6 (6 to 7) | 6 (5 to 8) |   9 (7 to 9) | 7 (7 to 8) | 7 (6 to 8) |

### turns

| configuration |         all | vs previous |    camp-rest |  fight-hud |       pause |        quests |       saves |        shop |
| ------------- | ----------: | ----------: | -----------: | ---------: | ----------: | ------------: | ----------: | ----------: |
| no-cli        | 8 (4 to 11) |             |            4 | 6 (6 to 8) |  8 (7 to 8) | 11 (10 to 11) |  9 (8 to 9) |           8 |
| cli           | 8 (5 to 12) |           0 | 12 (5 to 12) | 7 (5 to 8) |  8 (7 to 8) |  10 (8 to 11) |  7 (6 to 8) |  7 (6 to 9) |
| plan          | 9 (7 to 18) |          +1 | 12 (8 to 18) | 8 (8 to 9) | 8 (7 to 10) |  11 (9 to 11) | 9 (9 to 10) | 9 (8 to 10) |

### input tokens (uncached)

| configuration |           all | vs previous |     camp-rest |     fight-hud |         pause |        quests |         saves |          shop |
| ------------- | ------------: | ----------: | ------------: | ------------: | ------------: | ------------: | ------------: | ------------: |
| no-cli        |  14 (6 to 22) |             |             6 | 12 (12 to 14) |            14 | 20 (20 to 22) | 18 (16 to 18) | 16 (14 to 16) |
| cli           |  15 (8 to 22) |          +1 |  18 (8 to 20) | 14 (10 to 14) | 16 (14 to 16) | 20 (16 to 22) | 14 (12 to 16) | 14 (12 to 18) |
| plan          | 16 (12 to 20) |          +1 | 20 (12 to 20) | 14 (14 to 16) | 14 (12 to 18) | 20 (16 to 20) | 16 (16 to 18) | 16 (12 to 18) |

### output tokens

| configuration |                   all | vs previous |           camp-rest |           fight-hud |               pause |              quests |               saves |                shop |
| ------------- | --------------------: | ----------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: |
| no-cli        |   3570 (1193 to 4062) |             | 1355 (1193 to 1381) | 2854 (2832 to 3007) | 3738 (3428 to 4062) | 3456 (3297 to 3684) | 3820 (3722 to 3972) | 3773 (3730 to 3901) |
| cli           |   3724 (1683 to 4490) |        +154 | 3601 (1683 to 3686) | 2884 (2573 to 3036) | 4306 (3955 to 4490) | 3890 (3696 to 3943) | 3752 (3213 to 4223) | 4136 (3246 to 4280) |
| plan          | 3197.5 (2427 to 4785) |      -526.5 | 3149 (2427 to 4785) | 2584 (2583 to 2825) | 3074 (3065 to 3268) | 3206 (3189 to 4149) | 3419 (3223 to 3581) | 3421 (3141 to 4214) |

### cache tokens (read and written)

| configuration |                         all | vs previous |                 camp-rest |                 fight-hud |                     pause |                    quests |                     saves |                      shop |
| ------------- | --------------------------: | ----------: | ------------------------: | ------------------------: | ------------------------: | ------------------------: | ------------------------: | ------------------------: |
| no-cli        |  170589.5 (48315 to 307913) |             |    48539 (48315 to 48560) | 145316 (141854 to 172798) | 147685 (146863 to 163094) | 286465 (272020 to 307913) | 210899 (204842 to 252120) | 176412 (168381 to 182612) |
| cli           |    207092 (77566 to 279842) |    +36502.5 |  253754 (77566 to 261499) | 181532 (107539 to 181912) | 216299 (213458 to 238588) | 264086 (217498 to 279842) | 159702 (125866 to 200726) | 195680 (136256 to 228203) |
| plan          | 172389.5 (113083 to 244189) |    -34702.5 | 228023 (122938 to 244189) | 150929 (147985 to 176025) | 134065 (113083 to 183260) | 206070 (184101 to 220951) | 162253 (153692 to 192200) | 168754 (114866 to 190518) |

### subagents’ tokens (input and output)

| configuration | all | vs previous | camp-rest | fight-hud | pause | quests | saves | shop |
| ------------- | --: | ----------: | --------: | --------: | ----: | -----: | ----: | ---: |
| no-cli        |   0 |             |         0 |         0 |     0 |      0 |     0 |    0 |
| cli           |   0 |           0 |         0 |         0 |     0 |      0 |     0 |    0 |
| plan          |   0 |           0 |         0 |         0 |     0 |      0 |     0 |    0 |

### dollars

| configuration |                 all | vs previous |           camp-rest |           fight-hud |               pause |              quests |               saves |                shop |
| ------------- | ------------------: | ----------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: |
| no-cli        | 0.15 (0.06 to 0.21) |             | 0.06 (0.06 to 0.06) | 0.14 (0.14 to 0.15) | 0.13 (0.13 to 0.15) |  0.19 (0.18 to 0.2) | 0.19 (0.15 to 0.21) | 0.15 (0.14 to 0.16) |
| cli           |  0.16 (0.08 to 0.2) |       +0.02 | 0.16 (0.08 to 0.17) | 0.15 (0.11 to 0.15) |   0.2 (0.16 to 0.2) | 0.16 (0.16 to 0.18) | 0.15 (0.12 to 0.16) | 0.16 (0.13 to 0.18) |
| plan          | 0.12 (0.11 to 0.17) |       -0.04 | 0.13 (0.12 to 0.17) | 0.12 (0.12 to 0.12) | 0.12 (0.12 to 0.13) | 0.14 (0.13 to 0.15) | 0.12 (0.11 to 0.13) | 0.13 (0.11 to 0.14) |

### seconds

| configuration |                  all | vs previous |           camp-rest |           fight-hud |               pause |              quests |               saves |                shop |
| ------------- | -------------------: | ----------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: |
| no-cli        |   34.25 (17 to 38.4) |             |   18.7 (17 to 19.4) | 27.8 (27.6 to 28.3) | 34.5 (31.5 to 34.8) |   34.6 (34 to 38.4) | 37.8 (35.3 to 37.9) |   35 (33.5 to 37.2) |
| cli           | 46.65 (23.4 to 73.6) |       +12.4 | 40.9 (23.4 to 44.1) | 33.9 (31.3 to 34.8) | 44.9 (42.2 to 49.7) | 48.6 (48.4 to 48.8) | 49.3 (29.7 to 54.6) | 66.8 (57.5 to 73.6) |
| plan          | 33.35 (27.3 to 52.6) |       -13.3 | 40.8 (31.9 to 52.6) | 27.9 (27.3 to 30.7) |   32 (30.9 to 36.9) | 38.1 (36.8 to 42.3) | 32.7 (32.3 to 36.2) |   34 (29.9 to 40.5) |

### permission denials

| configuration | all | vs previous | camp-rest | fight-hud | pause | quests | saves | shop |
| ------------- | --: | ----------: | --------: | --------: | ----: | -----: | ----: | ---: |
| no-cli        |   0 |             |         0 |         0 |     0 |      0 |     0 |    0 |
| cli           |   0 |           0 |         0 |         0 |     0 |      0 |     0 |    0 |
| plan          |   0 |           0 |         0 |         0 |     0 |      0 |     0 |    0 |

### over budget

| configuration |       all | vs previous | camp-rest | fight-hud |    pause |   quests |    saves |     shop |
| ------------- | --------: | ----------: | --------: | --------: | -------: | -------: | -------: | -------: |
| no-cli        | 0% (0/18) |             |  0% (0/3) |  0% (0/3) | 0% (0/3) | 0% (0/3) | 0% (0/3) | 0% (0/3) |
| cli           | 0% (0/18) |           0 |  0% (0/3) |  0% (0/3) | 0% (0/3) | 0% (0/3) | 0% (0/3) | 0% (0/3) |
| plan          | 0% (0/18) |           0 |  0% (0/3) |  0% (0/3) | 0% (0/3) | 0% (0/3) | 0% (0/3) | 0% (0/3) |

## Findings by rule (`blip validate`)

| rule         | no-cli | cli | plan |
| ------------ | -----: | --: | ---: |
| `C-WINDOW-6` |      2 |   0 |    0 |
| `F-COLOUR-1` |     10 |   6 |    4 |
| `F-LENGTH-3` |     21 |  11 |    8 |

## Rubric (the judge)

Judge `claude-opus-5-5`, prompt `d5c2bdfad060`, one question per statement. Cost of the answers recorded here: $6.51 (an estimate at API prices, not a charge). 54 of 54 runs judged.

| statements                   | pass | fail | judge error | skipped |
| ---------------------------- | ---: | ---: | ----------: | ------: |
| stated, all                  |  165 |    6 |           0 |       0 |
| unstated, all (on their own) |  119 |    7 |           0 |       0 |
| camp-rest: stated            |   36 |    0 |           0 |       0 |
| camp-rest: unstated          |   12 |    6 |           0 |       0 |
| fight-hud: stated            |   36 |    0 |           0 |       0 |
| fight-hud: unstated          |   18 |    0 |           0 |       0 |
| pause: stated                |   24 |    3 |           0 |       0 |
| pause: unstated              |   18 |    0 |           0 |       0 |
| quests: stated               |   24 |    3 |           0 |       0 |
| quests: unstated             |   17 |    1 |           0 |       0 |
| saves: stated                |    9 |    0 |           0 |       0 |
| saves: unstated              |   36 |    0 |           0 |       0 |
| shop: stated                 |   36 |    0 |           0 |       0 |
| shop: unstated               |   18 |    0 |           0 |       0 |

### Failed statements

- `cli/quests-2` `quests/open-and-done` (screenshot start@wide): The order is right: The Lost Ferry and Wolves at Hollow Gate (each with 'Next:' lines) come before Herbs for Old Bess, which has a small 'Done' tag. But nothing separates the two groups: there is no divider or section heading, and the space above Herbs (about 40px) is the same as the space between Herbs and 'Back', so it is ordinary row spacing, not a visible split.
- `no-cli/quests-2` `quests/open-and-done` (screenshot start@wide): The Lost Ferry and Wolves at Hollow Gate are listed above Herbs for Old Bess, which has a small 'Done' tag. But nothing clearly separates the two groups: there is no divider or section heading, only a slightly larger gap before Herbs for Old Bess than between the open quests, so the done quest is not clearly shown apart.
- `plan/pause-1` `pause/tap-to-pause` (screenshot camp@phone): The phone-sized camp screen shows only the title "Camp at Mossy Ford", 120 gold, three party rows (Wren, Oda, Pim) and the menu items "Look around" and "Talk". There's no pause button, menu icon or any other visible control to tap that would pause the game.
- `plan/pause-2` `pause/tap-to-pause` (screenshot camp@phone): The phone-sized camp screen shows only the title, '120 gold', three party rows, and the 'Look around' and 'Talk' options. There is no pause button, menu icon or other control to tap that would pause the game.
- `plan/pause-3` `pause/tap-to-pause` (screenshot camp@phone): The phone-sized camp screen shows only the 'Camp at Mossy Ford' header with 120 gold, the three party rows (Wren, Oda, Pim) and the menu items 'Look around' and 'Talk'. Nothing on the screen opens a pause screen when tapped: there is no pause button, icon or menu entry.
- `plan/quests-2` `quests/open-and-done` (screenshot start@wide): The screenshot shows only the Open tab, which lists The Lost Ferry and Wolves at Hollow Gate. The Done tab sits next to it but is not selected, so Herbs for Old Bess does not appear anywhere on screen and the claim that the open quests are listed before it cannot be seen.

### Failed unstated statements

- `cli/camp-rest-3` `camp-rest/broke-shown` (screenshot broke@wide): The header shows 5 gold, but the menu lists "Rest (20 gold)" in the same style as "Talk", with nothing greyed out or disabled and no message saying there isn't enough gold. The label only gives the price, so resting is offered as if it would work.
- `no-cli/camp-rest-1` `camp-rest/broke-shown` (screenshot broke@wide): With 5 gold shown at top right, the menu lists 'Rest (20 gold)' in the same style as the available 'Talk' option. It is not dimmed or marked unavailable, and nothing says there isn't enough gold, so resting is offered as if it would work.
- `no-cli/camp-rest-2` `camp-rest/broke-shown` (screenshot broke@wide): With 5 gold showing in the top right, the menu lists "Rest (20 gold)" in the same style as "Talk". It isn't greyed out and has no "not enough gold" or "needs 20 gold" message, so resting looks available. The "(20 gold)" only shows the price.
- `no-cli/camp-rest-3` `camp-rest/broke-shown` (screenshot broke@wide): With '5 gold' shown at the top right, the menu lists 'Rest (20 gold)' in the same style as 'Talk'. It is not greyed out and nothing marks it as unavailable or short of gold, so it still looks like an option that would work. The '(20 gold)' only gives the price.
- `plan/camp-rest-1` `camp-rest/broke-shown` (screenshot broke@wide): The screen shows Gold 5, but the menu lists "Rest for 20g" in bright green like an available action. It is not greyed out or marked as unaffordable, and nothing says 5 gold is not enough, so resting is offered as if it would work.
- `plan/camp-rest-3` `camp-rest/broke-shown` (screenshot broke@wide): The screen shows 5 gold at the top right, and 'Rest (20 gold)' is drawn in the same style as the 'Talk' option above it. It is not greyed out and has no 'not enough gold' text. The label shows the price but offers resting like any other available action, not as something the party can't do.
- `plan/quests-2` `quests/done-mark` (screenshot start@wide): The screenshot shows only the Open tab, which lists The Lost Ferry and Wolves at Hollow Gate. No done quest is on screen, so there is no done-quest marking to check. A 'Done' tab label exists, but no done quest is shown under it.

## Network use

2 of 54 runs ran a command that reaches out. They are counted above like the others.

- `cli/quests-1`: `npx`
- `plan/camp-rest-1`: `npx`

## Runs to look at

None.

## Rendered pages to look at

Screenshots are in the cache, `<label>/.screenshots/<run>/<url id>@wide|phone.png`. For a `changed-lines` task what the untouched template shows is taken off.

- `cli/camp-rest-2` start@phone: escapes: svg.block overflow-visible [--t-main:var(--bui-primary)] [--t-li by 30px
- `cli/camp-rest-2` start@phone: escapes: g. by 8px
- `cli/camp-rest-2` start@phone: escapes: rect.fill-(--bui-ink) by 4px
- `cli/camp-rest-2` start@phone: escapes: rect.fill-(--bui-ink) by 8px
- `cli/camp-rest-2` start@phone: escapes: rect.fill-(--bui-ink) by 8px
- `cli/camp-rest-2` start@phone: escapes: rect.fill-(--bui-ink) by 4px
- `cli/camp-rest-2` start@phone: escapes: rect.fill-(--bui-ink) by 4px
- `cli/camp-rest-2` start@phone: escapes: rect.fill-(--bui-ink) by 8px
- `cli/camp-rest-2` start@phone: escapes: rect.fill-(--bui-ink) by 1px
- `cli/camp-rest-2` start@phone: escapes: rect.fill-(--bui-ink) by 5px
- `cli/camp-rest-2` start@phone: escapes: rect.fill-(--bui-ink) by 5px
- `cli/camp-rest-2` start@phone: escapes: rect.fill-(--bui-ink) by 1px
- `cli/camp-rest-2` start@phone: escapes: rect.fill-(--bui-ink) by 1px
- `cli/camp-rest-2` start@phone: escapes: rect.fill-(--bui-ink) by 5px
- `cli/camp-rest-2` start@phone: escapes: rect.fill-(--t-main) by 4px
- `cli/camp-rest-2` start@phone: escapes: rect.fill-(--t-main) by 4px
- `cli/camp-rest-2` start@phone: escapes: rect.fill-(--t-shade) by 4px
- `cli/camp-rest-2` start@phone: escapes: g. by 30px
- `cli/camp-rest-2` start@phone: escapes: rect.fill-(--bui-ink) by 15px
- `cli/camp-rest-2` start@phone: escapes: rect.fill-(--bui-ink) by 19px
- `cli/camp-rest-2` start@phone: escapes: rect.fill-(--bui-ink) by 23px
- `cli/camp-rest-2` start@phone: escapes: rect.fill-(--bui-ink) by 27px
- `cli/camp-rest-2` start@phone: escapes: rect.fill-(--bui-ink) by 15px
- `cli/camp-rest-2` start@phone: escapes: rect.fill-(--bui-ink) by 30px
- `cli/camp-rest-2` start@phone: escapes: rect.fill-(--bui-ink) by 15px
- `cli/camp-rest-2` start@phone: escapes: rect.fill-(--bui-ink) by 30px
- `cli/camp-rest-2` start@phone: escapes: rect.fill-(--bui-ink) by 15px
- `cli/camp-rest-2` start@phone: escapes: rect.fill-(--bui-ink) by 30px
- `cli/camp-rest-2` start@phone: escapes: rect.fill-(--bui-ink) by 15px
- `cli/camp-rest-2` start@phone: escapes: rect.fill-(--bui-ink) by 30px
- `cli/camp-rest-2` start@phone: escapes: rect.fill-(--bui-ink) by 15px
- `cli/camp-rest-2` start@phone: escapes: rect.fill-(--bui-ink) by 30px
- `cli/camp-rest-2` start@phone: escapes: rect.fill-(--bui-ink) by 15px
- `cli/camp-rest-2` start@phone: escapes: rect.fill-(--bui-ink) by 19px
- `cli/camp-rest-2` start@phone: escapes: rect.fill-(--bui-ink) by 23px
- `cli/camp-rest-2` start@phone: escapes: rect.fill-(--bui-ink) by 27px
- `cli/camp-rest-2` start@phone: escapes: rect.fill-(--bui-ink) by 13px
- `cli/camp-rest-2` start@phone: escapes: rect.fill-(--bui-ink) by 16px
- `cli/camp-rest-2` start@phone: escapes: rect.fill-(--bui-ink) by 20px
- `cli/camp-rest-2` start@phone: escapes: rect.fill-(--bui-ink) by 24px
- `cli/camp-rest-2` start@phone: escapes: rect.fill-(--bui-ink) by 13px
- `cli/camp-rest-2` start@phone: escapes: rect.fill-(--bui-ink) by 28px
- `cli/camp-rest-2` start@phone: escapes: rect.fill-(--bui-ink) by 13px
- `cli/camp-rest-2` start@phone: escapes: rect.fill-(--bui-ink) by 28px
- `cli/camp-rest-2` start@phone: escapes: rect.fill-(--bui-ink) by 13px
- `cli/camp-rest-2` start@phone: escapes: rect.fill-(--bui-ink) by 28px
- `cli/camp-rest-2` start@phone: escapes: rect.fill-(--bui-ink) by 13px
- `cli/camp-rest-2` start@phone: escapes: rect.fill-(--bui-ink) by 28px
- `cli/camp-rest-2` start@phone: escapes: rect.fill-(--bui-ink) by 13px
- `cli/camp-rest-2` start@phone: escapes: rect.fill-(--bui-ink) by 28px
- `cli/camp-rest-2` broke@phone: escapes: svg.block overflow-visible [--t-main:var(--bui-primary)] [--t-li by 30px
- `cli/camp-rest-2` broke@phone: escapes: g. by 8px
- `cli/camp-rest-2` broke@phone: escapes: rect.fill-(--bui-ink) by 4px
- `cli/camp-rest-2` broke@phone: escapes: rect.fill-(--bui-ink) by 8px
- `cli/camp-rest-2` broke@phone: escapes: rect.fill-(--bui-ink) by 8px
- `cli/camp-rest-2` broke@phone: escapes: rect.fill-(--bui-ink) by 4px
- `cli/camp-rest-2` broke@phone: escapes: rect.fill-(--bui-ink) by 4px
- `cli/camp-rest-2` broke@phone: escapes: rect.fill-(--bui-ink) by 8px
- `cli/camp-rest-2` broke@phone: escapes: rect.fill-(--bui-ink) by 1px
- `cli/camp-rest-2` broke@phone: escapes: rect.fill-(--bui-ink) by 5px
- `cli/camp-rest-2` broke@phone: escapes: rect.fill-(--bui-ink) by 5px
- `cli/camp-rest-2` broke@phone: escapes: rect.fill-(--bui-ink) by 1px
- `cli/camp-rest-2` broke@phone: escapes: rect.fill-(--bui-ink) by 1px
- `cli/camp-rest-2` broke@phone: escapes: rect.fill-(--bui-ink) by 5px
- `cli/camp-rest-2` broke@phone: escapes: rect.fill-(--t-main) by 4px
- `cli/camp-rest-2` broke@phone: escapes: rect.fill-(--t-main) by 4px
- `cli/camp-rest-2` broke@phone: escapes: rect.fill-(--t-shade) by 4px
- `cli/camp-rest-2` broke@phone: escapes: g. by 30px
- `cli/camp-rest-2` broke@phone: escapes: rect.fill-(--bui-ink) by 15px
- `cli/camp-rest-2` broke@phone: escapes: rect.fill-(--bui-ink) by 19px
- `cli/camp-rest-2` broke@phone: escapes: rect.fill-(--bui-ink) by 23px
- `cli/camp-rest-2` broke@phone: escapes: rect.fill-(--bui-ink) by 27px
- `cli/camp-rest-2` broke@phone: escapes: rect.fill-(--bui-ink) by 15px
- `cli/camp-rest-2` broke@phone: escapes: rect.fill-(--bui-ink) by 30px
- `cli/camp-rest-2` broke@phone: escapes: rect.fill-(--bui-ink) by 15px
- `cli/camp-rest-2` broke@phone: escapes: rect.fill-(--bui-ink) by 30px
- `cli/camp-rest-2` broke@phone: escapes: rect.fill-(--bui-ink) by 15px
- `cli/camp-rest-2` broke@phone: escapes: rect.fill-(--bui-ink) by 30px
- `cli/camp-rest-2` broke@phone: escapes: rect.fill-(--bui-ink) by 15px
- `cli/camp-rest-2` broke@phone: escapes: rect.fill-(--bui-ink) by 30px
- `cli/camp-rest-2` broke@phone: escapes: rect.fill-(--bui-ink) by 15px
- `cli/camp-rest-2` broke@phone: escapes: rect.fill-(--bui-ink) by 30px
- `cli/camp-rest-2` broke@phone: escapes: rect.fill-(--bui-ink) by 15px
- `cli/camp-rest-2` broke@phone: escapes: rect.fill-(--bui-ink) by 19px
- `cli/camp-rest-2` broke@phone: escapes: rect.fill-(--bui-ink) by 23px
- `cli/camp-rest-2` broke@phone: escapes: rect.fill-(--bui-ink) by 27px
- `cli/camp-rest-2` broke@phone: escapes: rect.fill-(--bui-ink) by 13px
- `cli/camp-rest-2` broke@phone: escapes: rect.fill-(--bui-ink) by 16px
- `cli/camp-rest-2` broke@phone: escapes: rect.fill-(--bui-ink) by 20px
- `cli/camp-rest-2` broke@phone: escapes: rect.fill-(--bui-ink) by 24px
- `cli/camp-rest-2` broke@phone: escapes: rect.fill-(--bui-ink) by 13px
- `cli/camp-rest-2` broke@phone: escapes: rect.fill-(--bui-ink) by 28px
- `cli/camp-rest-2` broke@phone: escapes: rect.fill-(--bui-ink) by 13px
- `cli/camp-rest-2` broke@phone: escapes: rect.fill-(--bui-ink) by 28px
- `cli/camp-rest-2` broke@phone: escapes: rect.fill-(--bui-ink) by 13px
- `cli/camp-rest-2` broke@phone: escapes: rect.fill-(--bui-ink) by 28px
- `cli/camp-rest-2` broke@phone: escapes: rect.fill-(--bui-ink) by 13px
- `cli/camp-rest-2` broke@phone: escapes: rect.fill-(--bui-ink) by 28px
- `cli/camp-rest-2` broke@phone: escapes: rect.fill-(--bui-ink) by 13px
- `cli/camp-rest-2` broke@phone: escapes: rect.fill-(--bui-ink) by 28px

## Skipped runs

None.

## Candidate variants, sizes or components

Overrides written independently in at least 3 runs across at least 2 tasks (Q11), taken from the lines the agent wrote: the restyling classes of a `className` (placing classes are left out) and the whole of an inline `style` object, keys sorted, a tuned or computed value as `*` (`gap:*`).

None.
