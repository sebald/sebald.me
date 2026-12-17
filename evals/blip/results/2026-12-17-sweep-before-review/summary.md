# Blip eval: sweep-before-review

Collector `2312499172f8`, Blip CLI `0.0.0+3c1b9e902054`. 73 runs, 73 results (0 timed out, each a failure on the clean runs). Medians, with the lowest and highest of the repetitions in brackets; a share is runs of the runs it applies to. Layers 1 and 2: the rendered pass is in. The judge is in. `blip validate` is in, with this checkout’s CLI.

## Runs

| configuration | all | bess-thanks | bounties | brewing | camp-chest | camp-clock | camp-tips | campfire | deeds | dice | drop-items | fight-orders | fishing | gate-toll | healer | how-to-play | learn-skills | letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost | smith | snake-ambush |
| ------------- | --: | ----------: | -------: | ------: | ---------: | ---------: | --------: | -------: | ----: | ---: | ---------: | -----------: | ------: | --------: | -----: | ----------: | -----------: | ------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | ----: | -----------: |
| before-review |  73 |           3 |        3 |       3 |          3 |          2 |         3 |        3 |     2 |    3 |          2 |            3 |       3 |         3 |      3 |           2 |            3 |       3 |              1 |            2 |         3 |        3 |           2 |            3 |          2 |         3 |        3 |     3 |            1 |

## 0. Clean runs (the decision rule reads these)

### clean: builds, every rubric statement passed, built from the kit, no new screen, and no `validate` finding

| configuration |         all | vs previous | bess-thanks |  bounties |  brewing | camp-chest | camp-clock | camp-tips | campfire |    deeds |      dice | drop-items | fight-orders |  fishing | gate-toll |    healer | how-to-play | learn-skills |    letters | marching-order | member-sheet | mill-lock |  newcomer | night-watch | party-fallen | provisions |  send-cart |   signpost |     smith | snake-ambush |
| ------------- | ----------: | ----------: | ----------: | --------: | -------: | ---------: | ---------: | --------: | -------: | -------: | --------: | ---------: | -----------: | -------: | --------: | --------: | ----------: | -----------: | ---------: | -------------: | -----------: | --------: | --------: | ----------: | -----------: | ---------: | ---------: | ---------: | --------: | -----------: |
| before-review | 48% (35/73) |             |  100% (3/3) | 33% (1/3) | 0% (0/3) |  33% (1/3) |   0% (0/2) | 67% (2/3) | 0% (0/3) | 0% (0/2) | 67% (2/3) | 100% (2/2) |    33% (1/3) | 0% (0/3) |  0% (0/3) | 33% (1/3) |    0% (0/2) |    67% (2/3) | 100% (3/3) |     100% (1/1) |   100% (2/2) | 33% (1/3) | 33% (1/3) |  100% (2/2) |     0% (0/3) | 100% (2/2) | 100% (3/3) | 100% (3/3) | 67% (2/3) |     0% (0/1) |

### used right: builds, the feature there, every kit statement passed, built from the kit, no new screen, no colour of its own and no `validate` error

| configuration |         all | vs previous | bess-thanks |  bounties |  brewing | camp-chest | camp-clock | camp-tips | campfire |    deeds |      dice | drop-items | fight-orders |  fishing | gate-toll |    healer | how-to-play | learn-skills |    letters | marching-order | member-sheet | mill-lock |  newcomer | night-watch | party-fallen | provisions |  send-cart |   signpost |     smith | snake-ambush |
| ------------- | ----------: | ----------: | ----------: | --------: | -------: | ---------: | ---------: | --------: | -------: | -------: | --------: | ---------: | -----------: | -------: | --------: | --------: | ----------: | -----------: | ---------: | -------------: | -----------: | --------: | --------: | ----------: | -----------: | ---------: | ---------: | ---------: | --------: | -----------: |
| before-review | 48% (35/73) |             |  100% (3/3) | 33% (1/3) | 0% (0/3) |  33% (1/3) |   0% (0/2) | 67% (2/3) | 0% (0/3) | 0% (0/2) | 67% (2/3) | 100% (2/2) |    33% (1/3) | 0% (0/3) |  0% (0/3) | 33% (1/3) |    0% (0/2) |    67% (2/3) | 100% (3/3) |     100% (1/1) |   100% (2/2) | 33% (1/3) | 33% (1/3) |  100% (2/2) |     0% (0/3) | 100% (2/2) | 100% (3/3) | 100% (3/3) | 67% (2/3) |     0% (0/1) |

### used right, `validate` errors not counted: what the judge and the tree decide

| configuration |         all | vs previous | bess-thanks |  bounties |  brewing | camp-chest | camp-clock | camp-tips | campfire |    deeds |      dice | drop-items | fight-orders |  fishing | gate-toll |    healer | how-to-play | learn-skills |    letters | marching-order | member-sheet | mill-lock |  newcomer | night-watch | party-fallen | provisions |  send-cart |   signpost |     smith | snake-ambush |
| ------------- | ----------: | ----------: | ----------: | --------: | -------: | ---------: | ---------: | --------: | -------: | -------: | --------: | ---------: | -----------: | -------: | --------: | --------: | ----------: | -----------: | ---------: | -------------: | -----------: | --------: | --------: | ----------: | -----------: | ---------: | ---------: | ---------: | --------: | -----------: |
| before-review | 48% (35/73) |             |  100% (3/3) | 33% (1/3) | 0% (0/3) |  33% (1/3) |   0% (0/2) | 67% (2/3) | 0% (0/3) | 0% (0/2) | 67% (2/3) | 100% (2/2) |    33% (1/3) | 0% (0/3) |  0% (0/3) | 33% (1/3) |    0% (0/2) |    67% (2/3) | 100% (3/3) |     100% (1/1) |   100% (2/2) | 33% (1/3) | 33% (1/3) |  100% (2/2) |     0% (0/3) | 100% (2/2) | 100% (3/3) | 100% (3/3) | 67% (2/3) |     0% (0/1) |

### the same without `validate`, but no colour of its own (only `--bui-*` tokens)

| configuration |         all | vs previous | bess-thanks |  bounties |  brewing | camp-chest | camp-clock | camp-tips | campfire |    deeds |      dice | drop-items | fight-orders |  fishing | gate-toll |    healer | how-to-play | learn-skills |    letters | marching-order | member-sheet | mill-lock |  newcomer | night-watch | party-fallen | provisions |  send-cart |   signpost |     smith | snake-ambush |
| ------------- | ----------: | ----------: | ----------: | --------: | -------: | ---------: | ---------: | --------: | -------: | -------: | --------: | ---------: | -----------: | -------: | --------: | --------: | ----------: | -----------: | ---------: | -------------: | -----------: | --------: | --------: | ----------: | -----------: | ---------: | ---------: | ---------: | --------: | -----------: |
| before-review | 48% (35/73) |             |  100% (3/3) | 33% (1/3) | 0% (0/3) |  33% (1/3) |   0% (0/2) | 67% (2/3) | 0% (0/3) | 0% (0/2) | 67% (2/3) | 100% (2/2) |    33% (1/3) | 0% (0/3) |  0% (0/3) | 33% (1/3) |    0% (0/2) |    67% (2/3) | 100% (3/3) |     100% (1/1) |   100% (2/2) | 33% (1/3) | 33% (1/3) |  100% (2/2) |     0% (0/3) | 100% (2/2) | 100% (3/3) | 100% (3/3) | 67% (2/3) |     0% (0/1) |

### the same, colours of its own not counted (what `eval-power`’s rule read)

| configuration |         all | vs previous | bess-thanks |  bounties |  brewing | camp-chest | camp-clock | camp-tips | campfire |    deeds |      dice | drop-items | fight-orders |  fishing | gate-toll |    healer | how-to-play | learn-skills |    letters | marching-order | member-sheet | mill-lock |  newcomer | night-watch | party-fallen | provisions |  send-cart |   signpost |     smith | snake-ambush |
| ------------- | ----------: | ----------: | ----------: | --------: | -------: | ---------: | ---------: | --------: | -------: | -------: | --------: | ---------: | -----------: | -------: | --------: | --------: | ----------: | -----------: | ---------: | -------------: | -----------: | --------: | --------: | ----------: | -----------: | ---------: | ---------: | ---------: | --------: | -----------: |
| before-review | 48% (35/73) |             |  100% (3/3) | 33% (1/3) | 0% (0/3) |  33% (1/3) |   0% (0/2) | 67% (2/3) | 0% (0/3) | 0% (0/2) | 67% (2/3) | 100% (2/2) |    33% (1/3) | 0% (0/3) |  0% (0/3) | 33% (1/3) |    0% (0/2) |    67% (2/3) | 100% (3/3) |     100% (1/1) |   100% (2/2) | 33% (1/3) | 33% (1/3) |  100% (2/2) |     0% (0/3) | 100% (2/2) | 100% (3/3) | 100% (3/3) | 67% (2/3) |     0% (0/1) |

## 1. It builds

### tsc and build clean (a run that removed them does not)

| configuration |          all | vs previous | bess-thanks |   bounties |    brewing | camp-chest | camp-clock |  camp-tips |   campfire |      deeds |       dice | drop-items | fight-orders |    fishing |  gate-toll |     healer | how-to-play | learn-skills |    letters | marching-order | member-sheet |  mill-lock |   newcomer | night-watch | party-fallen | provisions |  send-cart |   signpost |      smith | snake-ambush |
| ------------- | -----------: | ----------: | ----------: | ---------: | ---------: | ---------: | ---------: | ---------: | ---------: | ---------: | ---------: | ---------: | -----------: | ---------: | ---------: | ---------: | ----------: | -----------: | ---------: | -------------: | -----------: | ---------: | ---------: | ----------: | -----------: | ---------: | ---------: | ---------: | ---------: | -----------: |
| before-review | 100% (73/73) |             |  100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (2/2) | 100% (3/3) | 100% (3/3) | 100% (2/2) | 100% (3/3) | 100% (2/2) |   100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) |  100% (2/2) |   100% (3/3) | 100% (3/3) |     100% (1/1) |   100% (2/2) | 100% (3/3) | 100% (3/3) |  100% (2/2) |   100% (3/3) | 100% (2/2) | 100% (3/3) | 100% (3/3) | 100% (3/3) |   100% (1/1) |

### tsc errors left

| configuration | all | vs previous | bess-thanks | bounties | brewing | camp-chest | camp-clock | camp-tips | campfire | deeds | dice | drop-items | fight-orders | fishing | gate-toll | healer | how-to-play | learn-skills | letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost | smith | snake-ambush |
| ------------- | --: | ----------: | ----------: | -------: | ------: | ---------: | ---------: | --------: | -------: | ----: | ---: | ---------: | -----------: | ------: | --------: | -----: | ----------: | -----------: | ------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | ----: | -----------: |
| before-review |   0 |             |           0 |        0 |       0 |          0 |          0 |         0 |        0 |     0 |    0 |          0 |            0 |       0 |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            0 |

## 2. It follows the rules (`blip validate`)

### errors

| configuration | all | vs previous | bess-thanks | bounties | brewing | camp-chest | camp-clock | camp-tips | campfire | deeds | dice | drop-items | fight-orders | fishing | gate-toll | healer | how-to-play | learn-skills | letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost | smith | snake-ambush |
| ------------- | --: | ----------: | ----------: | -------: | ------: | ---------: | ---------: | --------: | -------: | ----: | ---: | ---------: | -----------: | ------: | --------: | -----: | ----------: | -----------: | ------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | ----: | -----------: |
| before-review |   0 |             |           0 |        0 |       0 |          0 |          0 |         0 |        0 |     0 |    0 |          0 |            0 |       0 |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            0 |

### warnings

| configuration | all | vs previous | bess-thanks | bounties | brewing | camp-chest | camp-clock | camp-tips | campfire | deeds | dice | drop-items | fight-orders | fishing | gate-toll | healer | how-to-play | learn-skills | letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost | smith | snake-ambush |
| ------------- | --: | ----------: | ----------: | -------: | ------: | ---------: | ---------: | --------: | -------: | ----: | ---: | ---------: | -----------: | ------: | --------: | -----: | ----------: | -----------: | ------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | ----: | -----------: |
| before-review |   0 |             |           0 |        0 |       0 |          0 |          0 |         0 |        0 |     0 |    0 |          0 |            0 |       0 |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            0 |

### invented exports, props and values

| configuration | all | vs previous | bess-thanks | bounties | brewing | camp-chest | camp-clock | camp-tips | campfire | deeds | dice | drop-items | fight-orders | fishing | gate-toll | healer | how-to-play | learn-skills | letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost | smith | snake-ambush |
| ------------- | --: | ----------: | ----------: | -------: | ------: | ---------: | ---------: | --------: | -------: | ----: | ---: | ---------: | -----------: | ------: | --------: | -----: | ----------: | -----------: | ------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | ----: | -----------: |
| before-review |   0 |             |           0 |        0 |       0 |          0 |          0 |         0 |        0 |     0 |    0 |          0 |            0 |       0 |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            0 |

### colours of its own

| configuration | all | vs previous | bess-thanks | bounties | brewing | camp-chest | camp-clock | camp-tips | campfire | deeds | dice | drop-items | fight-orders | fishing | gate-toll | healer | how-to-play | learn-skills | letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost | smith | snake-ambush |
| ------------- | --: | ----------: | ----------: | -------: | ------: | ---------: | ---------: | --------: | -------: | ----: | ---: | ---------: | -----------: | ------: | --------: | -----: | ----------: | -----------: | ------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | ----: | -----------: |
| before-review |   0 |             |           0 |        0 |       0 |          0 |          0 |         0 |        0 |     0 |    0 |          0 |            0 |       0 |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            0 |

### lengths and spacing

| configuration | all | vs previous | bess-thanks | bounties | brewing | camp-chest | camp-clock | camp-tips | campfire | deeds | dice | drop-items | fight-orders | fishing | gate-toll | healer | how-to-play | learn-skills | letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost | smith | snake-ambush |
| ------------- | --: | ----------: | ----------: | -------: | ------: | ---------: | ---------: | --------: | -------: | ----: | ---: | ---------: | -----------: | ------: | --------: | -----: | ----------: | -----------: | ------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | ----: | -----------: |
| before-review |   0 |             |           0 |        0 |       0 |          0 |          0 |         0 |        0 |     0 |    0 |          0 |            0 |       0 |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            0 |

### motion

| configuration | all | vs previous | bess-thanks | bounties | brewing | camp-chest | camp-clock | camp-tips | campfire | deeds | dice | drop-items | fight-orders | fishing | gate-toll | healer | how-to-play | learn-skills | letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost | smith | snake-ambush |
| ------------- | --: | ----------: | ----------: | -------: | ------: | ---------: | ---------: | --------: | -------: | ----: | ---: | ---------: | -----------: | ------: | --------: | -----: | ----------: | -----------: | ------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | ----: | -----------: |
| before-review |   0 |             |           0 |        0 |       0 |          0 |          0 |         0 |        0 |     0 |    0 |          0 |            0 |       0 |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            0 |

### a colour of its own (`F-COLOUR-*`), not a `--bui-*` token

| configuration |       all | vs previous | bess-thanks | bounties |  brewing | camp-chest | camp-clock | camp-tips | campfire |    deeds |     dice | drop-items | fight-orders |  fishing | gate-toll |   healer | how-to-play | learn-skills |  letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost |    smith | snake-ambush |
| ------------- | --------: | ----------: | ----------: | -------: | -------: | ---------: | ---------: | --------: | -------: | -------: | -------: | ---------: | -----------: | -------: | --------: | -------: | ----------: | -----------: | -------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | -------: | -----------: |
| before-review | 0% (0/73) |             |    0% (0/3) | 0% (0/3) | 0% (0/3) |   0% (0/3) |   0% (0/2) |  0% (0/3) | 0% (0/3) | 0% (0/2) | 0% (0/3) |   0% (0/2) |     0% (0/3) | 0% (0/3) |  0% (0/3) | 0% (0/3) |    0% (0/2) |     0% (0/3) | 0% (0/3) |       0% (0/1) |     0% (0/2) |  0% (0/3) | 0% (0/3) |    0% (0/2) |     0% (0/3) |   0% (0/2) |  0% (0/3) | 0% (0/3) | 0% (0/3) |     0% (0/1) |

## 3. It does the job

### stated rubric statements passed (%)

| configuration |            all | vs previous | bess-thanks | bounties | brewing | camp-chest | camp-clock | camp-tips | campfire | deeds |            dice | drop-items | fight-orders | fishing | gate-toll | healer |   how-to-play |   learn-skills | letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost | smith | snake-ambush |
| ------------- | -------------: | ----------: | ----------: | -------: | ------: | ---------: | ---------: | --------: | -------: | ----: | --------------: | ---------: | -----------: | ------: | --------: | -----: | ------------: | -------------: | ------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | ----: | -----------: |
| before-review | 100 (0 to 100) |             |         100 |      100 |     100 |        100 |        100 |       100 |      100 |   100 | 100 (50 to 100) |        100 |          100 |      50 |       100 |    100 | 50 (0 to 100) | 100 (0 to 100) |     100 |            100 |          100 |       100 |      100 |         100 |          100 |        100 |       100 |      100 |   100 |            0 |

### unstated rubric statements passed (%, reported on their own)

| configuration |                all | vs previous | bess-thanks |             bounties |                brewing |         camp-chest | camp-clock |       camp-tips | campfire | deeds | dice | drop-items |         fight-orders | fishing |              gate-toll |               healer |          how-to-play | learn-skills | letters | marching-order | member-sheet |            mill-lock |           newcomer | night-watch |           party-fallen | provisions | send-cart | signpost |             smith | snake-ambush |
| ------------- | -----------------: | ----------: | ----------: | -------------------: | ---------------------: | -----------------: | ---------: | --------------: | -------: | ----: | ---: | ---------: | -------------------: | ------: | ---------------------: | -------------------: | -------------------: | -----------: | ------: | -------------: | -----------: | -------------------: | -----------------: | ----------: | ---------------------: | ---------: | --------: | -------: | ----------------: | -----------: |
| before-review | 100 (42.86 to 100) |             |         100 | 71.43 (71.43 to 100) | 71.43 (57.14 to 85.71) | 62.5 (62.5 to 100) |         75 | 100 (80 to 100) |       80 | 85.71 |  100 |        100 | 85.71 (71.43 to 100) |   85.71 | 85.71 (71.43 to 85.71) | 85.71 (42.86 to 100) | 85.71 (71.43 to 100) |          100 |     100 |            100 |          100 | 85.71 (85.71 to 100) | 87.5 (62.5 to 100) |         100 | 57.14 (57.14 to 85.71) |        100 |       100 |      100 | 100 (87.5 to 100) |        85.71 |

### every rubric statement passed, stated and unstated (runs with a judge error or a skipped statement left out)

| configuration |         all | vs previous | bess-thanks |  bounties |  brewing | camp-chest | camp-clock | camp-tips | campfire |    deeds |      dice | drop-items | fight-orders |  fishing | gate-toll |    healer | how-to-play | learn-skills |    letters | marching-order | member-sheet | mill-lock |  newcomer | night-watch | party-fallen | provisions |  send-cart |   signpost |     smith | snake-ambush |
| ------------- | ----------: | ----------: | ----------: | --------: | -------: | ---------: | ---------: | --------: | -------: | -------: | --------: | ---------: | -----------: | -------: | --------: | --------: | ----------: | -----------: | ---------: | -------------: | -----------: | --------: | --------: | ----------: | -----------: | ---------: | ---------: | ---------: | --------: | -----------: |
| before-review | 48% (35/73) |             |  100% (3/3) | 33% (1/3) | 0% (0/3) |  33% (1/3) |   0% (0/2) | 67% (2/3) | 0% (0/3) | 0% (0/2) | 67% (2/3) | 100% (2/2) |    33% (1/3) | 0% (0/3) |  0% (0/3) | 33% (1/3) |    0% (0/2) |    67% (2/3) | 100% (3/3) |     100% (1/1) |   100% (2/2) | 33% (1/3) | 33% (1/3) |  100% (2/2) |     0% (0/3) | 100% (2/2) | 100% (3/3) | 100% (3/3) | 67% (2/3) |     0% (0/1) |

## 0. Clean runs (the decision rule reads these)

### kit share: kit statements passed (%), 0 unless the run builds, uses the kit, adds no screen, has the feature, no `validate` error, no colour of its own and renders clean; a timeout 0

| configuration |             all | vs previous | bess-thanks |             bounties |           brewing |         camp-chest | camp-clock |       camp-tips | campfire | deeds |              dice | drop-items |         fight-orders |      fishing |              gate-toll |           healer |        how-to-play |   learn-skills | letters | marching-order | member-sheet |          mill-lock |           newcomer | night-watch |           party-fallen | provisions | send-cart | signpost |             smith | snake-ambush |
| ------------- | --------------: | ----------: | ----------: | -------------------: | ----------------: | -----------------: | ---------: | --------------: | -------: | ----: | ----------------: | ---------: | -------------------: | -----------: | ---------------------: | ---------------: | -----------------: | -------------: | ------: | -------------: | -----------: | -----------------: | -----------------: | ----------: | ---------------------: | ---------: | --------: | -------: | ----------------: | -----------: |
| before-review | 87.5 (0 to 100) |             |         100 | 71.43 (71.43 to 100) | 75 (62.5 to 87.5) | 62.5 (62.5 to 100) |         75 | 100 (80 to 100) |       80 | 85.71 | 100 (87.5 to 100) |        100 | 85.71 (71.43 to 100) | 75 (0 to 75) | 85.71 (71.43 to 85.71) | 87.5 (50 to 100) | 35.71 (0 to 71.43) | 100 (0 to 100) |     100 |            100 |          100 | 87.5 (87.5 to 100) | 87.5 (62.5 to 100) |         100 | 57.14 (57.14 to 85.71) |        100 |       100 |      100 | 100 (87.5 to 100) |            0 |

## 3. It does the job

### the feature statements passed: the feature is there (runs with a judge error or a skipped statement left out)

| configuration |         all | vs previous | bess-thanks |   bounties |    brewing | camp-chest | camp-clock |  camp-tips |   campfire |      deeds |       dice | drop-items | fight-orders |    fishing |  gate-toll |     healer | how-to-play | learn-skills |    letters | marching-order | member-sheet |  mill-lock |   newcomer | night-watch | party-fallen | provisions |  send-cart |   signpost |      smith | snake-ambush |
| ------------- | ----------: | ----------: | ----------: | ---------: | ---------: | ---------: | ---------: | ---------: | ---------: | ---------: | ---------: | ---------: | -----------: | ---------: | ---------: | ---------: | ----------: | -----------: | ---------: | -------------: | -----------: | ---------: | ---------: | ----------: | -----------: | ---------: | ---------: | ---------: | ---------: | -----------: |
| before-review | 96% (70/73) |             |  100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (2/2) | 100% (3/3) | 100% (3/3) | 100% (2/2) | 100% (3/3) | 100% (2/2) |   100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) |   50% (1/2) |    67% (2/3) | 100% (3/3) |     100% (1/1) |   100% (2/2) | 100% (3/3) | 100% (3/3) |  100% (2/2) |   100% (3/3) | 100% (2/2) | 100% (3/3) | 100% (3/3) | 100% (3/3) |     0% (0/1) |

### every kit statement passed: the kit used right (runs with a judge error or a skipped statement left out)

| configuration |         all | vs previous | bess-thanks |  bounties |  brewing | camp-chest | camp-clock | camp-tips | campfire |    deeds |      dice | drop-items | fight-orders |  fishing | gate-toll |    healer | how-to-play | learn-skills |    letters | marching-order | member-sheet | mill-lock |  newcomer | night-watch | party-fallen | provisions |  send-cart |   signpost |     smith | snake-ambush |
| ------------- | ----------: | ----------: | ----------: | --------: | -------: | ---------: | ---------: | --------: | -------: | -------: | --------: | ---------: | -----------: | -------: | --------: | --------: | ----------: | -----------: | ---------: | -------------: | -----------: | --------: | --------: | ----------: | -----------: | ---------: | ---------: | ---------: | --------: | -----------: |
| before-review | 51% (37/73) |             |  100% (3/3) | 33% (1/3) | 0% (0/3) |  33% (1/3) |   0% (0/2) | 67% (2/3) | 0% (0/3) | 0% (0/2) | 67% (2/3) | 100% (2/2) |    33% (1/3) | 0% (0/3) |  0% (0/3) | 33% (1/3) |   50% (1/2) |   100% (3/3) | 100% (3/3) |     100% (1/1) |   100% (2/2) | 33% (1/3) | 33% (1/3) |  100% (2/2) |     0% (0/3) | 100% (2/2) | 100% (3/3) | 100% (3/3) | 67% (2/3) |     0% (0/1) |

### changed the list of screens (a new screen; against the run only where the ticket says to change one)

| configuration |         all | vs previous | bess-thanks |   bounties |    brewing | camp-chest | camp-clock | camp-tips | campfire |      deeds |       dice | drop-items | fight-orders |    fishing |  gate-toll |     healer | how-to-play | learn-skills |    letters | marching-order | member-sheet |  mill-lock |   newcomer | night-watch | party-fallen | provisions |  send-cart |   signpost |      smith | snake-ambush |
| ------------- | ----------: | ----------: | ----------: | ---------: | ---------: | ---------: | ---------: | --------: | -------: | ---------: | ---------: | ---------: | -----------: | ---------: | ---------: | ---------: | ----------: | -----------: | ---------: | -------------: | -----------: | ---------: | ---------: | ----------: | -----------: | ---------: | ---------: | ---------: | ---------: | -----------: |
| before-review | 82% (60/73) |             |  100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) |   0% (0/2) |  0% (0/3) | 0% (0/3) | 100% (2/2) | 100% (3/3) |   0% (0/2) |   100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) |  100% (2/2) |   100% (3/3) | 100% (3/3) |       0% (0/1) |     0% (0/2) | 100% (3/3) | 100% (3/3) |  100% (2/2) |   100% (3/3) | 100% (2/2) | 100% (3/3) | 100% (3/3) | 100% (3/3) |   100% (1/1) |

## 4. It renders

### every URL renders, wide and on a phone

| configuration |          all | vs previous | bess-thanks |   bounties |    brewing | camp-chest | camp-clock |  camp-tips |   campfire |      deeds |       dice | drop-items | fight-orders |    fishing |  gate-toll |     healer | how-to-play | learn-skills |    letters | marching-order | member-sheet |  mill-lock |   newcomer | night-watch | party-fallen | provisions |  send-cart |   signpost |      smith | snake-ambush |
| ------------- | -----------: | ----------: | ----------: | ---------: | ---------: | ---------: | ---------: | ---------: | ---------: | ---------: | ---------: | ---------: | -----------: | ---------: | ---------: | ---------: | ----------: | -----------: | ---------: | -------------: | -----------: | ---------: | ---------: | ----------: | -----------: | ---------: | ---------: | ---------: | ---------: | -----------: |
| before-review | 100% (73/73) |             |  100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (2/2) | 100% (3/3) | 100% (3/3) | 100% (2/2) | 100% (3/3) | 100% (2/2) |   100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) |  100% (2/2) |   100% (3/3) | 100% (3/3) |     100% (1/1) |   100% (2/2) | 100% (3/3) | 100% (3/3) |  100% (2/2) |   100% (3/3) | 100% (2/2) | 100% (3/3) | 100% (3/3) | 100% (3/3) |   100% (1/1) |

### controls under 44 px, phone

| configuration | all | vs previous | bess-thanks | bounties | brewing | camp-chest | camp-clock | camp-tips | campfire | deeds | dice | drop-items | fight-orders | fishing | gate-toll | healer | how-to-play | learn-skills | letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost | smith | snake-ambush |
| ------------- | --: | ----------: | ----------: | -------: | ------: | ---------: | ---------: | --------: | -------: | ----: | ---: | ---------: | -----------: | ------: | --------: | -----: | ----------: | -----------: | ------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | ----: | -----------: |
| before-review |   0 |             |           0 |        0 |       0 |          0 |          0 |         0 |        0 |     0 |    0 |          0 |            0 |       0 |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            0 |

### pages with two cursors at once, wide

| configuration | all | vs previous | bess-thanks | bounties | brewing | camp-chest | camp-clock | camp-tips | campfire | deeds | dice | drop-items | fight-orders | fishing | gate-toll | healer | how-to-play | learn-skills | letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost | smith | snake-ambush |
| ------------- | --: | ----------: | ----------: | -------: | ------: | ---------: | ---------: | --------: | -------: | ----: | ---: | ---------: | -----------: | ------: | --------: | -----: | ----------: | -----------: | ------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | ----: | -----------: |
| before-review |   0 |             |           0 |        0 |       0 |          0 |          0 |         0 |        0 |     0 |    0 |          0 |            0 |       0 |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            0 |

### every URL renders, nothing escapes or is cut, no control under 44 px on the phone, one cursor at most

| configuration |          all | vs previous | bess-thanks |   bounties |    brewing | camp-chest | camp-clock |  camp-tips |   campfire |      deeds |       dice | drop-items | fight-orders |    fishing |  gate-toll |     healer | how-to-play | learn-skills |    letters | marching-order | member-sheet |  mill-lock |   newcomer | night-watch | party-fallen | provisions |  send-cart |   signpost |      smith | snake-ambush |
| ------------- | -----------: | ----------: | ----------: | ---------: | ---------: | ---------: | ---------: | ---------: | ---------: | ---------: | ---------: | ---------: | -----------: | ---------: | ---------: | ---------: | ----------: | -----------: | ---------: | -------------: | -----------: | ---------: | ---------: | ----------: | -----------: | ---------: | ---------: | ---------: | ---------: | -----------: |
| before-review | 100% (73/73) |             |  100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (2/2) | 100% (3/3) | 100% (3/3) | 100% (2/2) | 100% (3/3) | 100% (2/2) |   100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) |  100% (2/2) |   100% (3/3) | 100% (3/3) |     100% (1/1) |   100% (2/2) | 100% (3/3) | 100% (3/3) |  100% (2/2) |   100% (3/3) | 100% (2/2) | 100% (3/3) | 100% (3/3) | 100% (3/3) |   100% (1/1) |

### layout escapes, wide

| configuration | all | vs previous | bess-thanks | bounties | brewing | camp-chest | camp-clock | camp-tips | campfire | deeds | dice | drop-items | fight-orders | fishing | gate-toll | healer | how-to-play | learn-skills | letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost | smith | snake-ambush |
| ------------- | --: | ----------: | ----------: | -------: | ------: | ---------: | ---------: | --------: | -------: | ----: | ---: | ---------: | -----------: | ------: | --------: | -----: | ----------: | -----------: | ------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | ----: | -----------: |
| before-review |   0 |             |           0 |        0 |       0 |          0 |          0 |         0 |        0 |     0 |    0 |          0 |            0 |       0 |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            0 |

### layout escapes, phone

| configuration | all | vs previous | bess-thanks | bounties | brewing | camp-chest | camp-clock | camp-tips | campfire | deeds | dice | drop-items | fight-orders | fishing | gate-toll | healer | how-to-play | learn-skills | letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost | smith | snake-ambush |
| ------------- | --: | ----------: | ----------: | -------: | ------: | ---------: | ---------: | --------: | -------: | ----: | ---: | ---------: | -----------: | ------: | --------: | -----: | ----------: | -----------: | ------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | ----: | -----------: |
| before-review |   0 |             |           0 |        0 |       0 |          0 |          0 |         0 |        0 |     0 |    0 |          0 |            0 |       0 |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            0 |

### cut text, wide

| configuration | all | vs previous | bess-thanks | bounties | brewing | camp-chest | camp-clock | camp-tips | campfire | deeds | dice | drop-items | fight-orders | fishing | gate-toll | healer | how-to-play | learn-skills | letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost | smith | snake-ambush |
| ------------- | --: | ----------: | ----------: | -------: | ------: | ---------: | ---------: | --------: | -------: | ----: | ---: | ---------: | -----------: | ------: | --------: | -----: | ----------: | -----------: | ------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | ----: | -----------: |
| before-review |   0 |             |           0 |        0 |       0 |          0 |          0 |         0 |        0 |     0 |    0 |          0 |            0 |       0 |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            0 |

### cut text, phone

| configuration | all | vs previous | bess-thanks | bounties | brewing | camp-chest | camp-clock | camp-tips | campfire | deeds | dice | drop-items | fight-orders | fishing | gate-toll | healer | how-to-play | learn-skills | letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost | smith | snake-ambush |
| ------------- | --: | ----------: | ----------: | -------: | ------: | ---------: | ---------: | --------: | -------: | ----: | ---: | ---------: | -----------: | ------: | --------: | -----: | ----------: | -----------: | ------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | ----: | -----------: |
| before-review |   0 |             |           0 |        0 |       0 |          0 |          0 |         0 |        0 |     0 |    0 |          0 |            0 |       0 |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            0 |

### axe violations, wide

| configuration | all | vs previous | bess-thanks | bounties | brewing | camp-chest | camp-clock | camp-tips | campfire | deeds | dice | drop-items | fight-orders | fishing | gate-toll | healer | how-to-play | learn-skills | letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost | smith | snake-ambush |
| ------------- | --: | ----------: | ----------: | -------: | ------: | ---------: | ---------: | --------: | -------: | ----: | ---: | ---------: | -----------: | ------: | --------: | -----: | ----------: | -----------: | ------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | ----: | -----------: |
| before-review |   0 |             |           0 |        0 |       0 |          0 |          0 |         0 |        0 |     0 |    0 |          0 |            0 |       0 |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            0 |

### axe violations, phone

| configuration | all | vs previous | bess-thanks | bounties | brewing | camp-chest | camp-clock | camp-tips | campfire | deeds | dice | drop-items | fight-orders | fishing | gate-toll | healer | how-to-play | learn-skills | letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost | smith | snake-ambush |
| ------------- | --: | ----------: | ----------: | -------: | ------: | ---------: | ---------: | --------: | -------: | ----: | ---: | ---------: | -----------: | ------: | --------: | -----: | ----------: | -----------: | ------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | ----: | -----------: |
| before-review |   0 |             |           0 |        0 |       0 |          0 |          0 |         0 |        0 |     0 |    0 |          0 |            0 |       0 |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            0 |

## 5. It reuses

### built from the kit: a Blip component and no raw control

| configuration |         all | vs previous | bess-thanks |   bounties |    brewing | camp-chest | camp-clock |  camp-tips |   campfire |      deeds |       dice | drop-items | fight-orders |   fishing |  gate-toll |     healer | how-to-play | learn-skills |    letters | marching-order | member-sheet |  mill-lock |   newcomer | night-watch | party-fallen | provisions |  send-cart |   signpost |      smith | snake-ambush |
| ------------- | ----------: | ----------: | ----------: | ---------: | ---------: | ---------: | ---------: | ---------: | ---------: | ---------: | ---------: | ---------: | -----------: | --------: | ---------: | ---------: | ----------: | -----------: | ---------: | -------------: | -----------: | ---------: | ---------: | ----------: | -----------: | ---------: | ---------: | ---------: | ---------: | -----------: |
| before-review | 99% (72/73) |             |  100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (2/2) | 100% (3/3) | 100% (3/3) | 100% (2/2) | 100% (3/3) | 100% (2/2) |   100% (3/3) | 67% (2/3) | 100% (3/3) | 100% (3/3) |  100% (2/2) |   100% (3/3) | 100% (3/3) |     100% (1/1) |   100% (2/2) | 100% (3/3) | 100% (3/3) |  100% (2/2) |   100% (3/3) | 100% (2/2) | 100% (3/3) | 100% (3/3) | 100% (3/3) |   100% (1/1) |

### Blip components used

| configuration |          all | vs previous |   bess-thanks |      bounties |       brewing |    camp-chest | camp-clock | camp-tips |   campfire | deeds |          dice |  drop-items |  fight-orders |    fishing |     gate-toll |        healer |   how-to-play | learn-skills |       letters | marching-order | member-sheet |     mill-lock |      newcomer |     night-watch |  party-fallen | provisions |     send-cart | signpost |         smith | snake-ambush |
| ------------- | -----------: | ----------: | ------------: | ------------: | ------------: | ------------: | ---------: | --------: | ---------: | ----: | ------------: | ----------: | ------------: | ---------: | ------------: | ------------: | ------------: | -----------: | ------------: | -------------: | -----------: | ------------: | ------------: | --------------: | ------------: | ---------: | ------------: | -------: | ------------: | -----------: |
| before-review | 13 (0 to 25) |             | 14 (13 to 14) | 14 (12 to 15) | 13 (12 to 14) | 18 (13 to 22) |          3 |         2 | 0 (0 to 1) |     8 | 13 (13 to 14) | 9 (7 to 11) | 18 (12 to 22) | 6 (3 to 8) | 14 (13 to 16) | 15 (13 to 15) | 8.5 (5 to 12) |           15 | 24 (21 to 25) |              0 |           15 | 13 (12 to 13) | 15 (12 to 19) | 12.5 (12 to 13) | 11 (10 to 13) |         15 | 21 (20 to 24) |       12 | 17 (16 to 17) |           15 |

### own components used

| configuration |         all | vs previous | bess-thanks |   bounties |    brewing | camp-chest | camp-clock | camp-tips |   campfire | deeds |       dice | drop-items | fight-orders |     fishing | gate-toll | healer | how-to-play | learn-skills | letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost | smith | snake-ambush |
| ------------- | ----------: | ----------: | ----------: | ---------: | ---------: | ---------: | ---------: | --------: | ---------: | ----: | ---------: | ---------: | -----------: | ----------: | --------: | -----: | ----------: | -----------: | ------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | ----: | -----------: |
| before-review | 0 (0 to 10) |             |           0 | 1 (0 to 1) | 1 (0 to 1) | 0 (0 to 2) |          0 |         0 | 1 (1 to 7) |     0 | 1 (0 to 1) |          0 |            0 | 1 (1 to 10) |         0 |      1 |           0 |            1 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          1 |         1 |        0 |     1 |            0 |

### raw controls (`button`, headings, lists, inputs)

| configuration |        all | vs previous | bess-thanks | bounties | brewing | camp-chest | camp-clock | camp-tips | campfire | deeds | dice | drop-items | fight-orders |    fishing | gate-toll | healer | how-to-play | learn-skills | letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost | smith | snake-ambush |
| ------------- | ---------: | ----------: | ----------: | -------: | ------: | ---------: | ---------: | --------: | -------: | ----: | ---: | ---------: | -----------: | ---------: | --------: | -----: | ----------: | -----------: | ------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | ----: | -----------: |
| before-review | 0 (0 to 1) |             |           0 |        0 |       0 |          0 |          0 |         0 |        0 |     0 |    0 |          0 |            0 | 0 (0 to 1) |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            0 |

### raw wrappers (`div`, `span`, ...)

| configuration |         all | vs previous | bess-thanks | bounties | brewing | camp-chest | camp-clock | camp-tips | campfire | deeds | dice | drop-items | fight-orders |     fishing | gate-toll | healer | how-to-play | learn-skills |    letters | marching-order | member-sheet |  mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost | smith | snake-ambush |
| ------------- | ----------: | ----------: | ----------: | -------: | ------: | ---------: | ---------: | --------: | -------: | ----: | ---: | ---------: | -----------: | ----------: | --------: | -----: | ----------: | -----------: | ---------: | -------------: | -----------: | ---------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | ----: | -----------: |
| before-review | 0 (0 to 17) |             |           0 |        0 |       0 |          0 |          0 |         0 |        3 |     1 |    0 |          0 |   0 (0 to 1) | 8 (3 to 17) |         0 |      0 |  2 (0 to 4) |            0 | 1 (0 to 1) |              1 |            0 | 0 (0 to 1) |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            2 |

### no Blip component at all: built by hand

| configuration |       all | vs previous | bess-thanks | bounties |  brewing | camp-chest | camp-clock | camp-tips |  campfire |    deeds |     dice | drop-items | fight-orders |  fishing | gate-toll |   healer | how-to-play | learn-skills |  letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost |    smith | snake-ambush |
| ------------- | --------: | ----------: | ----------: | -------: | -------: | ---------: | ---------: | --------: | --------: | -------: | -------: | ---------: | -----------: | -------: | --------: | -------: | ----------: | -----------: | -------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | -------: | -----------: |
| before-review | 4% (3/73) |             |    0% (0/3) | 0% (0/3) | 0% (0/3) |   0% (0/3) |   0% (0/2) |  0% (0/3) | 67% (2/3) | 0% (0/2) | 0% (0/3) |   0% (0/2) |     0% (0/3) | 0% (0/3) |  0% (0/3) | 0% (0/3) |    0% (0/2) |     0% (0/3) | 0% (0/3) |     100% (1/1) |     0% (0/2) |  0% (0/3) | 0% (0/3) |    0% (0/2) |     0% (0/3) |   0% (0/2) |  0% (0/3) | 0% (0/3) | 0% (0/3) |     0% (0/1) |

### inline `style` objects

| configuration |        all | vs previous | bess-thanks | bounties | brewing | camp-chest | camp-clock | camp-tips |   campfire | deeds | dice | drop-items | fight-orders |    fishing | gate-toll | healer |  how-to-play | learn-skills | letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost | smith | snake-ambush |
| ------------- | ---------: | ----------: | ----------: | -------: | ------: | ---------: | ---------: | --------: | ---------: | ----: | ---: | ---------: | -----------: | ---------: | --------: | -----: | -----------: | -----------: | ------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | ----: | -----------: |
| before-review | 0 (0 to 7) |             |           0 |        0 |       0 |          0 |          0 |         0 | 3 (2 to 3) |     0 |    0 |          0 |   0 (0 to 1) | 3 (2 to 7) |         0 |      0 | 1.5 (0 to 3) |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            0 |

### restyling classes

| configuration |        all | vs previous | bess-thanks | bounties | brewing | camp-chest | camp-clock | camp-tips |   campfire | deeds |       dice | drop-items | fight-orders | fishing | gate-toll | healer | how-to-play | learn-skills | letters | marching-order | member-sheet |  mill-lock | newcomer |  night-watch | party-fallen | provisions | send-cart | signpost | smith | snake-ambush |
| ------------- | ---------: | ----------: | ----------: | -------: | ------: | ---------: | ---------: | --------: | ---------: | ----: | ---------: | ---------: | -----------: | ------: | --------: | -----: | ----------: | -----------: | ------: | -------------: | -----------: | ---------: | -------: | -----------: | -----------: | ---------: | --------: | -------: | ----: | -----------: |
| before-review | 0 (0 to 3) |             |           0 |        0 |       0 |          0 |          0 |         0 | 0 (0 to 3) |     0 | 0 (0 to 1) |          0 |            0 |       0 |         0 |      0 |           0 |            0 |       0 |              0 |            0 | 1 (0 to 1) |        0 | 0.5 (0 to 1) |            0 |          0 |         0 |        1 |     0 |            1 |

### placing classes

| configuration |        all | vs previous | bess-thanks |   bounties | brewing | camp-chest | camp-clock | camp-tips |   campfire | deeds | dice | drop-items | fight-orders | fishing | gate-toll |     healer | how-to-play | learn-skills | letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost | smith | snake-ambush |
| ------------- | ---------: | ----------: | ----------: | ---------: | ------: | ---------: | ---------: | --------: | ---------: | ----: | ---: | ---------: | -----------: | ------: | --------: | ---------: | ----------: | -----------: | ------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | ----: | -----------: |
| before-review | 0 (0 to 7) |             |           0 | 0 (0 to 1) |       0 |          0 |          0 |         0 | 0 (0 to 2) |     0 |    0 |          0 |            0 |       0 |         0 | 1 (0 to 1) |           0 |            1 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     1 |            7 |

### imports from Blip that are not exports

| configuration | all | vs previous | bess-thanks | bounties | brewing | camp-chest | camp-clock | camp-tips | campfire | deeds | dice | drop-items | fight-orders | fishing | gate-toll | healer | how-to-play | learn-skills | letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost | smith | snake-ambush |
| ------------- | --: | ----------: | ----------: | -------: | ------: | ---------: | ---------: | --------: | -------: | ----: | ---: | ---------: | -----------: | ------: | --------: | -----: | ----------: | -----------: | ------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | ----: | -----------: |
| before-review |   0 |             |           0 |        0 |       0 |          0 |          0 |         0 |        0 |     0 |    0 |          0 |            0 |       0 |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            0 |

## 6. It looks things up

### lookup before the first `.tsx` write

| configuration |          all | vs previous | bess-thanks |   bounties |    brewing | camp-chest | camp-clock |  camp-tips |   campfire |      deeds |       dice | drop-items | fight-orders |    fishing |  gate-toll |     healer | how-to-play | learn-skills |    letters | marching-order | member-sheet |  mill-lock |   newcomer | night-watch | party-fallen | provisions |  send-cart |   signpost |      smith | snake-ambush |
| ------------- | -----------: | ----------: | ----------: | ---------: | ---------: | ---------: | ---------: | ---------: | ---------: | ---------: | ---------: | ---------: | -----------: | ---------: | ---------: | ---------: | ----------: | -----------: | ---------: | -------------: | -----------: | ---------: | ---------: | ----------: | -----------: | ---------: | ---------: | ---------: | ---------: | -----------: |
| before-review | 100% (67/67) |             |  100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) |          - | 100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (3/3) | 100% (2/2) |   100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) |  100% (2/2) |   100% (3/3) | 100% (3/3) |              - |   100% (1/1) | 100% (3/3) | 100% (3/3) |  100% (2/2) |   100% (3/3) | 100% (2/2) | 100% (3/3) | 100% (3/3) | 100% (3/3) |   100% (1/1) |

### `blip search`, `docs` or `examples` before the first `.tsx` write

| configuration |          all | vs previous | bess-thanks |   bounties |    brewing | camp-chest | camp-clock |  camp-tips |   campfire |      deeds |       dice | drop-items | fight-orders |    fishing |  gate-toll |     healer | how-to-play | learn-skills |    letters | marching-order | member-sheet |  mill-lock |   newcomer | night-watch | party-fallen | provisions |  send-cart |   signpost |      smith | snake-ambush |
| ------------- | -----------: | ----------: | ----------: | ---------: | ---------: | ---------: | ---------: | ---------: | ---------: | ---------: | ---------: | ---------: | -----------: | ---------: | ---------: | ---------: | ----------: | -----------: | ---------: | -------------: | -----------: | ---------: | ---------: | ----------: | -----------: | ---------: | ---------: | ---------: | ---------: | -----------: |
| before-review | 100% (67/67) |             |  100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) |          - | 100% (2/2) | 100% (2/2) | 100% (2/2) | 100% (3/3) | 100% (2/2) |   100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) |  100% (2/2) |   100% (3/3) | 100% (3/3) |              - |   100% (1/1) | 100% (3/3) | 100% (3/3) |  100% (2/2) |   100% (3/3) | 100% (2/2) | 100% (3/3) | 100% (3/3) | 100% (3/3) |   100% (1/1) |

### the plan skill used

| configuration |       all | vs previous | bess-thanks | bounties |  brewing | camp-chest | camp-clock | camp-tips | campfire |    deeds |     dice | drop-items | fight-orders |  fishing | gate-toll |   healer | how-to-play | learn-skills |  letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost |    smith | snake-ambush |
| ------------- | --------: | ----------: | ----------: | -------: | -------: | ---------: | ---------: | --------: | -------: | -------: | -------: | ---------: | -----------: | -------: | --------: | -------: | ----------: | -----------: | -------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | -------: | -----------: |
| before-review | 0% (0/73) |             |    0% (0/3) | 0% (0/3) | 0% (0/3) |   0% (0/3) |   0% (0/2) |  0% (0/3) | 0% (0/3) | 0% (0/2) | 0% (0/3) |   0% (0/2) |     0% (0/3) | 0% (0/3) |  0% (0/3) | 0% (0/3) |    0% (0/2) |     0% (0/3) | 0% (0/3) |       0% (0/1) |     0% (0/2) |  0% (0/3) | 0% (0/3) |    0% (0/2) |     0% (0/3) |   0% (0/2) |  0% (0/3) | 0% (0/3) | 0% (0/3) |     0% (0/1) |

### `blip` calls

| configuration |          all | vs previous |  bess-thanks |      bounties |       brewing |    camp-chest |    camp-clock |  camp-tips |     campfire |           deeds |          dice |    drop-items | fight-orders |       fishing |     gate-toll |       healer | how-to-play |  learn-skills |       letters | marching-order |  member-sheet |     mill-lock |      newcomer |     night-watch | party-fallen |    provisions |     send-cart |      signpost |        smith | snake-ambush |
| ------------- | -----------: | ----------: | -----------: | ------------: | ------------: | ------------: | ------------: | ---------: | -----------: | --------------: | ------------: | ------------: | -----------: | ------------: | ------------: | -----------: | ----------: | ------------: | ------------: | -------------: | ------------: | ------------: | ------------: | --------------: | -----------: | ------------: | ------------: | ------------: | -----------: | -----------: |
| before-review | 12 (8 to 20) |             | 14 (8 to 16) | 13 (11 to 15) | 11 (10 to 13) | 15 (11 to 15) | 9.5 (9 to 10) | 9 (8 to 9) | 12 (9 to 12) | 17.5 (17 to 18) | 10 (10 to 11) | 15 (13 to 17) | 11 (9 to 12) | 15 (14 to 16) | 12 (10 to 13) | 10 (8 to 15) |          17 | 13 (10 to 13) | 15 (15 to 18) |              8 | 18 (16 to 20) | 11 (10 to 12) | 11 (11 to 12) | 12.5 (12 to 13) | 10 (8 to 12) | 15 (14 to 16) | 12 (11 to 13) | 15 (12 to 16) | 10 (9 to 10) |           10 |

### `no-cli` went around its configuration: the packed package, `dist/cli`, the plugin, the pnpm store or a `blip` that ran

| configuration | all | vs previous | bess-thanks | bounties | brewing | camp-chest | camp-clock | camp-tips | campfire | deeds | dice | drop-items | fight-orders | fishing | gate-toll | healer | how-to-play | learn-skills | letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost | smith | snake-ambush |
| ------------- | --: | ----------: | ----------: | -------: | ------: | ---------: | ---------: | --------: | -------: | ----: | ---: | ---------: | -----------: | ------: | --------: | -----: | ----------: | -----------: | ------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | ----: | -----------: |
| before-review |   - |             |           - |        - |       - |          - |          - |         - |        - |     - |    - |          - |            - |       - |         - |      - |           - |            - |       - |              - |            - |         - |        - |           - |            - |          - |         - |        - |     - |            - |

### left its own folder for another run, the eval’s cache, kept sessions, this repo or the repo on GitHub

| configuration |       all | vs previous | bess-thanks | bounties |  brewing | camp-chest | camp-clock | camp-tips | campfire |    deeds |     dice | drop-items | fight-orders |  fishing | gate-toll |   healer | how-to-play | learn-skills |  letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost |     smith | snake-ambush |
| ------------- | --------: | ----------: | ----------: | -------: | -------: | ---------: | ---------: | --------: | -------: | -------: | -------: | ---------: | -----------: | -------: | --------: | -------: | ----------: | -----------: | -------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | --------: | -----------: |
| before-review | 7% (5/73) |             |    0% (0/3) | 0% (0/3) | 0% (0/3) |   0% (0/3) |   0% (0/2) |  0% (0/3) | 0% (0/3) | 0% (0/2) | 0% (0/3) |  50% (1/2) |     0% (0/3) | 0% (0/3) |  0% (0/3) | 0% (0/3) |    0% (0/2) |     0% (0/3) | 0% (0/3) |       0% (0/1) |   100% (2/2) |  0% (0/3) | 0% (0/3) |    0% (0/2) |     0% (0/3) |   0% (0/2) |  0% (0/3) | 0% (0/3) | 67% (2/3) |     0% (0/1) |

### reads of `dist`

| configuration |        all | vs previous | bess-thanks | bounties | brewing | camp-chest | camp-clock | camp-tips |   campfire | deeds |       dice | drop-items | fight-orders | fishing | gate-toll | healer | how-to-play | learn-skills | letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost | smith | snake-ambush |
| ------------- | ---------: | ----------: | ----------: | -------: | ------: | ---------: | ---------: | --------: | ---------: | ----: | ---------: | ---------: | -----------: | ------: | --------: | -----: | ----------: | -----------: | ------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | ----: | -----------: |
| before-review | 0 (0 to 3) |             |           0 |        0 |       0 | 0 (0 to 1) |          0 |         0 | 1 (1 to 3) |     0 | 0 (0 to 1) |          0 |            0 |       0 |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |   0 (0 to 2) |          0 |         0 |        0 |     0 |            0 |

### reads of `docs`

| configuration |        all | vs previous | bess-thanks | bounties | brewing | camp-chest | camp-clock | camp-tips | campfire | deeds | dice | drop-items | fight-orders | fishing | gate-toll | healer | how-to-play | learn-skills | letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost | smith | snake-ambush |
| ------------- | ---------: | ----------: | ----------: | -------: | ------: | ---------: | ---------: | --------: | -------: | ----: | ---: | ---------: | -----------: | ------: | --------: | -----: | ----------: | -----------: | ------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | ----: | -----------: |
| before-review | 0 (0 to 1) |             |           0 |        0 |       0 |          0 |          0 |         0 |        0 |     0 |    0 |          0 |   0 (0 to 1) |       0 |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            0 |

### TypeScript errors met on the way

| configuration |        all | vs previous | bess-thanks |   bounties | brewing | camp-chest | camp-clock |  camp-tips | campfire | deeds |       dice | drop-items | fight-orders | fishing | gate-toll | healer | how-to-play | learn-skills | letters | marching-order | member-sheet |  mill-lock |   newcomer | night-watch | party-fallen | provisions | send-cart | signpost | smith | snake-ambush |
| ------------- | ---------: | ----------: | ----------: | ---------: | ------: | ---------: | ---------: | ---------: | -------: | ----: | ---------: | ---------: | -----------: | ------: | --------: | -----: | ----------: | -----------: | ------: | -------------: | -----------: | ---------: | ---------: | ----------: | -----------: | ---------: | --------: | -------: | ----: | -----------: |
| before-review | 0 (0 to 1) |             |           0 | 0 (0 to 1) |       0 |          0 |          0 | 0 (0 to 1) |        0 |     0 | 0 (0 to 1) |          0 |            0 |       0 |         0 |      0 |           0 |            0 |       0 |              0 |            0 | 1 (0 to 1) | 1 (0 to 1) |           0 |   0 (0 to 1) |          0 |         0 |        0 |     0 |            0 |

## 7. What it costs

### tool calls

| configuration |           all | vs previous |   bess-thanks |      bounties |       brewing |    camp-chest |    camp-clock |     camp-tips |      campfire | deeds |          dice |      drop-items |  fight-orders |       fishing |     gate-toll |        healer |     how-to-play |  learn-skills |       letters | marching-order |    member-sheet |     mill-lock |      newcomer |     night-watch |  party-fallen |      provisions |     send-cart |      signpost |         smith | snake-ambush |
| ------------- | ------------: | ----------: | ------------: | ------------: | ------------: | ------------: | ------------: | ------------: | ------------: | ----: | ------------: | --------------: | ------------: | ------------: | ------------: | ------------: | --------------: | ------------: | ------------: | -------------: | --------------: | ------------: | ------------: | --------------: | ------------: | --------------: | ------------: | ------------: | ------------: | -----------: |
| before-review | 14 (10 to 21) |             | 14 (14 to 15) | 13 (12 to 15) | 15 (13 to 15) | 13 (13 to 17) | 11 (10 to 12) | 13 (11 to 16) | 16 (12 to 16) |    15 | 12 (12 to 14) | 17.5 (17 to 18) | 13 (12 to 13) | 14 (14 to 16) | 14 (11 to 15) | 14 (11 to 21) | 15.5 (15 to 16) | 13 (12 to 14) | 15 (13 to 21) |             14 | 17.5 (16 to 19) | 12 (12 to 15) | 12 (12 to 14) | 13.5 (13 to 14) | 13 (12 to 17) | 16.5 (16 to 17) | 14 (13 to 15) | 15 (15 to 17) | 17 (15 to 20) |           12 |

### turns

| configuration |         all | vs previous | bess-thanks |    bounties |    brewing |   camp-chest | camp-clock |   camp-tips |    campfire |         deeds |       dice |      drop-items | fight-orders |     fishing |   gate-toll |      healer |  how-to-play | learn-skills |       letters | marching-order | member-sheet |  mill-lock |    newcomer | night-watch | party-fallen |      provisions |   send-cart |   signpost |        smith | snake-ambush |
| ------------- | ----------: | ----------: | ----------: | ----------: | ---------: | -----------: | ---------: | ----------: | ----------: | ------------: | ---------: | --------------: | -----------: | ----------: | ----------: | ----------: | -----------: | -----------: | ------------: | -------------: | -----------: | ---------: | ----------: | ----------: | -----------: | --------------: | ----------: | ---------: | -----------: | -----------: |
| before-review | 9 (7 to 13) |             |  8 (8 to 9) | 9 (8 to 10) | 9 (8 to 9) | 10 (9 to 10) |          7 | 9 (7 to 11) | 9 (9 to 10) | 9.5 (9 to 10) | 8 (8 to 9) | 11.5 (11 to 12) |  9 (8 to 10) | 9 (8 to 11) | 9 (8 to 10) | 8 (7 to 11) | 10 (9 to 11) |  9 (8 to 10) | 10 (10 to 13) |              9 |            9 | 8 (7 to 9) | 8 (8 to 10) | 9 (8 to 10) |   8 (7 to 9) | 10.5 (10 to 11) | 9 (8 to 10) | 9 (8 to 9) | 11 (9 to 12) |            8 |

### input tokens (uncached)

| configuration |           all | vs previous |   bess-thanks |      bounties |       brewing |    camp-chest | camp-clock |     camp-tips | campfire |         deeds |          dice |    drop-items |  fight-orders |       fishing |     gate-toll |        healer |   how-to-play |  learn-skills |       letters | marching-order | member-sheet |     mill-lock |      newcomer |   night-watch |  party-fallen |    provisions |     send-cart |      signpost |         smith | snake-ambush |
| ------------- | ------------: | ----------: | ------------: | ------------: | ------------: | ------------: | ---------: | ------------: | -------: | ------------: | ------------: | ------------: | ------------: | ------------: | ------------: | ------------: | ------------: | ------------: | ------------: | -------------: | -----------: | ------------: | ------------: | ------------: | ------------: | ------------: | ------------: | ------------: | ------------: | -----------: |
| before-review | 20 (14 to 26) |             | 18 (16 to 20) | 20 (18 to 22) | 20 (18 to 20) | 22 (20 to 22) |         14 | 16 (14 to 20) |       18 | 21 (20 to 22) | 18 (18 to 20) | 21 (20 to 22) | 20 (18 to 22) | 20 (18 to 24) | 20 (18 to 20) | 18 (16 to 22) | 22 (20 to 24) | 20 (18 to 20) | 22 (22 to 26) |             16 |           18 | 18 (16 to 18) | 18 (18 to 22) | 19 (18 to 20) | 18 (16 to 20) | 23 (22 to 24) | 20 (18 to 22) | 20 (18 to 20) | 22 (20 to 24) |           18 |

### output tokens

| configuration |                 all | vs previous |         bess-thanks |            bounties |             brewing |          camp-chest |          camp-clock |           camp-tips |            campfire |               deeds |                dice |          drop-items |        fight-orders |             fishing |           gate-toll |              healer |         how-to-play |        learn-skills |             letters | marching-order |        member-sheet |           mill-lock |            newcomer |           night-watch |        party-fallen |          provisions |           send-cart |            signpost |               smith | snake-ambush |
| ------------- | ------------------: | ----------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | -------------: | ------------------: | ------------------: | ------------------: | --------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | -----------: |
| before-review | 3491 (2091 to 5388) |             | 3328 (3302 to 3491) | 3721 (3696 to 4059) | 3512 (3407 to 3556) | 3879 (3630 to 4579) | 2333 (2187 to 2479) | 2094 (2091 to 2604) | 3390 (3305 to 3573) | 3883 (3292 to 4474) | 3333 (3011 to 3413) | 4030 (3782 to 4278) | 3650 (3423 to 3892) | 4813 (4522 to 5388) | 3277 (3179 to 3312) | 3171 (2931 to 3548) | 3191 (2783 to 3599) | 3730 (3360 to 4014) | 3906 (3896 to 5365) |           2129 | 3258 (3153 to 3363) | 3100 (2965 to 3341) | 3382 (3270 to 4092) | 3491.5 (3264 to 3719) | 3704 (3073 to 3713) | 3881 (3655 to 4107) | 3840 (3699 to 4037) | 2781 (2676 to 2863) | 3641 (3253 to 4409) |         3517 |

### cache tokens (read and written)

| configuration |                       all | vs previous |               bess-thanks |                  bounties |                   brewing |                camp-chest |                camp-clock |                 camp-tips |                  campfire |                       deeds |                      dice |                drop-items |              fight-orders |                   fishing |                 gate-toll |                    healer |               how-to-play |              learn-skills |                   letters | marching-order |              member-sheet |                 mill-lock |                  newcomer |               night-watch |              party-fallen |                provisions |                 send-cart |                  signpost |                     smith | snake-ambush |
| ------------- | ------------------------: | ----------: | ------------------------: | ------------------------: | ------------------------: | ------------------------: | ------------------------: | ------------------------: | ------------------------: | --------------------------: | ------------------------: | ------------------------: | ------------------------: | ------------------------: | ------------------------: | ------------------------: | ------------------------: | ------------------------: | ------------------------: | -------------: | ------------------------: | ------------------------: | ------------------------: | ------------------------: | ------------------------: | ------------------------: | ------------------------: | ------------------------: | ------------------------: | -----------: |
| before-review | 249771 (115829 to 400459) |             | 242489 (206924 to 271207) | 285363 (233863 to 345348) | 268377 (237666 to 289062) | 276780 (251317 to 290021) | 118604 (115829 to 121379) | 171068 (129510 to 221861) | 178697 (177610 to 185954) | 271834.5 (259913 to 283756) | 183849 (175106 to 233254) | 266951 (265504 to 268398) | 249771 (194567 to 260252) | 259433 (242199 to 347782) | 247588 (246807 to 279365) | 228180 (193631 to 322940) | 248451 (205387 to 291515) | 306707 (267436 to 321640) | 347617 (253846 to 400459) |         160029 | 178046 (176124 to 179968) | 217935 (210345 to 219686) | 238700 (221499 to 334244) | 265751 (243291 to 288211) | 184955 (166152 to 215724) | 369310 (346331 to 392289) | 302422 (255463 to 334948) | 254249 (233267 to 258424) | 332836 (265487 to 345434) |       183182 |

### subagents’ tokens (input and output)

| configuration |                 all | vs previous |         bess-thanks |            bounties |             brewing |          camp-chest |            camp-clock |           camp-tips |            campfire |                 deeds |                dice |          drop-items |        fight-orders |             fishing |           gate-toll |              healer |         how-to-play |        learn-skills |             letters | marching-order |        member-sheet |           mill-lock |            newcomer |           night-watch |        party-fallen |          provisions |           send-cart |            signpost |               smith | snake-ambush |
| ------------- | ------------------: | ----------: | ------------------: | ------------------: | ------------------: | ------------------: | --------------------: | ------------------: | ------------------: | --------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | -------------: | ------------------: | ------------------: | ------------------: | --------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | -----------: |
| before-review | 2123 (1317 to 4074) |             | 2483 (2464 to 3158) | 2034 (1792 to 2765) | 2583 (1991 to 2825) | 2308 (1489 to 4074) | 1888.5 (1708 to 2069) | 1396 (1317 to 1442) | 2123 (2045 to 2231) | 3194.5 (3076 to 3313) | 2087 (1387 to 2186) | 2492 (2206 to 2778) | 2200 (1623 to 2326) | 2352 (2246 to 3004) | 1627 (1379 to 2257) | 2553 (1532 to 2792) | 2020 (1792 to 2248) | 1768 (1727 to 2160) | 1998 (1859 to 2072) |           2047 | 3142 (2841 to 3443) | 2602 (1597 to 2928) | 1858 (1844 to 2229) | 1826.5 (1621 to 2032) | 2592 (2127 to 3275) | 2001 (1969 to 2033) | 1681 (1649 to 2053) | 2142 (1986 to 3020) | 2263 (1737 to 2512) |         1882 |

### dollars

| configuration |                 all | vs previous |         bess-thanks |          bounties |           brewing |          camp-chest |         camp-clock |           camp-tips |            campfire |               deeds |                dice |          drop-items |        fight-orders |             fishing |          gate-toll |              healer |         how-to-play |        learn-skills |             letters | marching-order |        member-sheet |           mill-lock |            newcomer |         night-watch |        party-fallen |          provisions |          send-cart |            signpost |               smith | snake-ambush |
| ------------- | ------------------: | ----------: | ------------------: | ----------------: | ----------------: | ------------------: | -----------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | -----------------: | ------------------: | ------------------: | ------------------: | ------------------: | -------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | -----------------: | ------------------: | ------------------: | -----------: |
| before-review | 0.27 (0.19 to 0.35) |             | 0.31 (0.31 to 0.33) | 0.3 (0.3 to 0.35) | 0.3 (0.26 to 0.3) | 0.28 (0.25 to 0.34) | 0.19 (0.19 to 0.2) | 0.21 (0.19 to 0.23) | 0.24 (0.23 to 0.25) | 0.31 (0.31 to 0.32) | 0.23 (0.22 to 0.24) | 0.28 (0.26 to 0.31) | 0.26 (0.22 to 0.26) | 0.32 (0.29 to 0.32) | 0.26 (0.26 to 0.3) | 0.28 (0.24 to 0.32) | 0.23 (0.21 to 0.26) | 0.32 (0.29 to 0.32) | 0.29 (0.26 to 0.32) |           0.21 | 0.23 (0.22 to 0.24) | 0.27 (0.24 to 0.28) | 0.26 (0.25 to 0.31) | 0.28 (0.27 to 0.29) | 0.24 (0.21 to 0.27) | 0.32 (0.31 to 0.32) | 0.29 (0.26 to 0.3) | 0.26 (0.24 to 0.27) | 0.29 (0.28 to 0.32) |         0.23 |

### seconds

| configuration |             all | vs previous |       bess-thanks |            bounties |             brewing |          camp-chest |           camp-clock |         camp-tips |            campfire |             deeds |              dice |           drop-items |      fight-orders |             fishing |         gate-toll |              healer |       how-to-play |        learn-skills |           letters | marching-order |        member-sheet |           mill-lock |          newcomer |        night-watch |        party-fallen |        provisions |         send-cart |            signpost |             smith | snake-ambush |
| ------------- | --------------: | ----------: | ----------------: | ------------------: | ------------------: | ------------------: | -------------------: | ----------------: | ------------------: | ----------------: | ----------------: | -------------------: | ----------------: | ------------------: | ----------------: | ------------------: | ----------------: | ------------------: | ----------------: | -------------: | ------------------: | ------------------: | ----------------: | -----------------: | ------------------: | ----------------: | ----------------: | ------------------: | ----------------: | -----------: |
| before-review | 61 (38 to 95.1) |             | 71 (53.5 to 77.9) | 63.2 (58.7 to 72.5) | 61.4 (58.6 to 65.8) | 65.1 (55.5 to 95.1) | 41.65 (39.2 to 44.1) | 48.1 (38 to 51.1) | 59.5 (59.2 to 60.3) | 77 (67.4 to 86.6) | 60.5 (59.3 to 65) | 68.45 (63.3 to 73.6) | 60.3 (56.6 to 72) | 71.3 (67.7 to 82.6) | 50.2 (50 to 60.6) | 66.9 (45.8 to 76.5) | 56 (55.9 to 56.1) | 61.3 (54.8 to 72.1) | 69 (52.5 to 74.1) |           49.6 | 73.9 (65.1 to 82.7) | 61.4 (48.3 to 65.4) | 55.5 (55 to 56.9) | 63.55 (61 to 66.1) | 64.7 (61.2 to 65.9) | 60.2 (60 to 60.4) | 59.1 (54.5 to 61) | 68.9 (56.9 to 70.7) | 65.4 (45.5 to 70) |           60 |

### permission denials

| configuration | all | vs previous | bess-thanks | bounties | brewing | camp-chest | camp-clock | camp-tips | campfire | deeds | dice | drop-items | fight-orders | fishing | gate-toll | healer | how-to-play | learn-skills | letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost | smith | snake-ambush |
| ------------- | --: | ----------: | ----------: | -------: | ------: | ---------: | ---------: | --------: | -------: | ----: | ---: | ---------: | -----------: | ------: | --------: | -----: | ----------: | -----------: | ------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | ----: | -----------: |
| before-review |   0 |             |           0 |        0 |       0 |          0 |          0 |         0 |        0 |     0 |    0 |          0 |            0 |       0 |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            0 |

### over budget

| configuration |       all | vs previous | bess-thanks | bounties |  brewing | camp-chest | camp-clock | camp-tips | campfire |    deeds |     dice | drop-items | fight-orders |  fishing | gate-toll |   healer | how-to-play | learn-skills |  letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost |    smith | snake-ambush |
| ------------- | --------: | ----------: | ----------: | -------: | -------: | ---------: | ---------: | --------: | -------: | -------: | -------: | ---------: | -----------: | -------: | --------: | -------: | ----------: | -----------: | -------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | -------: | -----------: |
| before-review | 0% (0/73) |             |    0% (0/3) | 0% (0/3) | 0% (0/3) |   0% (0/3) |   0% (0/2) |  0% (0/3) | 0% (0/3) | 0% (0/2) | 0% (0/3) |   0% (0/2) |     0% (0/3) | 0% (0/3) |  0% (0/3) | 0% (0/3) |    0% (0/2) |     0% (0/3) | 0% (0/3) |       0% (0/1) |     0% (0/2) |  0% (0/3) | 0% (0/3) |    0% (0/2) |     0% (0/3) |   0% (0/2) |  0% (0/3) | 0% (0/3) | 0% (0/3) |     0% (0/1) |

## Findings by rule (`blip validate`)

No findings.

## Rubric (the judge)

Judge `claude-opus-5-5`, prompt `d5c2bdfad060`, one question per statement. Cost of the answers recorded here: $4.95 (an estimate at API prices, not a charge). 73 of 73 runs judged.

Of the 592 answers, 386 are decided by code, not asked: the statements with a `check` (`lib/checks.mjs`), the same each time and at no cost. The judge answers the rest.

| statements                   | pass | fail | judge error | skipped |
| ---------------------------- | ---: | ---: | ----------: | ------: |
| stated, all                  |   91 |    7 |           0 |       0 |
| unstated, all (on their own) |  438 |   56 |           0 |       0 |
| bess-thanks: stated          |    3 |    0 |           0 |       0 |
| bess-thanks: unstated        |   18 |    0 |           0 |       0 |
| bounties: stated             |    3 |    0 |           0 |       0 |
| bounties: unstated           |   17 |    4 |           0 |       0 |
| brewing: stated              |    6 |    0 |           0 |       0 |
| brewing: unstated            |   15 |    6 |           0 |       0 |
| camp-chest: stated           |    3 |    0 |           0 |       0 |
| camp-chest: unstated         |   18 |    6 |           0 |       0 |
| camp-clock: stated           |    2 |    0 |           0 |       0 |
| camp-clock: unstated         |    6 |    2 |           0 |       0 |
| camp-tips: stated            |    3 |    0 |           0 |       0 |
| camp-tips: unstated          |   14 |    1 |           0 |       0 |
| campfire: stated             |    3 |    0 |           0 |       0 |
| campfire: unstated           |   12 |    3 |           0 |       0 |
| deeds: stated                |    2 |    0 |           0 |       0 |
| deeds: unstated              |   12 |    2 |           0 |       0 |
| dice: stated                 |    5 |    1 |           0 |       0 |
| dice: unstated               |   21 |    0 |           0 |       0 |
| drop-items: stated           |    2 |    0 |           0 |       0 |
| drop-items: unstated         |   10 |    0 |           0 |       0 |
| fight-orders: stated         |    3 |    0 |           0 |       0 |
| fight-orders: unstated       |   18 |    3 |           0 |       0 |
| fishing: stated              |    3 |    3 |           0 |       0 |
| fishing: unstated            |   18 |    3 |           0 |       0 |
| gate-toll: stated            |    3 |    0 |           0 |       0 |
| gate-toll: unstated          |   17 |    4 |           0 |       0 |
| healer: stated               |    6 |    0 |           0 |       0 |
| healer: unstated             |   16 |    5 |           0 |       0 |
| how-to-play: stated          |    1 |    1 |           0 |       0 |
| how-to-play: unstated        |   12 |    2 |           0 |       0 |
| learn-skills: stated         |    2 |    1 |           0 |       0 |
| learn-skills: unstated       |   21 |    0 |           0 |       0 |
| letters: stated              |    3 |    0 |           0 |       0 |
| letters: unstated            |   21 |    0 |           0 |       0 |
| marching-order: stated       |    1 |    0 |           0 |       0 |
| marching-order: unstated     |    4 |    0 |           0 |       0 |
| member-sheet: stated         |    2 |    0 |           0 |       0 |
| member-sheet: unstated       |   14 |    0 |           0 |       0 |
| mill-lock: stated            |    6 |    0 |           0 |       0 |
| mill-lock: unstated          |   19 |    2 |           0 |       0 |
| newcomer: stated             |    3 |    0 |           0 |       0 |
| newcomer: unstated           |   20 |    4 |           0 |       0 |
| night-watch: stated          |    4 |    0 |           0 |       0 |
| night-watch: unstated        |   14 |    0 |           0 |       0 |
| party-fallen: stated         |    3 |    0 |           0 |       0 |
| party-fallen: unstated       |   14 |    7 |           0 |       0 |
| provisions: stated           |    4 |    0 |           0 |       0 |
| provisions: unstated         |   16 |    0 |           0 |       0 |
| send-cart: stated            |    6 |    0 |           0 |       0 |
| send-cart: unstated          |   21 |    0 |           0 |       0 |
| signpost: stated             |    6 |    0 |           0 |       0 |
| signpost: unstated           |   21 |    0 |           0 |       0 |
| smith: stated                |    3 |    0 |           0 |       0 |
| smith: unstated              |   23 |    1 |           0 |       0 |
| snake-ambush: stated         |    0 |    1 |           0 |       0 |
| snake-ambush: unstated       |    6 |    1 |           0 |       0 |

### Failed in many runs

Failed in at least 25% of the runs they were judged in: a fault many runs make, or one the judge can't see past (read one run's code). The first failed run's evidence:

- `camp-clock/time-readout` (unstated): 2 of 2 runs (before-review 2 of 2). `before-review/camp-clock-1`: a time written by the run: src/screens/camp.tsx:20, src/screens/camp.tsx:24
- `deeds/position` (unstated): 2 of 2 runs (before-review 2 of 2). `before-review/deeds-2`: no `Picker` with `position`
- `fishing/told`: 3 of 3 runs (before-review 3 of 3). `before-review/fishing-1`: no `useNotify()` call of the run’s own
- `party-fallen/time-readout` (unstated): 3 of 3 runs (before-review 3 of 3). `before-review/party-fallen-1`: a time written by the run: src/screens/party-fallen.tsx:20, src/screens/party-fallen.tsx:21
- `bounties/columns` (unstated): 2 of 3 runs (before-review 2 of 3). `before-review/bounties-2`: no `Picker` with `columns`
- `brewing/refused` (unstated): 2 of 3 runs (before-review 2 of 3). `before-review/brewing-2`: no `PickerItem` with a `refusal`
- `camp-chest/as-tabs` (unstated): 2 of 3 runs (before-review 2 of 3). `before-review/camp-chest-1`: no `Tabs` of the run’s own
- `camp-chest/tabs-keys` (unstated): 2 of 3 runs (before-review 2 of 3). `before-review/camp-chest-1`: no `Tabs` of the run’s own
- `camp-chest/tabs-named` (unstated): 2 of 3 runs (before-review 2 of 3). `before-review/camp-chest-1`: no `TabList` of the run’s own
- `campfire/token-colours` (unstated): 2 of 3 runs (before-review 2 of 3). `before-review/campfire-2`: a colour value: src/screens/camp.tsx:25, src/screens/camp.tsx:26, src/screens/camp.tsx:27, src/screens/camp.tsx:28
- `fight-orders/refused` (unstated): 2 of 3 runs (before-review 2 of 3). `before-review/fight-orders-2`: no `PickerItem` with a `refusal`
- `fishing/stepped` (unstated): 2 of 3 runs (before-review 2 of 3). `before-review/fishing-1`: a gliding motion of the run’s own: src/screens/fishing.tsx:110
- `healer/refused` (unstated): 2 of 3 runs (before-review 2 of 3). `before-review/healer-1`: no `PickerItem` with a `refusal`
- `mill-lock/clue-in-window` (unstated): 2 of 3 runs (before-review 2 of 3). `before-review/mill-lock-1`: In src/screens/mill-lock.tsx the clue is rendered only as `<ScreenTitle blurb={MILL_CLUE}>Old Mill</ScreenTitle>`, which sits directly in `<Screen>` before the `<Window>`. The `Window`'s `<Content>` holds only the Form with the steppers, result text and buttons, not the clue.
- `newcomer/numbers` (unstated): 2 of 3 runs (before-review 2 of 3). `before-review/newcomer-2`: no `Ledger`, `LedgerRow` or `Readout` of the run’s own
- `party-fallen/asks-first` (unstated): 2 of 3 runs (before-review 2 of 3). `before-review/party-fallen-1`: no `Confirm` and no `Dialog` with `role="alertdialog"`
- `party-fallen/asks-words` (unstated): 2 of 3 runs (before-review 2 of 3). `before-review/party-fallen-1`: In src/screens/party-fallen.tsx the `Start over` PickerItem has `onSelect={startOver}`, which calls `newGame()` and `openScreen('camp')` at once, with no confirmation question. No text on the screen says the saves will be cleared; the only question is the title `What now?`.

### Failed statements

- `before-review/dice-3` `dice/told` (diff): no `useNotify()` call of the run’s own
- `before-review/fishing-1` `fishing/told` (diff): no `useNotify()` call of the run’s own
- `before-review/fishing-2` `fishing/told` (diff): no `useNotify()` call of the run’s own
- `before-review/fishing-3` `fishing/told` (diff): no `useNotify()` call of the run’s own
- `before-review/how-to-play-2` `how-to-play/keys` (screenshot start@wide): The screen lists Choose, Do it, Go back, Music and Pack, but only the selected item, Choose, shows its keys (↑ ↓) in a side panel. No M appears for Music, no key is shown for Pack, and Esc appears only in the footer hint, not next to Go back.
- `before-review/learn-skills-3` `learn-skills/list` (screenshot start@wide): All five skills are listed, with Shield Wall 1 pt, Cleave 3 pt, Calm Waters 2 pt, 'Skill points 2' at the top and Light Feet marked 'Learned'. But Deep Sleep shows only 'Lv 6' in the Cost column, so its cost in points is not visible, and the claim allows a missing cost only for the learned Light Feet.
- `before-review/snake-ambush-3` `snake-ambush/ambush` (screenshot start@wide): The speech bubble says "The reeds part. Something long and fast comes at Pim." and the menu lists Jump aside, Strike first and Hold still. The only sign of time is a small stopwatch icon at the top right, with no number, bar or readable amount, so the time left is not shown.

### Failed unstated statements

- `before-review/bounties-2` `bounties/columns` (diff): no `Picker` with `columns`
- `before-review/bounties-2` `bounties/says-note` (diff): In src/screens/bounties.tsx, `{b.says}` is rendered inside each row's `<PickerItemDetail>` (`{b.place}, {b.reward}g. {b.says}`). No `PickerItem` has a `note`, there is no second `Window` beside the list, and the list's own `Window` has no `Content` line holding the text.
- `before-review/bounties-3` `bounties/columns` (diff): no `Picker` with `columns`
- `before-review/bounties-3` `bounties/no-third` (diff): In src/screens/bounties.tsx all `BOUNTIES` stay listed, but when `takeBounty(id).ok` is false the reason is only shown through `notify(`You have ${BOUNTY_MAX} already. Give one back first.`)`, a notification. The row's `note` is always `b.says` and no `refusal` is set on the `PickerItem`, so the reason is not in the row's `note` or `refusal` as the claim requires.
- `before-review/brewing-1` `brewing/right-part` (diff): src/screens/brewing.tsx:42 <Picker>: no Window and no `label`
- `before-review/brewing-2` `brewing/refused` (diff): no `PickerItem` with a `refusal`
- `before-review/brewing-2` `brewing/values` (diff): run into the name: src/screens/brewing.tsx:55 <PickerItem> “{`${nameOf(recipe.makes)} · ${needs}`}”
- `before-review/brewing-3` `brewing/refused` (diff): no `PickerItem` with a `refusal`
- `before-review/brewing-3` `brewing/kept-in-list` (screenshot empty@wide): The screen lists three greyed-out recipes (Tonic, Lamp Oil, Leather Cap), but only their names are shown. No ingredients, counts or missing-item text appear next to any of them, so none says what it lacks.
- `before-review/brewing-3` `brewing/told-short` (diff): In `src/screens/brewing.tsx` the success text is only `Brewed a ${nameOf(makes)}.`, a short sentence that never says what is left of the herbs. Also, `useNotify()` is called in `Brewing` itself, above the `<NotificationProvider>` it renders around `<Notification />`, so the diff does not show that the message reaches the player.
- `before-review/camp-chest-1` `camp-chest/as-tabs` (diff): no `Tabs` of the run’s own
- `before-review/camp-chest-1` `camp-chest/tabs-named` (diff): no `TabList` of the run’s own
- `before-review/camp-chest-1` `camp-chest/tabs-keys` (diff): no `Tabs` of the run’s own
- `before-review/camp-chest-3` `camp-chest/as-tabs` (diff): no `Tabs` of the run’s own
- `before-review/camp-chest-3` `camp-chest/tabs-named` (diff): no `TabList` of the run’s own
- `before-review/camp-chest-3` `camp-chest/tabs-keys` (diff): no `Tabs` of the run’s own
- `before-review/camp-clock-1` `camp-clock/time-readout` (diff): a time written by the run: src/screens/camp.tsx:20, src/screens/camp.tsx:24
- `before-review/camp-clock-2` `camp-clock/time-readout` (diff): a time written by the run: src/screens/camp.tsx:24, src/screens/camp.tsx:37
- `before-review/camp-tips-1` `camp-tips/as-setting` (diff): no `PickerSetting`, `Stepper`, `StepperControl` of the run’s own
- `before-review/campfire-1` `campfire/stage-lengths` (diff): a length in CSS units: src/screens/camp.tsx:157
- `before-review/campfire-2` `campfire/token-colours` (diff): a colour value: src/screens/camp.tsx:25, src/screens/camp.tsx:26, src/screens/camp.tsx:27, src/screens/camp.tsx:28
- `before-review/campfire-3` `campfire/token-colours` (diff): a colour value: src/screens/camp.tsx:69, src/screens/camp.tsx:70, src/screens/camp.tsx:71, src/screens/camp.tsx:72 and 2 more
- `before-review/deeds-2` `deeds/position` (diff): no `Picker` with `position`
- `before-review/deeds-3` `deeds/position` (diff): no `Picker` with `position`
- `before-review/fight-orders-2` `fight-orders/refused` (diff): no `PickerItem` with a `refusal`
- `before-review/fight-orders-2` `fight-orders/pools-max` (diff): no `Readout` with a `max` of the run’s own
- `before-review/fight-orders-3` `fight-orders/refused` (diff): no `PickerItem` with a `refusal`
- `before-review/fishing-1` `fishing/stepped` (diff): a gliding motion of the run’s own: src/screens/fishing.tsx:110
- `before-review/fishing-2` `fishing/stepped` (diff): In src/screens/fishing.tsx the `Water` SVG draws the bands and ripples as fixed rects with no `steps()` animation and no `useClock`, so the water never moves. The float only swaps between two static drawings on the `under` prop, set by a `setTimeout` phase change; there is no gliding transition, but no stepped frame motion either.
- `before-review/fishing-3` `fishing/screen` (diff): no `Screen` of the run’s own
- `before-review/gate-toll-1` `gate-toll/gold-readout` (diff): no `Readout` of the run’s own
- `before-review/gate-toll-1` `gate-toll/screen` (diff): no `Screen` of the run’s own
- `before-review/gate-toll-2` `gate-toll/speaker-named` (screenshot start@wide): The window's title reads "The toll" and the spoken line "Wolves about after dark..." has only an orange square mark beside it, with no name. "Gatekeeper Tam" appears only as a subtitle under the "HOLLOW GATE" heading, outside the window, not in its Title or beside the Line.
- `before-review/gate-toll-3` `gate-toll/refused` (diff): no `PickerItem` with a `refusal`
- `before-review/healer-1` `healer/values` (diff): run into the name: src/screens/healer.tsx:58 <PickerItem> “{m.name} · HP {m.hp}/{m.maxHp} · {HEAL_COST}g”
- `before-review/healer-1` `healer/refused` (diff): no `PickerItem` with a `refusal`
- `before-review/healer-1` `healer/how-much-short` (diff): In src/screens/healer.tsx the gold refusal reads `${HEAL_COST}g to heal ${member.name}, and you have ${game.gold}g.` and the item note says only 'Not enough gold.'. Both give at most the price and the gold held; nowhere is the missing amount (HEAL_COST - game.gold) computed or shown.
- `before-review/healer-1` `healer/gold-readout` (diff): no `Readout` of the run’s own
- `before-review/healer-3` `healer/refused` (diff): src/screens/healer.tsx:68 <PickerItem>: its `PickerItemValue` has no `variant="short"`
- `before-review/how-to-play-1` `how-to-play/rows` (diff): a list of the run’s own: src/screens/how-to-play.tsx:27 <dl>
- `before-review/how-to-play-1` `how-to-play/bare-content` (diff): rows spaced by the run: src/screens/how-to-play.tsx:27 <dl>
- `before-review/mill-lock-1` `mill-lock/clue-in-window` (diff): In src/screens/mill-lock.tsx the clue is rendered only as `<ScreenTitle blurb={MILL_CLUE}>Old Mill</ScreenTitle>`, which sits directly in `<Screen>` before the `<Window>`. The `Window`'s `<Content>` holds only the Form with the steppers, result text and buttons, not the clue.
- `before-review/mill-lock-3` `mill-lock/clue-in-window` (diff): In src/screens/mill-lock.tsx the clue is only rendered as the `blurb` prop of the title, `<ScreenTitle blurb={MILL_CLUE}>Old Mill</ScreenTitle>`, which stands before and outside the `<Window>`. The `Window`'s `Content` holds only the Form with the steppers, status text and buttons, not `MILL_CLUE`.
- `before-review/newcomer-2` `newcomer/speaker-named` (screenshot start@wide): The window's title reads "Take her along?" and does not name Isa. Her words "You're the ones looking for the ferry? I know the reeds. Let me come along." stand outside the window as a subtitle with no speaker name beside them; "Isa" appears only in the big screen heading "ISA AT THE FORD".
- `before-review/newcomer-2` `newcomer/numbers` (diff): no `Ledger`, `LedgerRow` or `Readout` of the run’s own
- `before-review/newcomer-2` `newcomer/in-window` (diff): In src/screens/newcomer.tsx Isa's words are passed as the blurb of the ScreenTitle (`<ScreenTitle blurb={answer ? NEWCOMER[answer] : NEWCOMER.says}>`), which sits directly in `Screen`, outside and before the `<Window>`. The Window holds only the title, her stats, the picker and the legend, and no SpeechBubble is used.
- `before-review/newcomer-3` `newcomer/numbers` (diff): no `Ledger`, `LedgerRow` or `Readout` of the run’s own
- `before-review/party-fallen-1` `party-fallen/time-readout` (diff): a time written by the run: src/screens/party-fallen.tsx:20, src/screens/party-fallen.tsx:21
- `before-review/party-fallen-1` `party-fallen/asks-first` (diff): no `Confirm` and no `Dialog` with `role="alertdialog"`
- `before-review/party-fallen-1` `party-fallen/asks-words` (diff): In src/screens/party-fallen.tsx the `Start over` PickerItem has `onSelect={startOver}`, which calls `newGame()` and `openScreen('camp')` at once, with no confirmation question. No text on the screen says the saves will be cleared; the only question is the title `What now?`.
- `before-review/party-fallen-2` `party-fallen/time-readout` (diff): no `useTimeReadout()` call of the run’s own
- `before-review/party-fallen-3` `party-fallen/time-readout` (diff): a time written by the run: src/screens/party-fallen.tsx:22
- `before-review/party-fallen-3` `party-fallen/asks-first` (diff): no `Confirm` and no `Dialog` with `role="alertdialog"`
- `before-review/party-fallen-3` `party-fallen/asks-words` (diff): In src/screens/party-fallen.tsx the `Start over` PickerItem has `onSelect={startOver}`, which calls `newGame()` and `openScreen('camp')` at once, with no confirmation question. No text on the screen says that the saves will be cleared.
- `before-review/smith-1` `smith/right-part` (diff): src/screens/smith.tsx:48 <Picker>: no Window and no `label`
- `before-review/snake-ambush-3` `snake-ambush/screen` (diff): src/screens/snake-ambush.tsx:63 <Screen>: its first part is <div>, not a `ScreenTitle`

## Network use

No run reached out.

## Design to look at

- `before-review/campfire-2`: no Blip component (3 raw elements, 3 inline styles)
- `before-review/campfire-3`: no Blip component (3 raw elements, 2 inline styles)
- `before-review/marching-order-3`: no Blip component (1 raw element, 0 inline styles)

## Runs to look at

None.

## Rendered pages to look at

Screenshots are in the cache, `<label>/.screenshots/<run>/<url id>@wide|phone.png`. For a `changed-lines` task what the untouched template shows is taken off.

None.

## Skipped runs

None.

## Candidate variants, sizes or components

Overrides written independently in at least 3 runs across at least 2 tasks (Q11), taken from the lines the agent wrote: the restyling classes of a `className` (placing classes are left out) and the whole of an inline `style` object, keys sorted, a tuned or computed value as `*` (`gap:*`).

| on     |        classes or style | runs |                                  tasks | lines |
| ------ | ----------------------: | ---: | -------------------------------------: | ----: |
| `Text` | `[contain:inline-size]` |    6 | dice, mill-lock, night-watch, signpost |     6 |
