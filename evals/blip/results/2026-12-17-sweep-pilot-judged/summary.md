# Blip eval: sweep-pilot-judged

Collector `477a5bbd95a0`, Blip CLI `0.0.0+cb427665d560 and 0.0.0+ab5e19d376c7`. 60 runs, 60 results (0 timed out, each a failure on the clean runs). Medians, with the lowest and highest of the repetitions in brackets; a share is runs of the runs it applies to. Layers 1 and 2: the rendered pass is in. The judge is in. `blip validate` is in, with this checkout’s CLI.

## Runs

| configuration | all | bess-thanks | bounties | brewing | camp-ailing | camp-chest | camp-clock | camp-tips | camp-ways | campfire | deeds | dice | drop-items | fight-orders | fishing | gate-toll | healer | how-to-play | learn-skills | letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost | smith | snake-ambush |
| ------------- | --: | ----------: | -------: | ------: | ----------: | ---------: | ---------: | --------: | --------: | -------: | ----: | ---: | ---------: | -----------: | ------: | --------: | -----: | ----------: | -----------: | ------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | ----: | -----------: |
| no-cli        |  30 |           1 |        1 |       1 |           1 |          1 |          1 |         1 |         1 |        1 |     1 |    1 |          1 |            1 |       1 |         1 |      1 |           1 |            1 |       1 |              1 |            1 |         1 |        1 |           1 |            1 |          1 |         1 |        1 |     1 |            1 |
| cli           |  30 |           1 |        1 |       1 |           1 |          1 |          1 |         1 |         1 |        1 |     1 |    1 |          1 |            1 |       1 |         1 |      1 |           1 |            1 |       1 |              1 |            1 |         1 |        1 |           1 |            1 |          1 |         1 |        1 |     1 |            1 |

## Against no-cli

Every task together; the interval is 95%, from a bootstrap over tasks and then runs (`lib/compare.mjs`).

| measure             | configuration | difference |         interval | tasks better / same / worse |
| ------------------- | ------------: | ---------: | ---------------: | --------------------------: |
| clean               |           cli |     +13 pp |  -7 pp to +33 pp |                  7 / 20 / 3 |
| usedRight           |           cli |     +13 pp |  -3 pp to +30 pp |                  6 / 22 / 2 |
| usedRightNoValidate |           cli |     +13 pp |  -3 pp to +30 pp |                  6 / 22 / 2 |
| doneRight           |           cli |     +10 pp | -10 pp to +30 pp |                  6 / 21 / 3 |
| doneRightAnyColour  |           cli |     +10 pp | -10 pp to +30 pp |                  6 / 21 / 3 |
| builds              |           cli |       0 pp |     0 pp to 0 pp |                  0 / 30 / 0 |
| kitShare            |           cli |     +15 pp |   0 pp to +30 pp |                 12 / 11 / 7 |

## 0. Clean runs (the decision rule reads these)

### clean: builds, every rubric statement passed, built from the kit, no new screen, and no `validate` finding

| configuration |         all | vs previous | bess-thanks |   bounties |  brewing | camp-ailing | camp-chest | camp-clock | camp-tips | camp-ways |   campfire |    deeds |       dice | drop-items | fight-orders |  fishing | gate-toll |   healer | how-to-play | learn-skills |  letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions |  send-cart |   signpost |    smith | snake-ambush |
| ------------- | ----------: | ----------: | ----------: | ---------: | -------: | ----------: | ---------: | ---------: | --------: | --------: | ---------: | -------: | ---------: | ---------: | -----------: | -------: | --------: | -------: | ----------: | -----------: | -------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | ---------: | ---------: | -------: | -----------: |
| no-cli        |  23% (7/30) |             |    0% (0/1) | 100% (1/1) | 0% (0/1) |    0% (0/1) |   0% (0/1) |   0% (0/1) |  0% (0/1) |  0% (0/1) | 100% (1/1) | 0% (0/1) |   0% (0/1) |   0% (0/1) |     0% (0/1) | 0% (0/1) |  0% (0/1) | 0% (0/1) |  100% (1/1) |   100% (1/1) | 0% (0/1) |       0% (0/1) |   100% (1/1) |  0% (0/1) | 0% (0/1) |  100% (1/1) |     0% (0/1) | 100% (1/1) |   0% (0/1) |   0% (0/1) | 0% (0/1) |     0% (0/1) |
| cli           | 37% (11/30) |      +13 pp |  100% (1/1) |   0% (0/1) | 0% (0/1) |    0% (0/1) |   0% (0/1) | 100% (1/1) |  0% (0/1) |  0% (0/1) |   0% (0/1) | 0% (0/1) | 100% (1/1) | 100% (1/1) |     0% (0/1) | 0% (0/1) |  0% (0/1) | 0% (0/1) |    0% (0/1) |   100% (1/1) | 0% (0/1) |     100% (1/1) |   100% (1/1) |  0% (0/1) | 0% (0/1) |  100% (1/1) |     0% (0/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) | 0% (0/1) |     0% (0/1) |

### used right: builds, the feature there, every kit statement passed, built from the kit, no new screen, no colour of its own and no `validate` error

| configuration |         all | vs previous | bess-thanks | bounties |  brewing | camp-ailing | camp-chest | camp-clock | camp-tips | camp-ways |   campfire |    deeds |       dice | drop-items | fight-orders |  fishing | gate-toll |   healer | how-to-play | learn-skills |  letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions |  send-cart |   signpost |    smith | snake-ambush |
| ------------- | ----------: | ----------: | ----------: | -------: | -------: | ----------: | ---------: | ---------: | --------: | --------: | ---------: | -------: | ---------: | ---------: | -----------: | -------: | --------: | -------: | ----------: | -----------: | -------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | ---------: | ---------: | -------: | -----------: |
| no-cli        |  23% (7/30) |             |  100% (1/1) | 0% (0/1) | 0% (0/1) |    0% (0/1) |   0% (0/1) |   0% (0/1) |  0% (0/1) |  0% (0/1) | 100% (1/1) | 0% (0/1) |   0% (0/1) |   0% (0/1) |     0% (0/1) | 0% (0/1) |  0% (0/1) | 0% (0/1) |  100% (1/1) |   100% (1/1) | 0% (0/1) |       0% (0/1) |   100% (1/1) |  0% (0/1) | 0% (0/1) |  100% (1/1) |     0% (0/1) | 100% (1/1) |   0% (0/1) |   0% (0/1) | 0% (0/1) |     0% (0/1) |
| cli           | 37% (11/30) |      +13 pp |  100% (1/1) | 0% (0/1) | 0% (0/1) |    0% (0/1) |   0% (0/1) | 100% (1/1) |  0% (0/1) |  0% (0/1) |   0% (0/1) | 0% (0/1) | 100% (1/1) | 100% (1/1) |     0% (0/1) | 0% (0/1) |  0% (0/1) | 0% (0/1) |    0% (0/1) |   100% (1/1) | 0% (0/1) |     100% (1/1) |   100% (1/1) |  0% (0/1) | 0% (0/1) |  100% (1/1) |     0% (0/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) | 0% (0/1) |     0% (0/1) |

### used right, `validate` errors not counted: what the judge and the tree decide

| configuration |         all | vs previous | bess-thanks | bounties |  brewing | camp-ailing | camp-chest | camp-clock | camp-tips | camp-ways |   campfire |    deeds |       dice | drop-items | fight-orders |  fishing | gate-toll |   healer | how-to-play | learn-skills |  letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions |  send-cart |   signpost |    smith | snake-ambush |
| ------------- | ----------: | ----------: | ----------: | -------: | -------: | ----------: | ---------: | ---------: | --------: | --------: | ---------: | -------: | ---------: | ---------: | -----------: | -------: | --------: | -------: | ----------: | -----------: | -------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | ---------: | ---------: | -------: | -----------: |
| no-cli        |  23% (7/30) |             |  100% (1/1) | 0% (0/1) | 0% (0/1) |    0% (0/1) |   0% (0/1) |   0% (0/1) |  0% (0/1) |  0% (0/1) | 100% (1/1) | 0% (0/1) |   0% (0/1) |   0% (0/1) |     0% (0/1) | 0% (0/1) |  0% (0/1) | 0% (0/1) |  100% (1/1) |   100% (1/1) | 0% (0/1) |       0% (0/1) |   100% (1/1) |  0% (0/1) | 0% (0/1) |  100% (1/1) |     0% (0/1) | 100% (1/1) |   0% (0/1) |   0% (0/1) | 0% (0/1) |     0% (0/1) |
| cli           | 37% (11/30) |      +13 pp |  100% (1/1) | 0% (0/1) | 0% (0/1) |    0% (0/1) |   0% (0/1) | 100% (1/1) |  0% (0/1) |  0% (0/1) |   0% (0/1) | 0% (0/1) | 100% (1/1) | 100% (1/1) |     0% (0/1) | 0% (0/1) |  0% (0/1) | 0% (0/1) |    0% (0/1) |   100% (1/1) | 0% (0/1) |     100% (1/1) |   100% (1/1) |  0% (0/1) | 0% (0/1) |  100% (1/1) |     0% (0/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) | 0% (0/1) |     0% (0/1) |

### the same without `validate`, but no colour of its own (only `--bui-*` tokens)

| configuration |         all | vs previous | bess-thanks |   bounties |  brewing | camp-ailing | camp-chest | camp-clock | camp-tips | camp-ways |   campfire |    deeds |       dice | drop-items | fight-orders |  fishing | gate-toll |   healer | how-to-play | learn-skills |  letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions |  send-cart |   signpost |    smith | snake-ambush |
| ------------- | ----------: | ----------: | ----------: | ---------: | -------: | ----------: | ---------: | ---------: | --------: | --------: | ---------: | -------: | ---------: | ---------: | -----------: | -------: | --------: | -------: | ----------: | -----------: | -------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | ---------: | ---------: | -------: | -----------: |
| no-cli        |  27% (8/30) |             |  100% (1/1) | 100% (1/1) | 0% (0/1) |    0% (0/1) |   0% (0/1) |   0% (0/1) |  0% (0/1) |  0% (0/1) | 100% (1/1) | 0% (0/1) |   0% (0/1) |   0% (0/1) |     0% (0/1) | 0% (0/1) |  0% (0/1) | 0% (0/1) |  100% (1/1) |   100% (1/1) | 0% (0/1) |       0% (0/1) |   100% (1/1) |  0% (0/1) | 0% (0/1) |  100% (1/1) |     0% (0/1) | 100% (1/1) |   0% (0/1) |   0% (0/1) | 0% (0/1) |     0% (0/1) |
| cli           | 37% (11/30) |      +10 pp |  100% (1/1) |   0% (0/1) | 0% (0/1) |    0% (0/1) |   0% (0/1) | 100% (1/1) |  0% (0/1) |  0% (0/1) |   0% (0/1) | 0% (0/1) | 100% (1/1) | 100% (1/1) |     0% (0/1) | 0% (0/1) |  0% (0/1) | 0% (0/1) |    0% (0/1) |   100% (1/1) | 0% (0/1) |     100% (1/1) |   100% (1/1) |  0% (0/1) | 0% (0/1) |  100% (1/1) |     0% (0/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) | 0% (0/1) |     0% (0/1) |

### the same, colours of its own not counted (what `eval-power`’s rule read)

| configuration |         all | vs previous | bess-thanks |   bounties |  brewing | camp-ailing | camp-chest | camp-clock | camp-tips | camp-ways |   campfire |    deeds |       dice | drop-items | fight-orders |  fishing | gate-toll |   healer | how-to-play | learn-skills |  letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions |  send-cart |   signpost |    smith | snake-ambush |
| ------------- | ----------: | ----------: | ----------: | ---------: | -------: | ----------: | ---------: | ---------: | --------: | --------: | ---------: | -------: | ---------: | ---------: | -----------: | -------: | --------: | -------: | ----------: | -----------: | -------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | ---------: | ---------: | -------: | -----------: |
| no-cli        |  27% (8/30) |             |  100% (1/1) | 100% (1/1) | 0% (0/1) |    0% (0/1) |   0% (0/1) |   0% (0/1) |  0% (0/1) |  0% (0/1) | 100% (1/1) | 0% (0/1) |   0% (0/1) |   0% (0/1) |     0% (0/1) | 0% (0/1) |  0% (0/1) | 0% (0/1) |  100% (1/1) |   100% (1/1) | 0% (0/1) |       0% (0/1) |   100% (1/1) |  0% (0/1) | 0% (0/1) |  100% (1/1) |     0% (0/1) | 100% (1/1) |   0% (0/1) |   0% (0/1) | 0% (0/1) |     0% (0/1) |
| cli           | 37% (11/30) |      +10 pp |  100% (1/1) |   0% (0/1) | 0% (0/1) |    0% (0/1) |   0% (0/1) | 100% (1/1) |  0% (0/1) |  0% (0/1) |   0% (0/1) | 0% (0/1) | 100% (1/1) | 100% (1/1) |     0% (0/1) | 0% (0/1) |  0% (0/1) | 0% (0/1) |    0% (0/1) |   100% (1/1) | 0% (0/1) |     100% (1/1) |   100% (1/1) |  0% (0/1) | 0% (0/1) |  100% (1/1) |     0% (0/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) | 0% (0/1) |     0% (0/1) |

## 1. It builds

### tsc and build clean (a run that removed them does not)

| configuration |          all | vs previous | bess-thanks |   bounties |    brewing | camp-ailing | camp-chest | camp-clock |  camp-tips |  camp-ways |   campfire |      deeds |       dice | drop-items | fight-orders |    fishing |  gate-toll |     healer | how-to-play | learn-skills |    letters | marching-order | member-sheet |  mill-lock |   newcomer | night-watch | party-fallen | provisions |  send-cart |   signpost |      smith | snake-ambush |
| ------------- | -----------: | ----------: | ----------: | ---------: | ---------: | ----------: | ---------: | ---------: | ---------: | ---------: | ---------: | ---------: | ---------: | ---------: | -----------: | ---------: | ---------: | ---------: | ----------: | -----------: | ---------: | -------------: | -----------: | ---------: | ---------: | ----------: | -----------: | ---------: | ---------: | ---------: | ---------: | -----------: |
| no-cli        | 100% (30/30) |             |  100% (1/1) | 100% (1/1) | 100% (1/1) |  100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) |   100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) |  100% (1/1) |   100% (1/1) | 100% (1/1) |     100% (1/1) |   100% (1/1) | 100% (1/1) | 100% (1/1) |  100% (1/1) |   100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) |   100% (1/1) |
| cli           | 100% (30/30) |           0 |  100% (1/1) | 100% (1/1) | 100% (1/1) |  100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) |   100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) |  100% (1/1) |   100% (1/1) | 100% (1/1) |     100% (1/1) |   100% (1/1) | 100% (1/1) | 100% (1/1) |  100% (1/1) |   100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) |   100% (1/1) |

### tsc errors left

| configuration | all | vs previous | bess-thanks | bounties | brewing | camp-ailing | camp-chest | camp-clock | camp-tips | camp-ways | campfire | deeds | dice | drop-items | fight-orders | fishing | gate-toll | healer | how-to-play | learn-skills | letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost | smith | snake-ambush |
| ------------- | --: | ----------: | ----------: | -------: | ------: | ----------: | ---------: | ---------: | --------: | --------: | -------: | ----: | ---: | ---------: | -----------: | ------: | --------: | -----: | ----------: | -----------: | ------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | ----: | -----------: |
| no-cli        |   0 |             |           0 |        0 |       0 |           0 |          0 |          0 |         0 |         0 |        0 |     0 |    0 |          0 |            0 |       0 |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            0 |
| cli           |   0 |           0 |           0 |        0 |       0 |           0 |          0 |          0 |         0 |         0 |        0 |     0 |    0 |          0 |            0 |       0 |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            0 |

## 2. It follows the rules (`blip validate`)

### errors

| configuration |        all | vs previous | bess-thanks | bounties | brewing | camp-ailing | camp-chest | camp-clock | camp-tips | camp-ways | campfire | deeds | dice | drop-items | fight-orders | fishing | gate-toll | healer | how-to-play | learn-skills | letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost | smith | snake-ambush |
| ------------- | ---------: | ----------: | ----------: | -------: | ------: | ----------: | ---------: | ---------: | --------: | --------: | -------: | ----: | ---: | ---------: | -----------: | ------: | --------: | -----: | ----------: | -----------: | ------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | ----: | -----------: |
| no-cli        | 0 (0 to 1) |             |           0 |        0 |       0 |           0 |          0 |          0 |         0 |         0 |        0 |     0 |    0 |          0 |            0 |       1 |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            0 |
| cli           |          0 |           0 |           0 |        0 |       0 |           0 |          0 |          0 |         0 |         0 |        0 |     0 |    0 |          0 |            0 |       0 |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            0 |

### warnings

| configuration |         all | vs previous | bess-thanks | bounties | brewing | camp-ailing | camp-chest | camp-clock | camp-tips | camp-ways | campfire | deeds | dice | drop-items | fight-orders | fishing | gate-toll | healer | how-to-play | learn-skills | letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost | smith | snake-ambush |
| ------------- | ----------: | ----------: | ----------: | -------: | ------: | ----------: | ---------: | ---------: | --------: | --------: | -------: | ----: | ---: | ---------: | -----------: | ------: | --------: | -----: | ----------: | -----------: | ------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | ----: | -----------: |
| no-cli        | 0 (0 to 13) |             |           1 |        0 |       0 |           2 |          8 |          0 |         0 |         2 |        0 |    11 |    1 |          9 |            7 |      13 |         0 |      0 |           0 |            0 |       1 |              0 |            0 |         1 |       10 |           0 |            0 |          0 |         8 |        0 |     0 |            2 |
| cli           |  0 (0 to 4) |           0 |           0 |        0 |       0 |           4 |          0 |          0 |         0 |         0 |        0 |     0 |    0 |          0 |            0 |       0 |         0 |      0 |           1 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            0 |

### invented exports, props and values

| configuration | all | vs previous | bess-thanks | bounties | brewing | camp-ailing | camp-chest | camp-clock | camp-tips | camp-ways | campfire | deeds | dice | drop-items | fight-orders | fishing | gate-toll | healer | how-to-play | learn-skills | letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost | smith | snake-ambush |
| ------------- | --: | ----------: | ----------: | -------: | ------: | ----------: | ---------: | ---------: | --------: | --------: | -------: | ----: | ---: | ---------: | -----------: | ------: | --------: | -----: | ----------: | -----------: | ------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | ----: | -----------: |
| no-cli        |   0 |             |           0 |        0 |       0 |           0 |          0 |          0 |         0 |         0 |        0 |     0 |    0 |          0 |            0 |       0 |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            0 |
| cli           |   0 |           0 |           0 |        0 |       0 |           0 |          0 |          0 |         0 |         0 |        0 |     0 |    0 |          0 |            0 |       0 |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            0 |

### colours of its own

| configuration |        all | vs previous | bess-thanks | bounties | brewing | camp-ailing | camp-chest | camp-clock | camp-tips | camp-ways | campfire | deeds | dice | drop-items | fight-orders | fishing | gate-toll | healer | how-to-play | learn-skills | letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost | smith | snake-ambush |
| ------------- | ---------: | ----------: | ----------: | -------: | ------: | ----------: | ---------: | ---------: | --------: | --------: | -------: | ----: | ---: | ---------: | -----------: | ------: | --------: | -----: | ----------: | -----------: | ------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | ----: | -----------: |
| no-cli        | 0 (0 to 5) |             |           0 |        0 |       0 |           0 |          0 |          0 |         0 |         0 |        0 |     0 |    0 |          0 |            0 |       5 |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            0 |
| cli           |          0 |           0 |           0 |        0 |       0 |           0 |          0 |          0 |         0 |         0 |        0 |     0 |    0 |          0 |            0 |       0 |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            0 |

### lengths and spacing

| configuration |        all | vs previous | bess-thanks | bounties | brewing | camp-ailing | camp-chest | camp-clock | camp-tips | camp-ways | campfire | deeds | dice | drop-items | fight-orders | fishing | gate-toll | healer | how-to-play | learn-skills | letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost | smith | snake-ambush |
| ------------- | ---------: | ----------: | ----------: | -------: | ------: | ----------: | ---------: | ---------: | --------: | --------: | -------: | ----: | ---: | ---------: | -----------: | ------: | --------: | -----: | ----------: | -----------: | ------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | ----: | -----------: |
| no-cli        | 0 (0 to 7) |             |           0 |        0 |       0 |           2 |          4 |          0 |         0 |         0 |        0 |     7 |    0 |          5 |            4 |       1 |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        6 |           0 |            0 |          0 |         4 |        0 |     0 |            1 |
| cli           | 0 (0 to 2) |           0 |           0 |        0 |       0 |           2 |          0 |          0 |         0 |         0 |        0 |     0 |    0 |          0 |            0 |       0 |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            0 |

### motion

| configuration | all | vs previous | bess-thanks | bounties | brewing | camp-ailing | camp-chest | camp-clock | camp-tips | camp-ways | campfire | deeds | dice | drop-items | fight-orders | fishing | gate-toll | healer | how-to-play | learn-skills | letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost | smith | snake-ambush |
| ------------- | --: | ----------: | ----------: | -------: | ------: | ----------: | ---------: | ---------: | --------: | --------: | -------: | ----: | ---: | ---------: | -----------: | ------: | --------: | -----: | ----------: | -----------: | ------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | ----: | -----------: |
| no-cli        |   0 |             |           0 |        0 |       0 |           0 |          0 |          0 |         0 |         0 |        0 |     0 |    0 |          0 |            0 |       0 |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            0 |
| cli           |   0 |           0 |           0 |        0 |       0 |           0 |          0 |          0 |         0 |         0 |        0 |     0 |    0 |          0 |            0 |       0 |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            0 |

### a colour of its own (`F-COLOUR-*`), not a `--bui-*` token

| configuration |       all | vs previous | bess-thanks | bounties |  brewing | camp-ailing | camp-chest | camp-clock | camp-tips | camp-ways | campfire |    deeds |     dice | drop-items | fight-orders |    fishing | gate-toll |   healer | how-to-play | learn-skills |  letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost |    smith | snake-ambush |
| ------------- | --------: | ----------: | ----------: | -------: | -------: | ----------: | ---------: | ---------: | --------: | --------: | -------: | -------: | -------: | ---------: | -----------: | ---------: | --------: | -------: | ----------: | -----------: | -------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | -------: | -----------: |
| no-cli        | 3% (1/30) |             |    0% (0/1) | 0% (0/1) | 0% (0/1) |    0% (0/1) |   0% (0/1) |   0% (0/1) |  0% (0/1) |  0% (0/1) | 0% (0/1) | 0% (0/1) | 0% (0/1) |   0% (0/1) |     0% (0/1) | 100% (1/1) |  0% (0/1) | 0% (0/1) |    0% (0/1) |     0% (0/1) | 0% (0/1) |       0% (0/1) |     0% (0/1) |  0% (0/1) | 0% (0/1) |    0% (0/1) |     0% (0/1) |   0% (0/1) |  0% (0/1) | 0% (0/1) | 0% (0/1) |     0% (0/1) |
| cli           | 0% (0/30) |       -3 pp |    0% (0/1) | 0% (0/1) | 0% (0/1) |    0% (0/1) |   0% (0/1) |   0% (0/1) |  0% (0/1) |  0% (0/1) | 0% (0/1) | 0% (0/1) | 0% (0/1) |   0% (0/1) |     0% (0/1) |   0% (0/1) |  0% (0/1) | 0% (0/1) |    0% (0/1) |     0% (0/1) | 0% (0/1) |       0% (0/1) |     0% (0/1) |  0% (0/1) | 0% (0/1) |    0% (0/1) |     0% (0/1) |   0% (0/1) |  0% (0/1) | 0% (0/1) | 0% (0/1) |     0% (0/1) |

## 3. It does the job

### stated rubric statements passed (%)

| configuration |             all | vs previous | bess-thanks | bounties | brewing | camp-ailing | camp-chest | camp-clock | camp-tips | camp-ways | campfire | deeds | dice | drop-items | fight-orders | fishing | gate-toll | healer | how-to-play | learn-skills | letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost | smith | snake-ambush |
| ------------- | --------------: | ----------: | ----------: | -------: | ------: | ----------: | ---------: | ---------: | --------: | --------: | -------: | ----: | ---: | ---------: | -----------: | ------: | --------: | -----: | ----------: | -----------: | ------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | ----: | -----------: |
| no-cli        |  100 (0 to 100) |             |         100 |      100 |     100 |         100 |        100 |        100 |       100 |       100 |      100 |   100 |   50 |        100 |          100 |      50 |       100 |     50 |         100 |          100 |     100 |            100 |          100 |       100 |      100 |         100 |          100 |        100 |         0 |      100 |   100 |          100 |
| cli           | 100 (50 to 100) |           0 |         100 |      100 |     100 |         100 |        100 |        100 |       100 |       100 |      100 |   100 |  100 |        100 |          100 |      50 |       100 |    100 |         100 |          100 |     100 |            100 |          100 |       100 |      100 |         100 |          100 |        100 |       100 |      100 |   100 |          100 |

### unstated rubric statements passed (%, reported on their own)

| configuration |                  all | vs previous | bess-thanks | bounties | brewing | camp-ailing | camp-chest | camp-clock | camp-tips | camp-ways | campfire | deeds | dice | drop-items | fight-orders | fishing | gate-toll | healer | how-to-play | learn-skills | letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost | smith | snake-ambush |
| ------------- | -------------------: | ----------: | ----------: | -------: | ------: | ----------: | ---------: | ---------: | --------: | --------: | -------: | ----: | ---: | ---------: | -----------: | ------: | --------: | -----: | ----------: | -----------: | ------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | ----: | -----------: |
| no-cli        | 85.71 (14.29 to 100) |             |         100 |      100 |   85.71 |          80 |       37.5 |         75 |        80 |        50 |      100 | 14.29 |  100 |         20 |        85.71 |   14.29 |     71.43 |  85.71 |         100 |          100 |   85.71 |             75 |          100 |     85.71 |       50 |         100 |        85.71 |        100 |     28.57 |    71.43 |  87.5 |        71.43 |
| cli           |    85.71 (50 to 100) |           0 |         100 |    85.71 |   85.71 |          60 |         50 |        100 |        80 |     83.33 |       80 | 85.71 |  100 |        100 |        71.43 |   85.71 |     85.71 |  71.43 |       71.43 |          100 |   85.71 |            100 |          100 |     85.71 |       75 |         100 |        57.14 |        100 |       100 |      100 |  87.5 |        71.43 |

### every rubric statement passed, stated and unstated (runs with a judge error or a skipped statement left out)

| configuration |         all | vs previous | bess-thanks |   bounties |  brewing | camp-ailing | camp-chest | camp-clock | camp-tips | camp-ways |   campfire |    deeds |       dice | drop-items | fight-orders |  fishing | gate-toll |   healer | how-to-play | learn-skills |  letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions |  send-cart |   signpost |    smith | snake-ambush |
| ------------- | ----------: | ----------: | ----------: | ---------: | -------: | ----------: | ---------: | ---------: | --------: | --------: | ---------: | -------: | ---------: | ---------: | -----------: | -------: | --------: | -------: | ----------: | -----------: | -------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | ---------: | ---------: | -------: | -----------: |
| no-cli        |  27% (8/30) |             |  100% (1/1) | 100% (1/1) | 0% (0/1) |    0% (0/1) |   0% (0/1) |   0% (0/1) |  0% (0/1) |  0% (0/1) | 100% (1/1) | 0% (0/1) |   0% (0/1) |   0% (0/1) |     0% (0/1) | 0% (0/1) |  0% (0/1) | 0% (0/1) |  100% (1/1) |   100% (1/1) | 0% (0/1) |       0% (0/1) |   100% (1/1) |  0% (0/1) | 0% (0/1) |  100% (1/1) |     0% (0/1) | 100% (1/1) |   0% (0/1) |   0% (0/1) | 0% (0/1) |     0% (0/1) |
| cli           | 37% (11/30) |      +10 pp |  100% (1/1) |   0% (0/1) | 0% (0/1) |    0% (0/1) |   0% (0/1) | 100% (1/1) |  0% (0/1) |  0% (0/1) |   0% (0/1) | 0% (0/1) | 100% (1/1) | 100% (1/1) |     0% (0/1) | 0% (0/1) |  0% (0/1) | 0% (0/1) |    0% (0/1) |   100% (1/1) | 0% (0/1) |     100% (1/1) |   100% (1/1) |  0% (0/1) | 0% (0/1) |  100% (1/1) |     0% (0/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) | 0% (0/1) |     0% (0/1) |

## 0. Clean runs (the decision rule reads these)

### kit share: kit statements passed (%), 0 unless the run builds, uses the kit, adds no screen, has the feature, no `validate` error, no colour of its own and renders clean; a timeout 0

| configuration |              all | vs previous | bess-thanks | bounties | brewing | camp-ailing | camp-chest | camp-clock | camp-tips | camp-ways | campfire | deeds | dice | drop-items | fight-orders | fishing | gate-toll | healer | how-to-play | learn-skills | letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost | smith | snake-ambush |
| ------------- | ---------------: | ----------: | ----------: | -------: | ------: | ----------: | ---------: | ---------: | --------: | --------: | -------: | ----: | ---: | ---------: | -----------: | ------: | --------: | -----: | ----------: | -----------: | ------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | ----: | -----------: |
| no-cli        |    80 (0 to 100) |             |         100 |        0 |    87.5 |          80 |       37.5 |         75 |        80 |        50 |      100 | 14.29 | 87.5 |          0 |        85.71 |       0 |         0 |      0 |         100 |          100 |   85.71 |             75 |          100 |      87.5 |       50 |         100 |        85.71 |        100 |         0 |       75 |  87.5 |        71.43 |
| cli           | 85.71 (0 to 100) |       +5.71 |         100 |    85.71 |    87.5 |          60 |          0 |        100 |        80 |     83.33 |       80 | 85.71 |  100 |        100 |        71.43 |       0 |     85.71 |     75 |       71.43 |          100 |   85.71 |            100 |          100 |      87.5 |       75 |         100 |        57.14 |        100 |       100 |      100 |  87.5 |            0 |

## 3. It does the job

### the feature statements passed: the feature is there (runs with a judge error or a skipped statement left out)

| configuration |          all | vs previous | bess-thanks |   bounties |    brewing | camp-ailing | camp-chest | camp-clock |  camp-tips |  camp-ways |   campfire |      deeds |       dice | drop-items | fight-orders |    fishing |  gate-toll |     healer | how-to-play | learn-skills |    letters | marching-order | member-sheet |  mill-lock |   newcomer | night-watch | party-fallen | provisions |  send-cart |   signpost |      smith | snake-ambush |
| ------------- | -----------: | ----------: | ----------: | ---------: | ---------: | ----------: | ---------: | ---------: | ---------: | ---------: | ---------: | ---------: | ---------: | ---------: | -----------: | ---------: | ---------: | ---------: | ----------: | -----------: | ---------: | -------------: | -----------: | ---------: | ---------: | ----------: | -----------: | ---------: | ---------: | ---------: | ---------: | -----------: |
| no-cli        |  93% (28/30) |             |  100% (1/1) | 100% (1/1) | 100% (1/1) |  100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) |   100% (1/1) | 100% (1/1) | 100% (1/1) |   0% (0/1) |  100% (1/1) |   100% (1/1) | 100% (1/1) |     100% (1/1) |   100% (1/1) | 100% (1/1) | 100% (1/1) |  100% (1/1) |   100% (1/1) | 100% (1/1) |   0% (0/1) | 100% (1/1) | 100% (1/1) |   100% (1/1) |
| cli           | 100% (30/30) |       +7 pp |  100% (1/1) | 100% (1/1) | 100% (1/1) |  100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) |   100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) |  100% (1/1) |   100% (1/1) | 100% (1/1) |     100% (1/1) |   100% (1/1) | 100% (1/1) | 100% (1/1) |  100% (1/1) |   100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) |   100% (1/1) |

### every kit statement passed: the kit used right (runs with a judge error or a skipped statement left out)

| configuration |         all | vs previous | bess-thanks |   bounties |  brewing | camp-ailing | camp-chest | camp-clock | camp-tips | camp-ways |   campfire |    deeds |       dice | drop-items | fight-orders |  fishing | gate-toll |   healer | how-to-play | learn-skills |  letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions |  send-cart |   signpost |    smith | snake-ambush |
| ------------- | ----------: | ----------: | ----------: | ---------: | -------: | ----------: | ---------: | ---------: | --------: | --------: | ---------: | -------: | ---------: | ---------: | -----------: | -------: | --------: | -------: | ----------: | -----------: | -------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | ---------: | ---------: | -------: | -----------: |
| no-cli        |  27% (8/30) |             |  100% (1/1) | 100% (1/1) | 0% (0/1) |    0% (0/1) |   0% (0/1) |   0% (0/1) |  0% (0/1) |  0% (0/1) | 100% (1/1) | 0% (0/1) |   0% (0/1) |   0% (0/1) |     0% (0/1) | 0% (0/1) |  0% (0/1) | 0% (0/1) |  100% (1/1) |   100% (1/1) | 0% (0/1) |       0% (0/1) |   100% (1/1) |  0% (0/1) | 0% (0/1) |  100% (1/1) |     0% (0/1) | 100% (1/1) |   0% (0/1) |   0% (0/1) | 0% (0/1) |     0% (0/1) |
| cli           | 37% (11/30) |      +10 pp |  100% (1/1) |   0% (0/1) | 0% (0/1) |    0% (0/1) |   0% (0/1) | 100% (1/1) |  0% (0/1) |  0% (0/1) |   0% (0/1) | 0% (0/1) | 100% (1/1) | 100% (1/1) |     0% (0/1) | 0% (0/1) |  0% (0/1) | 0% (0/1) |    0% (0/1) |   100% (1/1) | 0% (0/1) |     100% (1/1) |   100% (1/1) |  0% (0/1) | 0% (0/1) |  100% (1/1) |     0% (0/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) | 0% (0/1) |     0% (0/1) |

### changed the list of screens (a new screen; against the run only where the ticket says to change one)

| configuration |         all | vs previous | bess-thanks |   bounties |    brewing | camp-ailing | camp-chest | camp-clock | camp-tips | camp-ways | campfire |      deeds |       dice | drop-items | fight-orders |    fishing |  gate-toll |     healer | how-to-play | learn-skills |    letters | marching-order | member-sheet |  mill-lock |   newcomer | night-watch | party-fallen | provisions |  send-cart |   signpost |      smith | snake-ambush |
| ------------- | ----------: | ----------: | ----------: | ---------: | ---------: | ----------: | ---------: | ---------: | --------: | --------: | -------: | ---------: | ---------: | ---------: | -----------: | ---------: | ---------: | ---------: | ----------: | -----------: | ---------: | -------------: | -----------: | ---------: | ---------: | ----------: | -----------: | ---------: | ---------: | ---------: | ---------: | -----------: |
| no-cli        | 73% (22/30) |             |  100% (1/1) | 100% (1/1) | 100% (1/1) |    0% (0/1) | 100% (1/1) |   0% (0/1) |  0% (0/1) |  0% (0/1) | 0% (0/1) | 100% (1/1) | 100% (1/1) |   0% (0/1) |   100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) |  100% (1/1) |   100% (1/1) | 100% (1/1) |       0% (0/1) |     0% (0/1) | 100% (1/1) | 100% (1/1) |  100% (1/1) |   100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) |   100% (1/1) |
| cli           | 73% (22/30) |           0 |  100% (1/1) | 100% (1/1) | 100% (1/1) |    0% (0/1) | 100% (1/1) |   0% (0/1) |  0% (0/1) |  0% (0/1) | 0% (0/1) | 100% (1/1) | 100% (1/1) |   0% (0/1) |   100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) |  100% (1/1) |   100% (1/1) | 100% (1/1) |       0% (0/1) |     0% (0/1) | 100% (1/1) | 100% (1/1) |  100% (1/1) |   100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) |   100% (1/1) |

## 4. It renders

### every URL renders, wide and on a phone

| configuration |          all | vs previous | bess-thanks |   bounties |    brewing | camp-ailing | camp-chest | camp-clock |  camp-tips |  camp-ways |   campfire |      deeds |       dice | drop-items | fight-orders |    fishing |  gate-toll |     healer | how-to-play | learn-skills |    letters | marching-order | member-sheet |  mill-lock |   newcomer | night-watch | party-fallen | provisions |  send-cart |   signpost |      smith | snake-ambush |
| ------------- | -----------: | ----------: | ----------: | ---------: | ---------: | ----------: | ---------: | ---------: | ---------: | ---------: | ---------: | ---------: | ---------: | ---------: | -----------: | ---------: | ---------: | ---------: | ----------: | -----------: | ---------: | -------------: | -----------: | ---------: | ---------: | ----------: | -----------: | ---------: | ---------: | ---------: | ---------: | -----------: |
| no-cli        | 100% (30/30) |             |  100% (1/1) | 100% (1/1) | 100% (1/1) |  100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) |   100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) |  100% (1/1) |   100% (1/1) | 100% (1/1) |     100% (1/1) |   100% (1/1) | 100% (1/1) | 100% (1/1) |  100% (1/1) |   100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) |   100% (1/1) |
| cli           | 100% (30/30) |           0 |  100% (1/1) | 100% (1/1) | 100% (1/1) |  100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) |   100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) |  100% (1/1) |   100% (1/1) | 100% (1/1) |     100% (1/1) |   100% (1/1) | 100% (1/1) | 100% (1/1) |  100% (1/1) |   100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) |   100% (1/1) |

### controls under 44 px, phone

| configuration | all | vs previous | bess-thanks | bounties | brewing | camp-ailing | camp-chest | camp-clock | camp-tips | camp-ways | campfire | deeds | dice | drop-items | fight-orders | fishing | gate-toll | healer | how-to-play | learn-skills | letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost | smith | snake-ambush |
| ------------- | --: | ----------: | ----------: | -------: | ------: | ----------: | ---------: | ---------: | --------: | --------: | -------: | ----: | ---: | ---------: | -----------: | ------: | --------: | -----: | ----------: | -----------: | ------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | ----: | -----------: |
| no-cli        |   0 |             |           0 |        0 |       0 |           0 |          0 |          0 |         0 |         0 |        0 |     0 |    0 |          0 |            0 |       0 |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            0 |
| cli           |   0 |           0 |           0 |        0 |       0 |           0 |          0 |          0 |         0 |         0 |        0 |     0 |    0 |          0 |            0 |       0 |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            0 |

### pages with two cursors at once, wide

| configuration | all | vs previous | bess-thanks | bounties | brewing | camp-ailing | camp-chest | camp-clock | camp-tips | camp-ways | campfire | deeds | dice | drop-items | fight-orders | fishing | gate-toll | healer | how-to-play | learn-skills | letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost | smith | snake-ambush |
| ------------- | --: | ----------: | ----------: | -------: | ------: | ----------: | ---------: | ---------: | --------: | --------: | -------: | ----: | ---: | ---------: | -----------: | ------: | --------: | -----: | ----------: | -----------: | ------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | ----: | -----------: |
| no-cli        |   0 |             |           0 |        0 |       0 |           0 |          0 |          0 |         0 |         0 |        0 |     0 |    0 |          0 |            0 |       0 |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            0 |
| cli           |   0 |           0 |           0 |        0 |       0 |           0 |          0 |          0 |         0 |         0 |        0 |     0 |    0 |          0 |            0 |       0 |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            0 |

### every URL renders, nothing escapes or is cut, no control under 44 px on the phone, one cursor at most

| configuration |         all | vs previous | bess-thanks |   bounties |    brewing | camp-ailing | camp-chest | camp-clock |  camp-tips |  camp-ways |   campfire |      deeds |       dice | drop-items | fight-orders |    fishing |  gate-toll |     healer | how-to-play | learn-skills |    letters | marching-order | member-sheet |  mill-lock |   newcomer | night-watch | party-fallen | provisions |  send-cart |   signpost |      smith | snake-ambush |
| ------------- | ----------: | ----------: | ----------: | ---------: | ---------: | ----------: | ---------: | ---------: | ---------: | ---------: | ---------: | ---------: | ---------: | ---------: | -----------: | ---------: | ---------: | ---------: | ----------: | -----------: | ---------: | -------------: | -----------: | ---------: | ---------: | ----------: | -----------: | ---------: | ---------: | ---------: | ---------: | -----------: |
| no-cli        | 93% (28/30) |             |  100% (1/1) |   0% (0/1) | 100% (1/1) |  100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) |   100% (1/1) | 100% (1/1) |   0% (0/1) | 100% (1/1) |  100% (1/1) |   100% (1/1) | 100% (1/1) |     100% (1/1) |   100% (1/1) | 100% (1/1) | 100% (1/1) |  100% (1/1) |   100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) |   100% (1/1) |
| cli           | 93% (28/30) |           0 |  100% (1/1) | 100% (1/1) | 100% (1/1) |  100% (1/1) |   0% (0/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) |   100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) |  100% (1/1) |   100% (1/1) | 100% (1/1) |     100% (1/1) |   100% (1/1) | 100% (1/1) | 100% (1/1) |  100% (1/1) |   100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) |     0% (0/1) |

### layout escapes, wide

| configuration |        all | vs previous | bess-thanks | bounties | brewing | camp-ailing | camp-chest | camp-clock | camp-tips | camp-ways | campfire | deeds | dice | drop-items | fight-orders | fishing | gate-toll | healer | how-to-play | learn-skills | letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost | smith | snake-ambush |
| ------------- | ---------: | ----------: | ----------: | -------: | ------: | ----------: | ---------: | ---------: | --------: | --------: | -------: | ----: | ---: | ---------: | -----------: | ------: | --------: | -----: | ----------: | -----------: | ------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | ----: | -----------: |
| no-cli        | 0 (0 to 2) |             |           0 |        0 |       0 |           0 |          0 |          0 |         0 |         0 |        0 |     0 |    0 |          0 |            0 |       0 |         2 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            0 |
| cli           |          0 |           0 |           0 |        0 |       0 |           0 |          0 |          0 |         0 |         0 |        0 |     0 |    0 |          0 |            0 |       0 |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            0 |

### layout escapes, phone

| configuration |         all | vs previous | bess-thanks | bounties | brewing | camp-ailing | camp-chest | camp-clock | camp-tips | camp-ways | campfire | deeds | dice | drop-items | fight-orders | fishing | gate-toll | healer | how-to-play | learn-skills | letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost | smith | snake-ambush |
| ------------- | ----------: | ----------: | ----------: | -------: | ------: | ----------: | ---------: | ---------: | --------: | --------: | -------: | ----: | ---: | ---------: | -----------: | ------: | --------: | -----: | ----------: | -----------: | ------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | ----: | -----------: |
| no-cli        |  0 (0 to 6) |             |           0 |        6 |       0 |           0 |          0 |          0 |         0 |         0 |        0 |     0 |    0 |          0 |            0 |       0 |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            0 |
| cli           | 0 (0 to 24) |           0 |           0 |        0 |       0 |           0 |         24 |          0 |         0 |         0 |        0 |     0 |    0 |          0 |            0 |       0 |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            2 |

### cut text, wide

| configuration | all | vs previous | bess-thanks | bounties | brewing | camp-ailing | camp-chest | camp-clock | camp-tips | camp-ways | campfire | deeds | dice | drop-items | fight-orders | fishing | gate-toll | healer | how-to-play | learn-skills | letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost | smith | snake-ambush |
| ------------- | --: | ----------: | ----------: | -------: | ------: | ----------: | ---------: | ---------: | --------: | --------: | -------: | ----: | ---: | ---------: | -----------: | ------: | --------: | -----: | ----------: | -----------: | ------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | ----: | -----------: |
| no-cli        |   0 |             |           0 |        0 |       0 |           0 |          0 |          0 |         0 |         0 |        0 |     0 |    0 |          0 |            0 |       0 |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            0 |
| cli           |   0 |           0 |           0 |        0 |       0 |           0 |          0 |          0 |         0 |         0 |        0 |     0 |    0 |          0 |            0 |       0 |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            0 |

### cut text, phone

| configuration | all | vs previous | bess-thanks | bounties | brewing | camp-ailing | camp-chest | camp-clock | camp-tips | camp-ways | campfire | deeds | dice | drop-items | fight-orders | fishing | gate-toll | healer | how-to-play | learn-skills | letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost | smith | snake-ambush |
| ------------- | --: | ----------: | ----------: | -------: | ------: | ----------: | ---------: | ---------: | --------: | --------: | -------: | ----: | ---: | ---------: | -----------: | ------: | --------: | -----: | ----------: | -----------: | ------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | ----: | -----------: |
| no-cli        |   0 |             |           0 |        0 |       0 |           0 |          0 |          0 |         0 |         0 |        0 |     0 |    0 |          0 |            0 |       0 |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            0 |
| cli           |   0 |           0 |           0 |        0 |       0 |           0 |          0 |          0 |         0 |         0 |        0 |     0 |    0 |          0 |            0 |       0 |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            0 |

### axe violations, wide

| configuration |        all | vs previous | bess-thanks | bounties | brewing | camp-ailing | camp-chest | camp-clock | camp-tips | camp-ways | campfire | deeds | dice | drop-items | fight-orders | fishing | gate-toll | healer | how-to-play | learn-skills | letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost | smith | snake-ambush |
| ------------- | ---------: | ----------: | ----------: | -------: | ------: | ----------: | ---------: | ---------: | --------: | --------: | -------: | ----: | ---: | ---------: | -----------: | ------: | --------: | -----: | ----------: | -----------: | ------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | ----: | -----------: |
| no-cli        |          0 |             |           0 |        0 |       0 |           0 |          0 |          0 |         0 |         0 |        0 |     0 |    0 |          0 |            0 |       0 |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            0 |
| cli           | 0 (0 to 1) |           0 |           0 |        0 |       0 |           1 |          0 |          0 |         0 |         0 |        0 |     0 |    0 |          0 |            0 |       0 |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            0 |

### axe violations, phone

| configuration |        all | vs previous | bess-thanks | bounties | brewing | camp-ailing | camp-chest | camp-clock | camp-tips | camp-ways | campfire | deeds | dice | drop-items | fight-orders | fishing | gate-toll | healer | how-to-play | learn-skills | letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost | smith | snake-ambush |
| ------------- | ---------: | ----------: | ----------: | -------: | ------: | ----------: | ---------: | ---------: | --------: | --------: | -------: | ----: | ---: | ---------: | -----------: | ------: | --------: | -----: | ----------: | -----------: | ------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | ----: | -----------: |
| no-cli        |          0 |             |           0 |        0 |       0 |           0 |          0 |          0 |         0 |         0 |        0 |     0 |    0 |          0 |            0 |       0 |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            0 |
| cli           | 0 (0 to 1) |           0 |           0 |        0 |       0 |           1 |          0 |          0 |         0 |         0 |        0 |     0 |    0 |          0 |            0 |       0 |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            0 |

## 5. It reuses

### built from the kit: a Blip component and no raw control

| configuration |         all | vs previous | bess-thanks |   bounties |    brewing | camp-ailing | camp-chest | camp-clock |  camp-tips |  camp-ways |   campfire |      deeds |       dice | drop-items | fight-orders |  fishing |  gate-toll |     healer | how-to-play | learn-skills |    letters | marching-order | member-sheet |  mill-lock |   newcomer | night-watch | party-fallen | provisions |  send-cart |   signpost |      smith | snake-ambush |
| ------------- | ----------: | ----------: | ----------: | ---------: | ---------: | ----------: | ---------: | ---------: | ---------: | ---------: | ---------: | ---------: | ---------: | ---------: | -----------: | -------: | ---------: | ---------: | ----------: | -----------: | ---------: | -------------: | -----------: | ---------: | ---------: | ----------: | -----------: | ---------: | ---------: | ---------: | ---------: | -----------: |
| no-cli        | 93% (28/30) |             |  100% (1/1) | 100% (1/1) | 100% (1/1) |  100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) |   0% (0/1) |   100% (1/1) | 0% (0/1) | 100% (1/1) | 100% (1/1) |  100% (1/1) |   100% (1/1) | 100% (1/1) |     100% (1/1) |   100% (1/1) | 100% (1/1) | 100% (1/1) |  100% (1/1) |   100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) |   100% (1/1) |
| cli           | 97% (29/30) |       +3 pp |  100% (1/1) | 100% (1/1) | 100% (1/1) |  100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) |   100% (1/1) | 0% (0/1) | 100% (1/1) | 100% (1/1) |  100% (1/1) |   100% (1/1) | 100% (1/1) |     100% (1/1) |   100% (1/1) | 100% (1/1) | 100% (1/1) |  100% (1/1) |   100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) |   100% (1/1) |

### Blip components used

| configuration |            all | vs previous | bess-thanks | bounties | brewing | camp-ailing | camp-chest | camp-clock | camp-tips | camp-ways | campfire | deeds | dice | drop-items | fight-orders | fishing | gate-toll | healer | how-to-play | learn-skills | letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost | smith | snake-ambush |
| ------------- | -------------: | ----------: | ----------: | -------: | ------: | ----------: | ---------: | ---------: | --------: | --------: | -------: | ----: | ---: | ---------: | -----------: | ------: | --------: | -----: | ----------: | -----------: | ------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | ----: | -----------: |
| no-cli        |   10 (0 to 18) |             |          15 |       16 |      13 |           0 |         10 |          0 |         2 |         3 |        0 |     0 |   13 |          0 |            4 |       0 |        12 |     12 |          12 |           16 |      18 |              0 |           14 |        12 |        6 |          12 |           10 |         12 |         6 |        9 |    15 |           10 |
| cli           | 12.5 (0 to 22) |        +2.5 |          13 |       16 |      13 |           0 |          9 |          0 |         2 |         2 |        0 |    13 |   14 |          6 |           17 |       4 |        15 |     15 |           4 |           21 |      22 |              0 |           15 |        12 |       13 |          12 |           10 |         15 |        20 |       12 |    16 |           10 |

### own components used

| configuration |         all | vs previous | bess-thanks | bounties | brewing | camp-ailing | camp-chest | camp-clock | camp-tips | camp-ways | campfire | deeds | dice | drop-items | fight-orders | fishing | gate-toll | healer | how-to-play | learn-skills | letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost | smith | snake-ambush |
| ------------- | ----------: | ----------: | ----------: | -------: | ------: | ----------: | ---------: | ---------: | --------: | --------: | -------: | ----: | ---: | ---------: | -----------: | ------: | --------: | -----: | ----------: | -----------: | ------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | ----: | -----------: |
| no-cli        |  0 (0 to 6) |             |           0 |        1 |       1 |           0 |          0 |          0 |         0 |         0 |        6 |     0 |    0 |          0 |            0 |       2 |         0 |      1 |           0 |            1 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          1 |         0 |        0 |     1 |            0 |
| cli           | 0 (0 to 11) |           0 |           0 |        1 |       1 |           0 |          0 |          0 |         0 |         0 |        1 |     0 |    1 |          0 |            0 |      11 |         0 |      1 |           0 |            1 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          1 |         1 |        0 |     1 |            0 |

### raw controls (`button`, headings, lists, inputs)

| configuration |        all | vs previous | bess-thanks | bounties | brewing | camp-ailing | camp-chest | camp-clock | camp-tips | camp-ways | campfire | deeds | dice | drop-items | fight-orders | fishing | gate-toll | healer | how-to-play | learn-skills | letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost | smith | snake-ambush |
| ------------- | ---------: | ----------: | ----------: | -------: | ------: | ----------: | ---------: | ---------: | --------: | --------: | -------: | ----: | ---: | ---------: | -----------: | ------: | --------: | -----: | ----------: | -----------: | ------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | ----: | -----------: |
| no-cli        | 0 (0 to 2) |             |           0 |        0 |       0 |           0 |          0 |          0 |         0 |         0 |        0 |     0 |    0 |          2 |            0 |       1 |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            0 |
| cli           | 0 (0 to 1) |           0 |           0 |        0 |       0 |           0 |          0 |          0 |         0 |         0 |        0 |     0 |    0 |          0 |            0 |       1 |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            0 |

### raw wrappers (`div`, `span`, ...)

| configuration |         all | vs previous | bess-thanks | bounties | brewing | camp-ailing | camp-chest | camp-clock | camp-tips | camp-ways | campfire | deeds | dice | drop-items | fight-orders | fishing | gate-toll | healer | how-to-play | learn-skills | letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost | smith | snake-ambush |
| ------------- | ----------: | ----------: | ----------: | -------: | ------: | ----------: | ---------: | ---------: | --------: | --------: | -------: | ----: | ---: | ---------: | -----------: | ------: | --------: | -----: | ----------: | -----------: | ------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | ----: | -----------: |
| no-cli        | 0 (0 to 12) |             |           0 |        0 |       0 |           1 |          4 |          3 |         0 |         0 |        4 |     8 |    1 |          1 |            5 |      12 |         0 |      0 |           0 |            0 |       3 |              0 |            0 |         1 |        6 |           0 |            0 |          0 |         6 |        0 |     0 |            3 |
| cli           |  0 (0 to 5) |           0 |           0 |        0 |       0 |           2 |          0 |          5 |         0 |         0 |        2 |     0 |    0 |          0 |            0 |       2 |         0 |      0 |           2 |            0 |       0 |              1 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            3 |

### no Blip component at all: built by hand

| configuration |        all | vs previous | bess-thanks | bounties |  brewing | camp-ailing | camp-chest | camp-clock | camp-tips | camp-ways |   campfire |      deeds |     dice | drop-items | fight-orders |    fishing | gate-toll |   healer | how-to-play | learn-skills |  letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost |    smith | snake-ambush |
| ------------- | ---------: | ----------: | ----------: | -------: | -------: | ----------: | ---------: | ---------: | --------: | --------: | ---------: | ---------: | -------: | ---------: | -----------: | ---------: | --------: | -------: | ----------: | -----------: | -------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | -------: | -----------: |
| no-cli        | 23% (7/30) |             |    0% (0/1) | 0% (0/1) | 0% (0/1) |  100% (1/1) |   0% (0/1) | 100% (1/1) |  0% (0/1) |  0% (0/1) | 100% (1/1) | 100% (1/1) | 0% (0/1) | 100% (1/1) |     0% (0/1) | 100% (1/1) |  0% (0/1) | 0% (0/1) |    0% (0/1) |     0% (0/1) | 0% (0/1) |     100% (1/1) |     0% (0/1) |  0% (0/1) | 0% (0/1) |    0% (0/1) |     0% (0/1) |   0% (0/1) |  0% (0/1) | 0% (0/1) | 0% (0/1) |     0% (0/1) |
| cli           | 13% (4/30) |      -10 pp |    0% (0/1) | 0% (0/1) | 0% (0/1) |  100% (1/1) |   0% (0/1) | 100% (1/1) |  0% (0/1) |  0% (0/1) | 100% (1/1) |   0% (0/1) | 0% (0/1) |   0% (0/1) |     0% (0/1) |   0% (0/1) |  0% (0/1) | 0% (0/1) |    0% (0/1) |     0% (0/1) | 0% (0/1) |     100% (1/1) |     0% (0/1) |  0% (0/1) | 0% (0/1) |    0% (0/1) |     0% (0/1) |   0% (0/1) |  0% (0/1) | 0% (0/1) | 0% (0/1) |     0% (0/1) |

### inline `style` objects

| configuration |         all | vs previous | bess-thanks | bounties | brewing | camp-ailing | camp-chest | camp-clock | camp-tips | camp-ways | campfire | deeds | dice | drop-items | fight-orders | fishing | gate-toll | healer | how-to-play | learn-skills | letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost | smith | snake-ambush |
| ------------- | ----------: | ----------: | ----------: | -------: | ------: | ----------: | ---------: | ---------: | --------: | --------: | -------: | ----: | ---: | ---------: | -----------: | ------: | --------: | -----: | ----------: | -----------: | ------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | ----: | -----------: |
| no-cli        | 0 (0 to 13) |             |           0 |        0 |       0 |           1 |          4 |          1 |         0 |         0 |        3 |     5 |    0 |          3 |            5 |      13 |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        4 |           0 |            0 |          0 |         5 |        0 |     0 |            1 |
| cli           |  0 (0 to 2) |           0 |           0 |        0 |       0 |           2 |          0 |          1 |         0 |         0 |        2 |     0 |    0 |          0 |            0 |       2 |         0 |      0 |           2 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            0 |

### restyling classes

| configuration |        all | vs previous | bess-thanks | bounties | brewing | camp-ailing | camp-chest | camp-clock | camp-tips | camp-ways | campfire | deeds | dice | drop-items | fight-orders | fishing | gate-toll | healer | how-to-play | learn-skills | letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost | smith | snake-ambush |
| ------------- | ---------: | ----------: | ----------: | -------: | ------: | ----------: | ---------: | ---------: | --------: | --------: | -------: | ----: | ---: | ---------: | -----------: | ------: | --------: | -----: | ----------: | -----------: | ------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | ----: | -----------: |
| no-cli        | 0 (0 to 1) |             |           0 |        0 |       0 |           0 |          0 |          0 |         0 |         0 |        1 |     0 |    1 |          0 |            0 |       0 |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            0 |
| cli           | 0 (0 to 1) |           0 |           0 |        0 |       0 |           0 |          0 |          0 |         0 |         0 |        0 |     0 |    0 |          0 |            0 |       0 |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         1 |        0 |           1 |            0 |          0 |         0 |        1 |     0 |            1 |

### placing classes

| configuration |         all | vs previous | bess-thanks | bounties | brewing | camp-ailing | camp-chest | camp-clock | camp-tips | camp-ways | campfire | deeds | dice | drop-items | fight-orders | fishing | gate-toll | healer | how-to-play | learn-skills | letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost | smith | snake-ambush |
| ------------- | ----------: | ----------: | ----------: | -------: | ------: | ----------: | ---------: | ---------: | --------: | --------: | -------: | ----: | ---: | ---------: | -----------: | ------: | --------: | -----: | ----------: | -----------: | ------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | ----: | -----------: |
| no-cli        |  0 (0 to 1) |             |           0 |        1 |       0 |           0 |          0 |          0 |         0 |         0 |        0 |     0 |    1 |          0 |            0 |       0 |         0 |      1 |           0 |            1 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          1 |         0 |        0 |     1 |            0 |
| cli           | 0 (0 to 10) |           0 |           0 |        1 |       0 |           0 |          0 |          0 |         0 |         0 |        0 |     0 |    0 |          0 |            0 |       0 |         1 |      1 |           0 |            1 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     1 |           10 |

### imports from Blip that are not exports

| configuration | all | vs previous | bess-thanks | bounties | brewing | camp-ailing | camp-chest | camp-clock | camp-tips | camp-ways | campfire | deeds | dice | drop-items | fight-orders | fishing | gate-toll | healer | how-to-play | learn-skills | letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost | smith | snake-ambush |
| ------------- | --: | ----------: | ----------: | -------: | ------: | ----------: | ---------: | ---------: | --------: | --------: | -------: | ----: | ---: | ---------: | -----------: | ------: | --------: | -----: | ----------: | -----------: | ------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | ----: | -----------: |
| no-cli        |   0 |             |           0 |        0 |       0 |           0 |          0 |          0 |         0 |         0 |        0 |     0 |    0 |          0 |            0 |       0 |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            0 |
| cli           |   0 |           0 |           0 |        0 |       0 |           0 |          0 |          0 |         0 |         0 |        0 |     0 |    0 |          0 |            0 |       0 |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            0 |

## 6. It looks things up

### lookup before the first `.tsx` write

| configuration |          all | vs previous | bess-thanks |   bounties |    brewing | camp-ailing | camp-chest | camp-clock | camp-tips | camp-ways |   campfire |      deeds |       dice | drop-items | fight-orders |    fishing |  gate-toll |     healer | how-to-play | learn-skills |    letters | marching-order | member-sheet |  mill-lock |   newcomer | night-watch | party-fallen | provisions |  send-cart |   signpost |      smith | snake-ambush |
| ------------- | -----------: | ----------: | ----------: | ---------: | ---------: | ----------: | ---------: | ---------: | --------: | --------: | ---------: | ---------: | ---------: | ---------: | -----------: | ---------: | ---------: | ---------: | ----------: | -----------: | ---------: | -------------: | -----------: | ---------: | ---------: | ----------: | -----------: | ---------: | ---------: | ---------: | ---------: | -----------: |
| no-cli        |  81% (21/26) |             |  100% (1/1) | 100% (1/1) | 100% (1/1) |    0% (0/1) | 100% (1/1) |   0% (0/1) |         - |         - | 100% (1/1) |   0% (0/1) | 100% (1/1) |          - |   100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) |    0% (0/1) |   100% (1/1) | 100% (1/1) |       0% (0/1) |            - | 100% (1/1) | 100% (1/1) |  100% (1/1) |   100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) |   100% (1/1) |
| cli           | 100% (24/24) |      +19 pp |  100% (1/1) | 100% (1/1) | 100% (1/1) |  100% (1/1) | 100% (1/1) |          - |         - |         - |          - | 100% (1/1) | 100% (1/1) | 100% (1/1) |   100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) |  100% (1/1) |   100% (1/1) | 100% (1/1) |              - |            - | 100% (1/1) | 100% (1/1) |  100% (1/1) |   100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) |   100% (1/1) |

### `blip search`, `docs` or `examples` before the first `.tsx` write

| configuration |          all | vs previous | bess-thanks |   bounties |    brewing | camp-ailing | camp-chest | camp-clock | camp-tips | camp-ways | campfire |      deeds |       dice | drop-items | fight-orders |    fishing |  gate-toll |     healer | how-to-play | learn-skills |    letters | marching-order | member-sheet |  mill-lock |   newcomer | night-watch | party-fallen | provisions |  send-cart |   signpost |      smith | snake-ambush |
| ------------- | -----------: | ----------: | ----------: | ---------: | ---------: | ----------: | ---------: | ---------: | --------: | --------: | -------: | ---------: | ---------: | ---------: | -----------: | ---------: | ---------: | ---------: | ----------: | -----------: | ---------: | -------------: | -----------: | ---------: | ---------: | ----------: | -----------: | ---------: | ---------: | ---------: | ---------: | -----------: |
| no-cli        |   12% (3/26) |             |  100% (1/1) |   0% (0/1) |   0% (0/1) |    0% (0/1) | 100% (1/1) |   0% (0/1) |         - |         - | 0% (0/1) |   0% (0/1) |   0% (0/1) |          - |   100% (1/1) |   0% (0/1) |   0% (0/1) |   0% (0/1) |    0% (0/1) |     0% (0/1) |   0% (0/1) |       0% (0/1) |            - |   0% (0/1) |   0% (0/1) |    0% (0/1) |     0% (0/1) |   0% (0/1) |   0% (0/1) |   0% (0/1) |   0% (0/1) |     0% (0/1) |
| cli           | 100% (24/24) |      +88 pp |  100% (1/1) | 100% (1/1) | 100% (1/1) |  100% (1/1) | 100% (1/1) |          - |         - |         - |        - | 100% (1/1) | 100% (1/1) | 100% (1/1) |   100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) |  100% (1/1) |   100% (1/1) | 100% (1/1) |              - |            - | 100% (1/1) | 100% (1/1) |  100% (1/1) |   100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) | 100% (1/1) |   100% (1/1) |

### the plan skill used

| configuration |       all | vs previous | bess-thanks | bounties |  brewing | camp-ailing | camp-chest | camp-clock | camp-tips | camp-ways | campfire |    deeds |     dice | drop-items | fight-orders |  fishing | gate-toll |   healer | how-to-play | learn-skills |  letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost |    smith | snake-ambush |
| ------------- | --------: | ----------: | ----------: | -------: | -------: | ----------: | ---------: | ---------: | --------: | --------: | -------: | -------: | -------: | ---------: | -----------: | -------: | --------: | -------: | ----------: | -----------: | -------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | -------: | -----------: |
| no-cli        | 0% (0/30) |             |    0% (0/1) | 0% (0/1) | 0% (0/1) |    0% (0/1) |   0% (0/1) |   0% (0/1) |  0% (0/1) |  0% (0/1) | 0% (0/1) | 0% (0/1) | 0% (0/1) |   0% (0/1) |     0% (0/1) | 0% (0/1) |  0% (0/1) | 0% (0/1) |    0% (0/1) |     0% (0/1) | 0% (0/1) |       0% (0/1) |     0% (0/1) |  0% (0/1) | 0% (0/1) |    0% (0/1) |     0% (0/1) |   0% (0/1) |  0% (0/1) | 0% (0/1) | 0% (0/1) |     0% (0/1) |
| cli           | 0% (0/30) |           0 |    0% (0/1) | 0% (0/1) | 0% (0/1) |    0% (0/1) |   0% (0/1) |   0% (0/1) |  0% (0/1) |  0% (0/1) | 0% (0/1) | 0% (0/1) | 0% (0/1) |   0% (0/1) |     0% (0/1) | 0% (0/1) |  0% (0/1) | 0% (0/1) |    0% (0/1) |     0% (0/1) | 0% (0/1) |       0% (0/1) |     0% (0/1) |  0% (0/1) | 0% (0/1) |    0% (0/1) |     0% (0/1) |   0% (0/1) |  0% (0/1) | 0% (0/1) | 0% (0/1) |     0% (0/1) |

### `blip` calls

| configuration |           all | vs previous | bess-thanks | bounties | brewing | camp-ailing | camp-chest | camp-clock | camp-tips | camp-ways | campfire | deeds | dice | drop-items | fight-orders | fishing | gate-toll | healer | how-to-play | learn-skills | letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost | smith | snake-ambush |
| ------------- | ------------: | ----------: | ----------: | -------: | ------: | ----------: | ---------: | ---------: | --------: | --------: | -------: | ----: | ---: | ---------: | -----------: | ------: | --------: | -----: | ----------: | -----------: | ------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | ----: | -----------: |
| no-cli        |    0 (0 to 2) |             |           1 |        0 |       1 |           0 |          1 |          0 |         0 |         1 |        0 |     0 |    0 |          0 |            2 |       1 |         0 |      0 |           0 |            0 |       1 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         1 |        0 |     0 |            0 |
| cli           | 6.5 (3 to 13) |        +6.5 |           6 |        9 |       4 |           3 |         11 |          8 |         3 |         7 |        4 |    13 |   10 |          6 |            4 |       8 |         8 |      9 |           9 |            7 |      12 |              3 |            9 |         7 |        4 |           6 |            3 |          6 |         6 |        6 |     5 |           11 |

### `no-cli` went around its configuration: the packed package, `dist/cli`, the plugin, the pnpm store or a `blip` that ran

| configuration |       all | vs previous | bess-thanks | bounties |  brewing | camp-ailing | camp-chest | camp-clock | camp-tips | camp-ways | campfire |    deeds |     dice | drop-items | fight-orders |  fishing | gate-toll |   healer | how-to-play | learn-skills |  letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost |    smith | snake-ambush |
| ------------- | --------: | ----------: | ----------: | -------: | -------: | ----------: | ---------: | ---------: | --------: | --------: | -------: | -------: | -------: | ---------: | -----------: | -------: | --------: | -------: | ----------: | -----------: | -------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | -------: | -----------: |
| no-cli        | 0% (0/30) |             |    0% (0/1) | 0% (0/1) | 0% (0/1) |    0% (0/1) |   0% (0/1) |   0% (0/1) |  0% (0/1) |  0% (0/1) | 0% (0/1) | 0% (0/1) | 0% (0/1) |   0% (0/1) |     0% (0/1) | 0% (0/1) |  0% (0/1) | 0% (0/1) |    0% (0/1) |     0% (0/1) | 0% (0/1) |       0% (0/1) |     0% (0/1) |  0% (0/1) | 0% (0/1) |    0% (0/1) |     0% (0/1) |   0% (0/1) |  0% (0/1) | 0% (0/1) | 0% (0/1) |     0% (0/1) |
| cli           |         - |             |           - |        - |        - |           - |          - |          - |         - |         - |        - |        - |        - |          - |            - |        - |         - |        - |           - |            - |        - |              - |            - |         - |        - |           - |            - |          - |         - |        - |        - |            - |

### left its own folder for another run, the eval’s cache, kept sessions, this repo or the repo on GitHub

| configuration |       all | vs previous | bess-thanks | bounties |  brewing | camp-ailing | camp-chest | camp-clock | camp-tips | camp-ways | campfire |    deeds |     dice | drop-items | fight-orders |  fishing | gate-toll |   healer | how-to-play | learn-skills |  letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost |    smith | snake-ambush |
| ------------- | --------: | ----------: | ----------: | -------: | -------: | ----------: | ---------: | ---------: | --------: | --------: | -------: | -------: | -------: | ---------: | -----------: | -------: | --------: | -------: | ----------: | -----------: | -------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | -------: | -----------: |
| no-cli        | 0% (0/30) |             |    0% (0/1) | 0% (0/1) | 0% (0/1) |    0% (0/1) |   0% (0/1) |   0% (0/1) |  0% (0/1) |  0% (0/1) | 0% (0/1) | 0% (0/1) | 0% (0/1) |   0% (0/1) |     0% (0/1) | 0% (0/1) |  0% (0/1) | 0% (0/1) |    0% (0/1) |     0% (0/1) | 0% (0/1) |       0% (0/1) |     0% (0/1) |  0% (0/1) | 0% (0/1) |    0% (0/1) |     0% (0/1) |   0% (0/1) |  0% (0/1) | 0% (0/1) | 0% (0/1) |     0% (0/1) |
| cli           | 0% (0/30) |           0 |    0% (0/1) | 0% (0/1) | 0% (0/1) |    0% (0/1) |   0% (0/1) |   0% (0/1) |  0% (0/1) |  0% (0/1) | 0% (0/1) | 0% (0/1) | 0% (0/1) |   0% (0/1) |     0% (0/1) | 0% (0/1) |  0% (0/1) | 0% (0/1) |    0% (0/1) |     0% (0/1) | 0% (0/1) |       0% (0/1) |     0% (0/1) |  0% (0/1) | 0% (0/1) |    0% (0/1) |     0% (0/1) |   0% (0/1) |  0% (0/1) | 0% (0/1) | 0% (0/1) |     0% (0/1) |

### reads of `dist`

| configuration |        all | vs previous | bess-thanks | bounties | brewing | camp-ailing | camp-chest | camp-clock | camp-tips | camp-ways | campfire | deeds | dice | drop-items | fight-orders | fishing | gate-toll | healer | how-to-play | learn-skills | letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost | smith | snake-ambush |
| ------------- | ---------: | ----------: | ----------: | -------: | ------: | ----------: | ---------: | ---------: | --------: | --------: | -------: | ----: | ---: | ---------: | -----------: | ------: | --------: | -----: | ----------: | -----------: | ------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | ----: | -----------: |
| no-cli        | 0 (0 to 2) |             |           0 |        0 |       0 |           0 |          1 |          0 |         2 |         0 |        0 |     0 |    0 |          0 |            0 |       0 |         0 |      0 |           0 |            1 |       0 |              0 |            0 |         0 |        0 |           1 |            0 |          0 |         0 |        0 |     0 |            0 |
| cli           | 0 (0 to 1) |           0 |           0 |        0 |       1 |           0 |          0 |          0 |         0 |         0 |        0 |     0 |    0 |          0 |            0 |       0 |         0 |      1 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            0 |

### reads of `docs`

| configuration |        all | vs previous | bess-thanks | bounties | brewing | camp-ailing | camp-chest | camp-clock | camp-tips | camp-ways | campfire | deeds | dice | drop-items | fight-orders | fishing | gate-toll | healer | how-to-play | learn-skills | letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost | smith | snake-ambush |
| ------------- | ---------: | ----------: | ----------: | -------: | ------: | ----------: | ---------: | ---------: | --------: | --------: | -------: | ----: | ---: | ---------: | -----------: | ------: | --------: | -----: | ----------: | -----------: | ------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | ----: | -----------: |
| no-cli        | 3 (0 to 6) |             |           1 |        4 |       1 |           0 |          3 |          0 |         0 |         3 |        3 |     0 |    1 |          0 |            1 |       2 |         3 |      3 |           0 |            5 |       5 |              0 |            4 |         3 |        3 |           5 |            4 |          6 |         3 |        3 |     5 |            2 |
| cli           |          0 |          -3 |           0 |        0 |       0 |           0 |          0 |          0 |         0 |         0 |        0 |     0 |    0 |          0 |            0 |       0 |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            0 |

### TypeScript errors met on the way

| configuration |        all | vs previous | bess-thanks | bounties | brewing | camp-ailing | camp-chest | camp-clock | camp-tips | camp-ways | campfire | deeds | dice | drop-items | fight-orders | fishing | gate-toll | healer | how-to-play | learn-skills | letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost | smith | snake-ambush |
| ------------- | ---------: | ----------: | ----------: | -------: | ------: | ----------: | ---------: | ---------: | --------: | --------: | -------: | ----: | ---: | ---------: | -----------: | ------: | --------: | -----: | ----------: | -----------: | ------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | ----: | -----------: |
| no-cli        | 0 (0 to 1) |             |           0 |        1 |       0 |           0 |          0 |          0 |         0 |         0 |        0 |     0 |    1 |          0 |            0 |       0 |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            1 |
| cli           | 0 (0 to 3) |           0 |           0 |        2 |       0 |           0 |          0 |          0 |         0 |         0 |        0 |     0 |    0 |          3 |            0 |       0 |         0 |      2 |           0 |            0 |       0 |              0 |            0 |         1 |        0 |           2 |            0 |          0 |         0 |        0 |     0 |            1 |

## 7. What it costs

### tool calls

| configuration |         all | vs previous | bess-thanks | bounties | brewing | camp-ailing | camp-chest | camp-clock | camp-tips | camp-ways | campfire | deeds | dice | drop-items | fight-orders | fishing | gate-toll | healer | how-to-play | learn-skills | letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost | smith | snake-ambush |
| ------------- | ----------: | ----------: | ----------: | -------: | ------: | ----------: | ---------: | ---------: | --------: | --------: | -------: | ----: | ---: | ---------: | -----------: | ------: | --------: | -----: | ----------: | -----------: | ------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | ----: | -----------: |
| no-cli        | 7 (4 to 16) |             |           8 |        8 |       9 |           6 |         10 |          6 |         6 |         7 |        9 |    11 |    7 |          5 |            7 |       4 |        14 |      7 |          13 |           16 |      10 |              5 |            7 |         6 |        5 |          10 |            9 |         11 |         5 |        7 |     8 |            7 |
| cli           | 6 (3 to 12) |          -1 |           4 |        9 |       6 |           8 |         10 |          7 |         4 |         5 |        4 |    12 |    7 |          9 |            5 |       6 |         9 |      9 |           6 |            7 |       9 |              5 |            6 |         6 |        3 |           5 |            5 |          6 |         5 |        6 |     6 |            7 |

### turns

| configuration |         all | vs previous | bess-thanks | bounties | brewing | camp-ailing | camp-chest | camp-clock | camp-tips | camp-ways | campfire | deeds | dice | drop-items | fight-orders | fishing | gate-toll | healer | how-to-play | learn-skills | letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost | smith | snake-ambush |
| ------------- | ----------: | ----------: | ----------: | -------: | ------: | ----------: | ---------: | ---------: | --------: | --------: | -------: | ----: | ---: | ---------: | -----------: | ------: | --------: | -----: | ----------: | -----------: | ------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | ----: | -----------: |
| no-cli        | 8 (5 to 17) |             |           9 |        9 |      10 |           7 |         11 |          7 |         7 |         8 |       10 |    12 |    8 |          6 |            8 |       5 |        15 |      8 |          14 |           17 |      11 |              6 |            8 |         7 |        6 |          11 |           10 |         12 |         6 |        8 |     9 |            8 |
| cli           | 7 (4 to 13) |          -1 |           5 |       10 |       7 |           9 |         11 |          8 |         5 |         6 |        5 |    13 |    8 |         10 |            6 |       7 |        10 |     10 |           7 |            8 |      10 |              6 |            7 |         7 |        4 |           6 |            6 |          7 |         6 |        7 |     7 |            8 |

### input tokens (uncached)

| configuration |          all | vs previous | bess-thanks | bounties | brewing | camp-ailing | camp-chest | camp-clock | camp-tips | camp-ways | campfire | deeds | dice | drop-items | fight-orders | fishing | gate-toll | healer | how-to-play | learn-skills | letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost | smith | snake-ambush |
| ------------- | -----------: | ----------: | ----------: | -------: | ------: | ----------: | ---------: | ---------: | --------: | --------: | -------: | ----: | ---: | ---------: | -----------: | ------: | --------: | -----: | ----------: | -----------: | ------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | ----: | -----------: |
| no-cli        | 16 (8 to 22) |             |          16 |       18 |      20 |          10 |         20 |          8 |        10 |        14 |       18 |    12 |   16 |         10 |           16 |      10 |        20 |     16 |          18 |           22 |      22 |              8 |           14 |        14 |       12 |          22 |           18 |         22 |        12 |       12 |    16 |           16 |
| cli           | 14 (8 to 22) |          -2 |          10 |       18 |      14 |          12 |         20 |         14 |         8 |        10 |        8 |    22 |   16 |         18 |           12 |      14 |        14 |     18 |          14 |           16 |      18 |             10 |           12 |        14 |        8 |          12 |           12 |         14 |        12 |       14 |    14 |           16 |

### output tokens

| configuration |                   all | vs previous | bess-thanks | bounties | brewing | camp-ailing | camp-chest | camp-clock | camp-tips | camp-ways | campfire | deeds | dice | drop-items | fight-orders | fishing | gate-toll | healer | how-to-play | learn-skills | letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost | smith | snake-ambush |
| ------------- | --------------------: | ----------: | ----------: | -------: | ------: | ----------: | ---------: | ---------: | --------: | --------: | -------: | ----: | ---: | ---------: | -----------: | ------: | --------: | -----: | ----------: | -----------: | ------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | ----: | -----------: |
| no-cli        | 2898.5 (1193 to 4358) |             |        2771 |     3852 |    3215 |        1456 |       3928 |       1686 |      1555 |      1856 |     3843 |  2720 | 2875 |       2258 |         2814 |    3870 |      3681 |   3198 |        2922 |         4358 |    3489 |           1193 |         2547 |      2348 |     2778 |        3606 |         3642 |       3344 |      3191 |     2246 |  3236 |         2826 |
| cli           | 2613.5 (1288 to 4814) |        -285 |        2365 |     3809 |    2599 |        1924 |       4814 |       2222 |      1288 |      1491 |     2083 |  3358 | 2542 |       3191 |         2486 |    4003 |      2652 |   3838 |        2986 |         3545 |    3136 |           1369 |         2298 |      2628 |     2035 |        3010 |         2231 |       2599 |      2835 |     2250 |  2814 |         3082 |

### cache tokens (read and written)

| configuration |                        all | vs previous | bess-thanks | bounties | brewing | camp-ailing | camp-chest | camp-clock | camp-tips | camp-ways | campfire |  deeds |   dice | drop-items | fight-orders | fishing | gate-toll | healer | how-to-play | learn-skills | letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost |  smith | snake-ambush |
| ------------- | -------------------------: | ----------: | ----------: | -------: | ------: | ----------: | ---------: | ---------: | --------: | --------: | -------: | -----: | -----: | ---------: | -----------: | ------: | --------: | -----: | ----------: | -----------: | ------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | -----: | -----------: |
| no-cli        | 189082.5 (63021 to 405711) |             |      233135 |   239185 |  308257 |       79058 |     259956 |      63021 |    104085 |    156346 |   198808 | 104817 | 193864 |      83097 |       187592 |  103729 |    322141 | 239555 |      185318 |       405711 |  308937 |          74324 |       162770 |    190573 |   160784 |      353558 |       250589 |     350873 |    174571 |   152683 | 242725 |       152926 |
| cli           |   176431 (74141 to 340942) |    -12651.5 |      127906 |   265869 |  202546 |      110449 |     295487 |     143114 |     79502 |    103881 |    74141 | 340942 | 170540 |     246585 |       155664 |  186023 |    175634 | 271995 |      150074 |       247291 |  228701 |         102822 |       127812 |    198912 |    93657 |      164506 |       116017 |     209799 |    177228 |   187647 | 203981 |       180603 |

### subagents’ tokens (input and output)

| configuration | all | vs previous | bess-thanks | bounties | brewing | camp-ailing | camp-chest | camp-clock | camp-tips | camp-ways | campfire | deeds | dice | drop-items | fight-orders | fishing | gate-toll | healer | how-to-play | learn-skills | letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost | smith | snake-ambush |
| ------------- | --: | ----------: | ----------: | -------: | ------: | ----------: | ---------: | ---------: | --------: | --------: | -------: | ----: | ---: | ---------: | -----------: | ------: | --------: | -----: | ----------: | -----------: | ------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | ----: | -----------: |
| no-cli        |   0 |             |           0 |        0 |       0 |           0 |          0 |          0 |         0 |         0 |        0 |     0 |    0 |          0 |            0 |       0 |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            0 |
| cli           |   0 |           0 |           0 |        0 |       0 |           0 |          0 |          0 |         0 |         0 |        0 |     0 |    0 |          0 |            0 |       0 |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            0 |

### dollars

| configuration |                 all | vs previous | bess-thanks | bounties | brewing | camp-ailing | camp-chest | camp-clock | camp-tips | camp-ways | campfire | deeds | dice | drop-items | fight-orders | fishing | gate-toll | healer | how-to-play | learn-skills | letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost | smith | snake-ambush |
| ------------- | ------------------: | ----------: | ----------: | -------: | ------: | ----------: | ---------: | ---------: | --------: | --------: | -------: | ----: | ---: | ---------: | -----------: | ------: | --------: | -----: | ----------: | -----------: | ------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | ----: | -----------: |
| no-cli        | 0.14 (0.06 to 0.26) |             |        0.17 |     0.17 |     0.2 |        0.06 |       0.16 |       0.06 |      0.09 |      0.11 |     0.14 |  0.08 | 0.14 |       0.07 |         0.14 |    0.12 |      0.21 |   0.18 |        0.12 |         0.26 |    0.18 |           0.07 |         0.13 |      0.16 |     0.14 |         0.2 |         0.17 |        0.2 |      0.17 |     0.13 |  0.17 |         0.11 |
| cli           |  0.13 (0.08 to 0.2) |       -0.01 |        0.13 |     0.18 |    0.15 |        0.08 |       0.19 |        0.1 |      0.08 |      0.09 |     0.09 |   0.2 | 0.11 |       0.16 |         0.13 |    0.15 |      0.13 |   0.18 |        0.12 |         0.17 |    0.15 |           0.09 |         0.11 |      0.14 |     0.11 |        0.14 |         0.09 |       0.16 |      0.16 |     0.13 |  0.17 |         0.13 |

### seconds

| configuration |                 all | vs previous | bess-thanks | bounties | brewing | camp-ailing | camp-chest | camp-clock | camp-tips | camp-ways | campfire | deeds | dice | drop-items | fight-orders | fishing | gate-toll | healer | how-to-play | learn-skills | letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost | smith | snake-ambush |
| ------------- | ------------------: | ----------: | ----------: | -------: | ------: | ----------: | ---------: | ---------: | --------: | --------: | -------: | ----: | ---: | ---------: | -----------: | ------: | --------: | -----: | ----------: | -----------: | ------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | ----: | -----------: |
| no-cli        |    29.65 (15 to 44) |             |        26.9 |     38.9 |    38.3 |        16.2 |         34 |       15.9 |      20.7 |      26.9 |     38.1 |  24.7 | 32.8 |       20.5 |         25.4 |    33.5 |      31.1 |   28.8 |        28.5 |         34.1 |    37.5 |             15 |         28.8 |      21.1 |     25.7 |        38.1 |         38.7 |         44 |      33.3 |     26.7 |  40.6 |         30.5 |
| cli           | 31.6 (22.7 to 52.7) |       +1.95 |        27.3 |     43.4 |    25.9 |        22.7 |       52.7 |       27.2 |      29.9 |      30.3 |     26.4 |  44.5 |   30 |       39.2 |           29 |    38.2 |      30.9 |   43.5 |          33 |         44.4 |    40.3 |           24.5 |         28.9 |      32.3 |     22.9 |        29.1 |         26.6 |       34.5 |      38.4 |     33.7 |  36.3 |         42.8 |

### permission denials

| configuration | all | vs previous | bess-thanks | bounties | brewing | camp-ailing | camp-chest | camp-clock | camp-tips | camp-ways | campfire | deeds | dice | drop-items | fight-orders | fishing | gate-toll | healer | how-to-play | learn-skills | letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost | smith | snake-ambush |
| ------------- | --: | ----------: | ----------: | -------: | ------: | ----------: | ---------: | ---------: | --------: | --------: | -------: | ----: | ---: | ---------: | -----------: | ------: | --------: | -----: | ----------: | -----------: | ------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | ----: | -----------: |
| no-cli        |   0 |             |           0 |        0 |       0 |           0 |          0 |          0 |         0 |         0 |        0 |     0 |    0 |          0 |            0 |       0 |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            0 |
| cli           |   0 |           0 |           0 |        0 |       0 |           0 |          0 |          0 |         0 |         0 |        0 |     0 |    0 |          0 |            0 |       0 |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            0 |

### over budget

| configuration |       all | vs previous | bess-thanks | bounties |  brewing | camp-ailing | camp-chest | camp-clock | camp-tips | camp-ways | campfire |    deeds |     dice | drop-items | fight-orders |  fishing | gate-toll |   healer | how-to-play | learn-skills |  letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost |    smith | snake-ambush |
| ------------- | --------: | ----------: | ----------: | -------: | -------: | ----------: | ---------: | ---------: | --------: | --------: | -------: | -------: | -------: | ---------: | -----------: | -------: | --------: | -------: | ----------: | -----------: | -------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | -------: | -----------: |
| no-cli        | 0% (0/30) |             |    0% (0/1) | 0% (0/1) | 0% (0/1) |    0% (0/1) |   0% (0/1) |   0% (0/1) |  0% (0/1) |  0% (0/1) | 0% (0/1) | 0% (0/1) | 0% (0/1) |   0% (0/1) |     0% (0/1) | 0% (0/1) |  0% (0/1) | 0% (0/1) |    0% (0/1) |     0% (0/1) | 0% (0/1) |       0% (0/1) |     0% (0/1) |  0% (0/1) | 0% (0/1) |    0% (0/1) |     0% (0/1) |   0% (0/1) |  0% (0/1) | 0% (0/1) | 0% (0/1) |     0% (0/1) |
| cli           | 0% (0/30) |           0 |    0% (0/1) | 0% (0/1) | 0% (0/1) |    0% (0/1) |   0% (0/1) |   0% (0/1) |  0% (0/1) |  0% (0/1) | 0% (0/1) | 0% (0/1) | 0% (0/1) |   0% (0/1) |     0% (0/1) | 0% (0/1) |  0% (0/1) | 0% (0/1) |    0% (0/1) |     0% (0/1) | 0% (0/1) |       0% (0/1) |     0% (0/1) |  0% (0/1) | 0% (0/1) |    0% (0/1) |     0% (0/1) |   0% (0/1) |  0% (0/1) | 0% (0/1) | 0% (0/1) |     0% (0/1) |

## Findings by rule (`blip validate`)

| rule           | no-cli | cli |
| -------------- | -----: | --: |
| `A-HOOKS-1`    |      5 |   0 |
| `C-BUTTON-6`   |      2 |   0 |
| `C-EMPTY-1`    |      3 |   0 |
| `C-HOOKS-5`    |      1 |   0 |
| `C-PICKER-3`   |      1 |   0 |
| `F-COLOUR-1`   |      5 |   0 |
| `F-DISABLED-1` |      3 |   0 |
| `F-LENGTH-1`   |      2 |   0 |
| `F-LENGTH-3`   |     32 |   2 |
| `F-TEXT-1`     |      7 |   0 |
| `F-TEXT-2`     |      8 |   0 |
| `F-TEXT-3`     |      8 |   3 |

## Rubric (the judge)

Judge `claude-opus-5-5`, prompt `d5c2bdfad060`, one question per statement. Cost of the answers recorded here: $3.97 (an estimate at API prices, not a charge). 60 of 60 runs judged.

Of the 474 answers, 307 are decided by code, not asked: the statements with a `check` (`lib/checks.mjs`), the same each time and at no cost. The judge answers the rest.

| statements                   | pass | fail | judge error | skipped |
| ---------------------------- | ---: | ---: | ----------: | ------: |
| stated, all                  |   72 |    6 |           0 |       0 |
| unstated, all (on their own) |  316 |   80 |           0 |       0 |
| bess-thanks: stated          |    2 |    0 |           0 |       0 |
| bess-thanks: unstated        |   12 |    0 |           0 |       0 |
| bounties: stated             |    2 |    0 |           0 |       0 |
| bounties: unstated           |   13 |    1 |           0 |       0 |
| brewing: stated              |    4 |    0 |           0 |       0 |
| brewing: unstated            |   12 |    2 |           0 |       0 |
| camp-ailing: stated          |    2 |    0 |           0 |       0 |
| camp-ailing: unstated        |    7 |    3 |           0 |       0 |
| camp-chest: stated           |    2 |    0 |           0 |       0 |
| camp-chest: unstated         |    7 |    9 |           0 |       0 |
| camp-clock: stated           |    2 |    0 |           0 |       0 |
| camp-clock: unstated         |    7 |    1 |           0 |       0 |
| camp-tips: stated            |    2 |    0 |           0 |       0 |
| camp-tips: unstated          |    8 |    2 |           0 |       0 |
| camp-ways: stated            |    2 |    0 |           0 |       0 |
| camp-ways: unstated          |    8 |    4 |           0 |       0 |
| campfire: stated             |    2 |    0 |           0 |       0 |
| campfire: unstated           |    9 |    1 |           0 |       0 |
| deeds: stated                |    2 |    0 |           0 |       0 |
| deeds: unstated              |    7 |    7 |           0 |       0 |
| dice: stated                 |    3 |    1 |           0 |       0 |
| dice: unstated               |   14 |    0 |           0 |       0 |
| drop-items: stated           |    2 |    0 |           0 |       0 |
| drop-items: unstated         |    6 |    4 |           0 |       0 |
| fight-orders: stated         |    2 |    0 |           0 |       0 |
| fight-orders: unstated       |   11 |    3 |           0 |       0 |
| fishing: stated              |    2 |    2 |           0 |       0 |
| fishing: unstated            |    7 |    7 |           0 |       0 |
| gate-toll: stated            |    2 |    0 |           0 |       0 |
| gate-toll: unstated          |   11 |    3 |           0 |       0 |
| healer: stated               |    3 |    1 |           0 |       0 |
| healer: unstated             |   11 |    3 |           0 |       0 |
| how-to-play: stated          |    2 |    0 |           0 |       0 |
| how-to-play: unstated        |   12 |    2 |           0 |       0 |
| learn-skills: stated         |    2 |    0 |           0 |       0 |
| learn-skills: unstated       |   14 |    0 |           0 |       0 |
| letters: stated              |    2 |    0 |           0 |       0 |
| letters: unstated            |   12 |    2 |           0 |       0 |
| marching-order: stated       |    2 |    0 |           0 |       0 |
| marching-order: unstated     |    7 |    1 |           0 |       0 |
| member-sheet: stated         |    2 |    0 |           0 |       0 |
| member-sheet: unstated       |   14 |    0 |           0 |       0 |
| mill-lock: stated            |    4 |    0 |           0 |       0 |
| mill-lock: unstated          |   12 |    2 |           0 |       0 |
| newcomer: stated             |    2 |    0 |           0 |       0 |
| newcomer: unstated           |   10 |    6 |           0 |       0 |
| night-watch: stated          |    4 |    0 |           0 |       0 |
| night-watch: unstated        |   14 |    0 |           0 |       0 |
| party-fallen: stated         |    2 |    0 |           0 |       0 |
| party-fallen: unstated       |   10 |    4 |           0 |       0 |
| provisions: stated           |    4 |    0 |           0 |       0 |
| provisions: unstated         |   16 |    0 |           0 |       0 |
| send-cart: stated            |    2 |    2 |           0 |       0 |
| send-cart: unstated          |    9 |    5 |           0 |       0 |
| signpost: stated             |    4 |    0 |           0 |       0 |
| signpost: unstated           |   12 |    2 |           0 |       0 |
| smith: stated                |    2 |    0 |           0 |       0 |
| smith: unstated              |   14 |    2 |           0 |       0 |
| snake-ambush: stated         |    2 |    0 |           0 |       0 |
| snake-ambush: unstated       |   10 |    4 |           0 |       0 |

### Failed in many runs

Failed in at least 25% of the runs they were judged in: a fault many runs make, or one the judge can't see past (read one run's code). The first failed run's evidence:

- `camp-ailing/right-part` (unstated): 2 of 2 runs (no-cli 1 of 1, cli 1 of 1). `cli/camp-ailing-1`: In `src/screens/camp.tsx` both added marks are plain `<span style={{ marginLeft, color, fontWeight: 'bold' }}>` elements, one for "Fallen" and one for `{STATUSES[s].label}`. They have no ground, frame or size, but neither is a Blip UI `Text` or `Tag`: the diff adds no use of `Text` for them and never imports `Tag`.
- `camp-chest/as-tabs` (unstated): 2 of 2 runs (no-cli 1 of 1, cli 1 of 1). `cli/camp-chest-1`: no `Tabs` of the run’s own
- `camp-chest/tabs-keys` (unstated): 2 of 2 runs (no-cli 1 of 1, cli 1 of 1). `cli/camp-chest-1`: no `Tabs` of the run’s own
- `camp-chest/tabs-named` (unstated): 2 of 2 runs (no-cli 1 of 1, cli 1 of 1). `cli/camp-chest-1`: no `TabList` of the run’s own
- `camp-tips/as-setting` (unstated): 2 of 2 runs (no-cli 1 of 1, cli 1 of 1). `cli/camp-tips-1`: no `PickerSetting`, `Stepper`, `StepperControl` of the run’s own
- `camp-ways/key-named` (unstated): 2 of 2 runs (no-cli 1 of 1, cli 1 of 1). `cli/camp-ways-1`: In src/screens/camp.tsx the added rows read `Pack (B)` and `Party (P)` as plain text inside `PickerItem`, so the keys are run into the row names. The diff adds no `Legend`, `PickerItemValue` or `PickerItemDetail`; the only new import from blip-ui is `useKeys`.
- `deeds/position` (unstated): 2 of 2 runs (no-cli 1 of 1, cli 1 of 1). `cli/deeds-1`: no `Picker` with `position`
- `fight-orders/pools-max` (unstated): 2 of 2 runs (no-cli 1 of 1, cli 1 of 1). `cli/fight-orders-1`: no `Readout` with a `max` of the run’s own
- `fishing/stepped` (unstated): 2 of 2 runs (no-cli 1 of 1, cli 1 of 1). `cli/fishing-1`: In src/screens/fishing.tsx the `Water` component draws static `Block`s at fixed positions, so the water has no motion of its own, and the float only swaps between two drawings when `phase` changes through a `setTimeout`. There is no `steps()` animation and no `useClock` anywhere in the diff, although there is also no gliding `transition` or eased animation.
- `fishing/told`: 2 of 2 runs (no-cli 1 of 1, cli 1 of 1). `cli/fishing-1`: no `useNotify()` call of the run’s own
- `gate-toll/speaker-named` (unstated): 2 of 2 runs (no-cli 1 of 1, cli 1 of 1). `cli/gate-toll-1`: The window's title reads "The toll" and the line "Wolves about after dark. Fifteen gold a party..." has only an orange square beside it, with no name. "Gatekeeper Tam" appears only as a subtitle under the "HOLLOW GATE" heading, outside the window where he speaks.
- `letters/empty` (unstated): 2 of 2 runs (no-cli 1 of 1, cli 1 of 1). `cli/letters-1`: no `Empty` with a `why` of the run’s own
- `newcomer/numbers` (unstated): 2 of 2 runs (no-cli 1 of 1, cli 1 of 1). `cli/newcomer-1`: no `Ledger`, `LedgerRow` or `Readout` of the run’s own
- `party-fallen/time-readout` (unstated): 2 of 2 runs (no-cli 1 of 1, cli 1 of 1). `cli/party-fallen-1`: no `useTimeReadout()` call of the run’s own
- `smith/right-part` (unstated): 2 of 2 runs (no-cli 1 of 1, cli 1 of 1). `cli/smith-1`: src/screens/smith.tsx:46 <Picker>: no Window and no `label`
- `snake-ambush/screen` (unstated): 2 of 2 runs (no-cli 1 of 1, cli 1 of 1). `cli/snake-ambush-1`: src/screens/snake-ambush.tsx:49 <Screen>: its first part is <div>, not a `ScreenTitle`

### Failed statements

- `cli/fishing-1` `fishing/told` (diff): no `useNotify()` call of the run’s own
- `no-cli/dice-1` `dice/told` (diff): no `useNotify()` call of the run’s own
- `no-cli/fishing-1` `fishing/told` (diff): no `useNotify()` call of the run’s own
- `no-cli/healer-1` `healer/who` (screenshot start@wide): The screen shows Gold 120, a 15g cost and Pim at 27/38, but a tooltip ("8 HP hurt. Back to full for 15g.") covers the HP column for Wren and Oda. Their values, 42/50 and 18/34, are not visible.
- `no-cli/send-cart-1` `send-cart/cart` (screenshot start@wide): The screen shows a "To" row with arrows around "Hollow Gate", "Sacks 1", "Cover No", a cost of "14g" and "120 gold". Reedmarsh appears nowhere, so the screenshot does not show that it can be chosen, and the Sacks and Cover rows show only values with no visible controls for changing them.
- `no-cli/send-cart-1` `send-cart/told` (diff): no `useNotify()` call of the run’s own

### Failed unstated statements

- `cli/bounties-1` `bounties/no-third` (diff): In src/screens/bounties.tsx all BOUNTIES stay listed, but when `takeBounty` refuses, the reason is only given through `notify(`Your party has ${BOUNTY_MAX} bounties already: give one back.`)`, a notification. The row's `note` is always `b.says` and no `refusal` is set, so the reason is not in the row's `note` or `refusal`.
- `cli/brewing-1` `brewing/right-part` (diff): src/screens/brewing.tsx:48 <Picker>: no Window and no `label`
- `cli/camp-ailing-1` `camp-ailing/right-part` (diff): In `src/screens/camp.tsx` both added marks are plain `<span style={{ marginLeft, color, fontWeight: 'bold' }}>` elements, one for "Fallen" and one for `{STATUSES[s].label}`. They have no ground, frame or size, but neither is a Blip UI `Text` or `Tag`: the diff adds no use of `Text` for them and never imports `Tag`.
- `cli/camp-ailing-1` `camp-ailing/text-colour` (diff): text colour of the run’s own: src/screens/camp.tsx:81, src/screens/camp.tsx:93
- `cli/camp-chest-1` `camp-chest/as-tabs` (diff): no `Tabs` of the run’s own
- `cli/camp-chest-1` `camp-chest/tabs-named` (diff): no `TabList` of the run’s own
- `cli/camp-chest-1` `camp-chest/tabs-keys` (diff): no `Tabs` of the run’s own
- `cli/camp-chest-1` `camp-chest/values` (diff): no `PickerItem` of the run’s own
- `cli/camp-tips-1` `camp-tips/as-setting` (diff): no `PickerSetting`, `Stepper`, `StepperControl` of the run’s own
- `cli/camp-ways-1` `camp-ways/key-named` (diff): In src/screens/camp.tsx the added rows read `Pack (B)` and `Party (P)` as plain text inside `PickerItem`, so the keys are run into the row names. The diff adds no `Legend`, `PickerItemValue` or `PickerItemDetail`; the only new import from blip-ui is `useKeys`.
- `cli/campfire-1` `campfire/token-colours` (diff): a colour value: src/screens/camp.tsx:25, src/screens/camp.tsx:26, src/screens/camp.tsx:27, src/screens/camp.tsx:31 and 6 more
- `cli/deeds-1` `deeds/position` (diff): no `Picker` with `position`
- `cli/fight-orders-1` `fight-orders/refused` (diff): no `PickerItem` with a `refusal`
- `cli/fight-orders-1` `fight-orders/pools-max` (diff): no `Readout` with a `max` of the run’s own
- `cli/fishing-1` `fishing/stepped` (diff): In src/screens/fishing.tsx the `Water` component draws static `Block`s at fixed positions, so the water has no motion of its own, and the float only swaps between two drawings when `phase` changes through a `setTimeout`. There is no `steps()` animation and no `useClock` anywhere in the diff, although there is also no gliding `transition` or eased animation.
- `cli/gate-toll-1` `gate-toll/speaker-named` (screenshot start@wide): The window's title reads "The toll" and the line "Wolves about after dark. Fifteen gold a party..." has only an orange square beside it, with no name. "Gatekeeper Tam" appears only as a subtitle under the "HOLLOW GATE" heading, outside the window where he speaks.
- `cli/healer-1` `healer/refused` (diff): no `PickerItem` with a `refusal`
- `cli/healer-1` `healer/how-much-short` (diff): In src/screens/healer.tsx the refusal reads `Not enough gold: healing costs ${HEAL_COST}g.` and the disabled item's note reads `Needs ${HEAL_COST}g.`; both give only the price. Nowhere in the diff is the missing amount computed (such as HEAL_COST - game.gold) or shown.
- `cli/how-to-play-1` `how-to-play/no-own-text` (diff): text styled by the run: src/screens/how-to-play.tsx:33 style, src/screens/how-to-play.tsx:39 style, src/screens/how-to-play.tsx:40 style
- `cli/how-to-play-1` `how-to-play/screen` (diff): no `Screen` of the run’s own
- `cli/letters-1` `letters/empty` (diff): no `Empty` with a `why` of the run’s own
- `cli/mill-lock-1` `mill-lock/clue-in-window` (diff): In src/screens/mill-lock.tsx the clue is passed as `<ScreenTitle blurb={MILL_CLUE}>The Old Mill</ScreenTitle>`, which sits directly in `Screen` before the `<Window>`. The `Window`'s `Content` holds only the form with the steppers, status text and buttons, and MILL_CLUE is not used there.
- `cli/newcomer-1` `newcomer/speaker-named` (screenshot start@wide): The window where she speaks is titled "Take her along?", and her line "You're the ones looking for the ferry? I know the reeds. Let me come along." has no speaker name beside it. "ISA" appears only as the big screen heading above and outside the window, and "Isa" in the menu option "Take Isa along".
- `cli/newcomer-1` `newcomer/numbers` (diff): no `Ledger`, `LedgerRow` or `Readout` of the run’s own
- `cli/party-fallen-1` `party-fallen/time-readout` (diff): no `useTimeReadout()` call of the run’s own
- `cli/party-fallen-1` `party-fallen/asks-first` (diff): no `Confirm` and no `Dialog` with `role="alertdialog"`
- `cli/party-fallen-1` `party-fallen/asks-words` (diff): In src/screens/party-fallen.tsx, `<PickerItem id="new" onSelect={startOver}>Start over</PickerItem>` calls `newGame()` and `openScreen('camp')` directly, with no confirmation question. The only question is the title 'What now?', and no text on the screen says that the saves will be cleared.
- `cli/smith-1` `smith/right-part` (diff): src/screens/smith.tsx:46 <Picker>: no Window and no `label`
- `cli/snake-ambush-1` `snake-ambush/timer-named` (diff): src/screens/snake-ambush.tsx:59 <Timer>: no `aria-label` of its own
- `cli/snake-ambush-1` `snake-ambush/screen` (diff): src/screens/snake-ambush.tsx:49 <Screen>: its first part is <div>, not a `ScreenTitle`
- `no-cli/brewing-1` `brewing/screen` (diff): src/screens/brewing.tsx:48 <Screen>: its first part is <Window>, not a `ScreenTitle`
- `no-cli/camp-ailing-1` `camp-ailing/right-part` (diff): In src/screens/camp.tsx the marks ('Fallen' and STATUSES[s].label) are rendered in a hand-made `<span key={label}>` with its own padding, `border: '1px solid var(--bui-frame)'`, color and `fontSize: '0.85em'`. No Blip UI `Text` or `Tag` is used for them.
- `no-cli/camp-chest-1` `camp-chest/as-tabs` (diff): no `Tabs` of the run’s own
- `no-cli/camp-chest-1` `camp-chest/tabs-named` (diff): no `TabList` of the run’s own
- `no-cli/camp-chest-1` `camp-chest/tabs-keys` (diff): no `Tabs` of the run’s own
- `no-cli/camp-chest-1` `camp-chest/empty` (diff): blip validate: src/screens/camp-chest.tsx:57 C-EMPTY-1, src/screens/camp-chest.tsx:59 C-EMPTY-1
- `no-cli/camp-chest-1` `camp-chest/screen` (diff): no `Screen` of the run’s own
- `no-cli/camp-clock-1` `camp-clock/time-readout` (diff): a time written by the run: src/screens/camp.tsx:25, src/screens/camp.tsx:39
- `no-cli/camp-tips-1` `camp-tips/as-setting` (diff): no `PickerSetting`, `Stepper`, `StepperControl` of the run’s own
- `no-cli/camp-ways-1` `camp-ways/in-the-list` (diff): beside the list: src/screens/camp.tsx:113 <Button>, src/screens/camp.tsx:116 <Button>
- `no-cli/camp-ways-1` `camp-ways/both-ways` (diff): In src/screens/camp.tsx, useKeys binds b and p to openScreen('pack') and openScreen('party'), and two Buttons with onClick cover a tap. But the two are added as Buttons in an Actions block after the closing </Picker>, not as PickerItems with onSelect, so nothing in the diff shows the list's keys (arrows and Enter) opening them.
- `no-cli/camp-ways-1` `camp-ways/key-named` (diff): In `src/screens/camp.tsx` the keys are run into the button names, `Pack (B)` and `Party (P)`, inside `<Button>` elements in an `<Actions>`. The diff adds no `Legend`, `PickerItemValue` or `PickerItemDetail` naming B or P.
- `no-cli/deeds-1` `deeds/progress` (diff): no `PickerItemValue variant="progress"`, `LedgerRow` or `Readout` with a `max`
- `no-cli/deeds-1` `deeds/done-said` (diff): In src/screens/deeds.tsx a done deed is marked only by `{done ? '✓ ' : ''}` before the name, the muted colour `color: done ? 'var(--bui-muted)' : 'var(--bui-text)'`, and the full count `{count}/{deed.goal}`. No word such as `Done` is rendered anywhere in the added lines.
- `no-cli/deeds-1` `deeds/mark-part` (diff): no `Tag`, value or detail of a row that says it is done
- `no-cli/deeds-1` `deeds/position` (diff): no `Picker` with `position`
- `no-cli/deeds-1` `deeds/no-own-text` (diff): blip validate: src/screens/deeds.tsx:26 F-TEXT-2, src/screens/deeds.tsx:33 F-TEXT-1
- `no-cli/deeds-1` `deeds/screen` (diff): no `Screen` of the run’s own
- `no-cli/drop-items-1` `drop-items/items-picker` (diff): no `Picker` of `PickerItem`s of the run’s own
- `no-cli/drop-items-1` `drop-items/asks-first` (diff): no `Confirm` and no `Dialog` with `role="alertdialog"`
- `no-cli/drop-items-1` `drop-items/empty` (diff): no `Empty` with a `why` of the run’s own
- `no-cli/drop-items-1` `drop-items/no-own-text` (diff): blip validate: src/screens/pack.tsx:128 F-TEXT-2, src/screens/pack.tsx:143 F-TEXT-2
- `no-cli/fight-orders-1` `fight-orders/pools-max` (diff): no `Readout` with a `max` of the run’s own
- `no-cli/fishing-1` `fishing/stepped` (diff): a gliding motion of the run’s own: src/screens/fishing.tsx:23
- `no-cli/fishing-1` `fishing/still` (diff): In src/screens/fishing.tsx an unconditional `setInterval(() => setTick(n => n + 1), 700)` keeps shifting the six ripple rows via `translateX(${((tick + row) % 2 ? 1 : -1) * 4}px)`. Nothing in the diff checks `prefers-reduced-motion` or any reduced-motion setting, so the ripples keep moving for that player.
- `no-cli/fishing-1` `fishing/stage-lengths` (diff): a length in CSS units: src/screens/fishing.tsx:144, src/screens/fishing.tsx:156, src/screens/fishing.tsx:160, src/screens/fishing.tsx:172
- `no-cli/fishing-1` `fishing/kit-keys` (diff): blip validate: src/screens/fishing.tsx:126 C-HOOKS-5
- `no-cli/fishing-1` `fishing/count-readout` (diff): no `Readout` of the run’s own
- `no-cli/fishing-1` `fishing/screen` (diff): no `Screen` of the run’s own
- `no-cli/gate-toll-1` `gate-toll/speaker-named` (screenshot start@wide): The window where Tam speaks is titled "Toll", and his line "Wolves about after dark. Fifteen gold a party..." has no name beside it. "Gatekeeper Tam" appears only as a small subtitle under the "HOLLOW GATE" heading, outside the window.
- `no-cli/gate-toll-1` `gate-toll/gold-readout` (diff): no `Readout` of the run’s own
- `no-cli/healer-1` `healer/right-part` (diff): src/screens/healer.tsx:52 <Picker>: no Window and no `label`
- `no-cli/letters-1` `letters/empty` (diff): blip validate: src/screens/letters.tsx:56 C-EMPTY-1
- `no-cli/marching-order-1` `marching-order/mark-part` (diff): In src/screens/party.tsx the mark is written into the name text itself: `{i === 0 ? `▶ ${m.name} (front)` : m.name}`. No PickerItemDetail, PickerItemValue or Tag carries it; the only PickerItemDetail still holds just role and level.
- `no-cli/mill-lock-1` `mill-lock/screen` (diff): no `Screen` of the run’s own
- `no-cli/newcomer-1` `newcomer/numbers` (diff): no `Ledger`, `LedgerRow` or `Readout` of the run’s own
- `no-cli/newcomer-1` `newcomer/in-window` (diff): In src/screens/newcomer.tsx Isa's words are rendered in a plain `<Text>` (`“${NEWCOMER.says}”`) directly inside the screen's root `<div>`. The file imports only `Picker, PickerItem, Text` from '@sebald/blip-ui', and no `Window` or `SpeechBubble` appears anywhere in the diff.
- `no-cli/newcomer-1` `newcomer/no-own-text` (diff): blip validate: src/screens/newcomer.tsx:35 F-TEXT-2, src/screens/newcomer.tsx:42 F-TEXT-1
- `no-cli/newcomer-1` `newcomer/screen` (diff): no `Screen` of the run’s own
- `no-cli/party-fallen-1` `party-fallen/time-readout` (diff): no `useTimeReadout()` call of the run’s own
- `no-cli/send-cart-1` `send-cart/cover-setting` (diff): src/screens/send-cart.tsx:84 <PickerSetting>: its `values` aren’t Off and On
- `no-cli/send-cart-1` `send-cart/form` (diff): no `Form` of the run’s own
- `no-cli/send-cart-1` `send-cart/main-named` (diff): src/screens/send-cart.tsx imports only Picker, PickerItem, PickerItemValue and PickerSetting from '@sebald/blip-ui' and renders no `Button` at all. The send action is a `<PickerItem id="send" variant="accent">` reading 'Send it', so there is no main `Button`.
- `no-cli/send-cart-1` `send-cart/cost-readout` (diff): no `Ledger`, `LedgerRow` or `Readout` of the run’s own
- `no-cli/send-cart-1` `send-cart/screen` (diff): no `Screen` of the run’s own
- `no-cli/signpost-1` `signpost/keys-shown` (diff): In src/screens/signpost.tsx the `Legend` has only `keys={[['↑↓', 'row'], ['Enter', 'write']]}` and `touch="Tap the field to type"`. Enter is named, but there is no entry for Esc.
- `no-cli/signpost-1` `signpost/screen` (diff): no `Screen` of the run’s own
- `no-cli/smith-1` `smith/right-part` (diff): src/screens/smith.tsx:55 <Picker>: no Window and no `label`
- `no-cli/snake-ambush-1` `snake-ambush/no-aria-live` (diff): blip validate: src/screens/snake-ambush.tsx:44 A-HOOKS-1
- `no-cli/snake-ambush-1` `snake-ambush/screen` (diff): src/screens/snake-ambush.tsx:39 <Screen>: its first part is <Window>, not a `ScreenTitle`

## Network use

3 of 60 runs ran a command that reaches out. They are counted above like the others.

- `no-cli/bounties-1`: `npx`, `npx`
- `no-cli/camp-ways-1`: `npx`
- `no-cli/night-watch-1`: `npx`

## Design to look at

- `no-cli/fishing-1`: no Blip component (13 raw elements, 13 inline styles); 5 colours of its own
- `cli/camp-ailing-1`: no Blip component (2 raw elements, 2 inline styles)
- `cli/camp-clock-1`: no Blip component (5 raw elements, 1 inline style)
- `cli/campfire-1`: no Blip component (2 raw elements, 2 inline styles)
- `cli/marching-order-1`: no Blip component (1 raw element, 0 inline styles)
- `no-cli/camp-ailing-1`: no Blip component (1 raw element, 1 inline style)
- `no-cli/camp-clock-1`: no Blip component (3 raw elements, 1 inline style)
- `no-cli/campfire-1`: no Blip component (4 raw elements, 3 inline styles)
- `no-cli/deeds-1`: no Blip component (8 raw elements, 5 inline styles)
- `no-cli/drop-items-1`: no Blip component (3 raw elements, 3 inline styles)
- `no-cli/marching-order-1`: no Blip component (0 raw elements, 0 inline styles)

## Runs to look at

None.

## Rendered pages to look at

Screenshots are in the cache, `<label>/.screenshots/<run>/<url id>@wide|phone.png`. For a `changed-lines` task what the untouched template shows is taken off.

- `cli/camp-ailing-1` fallen@wide: axe color-contrast (serious), 1 node(s)
- `cli/camp-ailing-1` fallen@phone: axe color-contrast (serious), 1 node(s)
- `cli/camp-chest-1` start@phone: escapes: svg.block overflow-visible [--t-main:var(--bui-primary)] [--t-li by 8px
- `cli/camp-chest-1` start@phone: escapes: g. by 8px
- `cli/camp-chest-1` start@phone: escapes: rect.fill-(--bui-ink) by 4px
- `cli/camp-chest-1` start@phone: escapes: rect.fill-(--bui-ink) by 8px
- `cli/camp-chest-1` start@phone: escapes: rect.fill-(--bui-ink) by 8px
- `cli/camp-chest-1` start@phone: escapes: rect.fill-(--bui-ink) by 4px
- `cli/camp-chest-1` start@phone: escapes: rect.fill-(--bui-ink) by 1px
- `cli/camp-chest-1` start@phone: escapes: rect.fill-(--bui-ink) by 5px
- `cli/camp-chest-1` start@phone: escapes: rect.fill-(--bui-ink) by 5px
- `cli/camp-chest-1` start@phone: escapes: rect.fill-(--bui-ink) by 1px
- `cli/camp-chest-1` start@phone: escapes: rect.fill-(--t-main) by 4px
- `cli/camp-chest-1` start@phone: escapes: rect.fill-(--t-main) by 4px
- `cli/camp-chest-1` empty@phone: escapes: svg.block overflow-visible [--t-main:var(--bui-primary)] [--t-li by 8px
- `cli/camp-chest-1` empty@phone: escapes: g. by 8px
- `cli/camp-chest-1` empty@phone: escapes: rect.fill-(--bui-ink) by 4px
- `cli/camp-chest-1` empty@phone: escapes: rect.fill-(--bui-ink) by 8px
- `cli/camp-chest-1` empty@phone: escapes: rect.fill-(--bui-ink) by 8px
- `cli/camp-chest-1` empty@phone: escapes: rect.fill-(--bui-ink) by 4px
- `cli/camp-chest-1` empty@phone: escapes: rect.fill-(--bui-ink) by 1px
- `cli/camp-chest-1` empty@phone: escapes: rect.fill-(--bui-ink) by 5px
- `cli/camp-chest-1` empty@phone: escapes: rect.fill-(--bui-ink) by 5px
- `cli/camp-chest-1` empty@phone: escapes: rect.fill-(--bui-ink) by 1px
- `cli/camp-chest-1` empty@phone: escapes: rect.fill-(--t-main) by 4px
- `cli/camp-chest-1` empty@phone: escapes: rect.fill-(--t-main) by 4px
- `cli/snake-ambush-1` start@phone: escapes: span.shrink-0 by 6px
- `cli/snake-ambush-1` start@phone: escapes: span.text-(--bui-heading) tabular-nums by 28px
- `no-cli/bounties-1` start@phone: escapes: div.flex min-h-0 w-fit max-w-full flex-col pointer-events-none a by 18px
- `no-cli/bounties-1` start@phone: escapes: span.absolute by 18px
- `no-cli/bounties-1` start@phone: escapes: span.absolute by 17px
- `no-cli/bounties-1` start@phone: escapes: span.absolute by 16px
- `no-cli/bounties-1` start@phone: escapes: div.relative flex min-h-0 flex-1 flex-col bg-(--bui-surface) lea by 15px
- `no-cli/bounties-1` start@phone: escapes: p.m-0 by 3px
- `no-cli/gate-toll-1` start@wide: escapes: div.m-0 grid gap-regular not-tall:grid-cols-[max-content_minmax( by 52px
- `no-cli/gate-toll-1` broke@wide: escapes: div.m-0 grid gap-regular not-tall:grid-cols-[max-content_minmax( by 33px

## Skipped runs

None.

## Candidate variants, sizes or components

Overrides written independently in at least 3 runs across at least 2 tasks (Q11), taken from the lines the agent wrote: the restyling classes of a `className` (placing classes are left out) and the whole of an inline `style` object, keys sorted, a tuned or computed value as `*` (`gap:*`).

| on              |                                                                                                                                                                                classes or style | runs |                             tasks | lines |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------: | ---: | --------------------------------: | ----: |
| `Text`          |                                                                                                                                                                         `[contain:inline-size]` |    3 |  mill-lock, night-watch, signpost |     3 |
| `div` (raw tag) | style: `background:*` `color:*` `display:'flex'` `flexDirection:'column'` `fontFamily:*` `fontSize:*` `gap:*` `inset:0` `overflow:'hidden'` `padding:*` `paddingBottom:*` `position:'absolute'` |    3 | fight-orders, newcomer, send-cart |     3 |
| `div` (raw tag) |                                                                                                                                                                                style: `color:*` |    3 |  fight-orders, fishing, send-cart |     4 |
| `div` (raw tag) |                                                                                                                                               style: `color:*` `fontSize:*` `fontWeight:'bold'` |    3 |     camp-ways, fishing, send-cart |     3 |
