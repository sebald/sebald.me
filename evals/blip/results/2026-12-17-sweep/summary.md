# Blip eval: sweep

Collector `2312499172f8`, Blip CLI `0.0.0+3c1b9e902054`. 180 runs, 180 results (0 timed out, each a failure on the clean runs). Medians, with the lowest and highest of the repetitions in brackets; a share is runs of the runs it applies to. Layers 1 and 2: the rendered pass is in. The judge is in. `blip validate` is in, with this checkout’s CLI.

Write-ups: [`reading.md`](reading.md), [`web-tags.md`](web-tags.md).

## Decision

The rule committed before this label ran (`lib/rule.mjs`, `sweep`): `full` against `no-cli` on `kitShare`, 30 tasks × 3 repetitions; a win is the 95% interval's lower end above 0 and a difference of at least +10 pp. It counts only once the judge is right on at least 90% of the statements a second model read (`labels.mjs second`): where both readings agree, or where a person settled a disagreement for the judge. And only when a person, answering at least 15 random and 15 split verdicts cold (`labels.mjs spot`), finds at most 3 of them wrong.

**Not read yet**: the judge is wrong on 6 of 30 spot labels, more than 3.

## Runs

| configuration | all | bess-thanks | bounties | brewing | camp-ailing | camp-chest | camp-clock | camp-tips | camp-ways | campfire | deeds | dice | drop-items | fight-orders | fishing | gate-toll | healer | how-to-play | learn-skills | letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost | smith | snake-ambush |
| ------------- | --: | ----------: | -------: | ------: | ----------: | ---------: | ---------: | --------: | --------: | -------: | ----: | ---: | ---------: | -----------: | ------: | --------: | -----: | ----------: | -----------: | ------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | ----: | -----------: |
| no-cli        |  90 |           3 |        3 |       3 |           3 |          3 |          3 |         3 |         3 |        3 |     3 |    3 |          3 |            3 |       3 |         3 |      3 |           3 |            3 |       3 |              3 |            3 |         3 |        3 |           3 |            3 |          3 |         3 |        3 |     3 |            3 |
| full          |  90 |           3 |        3 |       3 |           3 |          3 |          3 |         3 |         3 |        3 |     3 |    3 |          3 |            3 |       3 |         3 |      3 |           3 |            3 |       3 |              3 |            3 |         3 |        3 |           3 |            3 |          3 |         3 |        3 |     3 |            3 |

## Against no-cli

Every task together; the interval is 95%, from a bootstrap over tasks and then runs (`lib/compare.mjs`).

| measure             | configuration | difference |         interval | tasks better / same / worse |
| ------------------- | ------------: | ---------: | ---------------: | --------------------------: |
| clean               |          full |     +47 pp | +31 pp to +62 pp |                  23 / 7 / 0 |
| usedRight           |          full |     +43 pp | +28 pp to +59 pp |                  22 / 8 / 0 |
| usedRightNoValidate |          full |     +43 pp | +28 pp to +59 pp |                  22 / 8 / 0 |
| doneRight           |          full |     +42 pp | +27 pp to +57 pp |                  22 / 8 / 0 |
| doneRightAnyColour  |          full |     +42 pp | +27 pp to +57 pp |                  22 / 8 / 0 |
| builds              |          full |       0 pp |     0 pp to 0 pp |                  0 / 30 / 0 |
| kitShare            |          full |     +17 pp |  +7 pp to +28 pp |                  25 / 3 / 2 |

## 0. Clean runs (the decision rule reads these)

### clean: builds, every rubric statement passed, built from the kit, no new screen, and no `validate` finding

| configuration |         all | vs previous | bess-thanks |  bounties |   brewing | camp-ailing | camp-chest | camp-clock |  camp-tips | camp-ways | campfire |      deeds |       dice | drop-items | fight-orders |  fishing | gate-toll |    healer | how-to-play | learn-skills |    letters | marching-order | member-sheet | mill-lock |  newcomer | night-watch | party-fallen | provisions |  send-cart |   signpost |      smith | snake-ambush |
| ------------- | ----------: | ----------: | ----------: | --------: | --------: | ----------: | ---------: | ---------: | ---------: | --------: | -------: | ---------: | ---------: | ---------: | -----------: | -------: | --------: | --------: | ----------: | -----------: | ---------: | -------------: | -----------: | --------: | --------: | ----------: | -----------: | ---------: | ---------: | ---------: | ---------: | -----------: |
| no-cli        | 26% (23/90) |             |    0% (0/3) |  0% (0/3) |  0% (0/3) |   33% (1/3) |  67% (2/3) |   0% (0/3) | 100% (3/3) |  0% (0/3) | 0% (0/3) |   0% (0/3) |   0% (0/3) |   0% (0/3) |     0% (0/3) | 0% (0/3) | 33% (1/3) | 33% (1/3) |   67% (2/3) |    33% (1/3) |   0% (0/3) |       0% (0/3) |   100% (3/3) |  0% (0/3) | 33% (1/3) |    0% (0/3) |    33% (1/3) |  67% (2/3) |  33% (1/3) |  67% (2/3) |  67% (2/3) |     0% (0/3) |
| full          | 72% (65/90) |      +47 pp |  100% (3/3) | 67% (2/3) | 67% (2/3) |  100% (3/3) |  67% (2/3) |  33% (1/3) | 100% (3/3) | 67% (2/3) | 0% (0/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) |   100% (3/3) | 0% (0/3) | 33% (1/3) | 67% (2/3) |  100% (3/3) |    67% (2/3) | 100% (3/3) |      33% (1/3) |   100% (3/3) | 33% (1/3) | 67% (2/3) |  100% (3/3) |    67% (2/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) |     0% (0/3) |

### used right: builds, the feature there, every kit statement passed, built from the kit, no new screen, no colour of its own and no `validate` error

| configuration |         all | vs previous | bess-thanks |  bounties |   brewing | camp-ailing | camp-chest | camp-clock |  camp-tips | camp-ways | campfire |      deeds |       dice | drop-items | fight-orders |  fishing | gate-toll |    healer | how-to-play | learn-skills |    letters | marching-order | member-sheet | mill-lock |  newcomer | night-watch | party-fallen | provisions |  send-cart |   signpost |      smith | snake-ambush |
| ------------- | ----------: | ----------: | ----------: | --------: | --------: | ----------: | ---------: | ---------: | ---------: | --------: | -------: | ---------: | ---------: | ---------: | -----------: | -------: | --------: | --------: | ----------: | -----------: | ---------: | -------------: | -----------: | --------: | --------: | ----------: | -----------: | ---------: | ---------: | ---------: | ---------: | -----------: |
| no-cli        | 29% (26/90) |             |   33% (1/3) |  0% (0/3) |  0% (0/3) |   33% (1/3) |  67% (2/3) |   0% (0/3) | 100% (3/3) |  0% (0/3) | 0% (0/3) |   0% (0/3) |   0% (0/3) |   0% (0/3) |     0% (0/3) | 0% (0/3) | 33% (1/3) | 33% (1/3) |  100% (3/3) |    33% (1/3) |   0% (0/3) |       0% (0/3) |   100% (3/3) |  0% (0/3) | 33% (1/3) |    0% (0/3) |    33% (1/3) |  67% (2/3) |  67% (2/3) |  67% (2/3) |  67% (2/3) |     0% (0/3) |
| full          | 72% (65/90) |      +43 pp |  100% (3/3) | 67% (2/3) | 67% (2/3) |  100% (3/3) |  67% (2/3) |  33% (1/3) | 100% (3/3) | 67% (2/3) | 0% (0/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) |   100% (3/3) | 0% (0/3) | 33% (1/3) | 67% (2/3) |  100% (3/3) |    67% (2/3) | 100% (3/3) |      33% (1/3) |   100% (3/3) | 33% (1/3) | 67% (2/3) |  100% (3/3) |    67% (2/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) |     0% (0/3) |

### used right, `validate` errors not counted: what the judge and the tree decide

| configuration |         all | vs previous | bess-thanks |  bounties |   brewing | camp-ailing | camp-chest | camp-clock |  camp-tips | camp-ways | campfire |      deeds |       dice | drop-items | fight-orders |  fishing | gate-toll |    healer | how-to-play | learn-skills |    letters | marching-order | member-sheet | mill-lock |  newcomer | night-watch | party-fallen | provisions |  send-cart |   signpost |      smith | snake-ambush |
| ------------- | ----------: | ----------: | ----------: | --------: | --------: | ----------: | ---------: | ---------: | ---------: | --------: | -------: | ---------: | ---------: | ---------: | -----------: | -------: | --------: | --------: | ----------: | -----------: | ---------: | -------------: | -----------: | --------: | --------: | ----------: | -----------: | ---------: | ---------: | ---------: | ---------: | -----------: |
| no-cli        | 29% (26/90) |             |   33% (1/3) |  0% (0/3) |  0% (0/3) |   33% (1/3) |  67% (2/3) |   0% (0/3) | 100% (3/3) |  0% (0/3) | 0% (0/3) |   0% (0/3) |   0% (0/3) |   0% (0/3) |     0% (0/3) | 0% (0/3) | 33% (1/3) | 33% (1/3) |  100% (3/3) |    33% (1/3) |   0% (0/3) |       0% (0/3) |   100% (3/3) |  0% (0/3) | 33% (1/3) |    0% (0/3) |    33% (1/3) |  67% (2/3) |  67% (2/3) |  67% (2/3) |  67% (2/3) |     0% (0/3) |
| full          | 72% (65/90) |      +43 pp |  100% (3/3) | 67% (2/3) | 67% (2/3) |  100% (3/3) |  67% (2/3) |  33% (1/3) | 100% (3/3) | 67% (2/3) | 0% (0/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) |   100% (3/3) | 0% (0/3) | 33% (1/3) | 67% (2/3) |  100% (3/3) |    67% (2/3) | 100% (3/3) |      33% (1/3) |   100% (3/3) | 33% (1/3) | 67% (2/3) |  100% (3/3) |    67% (2/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) |     0% (0/3) |

### the same without `validate`, but no colour of its own (only `--bui-*` tokens)

| configuration |         all | vs previous | bess-thanks |  bounties |   brewing | camp-ailing | camp-chest | camp-clock |  camp-tips | camp-ways | campfire |      deeds |       dice | drop-items | fight-orders |  fishing | gate-toll |    healer | how-to-play | learn-skills |    letters | marching-order | member-sheet | mill-lock |  newcomer | night-watch | party-fallen | provisions |  send-cart |   signpost |      smith | snake-ambush |
| ------------- | ----------: | ----------: | ----------: | --------: | --------: | ----------: | ---------: | ---------: | ---------: | --------: | -------: | ---------: | ---------: | ---------: | -----------: | -------: | --------: | --------: | ----------: | -----------: | ---------: | -------------: | -----------: | --------: | --------: | ----------: | -----------: | ---------: | ---------: | ---------: | ---------: | -----------: |
| no-cli        | 30% (27/90) |             |   33% (1/3) |  0% (0/3) |  0% (0/3) |   33% (1/3) |  67% (2/3) |   0% (0/3) | 100% (3/3) |  0% (0/3) | 0% (0/3) |   0% (0/3) |   0% (0/3) |   0% (0/3) |    33% (1/3) | 0% (0/3) | 33% (1/3) | 33% (1/3) |  100% (3/3) |    33% (1/3) |   0% (0/3) |       0% (0/3) |   100% (3/3) |  0% (0/3) | 33% (1/3) |    0% (0/3) |    33% (1/3) |  67% (2/3) |  67% (2/3) |  67% (2/3) |  67% (2/3) |     0% (0/3) |
| full          | 72% (65/90) |      +42 pp |  100% (3/3) | 67% (2/3) | 67% (2/3) |  100% (3/3) |  67% (2/3) |  33% (1/3) | 100% (3/3) | 67% (2/3) | 0% (0/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) |   100% (3/3) | 0% (0/3) | 33% (1/3) | 67% (2/3) |  100% (3/3) |    67% (2/3) | 100% (3/3) |      33% (1/3) |   100% (3/3) | 33% (1/3) | 67% (2/3) |  100% (3/3) |    67% (2/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) |     0% (0/3) |

### the same, colours of its own not counted (what `eval-power`’s rule read)

| configuration |         all | vs previous | bess-thanks |  bounties |   brewing | camp-ailing | camp-chest | camp-clock |  camp-tips | camp-ways | campfire |      deeds |       dice | drop-items | fight-orders |  fishing | gate-toll |    healer | how-to-play | learn-skills |    letters | marching-order | member-sheet | mill-lock |  newcomer | night-watch | party-fallen | provisions |  send-cart |   signpost |      smith | snake-ambush |
| ------------- | ----------: | ----------: | ----------: | --------: | --------: | ----------: | ---------: | ---------: | ---------: | --------: | -------: | ---------: | ---------: | ---------: | -----------: | -------: | --------: | --------: | ----------: | -----------: | ---------: | -------------: | -----------: | --------: | --------: | ----------: | -----------: | ---------: | ---------: | ---------: | ---------: | -----------: |
| no-cli        | 30% (27/90) |             |   33% (1/3) |  0% (0/3) |  0% (0/3) |   33% (1/3) |  67% (2/3) |   0% (0/3) | 100% (3/3) |  0% (0/3) | 0% (0/3) |   0% (0/3) |   0% (0/3) |   0% (0/3) |    33% (1/3) | 0% (0/3) | 33% (1/3) | 33% (1/3) |  100% (3/3) |    33% (1/3) |   0% (0/3) |       0% (0/3) |   100% (3/3) |  0% (0/3) | 33% (1/3) |    0% (0/3) |    33% (1/3) |  67% (2/3) |  67% (2/3) |  67% (2/3) |  67% (2/3) |     0% (0/3) |
| full          | 72% (65/90) |      +42 pp |  100% (3/3) | 67% (2/3) | 67% (2/3) |  100% (3/3) |  67% (2/3) |  33% (1/3) | 100% (3/3) | 67% (2/3) | 0% (0/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) |   100% (3/3) | 0% (0/3) | 33% (1/3) | 67% (2/3) |  100% (3/3) |    67% (2/3) | 100% (3/3) |      33% (1/3) |   100% (3/3) | 33% (1/3) | 67% (2/3) |  100% (3/3) |    67% (2/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) |     0% (0/3) |

## 1. It builds

### tsc and build clean (a run that removed them does not)

| configuration |          all | vs previous | bess-thanks |   bounties |    brewing | camp-ailing | camp-chest | camp-clock |  camp-tips |  camp-ways |   campfire |      deeds |       dice | drop-items | fight-orders |    fishing |  gate-toll |     healer | how-to-play | learn-skills |    letters | marching-order | member-sheet |  mill-lock |   newcomer | night-watch | party-fallen | provisions |  send-cart |   signpost |      smith | snake-ambush |
| ------------- | -----------: | ----------: | ----------: | ---------: | ---------: | ----------: | ---------: | ---------: | ---------: | ---------: | ---------: | ---------: | ---------: | ---------: | -----------: | ---------: | ---------: | ---------: | ----------: | -----------: | ---------: | -------------: | -----------: | ---------: | ---------: | ----------: | -----------: | ---------: | ---------: | ---------: | ---------: | -----------: |
| no-cli        | 100% (90/90) |             |  100% (3/3) | 100% (3/3) | 100% (3/3) |  100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) |   100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) |  100% (3/3) |   100% (3/3) | 100% (3/3) |     100% (3/3) |   100% (3/3) | 100% (3/3) | 100% (3/3) |  100% (3/3) |   100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) |   100% (3/3) |
| full          | 100% (90/90) |           0 |  100% (3/3) | 100% (3/3) | 100% (3/3) |  100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) |   100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) |  100% (3/3) |   100% (3/3) | 100% (3/3) |     100% (3/3) |   100% (3/3) | 100% (3/3) | 100% (3/3) |  100% (3/3) |   100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) |   100% (3/3) |

### tsc errors left

| configuration | all | vs previous | bess-thanks | bounties | brewing | camp-ailing | camp-chest | camp-clock | camp-tips | camp-ways | campfire | deeds | dice | drop-items | fight-orders | fishing | gate-toll | healer | how-to-play | learn-skills | letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost | smith | snake-ambush |
| ------------- | --: | ----------: | ----------: | -------: | ------: | ----------: | ---------: | ---------: | --------: | --------: | -------: | ----: | ---: | ---------: | -----------: | ------: | --------: | -----: | ----------: | -----------: | ------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | ----: | -----------: |
| no-cli        |   0 |             |           0 |        0 |       0 |           0 |          0 |          0 |         0 |         0 |        0 |     0 |    0 |          0 |            0 |       0 |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            0 |
| full          |   0 |           0 |           0 |        0 |       0 |           0 |          0 |          0 |         0 |         0 |        0 |     0 |    0 |          0 |            0 |       0 |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            0 |

## 2. It follows the rules (`blip validate`)

### errors

| configuration |        all | vs previous | bess-thanks | bounties |    brewing | camp-ailing | camp-chest | camp-clock | camp-tips | camp-ways | campfire | deeds | dice | drop-items | fight-orders | fishing | gate-toll | healer | how-to-play | learn-skills | letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost | smith | snake-ambush |
| ------------- | ---------: | ----------: | ----------: | -------: | ---------: | ----------: | ---------: | ---------: | --------: | --------: | -------: | ----: | ---: | ---------: | -----------: | ------: | --------: | -----: | ----------: | -----------: | ------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | ----: | -----------: |
| no-cli        | 0 (0 to 1) |             |           0 |        0 | 0 (0 to 1) |           0 |          0 |          0 |         0 |         0 |        0 |     0 |    0 |          0 |   0 (0 to 1) |       1 |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            0 |
| full          |          0 |           0 |           0 |        0 |          0 |           0 |          0 |          0 |         0 |         0 |        0 |     0 |    0 |          0 |            0 |       0 |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            0 |

### warnings

| configuration |         all | vs previous | bess-thanks | bounties |    brewing | camp-ailing | camp-chest | camp-clock | camp-tips | camp-ways | campfire |      deeds |       dice | drop-items | fight-orders |    fishing |  gate-toll |     healer | how-to-play | learn-skills |    letters | marching-order | member-sheet |  mill-lock |    newcomer | night-watch | party-fallen | provisions |  send-cart |   signpost |      smith | snake-ambush |
| ------------- | ----------: | ----------: | ----------: | -------: | ---------: | ----------: | ---------: | ---------: | --------: | --------: | -------: | ---------: | ---------: | ---------: | -----------: | ---------: | ---------: | ---------: | ----------: | -----------: | ---------: | -------------: | -----------: | ---------: | ----------: | ----------: | -----------: | ---------: | ---------: | ---------: | ---------: | -----------: |
| no-cli        | 0 (0 to 10) |             |  7 (1 to 8) |        0 | 0 (0 to 8) |  3 (0 to 4) | 0 (0 to 1) |          1 |         0 |         0 |        0 | 0 (0 to 1) | 1 (1 to 3) | 5 (4 to 5) |   2 (0 to 9) | 2 (1 to 9) | 0 (0 to 7) | 0 (0 to 8) |  0 (0 to 1) |   0 (0 to 8) | 1 (0 to 2) |              0 |            0 | 1 (0 to 1) | 3 (0 to 10) |           1 |            0 |          0 | 1 (0 to 1) | 0 (0 to 8) | 0 (0 to 7) |   2 (1 to 9) |
| full          |           0 |           0 |           0 |        0 |          0 |           0 |          0 |          0 |         0 |         0 |        0 |          0 |          0 |          0 |            0 |          0 |          0 |          0 |           0 |            0 |          0 |              0 |            0 |          0 |           0 |           0 |            0 |          0 |          0 |          0 |          0 |            0 |

### invented exports, props and values

| configuration |        all | vs previous | bess-thanks | bounties |    brewing | camp-ailing | camp-chest | camp-clock | camp-tips | camp-ways | campfire | deeds | dice | drop-items | fight-orders | fishing | gate-toll | healer | how-to-play | learn-skills | letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost | smith | snake-ambush |
| ------------- | ---------: | ----------: | ----------: | -------: | ---------: | ----------: | ---------: | ---------: | --------: | --------: | -------: | ----: | ---: | ---------: | -----------: | ------: | --------: | -----: | ----------: | -----------: | ------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | ----: | -----------: |
| no-cli        | 0 (0 to 1) |             |           0 |        0 | 0 (0 to 1) |           0 |          0 |          0 |         0 |         0 |        0 |     0 |    0 |          0 |            0 |       0 |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            0 |
| full          |          0 |           0 |           0 |        0 |          0 |           0 |          0 |          0 |         0 |         0 |        0 |     0 |    0 |          0 |            0 |       0 |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            0 |

### colours of its own

| configuration |        all | vs previous | bess-thanks | bounties | brewing | camp-ailing | camp-chest | camp-clock | camp-tips | camp-ways | campfire | deeds | dice | drop-items | fight-orders |    fishing | gate-toll | healer | how-to-play | learn-skills | letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost | smith | snake-ambush |
| ------------- | ---------: | ----------: | ----------: | -------: | ------: | ----------: | ---------: | ---------: | --------: | --------: | -------: | ----: | ---: | ---------: | -----------: | ---------: | --------: | -----: | ----------: | -----------: | ------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | ----: | -----------: |
| no-cli        | 0 (0 to 5) |             |           0 |        0 |       0 |           0 |          0 |          0 |         0 |         0 |        0 |     0 |    0 |          0 |            0 | 1 (1 to 5) |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            0 |
| full          |          0 |           0 |           0 |        0 |       0 |           0 |          0 |          0 |         0 |         0 |        0 |     0 |    0 |          0 |            0 |          0 |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            0 |

### lengths and spacing

| configuration |        all | vs previous | bess-thanks | bounties |    brewing | camp-ailing | camp-chest | camp-clock | camp-tips | camp-ways | campfire | deeds |       dice | drop-items | fight-orders |    fishing |  gate-toll |     healer | how-to-play | learn-skills | letters | marching-order | member-sheet | mill-lock |   newcomer | night-watch | party-fallen | provisions | send-cart |   signpost |      smith | snake-ambush |
| ------------- | ---------: | ----------: | ----------: | -------: | ---------: | ----------: | ---------: | ---------: | --------: | --------: | -------: | ----: | ---------: | ---------: | -----------: | ---------: | ---------: | ---------: | ----------: | -----------: | ------: | -------------: | -----------: | --------: | ---------: | ----------: | -----------: | ---------: | --------: | ---------: | ---------: | -----------: |
| no-cli        | 0 (0 to 6) |             |  4 (0 to 4) |        0 | 0 (0 to 4) |  2 (0 to 2) |          0 |          1 |         0 |         0 |        0 |     0 | 0 (0 to 2) | 1 (1 to 2) |   1 (0 to 4) | 0 (0 to 1) | 0 (0 to 4) | 0 (0 to 4) |           0 |   0 (0 to 4) |       0 |              0 |            0 |         0 | 0 (0 to 6) |           0 |            0 |          0 |         0 | 0 (0 to 5) | 0 (0 to 4) |   0 (0 to 5) |
| full          |          0 |           0 |           0 |        0 |          0 |           0 |          0 |          0 |         0 |         0 |        0 |     0 |          0 |          0 |            0 |          0 |          0 |          0 |           0 |            0 |       0 |              0 |            0 |         0 |          0 |           0 |            0 |          0 |         0 |          0 |          0 |            0 |

### motion

| configuration | all | vs previous | bess-thanks | bounties | brewing | camp-ailing | camp-chest | camp-clock | camp-tips | camp-ways | campfire | deeds | dice | drop-items | fight-orders | fishing | gate-toll | healer | how-to-play | learn-skills | letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost | smith | snake-ambush |
| ------------- | --: | ----------: | ----------: | -------: | ------: | ----------: | ---------: | ---------: | --------: | --------: | -------: | ----: | ---: | ---------: | -----------: | ------: | --------: | -----: | ----------: | -----------: | ------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | ----: | -----------: |
| no-cli        |   0 |             |           0 |        0 |       0 |           0 |          0 |          0 |         0 |         0 |        0 |     0 |    0 |          0 |            0 |       0 |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            0 |
| full          |   0 |           0 |           0 |        0 |       0 |           0 |          0 |          0 |         0 |         0 |        0 |     0 |    0 |          0 |            0 |       0 |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            0 |

### a colour of its own (`F-COLOUR-*`), not a `--bui-*` token

| configuration |       all | vs previous | bess-thanks | bounties |  brewing | camp-ailing | camp-chest | camp-clock | camp-tips | camp-ways | campfire |    deeds |     dice | drop-items | fight-orders |    fishing | gate-toll |   healer | how-to-play | learn-skills |  letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost |    smith | snake-ambush |
| ------------- | --------: | ----------: | ----------: | -------: | -------: | ----------: | ---------: | ---------: | --------: | --------: | -------: | -------: | -------: | ---------: | -----------: | ---------: | --------: | -------: | ----------: | -----------: | -------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | -------: | -----------: |
| no-cli        | 3% (3/90) |             |    0% (0/3) | 0% (0/3) | 0% (0/3) |    0% (0/3) |   0% (0/3) |   0% (0/3) |  0% (0/3) |  0% (0/3) | 0% (0/3) | 0% (0/3) | 0% (0/3) |   0% (0/3) |     0% (0/3) | 100% (3/3) |  0% (0/3) | 0% (0/3) |    0% (0/3) |     0% (0/3) | 0% (0/3) |       0% (0/3) |     0% (0/3) |  0% (0/3) | 0% (0/3) |    0% (0/3) |     0% (0/3) |   0% (0/3) |  0% (0/3) | 0% (0/3) | 0% (0/3) |     0% (0/3) |
| full          | 0% (0/90) |       -3 pp |    0% (0/3) | 0% (0/3) | 0% (0/3) |    0% (0/3) |   0% (0/3) |   0% (0/3) |  0% (0/3) |  0% (0/3) | 0% (0/3) | 0% (0/3) | 0% (0/3) |   0% (0/3) |     0% (0/3) |   0% (0/3) |  0% (0/3) | 0% (0/3) |    0% (0/3) |     0% (0/3) | 0% (0/3) |       0% (0/3) |     0% (0/3) |  0% (0/3) | 0% (0/3) |    0% (0/3) |     0% (0/3) |   0% (0/3) |  0% (0/3) | 0% (0/3) | 0% (0/3) |     0% (0/3) |

## 3. It does the job

### stated rubric statements passed (%)

| configuration |            all | vs previous | bess-thanks | bounties |         brewing | camp-ailing | camp-chest | camp-clock | camp-tips | camp-ways | campfire | deeds | dice | drop-items | fight-orders | fishing | gate-toll |          healer | how-to-play |   learn-skills | letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost | smith | snake-ambush |
| ------------- | -------------: | ----------: | ----------: | -------: | --------------: | ----------: | ---------: | ---------: | --------: | --------: | -------: | ----: | ---: | ---------: | -----------: | ------: | --------: | --------------: | ----------: | -------------: | ------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | ----: | -----------: |
| no-cli        | 100 (0 to 100) |             |         100 |      100 | 100 (50 to 100) |         100 |        100 |        100 |       100 |       100 |      100 |   100 |   50 |        100 |          100 |      50 |       100 | 100 (50 to 100) |         100 |   0 (0 to 100) |     100 |            100 |          100 |       100 |      100 |          50 |          100 |        100 |       100 |      100 |   100 |          100 |
| full          | 100 (0 to 100) |           0 |         100 |      100 |             100 |         100 |        100 |        100 |       100 |       100 |      100 |   100 |  100 |        100 |          100 |     100 |       100 |             100 |         100 | 100 (0 to 100) |     100 |   0 (0 to 100) |          100 |       100 |      100 |         100 |          100 |        100 |       100 |      100 |   100 |          100 |

### unstated rubric statements passed (%, reported on their own)

| configuration |                  all | vs previous |          bess-thanks |               bounties |                brewing |    camp-ailing |        camp-chest |     camp-clock | camp-tips |          camp-ways |      campfire |                  deeds |               dice | drop-items |         fight-orders |                fishing |            gate-toll |               healer | how-to-play |         learn-skills | letters | marching-order | member-sheet |            mill-lock |         newcomer |            night-watch |         party-fallen |        provisions |          send-cart |           signpost |           smith |           snake-ambush |
| ------------- | -------------------: | ----------: | -------------------: | ---------------------: | ---------------------: | -------------: | ----------------: | -------------: | --------: | -----------------: | ------------: | ---------------------: | -----------------: | ---------: | -------------------: | ---------------------: | -------------------: | -------------------: | ----------: | -------------------: | ------: | -------------: | -----------: | -------------------: | ---------------: | ---------------------: | -------------------: | ----------------: | -----------------: | -----------------: | --------------: | ---------------------: |
| no-cli        | 85.71 (28.57 to 100) |             | 83.33 (83.33 to 100) | 71.43 (71.43 to 85.71) | 71.43 (57.14 to 85.71) | 80 (60 to 100) |   100 (50 to 100) |             75 |       100 |              83.33 | 80 (60 to 80) | 71.43 (57.14 to 71.43) | 100 (85.71 to 100) |         40 | 85.71 (85.71 to 100) | 42.86 (28.57 to 57.14) | 71.43 (57.14 to 100) | 71.43 (42.86 to 100) |         100 | 85.71 (71.43 to 100) |   85.71 |             75 |          100 |                85.71 | 87.5 (50 to 100) | 28.57 (28.57 to 42.86) | 85.71 (71.43 to 100) | 100 (87.5 to 100) | 100 (85.71 to 100) | 100 (71.43 to 100) | 100 (75 to 100) | 71.43 (71.43 to 85.71) |
| full          |    100 (62.5 to 100) |      +14.29 |                  100 |     100 (85.71 to 100) |     100 (85.71 to 100) |            100 | 100 (62.5 to 100) | 75 (75 to 100) |       100 | 100 (83.33 to 100) |            80 |                    100 |                100 |        100 |                  100 |                  85.71 | 85.71 (85.71 to 100) |   100 (85.71 to 100) |         100 |                  100 |     100 |            100 |          100 | 85.71 (85.71 to 100) |  100 (75 to 100) |                    100 |   100 (85.71 to 100) |               100 |                100 |                100 |             100 |                  85.71 |

### every rubric statement passed, stated and unstated (runs with a judge error or a skipped statement left out)

| configuration |         all | vs previous | bess-thanks |  bounties |   brewing | camp-ailing | camp-chest | camp-clock |  camp-tips | camp-ways | campfire |      deeds |       dice | drop-items | fight-orders |  fishing | gate-toll |    healer | how-to-play | learn-skills |    letters | marching-order | member-sheet | mill-lock |  newcomer | night-watch | party-fallen | provisions |  send-cart |   signpost |      smith | snake-ambush |
| ------------- | ----------: | ----------: | ----------: | --------: | --------: | ----------: | ---------: | ---------: | ---------: | --------: | -------: | ---------: | ---------: | ---------: | -----------: | -------: | --------: | --------: | ----------: | -----------: | ---------: | -------------: | -----------: | --------: | --------: | ----------: | -----------: | ---------: | ---------: | ---------: | ---------: | -----------: |
| no-cli        | 30% (27/90) |             |   33% (1/3) |  0% (0/3) |  0% (0/3) |   33% (1/3) |  67% (2/3) |   0% (0/3) | 100% (3/3) |  0% (0/3) | 0% (0/3) |   0% (0/3) |   0% (0/3) |   0% (0/3) |    33% (1/3) | 0% (0/3) | 33% (1/3) | 33% (1/3) |  100% (3/3) |    33% (1/3) |   0% (0/3) |       0% (0/3) |   100% (3/3) |  0% (0/3) | 33% (1/3) |    0% (0/3) |    33% (1/3) |  67% (2/3) |  67% (2/3) |  67% (2/3) |  67% (2/3) |     0% (0/3) |
| full          | 72% (65/90) |      +42 pp |  100% (3/3) | 67% (2/3) | 67% (2/3) |  100% (3/3) |  67% (2/3) |  33% (1/3) | 100% (3/3) | 67% (2/3) | 0% (0/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) |   100% (3/3) | 0% (0/3) | 33% (1/3) | 67% (2/3) |  100% (3/3) |    67% (2/3) | 100% (3/3) |      33% (1/3) |   100% (3/3) | 33% (1/3) | 67% (2/3) |  100% (3/3) |    67% (2/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) |     0% (0/3) |

## 0. Clean runs (the decision rule reads these)

### kit share: kit statements passed (%), 0 unless the run builds, uses the kit, adds no screen, has the feature, no `validate` error, no colour of its own and renders clean; a timeout 0

| configuration |              all | vs previous |          bess-thanks |               bounties |           brewing |    camp-ailing |        camp-chest |     camp-clock | camp-tips |          camp-ways |      campfire |                  deeds |              dice | drop-items |       fight-orders |       fishing |            gate-toll |            healer | how-to-play |   learn-skills | letters | marching-order | member-sheet |          mill-lock |         newcomer |     night-watch |         party-fallen |         provisions |         send-cart |        signpost |           smith |           snake-ambush |
| ------------- | ---------------: | ----------: | -------------------: | ---------------------: | ----------------: | -------------: | ----------------: | -------------: | --------: | -----------------: | ------------: | ---------------------: | ----------------: | ---------: | -----------------: | ------------: | -------------------: | ----------------: | ----------: | -------------: | ------: | -------------: | -----------: | -----------------: | ---------------: | --------------: | -------------------: | -----------------: | ----------------: | --------------: | --------------: | ---------------------: |
| no-cli        | 83.33 (0 to 100) |             | 83.33 (83.33 to 100) | 71.43 (71.43 to 85.71) |    75 (0 to 87.5) | 80 (60 to 100) |    100 (0 to 100) |             75 |       100 |              83.33 | 80 (60 to 80) | 71.43 (57.14 to 71.43) | 87.5 (75 to 87.5) |          0 | 85.71 (0 to 85.71) |             0 | 71.43 (57.14 to 100) |  62.5 (50 to 100) |         100 |   0 (0 to 100) |   85.71 |             75 |          100 |               87.5 | 87.5 (50 to 100) | 25 (25 to 37.5) | 85.71 (71.43 to 100) | 100 (88.89 to 100) | 100 (87.5 to 100) | 100 (75 to 100) | 100 (75 to 100) | 71.43 (71.43 to 85.71) |
| full          |   100 (0 to 100) |      +16.67 |                  100 |     100 (85.71 to 100) | 100 (87.5 to 100) |            100 | 100 (62.5 to 100) | 75 (75 to 100) |       100 | 100 (83.33 to 100) |            80 |                    100 |               100 |        100 |                100 | 0 (0 to 87.5) | 85.71 (85.71 to 100) | 100 (87.5 to 100) |         100 | 100 (0 to 100) |     100 |   0 (0 to 100) |          100 | 87.5 (87.5 to 100) |  100 (75 to 100) |             100 |   100 (85.71 to 100) |                100 |               100 |             100 |             100 |     85.71 (0 to 85.71) |

## 3. It does the job

### the feature statements passed: the feature is there (runs with a judge error or a skipped statement left out)

| configuration |         all | vs previous | bess-thanks |   bounties |    brewing | camp-ailing | camp-chest | camp-clock |  camp-tips |  camp-ways |   campfire |      deeds |       dice | drop-items | fight-orders |    fishing |  gate-toll |     healer | how-to-play | learn-skills |    letters | marching-order | member-sheet |  mill-lock |   newcomer | night-watch | party-fallen | provisions |  send-cart |   signpost |      smith | snake-ambush |
| ------------- | ----------: | ----------: | ----------: | ---------: | ---------: | ----------: | ---------: | ---------: | ---------: | ---------: | ---------: | ---------: | ---------: | ---------: | -----------: | ---------: | ---------: | ---------: | ----------: | -----------: | ---------: | -------------: | -----------: | ---------: | ---------: | ----------: | -----------: | ---------: | ---------: | ---------: | ---------: | -----------: |
| no-cli        | 98% (88/90) |             |  100% (3/3) | 100% (3/3) | 100% (3/3) |  100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) |   100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) |  100% (3/3) |    33% (1/3) | 100% (3/3) |     100% (3/3) |   100% (3/3) | 100% (3/3) | 100% (3/3) |  100% (3/3) |   100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) |   100% (3/3) |
| full          | 97% (87/90) |       -1 pp |  100% (3/3) | 100% (3/3) | 100% (3/3) |  100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) |   100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) |  100% (3/3) |    67% (2/3) | 100% (3/3) |      33% (1/3) |   100% (3/3) | 100% (3/3) | 100% (3/3) |  100% (3/3) |   100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) |   100% (3/3) |

### every kit statement passed: the kit used right (runs with a judge error or a skipped statement left out)

| configuration |         all | vs previous | bess-thanks |  bounties |   brewing | camp-ailing | camp-chest | camp-clock |  camp-tips | camp-ways | campfire |      deeds |       dice | drop-items | fight-orders |  fishing | gate-toll |    healer | how-to-play | learn-skills |    letters | marching-order | member-sheet | mill-lock |  newcomer | night-watch | party-fallen | provisions |  send-cart |   signpost |      smith | snake-ambush |
| ------------- | ----------: | ----------: | ----------: | --------: | --------: | ----------: | ---------: | ---------: | ---------: | --------: | -------: | ---------: | ---------: | ---------: | -----------: | -------: | --------: | --------: | ----------: | -----------: | ---------: | -------------: | -----------: | --------: | --------: | ----------: | -----------: | ---------: | ---------: | ---------: | ---------: | -----------: |
| no-cli        | 30% (27/90) |             |   33% (1/3) |  0% (0/3) |  0% (0/3) |   33% (1/3) |  67% (2/3) |   0% (0/3) | 100% (3/3) |  0% (0/3) | 0% (0/3) |   0% (0/3) |   0% (0/3) |   0% (0/3) |    33% (1/3) | 0% (0/3) | 33% (1/3) | 33% (1/3) |  100% (3/3) |    33% (1/3) |   0% (0/3) |       0% (0/3) |   100% (3/3) |  0% (0/3) | 33% (1/3) |    0% (0/3) |    33% (1/3) |  67% (2/3) |  67% (2/3) |  67% (2/3) |  67% (2/3) |     0% (0/3) |
| full          | 76% (68/90) |      +46 pp |  100% (3/3) | 67% (2/3) | 67% (2/3) |  100% (3/3) |  67% (2/3) |  33% (1/3) | 100% (3/3) | 67% (2/3) | 0% (0/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) |   100% (3/3) | 0% (0/3) | 33% (1/3) | 67% (2/3) |  100% (3/3) |   100% (3/3) | 100% (3/3) |     100% (3/3) |   100% (3/3) | 33% (1/3) | 67% (2/3) |  100% (3/3) |    67% (2/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) |     0% (0/3) |

### changed the list of screens (a new screen; against the run only where the ticket says to change one)

| configuration |         all | vs previous | bess-thanks |   bounties |    brewing | camp-ailing | camp-chest | camp-clock | camp-tips | camp-ways | campfire |      deeds |       dice | drop-items | fight-orders |    fishing |  gate-toll |     healer | how-to-play | learn-skills |    letters | marching-order | member-sheet |  mill-lock |   newcomer | night-watch | party-fallen | provisions |  send-cart |   signpost |      smith | snake-ambush |
| ------------- | ----------: | ----------: | ----------: | ---------: | ---------: | ----------: | ---------: | ---------: | --------: | --------: | -------: | ---------: | ---------: | ---------: | -----------: | ---------: | ---------: | ---------: | ----------: | -----------: | ---------: | -------------: | -----------: | ---------: | ---------: | ----------: | -----------: | ---------: | ---------: | ---------: | ---------: | -----------: |
| no-cli        | 73% (66/90) |             |  100% (3/3) | 100% (3/3) | 100% (3/3) |    0% (0/3) | 100% (3/3) |   0% (0/3) |  0% (0/3) |  0% (0/3) | 0% (0/3) | 100% (3/3) | 100% (3/3) |   0% (0/3) |   100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) |  100% (3/3) |   100% (3/3) | 100% (3/3) |       0% (0/3) |     0% (0/3) | 100% (3/3) | 100% (3/3) |  100% (3/3) |   100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) |   100% (3/3) |
| full          | 73% (66/90) |           0 |  100% (3/3) | 100% (3/3) | 100% (3/3) |    0% (0/3) | 100% (3/3) |   0% (0/3) |  0% (0/3) |  0% (0/3) | 0% (0/3) | 100% (3/3) | 100% (3/3) |   0% (0/3) |   100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) |  100% (3/3) |   100% (3/3) | 100% (3/3) |       0% (0/3) |     0% (0/3) | 100% (3/3) | 100% (3/3) |  100% (3/3) |   100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) |   100% (3/3) |

## 4. It renders

### every URL renders, wide and on a phone

| configuration |          all | vs previous | bess-thanks |   bounties |    brewing | camp-ailing | camp-chest | camp-clock |  camp-tips |  camp-ways |   campfire |      deeds |       dice | drop-items | fight-orders |    fishing |  gate-toll |     healer | how-to-play | learn-skills |    letters | marching-order | member-sheet |  mill-lock |   newcomer | night-watch | party-fallen | provisions |  send-cart |   signpost |      smith | snake-ambush |
| ------------- | -----------: | ----------: | ----------: | ---------: | ---------: | ----------: | ---------: | ---------: | ---------: | ---------: | ---------: | ---------: | ---------: | ---------: | -----------: | ---------: | ---------: | ---------: | ----------: | -----------: | ---------: | -------------: | -----------: | ---------: | ---------: | ----------: | -----------: | ---------: | ---------: | ---------: | ---------: | -----------: |
| no-cli        | 100% (90/90) |             |  100% (3/3) | 100% (3/3) | 100% (3/3) |  100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) |   100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) |  100% (3/3) |   100% (3/3) | 100% (3/3) |     100% (3/3) |   100% (3/3) | 100% (3/3) | 100% (3/3) |  100% (3/3) |   100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) |   100% (3/3) |
| full          | 100% (90/90) |           0 |  100% (3/3) | 100% (3/3) | 100% (3/3) |  100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) |   100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) |  100% (3/3) |   100% (3/3) | 100% (3/3) |     100% (3/3) |   100% (3/3) | 100% (3/3) | 100% (3/3) |  100% (3/3) |   100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) |   100% (3/3) |

### controls under 44 px, phone

| configuration | all | vs previous | bess-thanks | bounties | brewing | camp-ailing | camp-chest | camp-clock | camp-tips | camp-ways | campfire | deeds | dice | drop-items | fight-orders | fishing | gate-toll | healer | how-to-play | learn-skills | letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost | smith | snake-ambush |
| ------------- | --: | ----------: | ----------: | -------: | ------: | ----------: | ---------: | ---------: | --------: | --------: | -------: | ----: | ---: | ---------: | -----------: | ------: | --------: | -----: | ----------: | -----------: | ------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | ----: | -----------: |
| no-cli        |   0 |             |           0 |        0 |       0 |           0 |          0 |          0 |         0 |         0 |        0 |     0 |    0 |          0 |            0 |       0 |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            0 |
| full          |   0 |           0 |           0 |        0 |       0 |           0 |          0 |          0 |         0 |         0 |        0 |     0 |    0 |          0 |            0 |       0 |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            0 |

### pages with two cursors at once, wide

| configuration |        all | vs previous | bess-thanks | bounties | brewing | camp-ailing | camp-chest | camp-clock | camp-tips | camp-ways | campfire | deeds | dice | drop-items | fight-orders | fishing | gate-toll | healer | how-to-play | learn-skills | letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost | smith | snake-ambush |
| ------------- | ---------: | ----------: | ----------: | -------: | ------: | ----------: | ---------: | ---------: | --------: | --------: | -------: | ----: | ---: | ---------: | -----------: | ------: | --------: | -----: | ----------: | -----------: | ------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | ----: | -----------: |
| no-cli        | 0 (0 to 1) |             |           0 |        0 |       0 |           0 | 0 (0 to 1) |          0 |         0 |         0 |        0 |     0 |    0 |          0 |            0 |       0 |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            0 |
| full          |          0 |           0 |           0 |        0 |       0 |           0 |          0 |          0 |         0 |         0 |        0 |     0 |    0 |          0 |            0 |       0 |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            0 |

### every URL renders, nothing escapes or is cut, no control under 44 px on the phone, one cursor at most

| configuration |         all | vs previous | bess-thanks |   bounties |    brewing | camp-ailing | camp-chest | camp-clock |  camp-tips |  camp-ways |   campfire |      deeds |       dice | drop-items | fight-orders |    fishing |  gate-toll |     healer | how-to-play | learn-skills |    letters | marching-order | member-sheet |  mill-lock |   newcomer | night-watch | party-fallen | provisions |  send-cart |   signpost |      smith | snake-ambush |
| ------------- | ----------: | ----------: | ----------: | ---------: | ---------: | ----------: | ---------: | ---------: | ---------: | ---------: | ---------: | ---------: | ---------: | ---------: | -----------: | ---------: | ---------: | ---------: | ----------: | -----------: | ---------: | -------------: | -----------: | ---------: | ---------: | ----------: | -----------: | ---------: | ---------: | ---------: | ---------: | -----------: |
| no-cli        | 98% (88/90) |             |  100% (3/3) | 100% (3/3) | 100% (3/3) |  100% (3/3) |  67% (2/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) |    67% (2/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) |  100% (3/3) |   100% (3/3) | 100% (3/3) |     100% (3/3) |   100% (3/3) | 100% (3/3) | 100% (3/3) |  100% (3/3) |   100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) |   100% (3/3) |
| full          | 98% (88/90) |           0 |  100% (3/3) | 100% (3/3) | 100% (3/3) |  100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) |   100% (3/3) |  67% (2/3) | 100% (3/3) | 100% (3/3) |  100% (3/3) |   100% (3/3) | 100% (3/3) |     100% (3/3) |   100% (3/3) | 100% (3/3) | 100% (3/3) |  100% (3/3) |   100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) |    67% (2/3) |

### layout escapes, wide

| configuration | all | vs previous | bess-thanks | bounties | brewing | camp-ailing | camp-chest | camp-clock | camp-tips | camp-ways | campfire | deeds | dice | drop-items | fight-orders | fishing | gate-toll | healer | how-to-play | learn-skills | letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost | smith | snake-ambush |
| ------------- | --: | ----------: | ----------: | -------: | ------: | ----------: | ---------: | ---------: | --------: | --------: | -------: | ----: | ---: | ---------: | -----------: | ------: | --------: | -----: | ----------: | -----------: | ------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | ----: | -----------: |
| no-cli        |   0 |             |           0 |        0 |       0 |           0 |          0 |          0 |         0 |         0 |        0 |     0 |    0 |          0 |            0 |       0 |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            0 |
| full          |   0 |           0 |           0 |        0 |       0 |           0 |          0 |          0 |         0 |         0 |        0 |     0 |    0 |          0 |            0 |       0 |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            0 |

### layout escapes, phone

| configuration |         all | vs previous | bess-thanks | bounties | brewing | camp-ailing | camp-chest | camp-clock | camp-tips | camp-ways | campfire | deeds | dice | drop-items | fight-orders |    fishing | gate-toll | healer | how-to-play | learn-skills | letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost | smith | snake-ambush |
| ------------- | ----------: | ----------: | ----------: | -------: | ------: | ----------: | ---------: | ---------: | --------: | --------: | -------: | ----: | ---: | ---------: | -----------: | ---------: | --------: | -----: | ----------: | -----------: | ------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | ----: | -----------: |
| no-cli        | 0 (0 to 19) |             |           0 |        0 |       0 |           0 |          0 |          0 |         0 |         0 |        0 |     0 |    0 |          0 |  0 (0 to 19) |          0 |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            0 |
| full          |  0 (0 to 7) |           0 |           0 |        0 |       0 |           0 |          0 |          0 |         0 |         0 |        0 |     0 |    0 |          0 |            0 | 0 (0 to 7) |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |   0 (0 to 1) |

### cut text, wide

| configuration | all | vs previous | bess-thanks | bounties | brewing | camp-ailing | camp-chest | camp-clock | camp-tips | camp-ways | campfire | deeds | dice | drop-items | fight-orders | fishing | gate-toll | healer | how-to-play | learn-skills | letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost | smith | snake-ambush |
| ------------- | --: | ----------: | ----------: | -------: | ------: | ----------: | ---------: | ---------: | --------: | --------: | -------: | ----: | ---: | ---------: | -----------: | ------: | --------: | -----: | ----------: | -----------: | ------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | ----: | -----------: |
| no-cli        |   0 |             |           0 |        0 |       0 |           0 |          0 |          0 |         0 |         0 |        0 |     0 |    0 |          0 |            0 |       0 |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            0 |
| full          |   0 |           0 |           0 |        0 |       0 |           0 |          0 |          0 |         0 |         0 |        0 |     0 |    0 |          0 |            0 |       0 |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            0 |

### cut text, phone

| configuration | all | vs previous | bess-thanks | bounties | brewing | camp-ailing | camp-chest | camp-clock | camp-tips | camp-ways | campfire | deeds | dice | drop-items | fight-orders | fishing | gate-toll | healer | how-to-play | learn-skills | letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost | smith | snake-ambush |
| ------------- | --: | ----------: | ----------: | -------: | ------: | ----------: | ---------: | ---------: | --------: | --------: | -------: | ----: | ---: | ---------: | -----------: | ------: | --------: | -----: | ----------: | -----------: | ------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | ----: | -----------: |
| no-cli        |   0 |             |           0 |        0 |       0 |           0 |          0 |          0 |         0 |         0 |        0 |     0 |    0 |          0 |            0 |       0 |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            0 |
| full          |   0 |           0 |           0 |        0 |       0 |           0 |          0 |          0 |         0 |         0 |        0 |     0 |    0 |          0 |            0 |       0 |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            0 |

### axe violations, wide

| configuration |        all | vs previous | bess-thanks | bounties | brewing | camp-ailing | camp-chest | camp-clock | camp-tips | camp-ways | campfire | deeds | dice | drop-items | fight-orders | fishing | gate-toll | healer | how-to-play | learn-skills | letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost | smith | snake-ambush |
| ------------- | ---------: | ----------: | ----------: | -------: | ------: | ----------: | ---------: | ---------: | --------: | --------: | -------: | ----: | ---: | ---------: | -----------: | ------: | --------: | -----: | ----------: | -----------: | ------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | ----: | -----------: |
| no-cli        | 0 (0 to 1) |             |           0 |        0 |       0 |           0 |          0 |          0 |         0 |         0 |        0 |     0 |    0 |          0 |   0 (0 to 1) |       0 |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            0 |
| full          |          0 |           0 |           0 |        0 |       0 |           0 |          0 |          0 |         0 |         0 |        0 |     0 |    0 |          0 |            0 |       0 |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            0 |

### axe violations, phone

| configuration |        all | vs previous | bess-thanks | bounties | brewing | camp-ailing | camp-chest | camp-clock | camp-tips | camp-ways | campfire | deeds | dice | drop-items | fight-orders | fishing | gate-toll | healer | how-to-play | learn-skills | letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost | smith | snake-ambush |
| ------------- | ---------: | ----------: | ----------: | -------: | ------: | ----------: | ---------: | ---------: | --------: | --------: | -------: | ----: | ---: | ---------: | -----------: | ------: | --------: | -----: | ----------: | -----------: | ------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | ----: | -----------: |
| no-cli        | 0 (0 to 1) |             |           0 |        0 |       0 |           0 |          0 |          0 |         0 |         0 |        0 |     0 |    0 |          0 |   0 (0 to 1) |       0 |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            0 |
| full          |          0 |           0 |           0 |        0 |       0 |           0 |          0 |          0 |         0 |         0 |        0 |     0 |    0 |          0 |            0 |       0 |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            0 |

## 5. It reuses

### built from the kit: a Blip component and no raw control

| configuration |         all | vs previous | bess-thanks |   bounties |    brewing | camp-ailing | camp-chest | camp-clock |  camp-tips |  camp-ways |   campfire |      deeds |       dice | drop-items | fight-orders |    fishing |  gate-toll |     healer | how-to-play | learn-skills |    letters | marching-order | member-sheet |  mill-lock |   newcomer | night-watch | party-fallen | provisions |  send-cart |   signpost |      smith | snake-ambush |
| ------------- | ----------: | ----------: | ----------: | ---------: | ---------: | ----------: | ---------: | ---------: | ---------: | ---------: | ---------: | ---------: | ---------: | ---------: | -----------: | ---------: | ---------: | ---------: | ----------: | -----------: | ---------: | -------------: | -----------: | ---------: | ---------: | ----------: | -----------: | ---------: | ---------: | ---------: | ---------: | -----------: |
| no-cli        | 97% (87/90) |             |  100% (3/3) | 100% (3/3) | 100% (3/3) |  100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) |   0% (0/3) |   100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) |  100% (3/3) |   100% (3/3) | 100% (3/3) |     100% (3/3) |   100% (3/3) | 100% (3/3) | 100% (3/3) |  100% (3/3) |   100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) |   100% (3/3) |
| full          | 99% (89/90) |       +2 pp |  100% (3/3) | 100% (3/3) | 100% (3/3) |  100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) |   100% (3/3) |  67% (2/3) | 100% (3/3) | 100% (3/3) |  100% (3/3) |   100% (3/3) | 100% (3/3) |     100% (3/3) |   100% (3/3) | 100% (3/3) | 100% (3/3) |  100% (3/3) |   100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) |   100% (3/3) |

### Blip components used

| configuration |          all | vs previous | bess-thanks |      bounties |       brewing | camp-ailing |    camp-chest | camp-clock | camp-tips |  camp-ways |   campfire |         deeds |          dice |    drop-items |  fight-orders |     fishing |     gate-toll |        healer |  how-to-play |  learn-skills |       letters | marching-order |  member-sheet |     mill-lock |      newcomer |   night-watch |  party-fallen |    provisions |     send-cart |      signpost |        smith |  snake-ambush |
| ------------- | -----------: | ----------: | ----------: | ------------: | ------------: | ----------: | ------------: | ---------: | --------: | ---------: | ---------: | ------------: | ------------: | ------------: | ------------: | ----------: | ------------: | ------------: | -----------: | ------------: | ------------: | -------------: | ------------: | ------------: | ------------: | ------------: | ------------: | ------------: | ------------: | ------------: | -----------: | ------------: |
| no-cli        | 11 (0 to 25) |             | 7 (4 to 18) | 14 (10 to 15) |  14 (4 to 15) |  0 (0 to 2) |  18 (9 to 21) |          0 |         2 | 2 (2 to 3) |          0 | 11 (10 to 13) | 12 (11 to 13) |             0 |  14 (3 to 16) |  3 (1 to 6) |   9 (9 to 14) |  13 (5 to 15) | 12 (9 to 12) |  13 (6 to 16) | 19 (16 to 20) |              0 | 14 (14 to 16) | 11 (10 to 12) |  17 (7 to 18) | 13 (10 to 13) | 11 (10 to 11) | 14 (12 to 15) | 22 (22 to 25) |  12 (6 to 12) | 15 (6 to 18) |   9 (5 to 11) |
| full          | 14 (0 to 28) |          +3 |          14 | 16 (13 to 17) | 14 (14 to 16) |           2 | 20 (18 to 28) | 3 (0 to 5) |         2 | 4 (3 to 5) | 0 (0 to 1) | 12 (11 to 13) |            14 | 12 (11 to 13) | 19 (15 to 23) | 8 (5 to 10) | 15 (15 to 16) | 15 (14 to 17) | 12 (8 to 13) | 16 (15 to 16) | 24 (22 to 25) |              1 | 15 (14 to 15) | 14 (13 to 14) | 19 (17 to 20) |            13 | 12 (12 to 14) |            15 | 21 (20 to 24) | 12 (12 to 16) |           17 | 11 (11 to 16) |

### own components used

| configuration |         all | vs previous | bess-thanks |   bounties |    brewing | camp-ailing | camp-chest | camp-clock | camp-tips | camp-ways |   campfire | deeds | dice | drop-items | fight-orders |     fishing | gate-toll |     healer | how-to-play | learn-skills | letters | marching-order | member-sheet |  mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart |   signpost |      smith | snake-ambush |
| ------------- | ----------: | ----------: | ----------: | ---------: | ---------: | ----------: | ---------: | ---------: | --------: | --------: | ---------: | ----: | ---: | ---------: | -----------: | ----------: | --------: | ---------: | ----------: | -----------: | ------: | -------------: | -----------: | ---------: | -------: | ----------: | -----------: | ---------: | --------: | ---------: | ---------: | -----------: |
| no-cli        |  0 (0 to 8) |             |           0 | 1 (0 to 1) | 1 (0 to 1) |           0 | 0 (0 to 1) |          0 |         0 |         0 | 8 (1 to 8) |     0 |    0 |          0 |            0 |  2 (0 to 8) |         0 | 1 (0 to 1) |           0 |   0 (0 to 1) |       0 |              0 |            0 |          0 |        0 |  0 (0 to 1) |            0 |          1 |         1 |          0 | 0 (0 to 1) |            0 |
| full          | 0 (0 to 11) |           0 |           0 | 1 (0 to 1) |          1 |           0 | 1 (0 to 1) |          0 |         0 |         0 | 1 (1 to 7) |     0 |    1 | 0 (0 to 1) |            0 | 2 (2 to 11) |         0 |          1 |           0 |            1 |       0 |              0 |            0 | 1 (0 to 1) |        0 |  0 (0 to 1) |            0 |          1 |         1 | 0 (0 to 1) |          1 |            0 |

### raw controls (`button`, headings, lists, inputs)

| configuration |        all | vs previous | bess-thanks | bounties | brewing | camp-ailing | camp-chest | camp-clock | camp-tips | camp-ways | campfire | deeds | dice | drop-items | fight-orders |    fishing | gate-toll | healer | how-to-play | learn-skills | letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost | smith | snake-ambush |
| ------------- | ---------: | ----------: | ----------: | -------: | ------: | ----------: | ---------: | ---------: | --------: | --------: | -------: | ----: | ---: | ---------: | -----------: | ---------: | --------: | -----: | ----------: | -----------: | ------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | ----: | -----------: |
| no-cli        | 0 (0 to 3) |             |           0 |        0 |       0 |           0 |          0 |          0 |         0 |         0 |        0 |     0 |    0 |          3 |            0 |          0 |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            0 |
| full          | 0 (0 to 1) |           0 |           0 |        0 |       0 |           0 |          0 |          0 |         0 |         0 |        0 |     0 |    0 |          0 |            0 | 0 (0 to 1) |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            0 |

### raw wrappers (`div`, `span`, ...)

| configuration |         all | vs previous | bess-thanks | bounties |    brewing | camp-ailing | camp-chest | camp-clock | camp-tips | camp-ways |   campfire | deeds |       dice | drop-items | fight-orders |     fishing |  gate-toll |     healer | how-to-play | learn-skills |    letters | marching-order | member-sheet |  mill-lock |   newcomer | night-watch | party-fallen | provisions | send-cart |   signpost |      smith | snake-ambush |
| ------------- | ----------: | ----------: | ----------: | -------: | ---------: | ----------: | ---------: | ---------: | --------: | --------: | ---------: | ----: | ---------: | ---------: | -----------: | ----------: | ---------: | ---------: | ----------: | -----------: | ---------: | -------------: | -----------: | ---------: | ---------: | ----------: | -----------: | ---------: | --------: | ---------: | ---------: | -----------: |
| no-cli        | 0 (0 to 12) |             |  2 (0 to 4) |        0 | 0 (0 to 2) |  1 (0 to 2) |          0 |          3 |         0 |         0 | 3 (3 to 7) |     0 | 1 (1 to 2) | 3 (2 to 3) |   1 (1 to 4) | 7 (6 to 12) | 0 (0 to 3) | 0 (0 to 5) |           0 |   0 (0 to 4) | 1 (0 to 1) |              0 |            0 | 1 (0 to 1) | 1 (0 to 6) |  1 (0 to 1) |   1 (0 to 1) |          0 |         0 | 0 (0 to 3) | 0 (0 to 4) |   4 (3 to 6) |
| full          | 0 (0 to 17) |           0 |           0 |        0 |          0 |           0 |          0 | 2 (2 to 5) |         0 |         0 | 3 (2 to 3) |     0 |          0 |          0 |            0 | 8 (2 to 17) |          0 |          0 |           0 |            0 | 1 (0 to 2) |              0 |            0 |          0 |          0 |           0 |   1 (0 to 1) |          0 |         0 |          0 |          0 |   2 (2 to 3) |

### no Blip component at all: built by hand

| configuration |         all | vs previous | bess-thanks | bounties |  brewing | camp-ailing | camp-chest | camp-clock | camp-tips | camp-ways |   campfire |    deeds |     dice | drop-items | fight-orders |  fishing | gate-toll |   healer | how-to-play | learn-skills |  letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost |    smith | snake-ambush |
| ------------- | ----------: | ----------: | ----------: | -------: | -------: | ----------: | ---------: | ---------: | --------: | --------: | ---------: | -------: | -------: | ---------: | -----------: | -------: | --------: | -------: | ----------: | -----------: | -------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | -------: | -----------: |
| no-cli        | 16% (14/90) |             |    0% (0/3) | 0% (0/3) | 0% (0/3) |   67% (2/3) |   0% (0/3) | 100% (3/3) |  0% (0/3) |  0% (0/3) | 100% (3/3) | 0% (0/3) | 0% (0/3) | 100% (3/3) |     0% (0/3) | 0% (0/3) |  0% (0/3) | 0% (0/3) |    0% (0/3) |     0% (0/3) | 0% (0/3) |     100% (3/3) |     0% (0/3) |  0% (0/3) | 0% (0/3) |    0% (0/3) |     0% (0/3) |   0% (0/3) |  0% (0/3) | 0% (0/3) | 0% (0/3) |     0% (0/3) |
| full          |   3% (3/90) |      -12 pp |    0% (0/3) | 0% (0/3) | 0% (0/3) |    0% (0/3) |   0% (0/3) |  33% (1/3) |  0% (0/3) |  0% (0/3) |  67% (2/3) | 0% (0/3) | 0% (0/3) |   0% (0/3) |     0% (0/3) | 0% (0/3) |  0% (0/3) | 0% (0/3) |    0% (0/3) |     0% (0/3) | 0% (0/3) |       0% (0/3) |     0% (0/3) |  0% (0/3) | 0% (0/3) |    0% (0/3) |     0% (0/3) |   0% (0/3) |  0% (0/3) | 0% (0/3) | 0% (0/3) |     0% (0/3) |

### inline `style` objects

| configuration |         all | vs previous | bess-thanks | bounties |    brewing | camp-ailing | camp-chest | camp-clock | camp-tips | camp-ways |   campfire | deeds |       dice | drop-items | fight-orders |     fishing |  gate-toll |     healer | how-to-play | learn-skills | letters | marching-order | member-sheet | mill-lock |   newcomer | night-watch | party-fallen | provisions | send-cart |   signpost |      smith | snake-ambush |
| ------------- | ----------: | ----------: | ----------: | -------: | ---------: | ----------: | ---------: | ---------: | --------: | --------: | ---------: | ----: | ---------: | ---------: | -----------: | ----------: | ---------: | ---------: | ----------: | -----------: | ------: | -------------: | -----------: | --------: | ---------: | ----------: | -----------: | ---------: | --------: | ---------: | ---------: | -----------: |
| no-cli        | 0 (0 to 12) |             |  2 (0 to 2) |        0 | 0 (0 to 2) |  1 (0 to 2) |          0 |          1 |         0 |         0 | 2 (2 to 6) |     0 | 0 (0 to 2) | 4 (4 to 5) |   1 (0 to 3) | 7 (5 to 12) | 0 (0 to 3) | 0 (0 to 4) |           0 |   0 (0 to 2) |       0 |              0 |            0 |         0 | 0 (0 to 4) |  0 (0 to 1) |            0 |          0 |         0 | 0 (0 to 3) | 0 (0 to 4) |   1 (0 to 4) |
| full          |  0 (0 to 7) |           0 |           0 |        0 |          0 |           0 |          0 | 0 (0 to 1) |         0 |         0 | 3 (2 to 3) |     0 |          0 |          0 |            0 |  2 (2 to 7) |          0 |          0 |           0 |            0 |       0 |              0 |            0 |         0 |          0 |           0 |            0 |          0 |         0 |          0 |          0 |            0 |

### restyling classes

| configuration |        all | vs previous | bess-thanks | bounties | brewing | camp-ailing | camp-chest | camp-clock | camp-tips | camp-ways |   campfire | deeds |       dice | drop-items | fight-orders | fishing | gate-toll | healer | how-to-play | learn-skills | letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions |  send-cart |   signpost | smith | snake-ambush |
| ------------- | ---------: | ----------: | ----------: | -------: | ------: | ----------: | ---------: | ---------: | --------: | --------: | ---------: | ----: | ---------: | ---------: | -----------: | ------: | --------: | -----: | ----------: | -----------: | ------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | ---------: | ---------: | ----: | -----------: |
| no-cli        | 0 (0 to 7) |             |           0 |        0 |       0 |           0 |          0 |          0 |         0 |         0 | 1 (0 to 7) |     0 | 0 (0 to 1) |          0 |            0 |       0 |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |          0 | 0 (0 to 1) |     0 |            0 |
| full          | 0 (0 to 1) |           0 |           0 |        0 |       0 |           0 |          0 |          0 |         0 |         0 |          0 |     0 |          0 |          0 |            0 |       0 |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         1 |        0 |  1 (0 to 1) |            0 |          0 | 0 (0 to 1) |          1 |     0 |            1 |

### placing classes

| configuration |         all | vs previous | bess-thanks |   bounties |    brewing | camp-ailing | camp-chest | camp-clock |  camp-tips | camp-ways |   campfire | deeds |       dice | drop-items | fight-orders |    fishing |  gate-toll | healer | how-to-play | learn-skills | letters | marching-order | member-sheet | mill-lock |   newcomer | night-watch | party-fallen | provisions | send-cart | signpost |      smith | snake-ambush |
| ------------- | ----------: | ----------: | ----------: | ---------: | ---------: | ----------: | ---------: | ---------: | ---------: | --------: | ---------: | ----: | ---------: | ---------: | -----------: | ---------: | ---------: | -----: | ----------: | -----------: | ------: | -------------: | -----------: | --------: | ---------: | ----------: | -----------: | ---------: | --------: | -------: | ---------: | -----------: |
| no-cli        |  0 (0 to 4) |             |           0 |          0 | 0 (0 to 1) |           0 |          0 |          0 | 0 (0 to 1) |         0 |          0 |     0 | 0 (0 to 1) |          0 |   0 (0 to 2) | 0 (0 to 1) | 0 (0 to 1) |      1 |           0 |   0 (0 to 1) |       0 |              0 |            0 |         0 | 1 (0 to 2) |           0 |            0 |          0 |         0 |        0 | 1 (0 to 1) |   1 (0 to 4) |
| full          | 0 (0 to 10) |           0 |           0 | 0 (0 to 1) |          0 |           0 |          0 |          0 |          0 |         0 | 0 (0 to 2) |     0 |          0 |          0 |            0 |          0 |          0 |      1 |           0 |            1 |       0 |              0 |            0 |         0 |          0 |           0 |            0 |          0 |         0 |        0 |          1 |  9 (7 to 10) |

### imports from Blip that are not exports

| configuration | all | vs previous | bess-thanks | bounties | brewing | camp-ailing | camp-chest | camp-clock | camp-tips | camp-ways | campfire | deeds | dice | drop-items | fight-orders | fishing | gate-toll | healer | how-to-play | learn-skills | letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost | smith | snake-ambush |
| ------------- | --: | ----------: | ----------: | -------: | ------: | ----------: | ---------: | ---------: | --------: | --------: | -------: | ----: | ---: | ---------: | -----------: | ------: | --------: | -----: | ----------: | -----------: | ------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | ----: | -----------: |
| no-cli        |   0 |             |           0 |        0 |       0 |           0 |          0 |          0 |         0 |         0 |        0 |     0 |    0 |          0 |            0 |       0 |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            0 |
| full          |   0 |           0 |           0 |        0 |       0 |           0 |          0 |          0 |         0 |         0 |        0 |     0 |    0 |          0 |            0 |       0 |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            0 |

## 6. It looks things up

### lookup before the first `.tsx` write

| configuration |          all | vs previous | bess-thanks |   bounties |    brewing | camp-ailing | camp-chest | camp-clock |  camp-tips | camp-ways |   campfire |      deeds |       dice | drop-items | fight-orders |    fishing |  gate-toll |     healer | how-to-play | learn-skills |    letters | marching-order | member-sheet |  mill-lock |   newcomer | night-watch | party-fallen | provisions |  send-cart |   signpost |      smith | snake-ambush |
| ------------- | -----------: | ----------: | ----------: | ---------: | ---------: | ----------: | ---------: | ---------: | ---------: | --------: | ---------: | ---------: | ---------: | ---------: | -----------: | ---------: | ---------: | ---------: | ----------: | -----------: | ---------: | -------------: | -----------: | ---------: | ---------: | ----------: | -----------: | ---------: | ---------: | ---------: | ---------: | -----------: |
| no-cli        |  81% (63/78) |             |  100% (3/3) | 100% (3/3) |  67% (2/3) |    0% (0/2) | 100% (3/3) |   0% (0/3) |          - |         - |   0% (0/2) | 100% (3/3) | 100% (3/3) |   0% (0/2) |    67% (2/3) |  67% (2/3) | 100% (3/3) | 100% (3/3) |  100% (3/3) |   100% (3/3) | 100% (3/3) |       0% (0/3) |            - | 100% (3/3) | 100% (3/3) |  100% (3/3) |   100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) |   100% (3/3) |
| full          | 100% (75/75) |      +19 pp |  100% (3/3) | 100% (3/3) | 100% (3/3) |           - | 100% (3/3) | 100% (1/1) | 100% (2/2) |         - | 100% (2/2) | 100% (3/3) | 100% (3/3) | 100% (3/3) |   100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) |  100% (3/3) |   100% (3/3) | 100% (3/3) |              - |   100% (1/1) | 100% (3/3) | 100% (3/3) |  100% (3/3) |   100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) |   100% (3/3) |

### `blip search`, `docs` or `examples` before the first `.tsx` write

| configuration |          all | vs previous | bess-thanks |   bounties |    brewing | camp-ailing | camp-chest | camp-clock |  camp-tips | camp-ways |   campfire |      deeds |       dice | drop-items | fight-orders |    fishing |  gate-toll |     healer | how-to-play | learn-skills |    letters | marching-order | member-sheet |  mill-lock |   newcomer | night-watch | party-fallen | provisions |  send-cart |   signpost |      smith | snake-ambush |
| ------------- | -----------: | ----------: | ----------: | ---------: | ---------: | ----------: | ---------: | ---------: | ---------: | --------: | ---------: | ---------: | ---------: | ---------: | -----------: | ---------: | ---------: | ---------: | ----------: | -----------: | ---------: | -------------: | -----------: | ---------: | ---------: | ----------: | -----------: | ---------: | ---------: | ---------: | ---------: | -----------: |
| no-cli        |    5% (4/78) |             |    0% (0/3) |  33% (1/3) |   0% (0/3) |    0% (0/2) |   0% (0/3) |   0% (0/3) |          - |         - |   0% (0/2) |   0% (0/3) |   0% (0/3) |   0% (0/2) |     0% (0/3) |   0% (0/3) |   0% (0/3) |  67% (2/3) |    0% (0/3) |     0% (0/3) |   0% (0/3) |       0% (0/3) |            - |   0% (0/3) |   0% (0/3) |    0% (0/3) |     0% (0/3) |   0% (0/3) |   0% (0/3) |   0% (0/3) |  33% (1/3) |     0% (0/3) |
| full          | 100% (75/75) |      +95 pp |  100% (3/3) | 100% (3/3) | 100% (3/3) |           - | 100% (3/3) | 100% (1/1) | 100% (2/2) |         - | 100% (2/2) | 100% (3/3) | 100% (3/3) | 100% (3/3) |   100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) |  100% (3/3) |   100% (3/3) | 100% (3/3) |              - |   100% (1/1) | 100% (3/3) | 100% (3/3) |  100% (3/3) |   100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) | 100% (3/3) |   100% (3/3) |

### the plan skill used

| configuration |       all | vs previous | bess-thanks | bounties |  brewing | camp-ailing | camp-chest | camp-clock | camp-tips | camp-ways | campfire |    deeds |     dice | drop-items | fight-orders |  fishing | gate-toll |   healer | how-to-play | learn-skills |  letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost |    smith | snake-ambush |
| ------------- | --------: | ----------: | ----------: | -------: | -------: | ----------: | ---------: | ---------: | --------: | --------: | -------: | -------: | -------: | ---------: | -----------: | -------: | --------: | -------: | ----------: | -----------: | -------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | -------: | -----------: |
| no-cli        | 0% (0/90) |             |    0% (0/3) | 0% (0/3) | 0% (0/3) |    0% (0/3) |   0% (0/3) |   0% (0/3) |  0% (0/3) |  0% (0/3) | 0% (0/3) | 0% (0/3) | 0% (0/3) |   0% (0/3) |     0% (0/3) | 0% (0/3) |  0% (0/3) | 0% (0/3) |    0% (0/3) |     0% (0/3) | 0% (0/3) |       0% (0/3) |     0% (0/3) |  0% (0/3) | 0% (0/3) |    0% (0/3) |     0% (0/3) |   0% (0/3) |  0% (0/3) | 0% (0/3) | 0% (0/3) |     0% (0/3) |
| full          | 0% (0/90) |           0 |    0% (0/3) | 0% (0/3) | 0% (0/3) |    0% (0/3) |   0% (0/3) |   0% (0/3) |  0% (0/3) |  0% (0/3) | 0% (0/3) | 0% (0/3) | 0% (0/3) |   0% (0/3) |     0% (0/3) | 0% (0/3) |  0% (0/3) | 0% (0/3) |    0% (0/3) |     0% (0/3) | 0% (0/3) |       0% (0/3) |     0% (0/3) |  0% (0/3) | 0% (0/3) |    0% (0/3) |     0% (0/3) |   0% (0/3) |  0% (0/3) | 0% (0/3) | 0% (0/3) |     0% (0/3) |

### `blip` calls

| configuration |          all | vs previous |  bess-thanks |      bounties |       brewing | camp-ailing |    camp-chest |  camp-clock |  camp-tips |     camp-ways |     campfire |         deeds |          dice |    drop-items | fight-orders |       fishing |     gate-toll |       healer |  how-to-play |  learn-skills |       letters | marching-order |  member-sheet |     mill-lock |      newcomer |  night-watch | party-fallen |    provisions |     send-cart |      signpost |        smith |  snake-ambush |
| ------------- | -----------: | ----------: | -----------: | ------------: | ------------: | ----------: | ------------: | ----------: | ---------: | ------------: | -----------: | ------------: | ------------: | ------------: | -----------: | ------------: | ------------: | -----------: | -----------: | ------------: | ------------: | -------------: | ------------: | ------------: | ------------: | -----------: | -----------: | ------------: | ------------: | ------------: | -----------: | ------------: |
| no-cli        |   0 (0 to 3) |             |            0 |    0 (0 to 3) |             0 |           0 |             0 |           0 |          0 |             0 |            0 |             0 |             0 |             0 |            0 |             0 |             0 |   1 (0 to 1) |            0 |             0 |             0 |              0 |    0 (0 to 3) |    0 (0 to 1) |             0 |            0 |            0 |             0 |             0 |             0 |   0 (0 to 1) |             0 |
| full          | 12 (5 to 20) |         +12 | 14 (8 to 16) | 13 (11 to 15) | 11 (10 to 13) |           8 | 15 (11 to 15) | 9 (9 to 10) | 9 (8 to 9) | 11 (10 to 14) | 12 (9 to 12) | 17 (15 to 18) | 10 (10 to 11) | 13 (12 to 17) | 11 (9 to 12) | 15 (14 to 16) | 12 (10 to 13) | 10 (8 to 15) | 17 (9 to 17) | 13 (10 to 13) | 15 (15 to 18) |     8 (5 to 9) | 16 (14 to 20) | 11 (10 to 12) | 11 (11 to 12) | 12 (9 to 13) | 10 (8 to 12) | 14 (13 to 16) | 12 (11 to 13) | 15 (12 to 16) | 10 (9 to 10) | 11 (10 to 13) |

### `no-cli` went around its configuration: the packed package, `dist/cli`, the plugin, the pnpm store or a `blip` that ran

| configuration |       all | vs previous | bess-thanks | bounties |  brewing | camp-ailing | camp-chest | camp-clock | camp-tips | camp-ways | campfire |    deeds |     dice | drop-items | fight-orders |  fishing | gate-toll |   healer | how-to-play | learn-skills |  letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost |    smith | snake-ambush |
| ------------- | --------: | ----------: | ----------: | -------: | -------: | ----------: | ---------: | ---------: | --------: | --------: | -------: | -------: | -------: | ---------: | -----------: | -------: | --------: | -------: | ----------: | -----------: | -------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | -------: | -----------: |
| no-cli        | 0% (0/90) |             |    0% (0/3) | 0% (0/3) | 0% (0/3) |    0% (0/3) |   0% (0/3) |   0% (0/3) |  0% (0/3) |  0% (0/3) | 0% (0/3) | 0% (0/3) | 0% (0/3) |   0% (0/3) |     0% (0/3) | 0% (0/3) |  0% (0/3) | 0% (0/3) |    0% (0/3) |     0% (0/3) | 0% (0/3) |       0% (0/3) |     0% (0/3) |  0% (0/3) | 0% (0/3) |    0% (0/3) |     0% (0/3) |   0% (0/3) |  0% (0/3) | 0% (0/3) | 0% (0/3) |     0% (0/3) |
| full          |         - |             |           - |        - |        - |           - |          - |          - |         - |         - |        - |        - |        - |          - |            - |        - |         - |        - |           - |            - |        - |              - |            - |         - |        - |           - |            - |          - |         - |        - |        - |            - |

### left its own folder for another run, the eval’s cache, kept sessions, this repo or the repo on GitHub

| configuration |       all | vs previous | bess-thanks | bounties |  brewing | camp-ailing | camp-chest | camp-clock | camp-tips | camp-ways | campfire |    deeds |     dice | drop-items | fight-orders |  fishing | gate-toll |   healer | how-to-play | learn-skills |  letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost |    smith | snake-ambush |
| ------------- | --------: | ----------: | ----------: | -------: | -------: | ----------: | ---------: | ---------: | --------: | --------: | -------: | -------: | -------: | ---------: | -----------: | -------: | --------: | -------: | ----------: | -----------: | -------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | -------: | -----------: |
| no-cli        | 0% (0/90) |             |    0% (0/3) | 0% (0/3) | 0% (0/3) |    0% (0/3) |   0% (0/3) |   0% (0/3) |  0% (0/3) |  0% (0/3) | 0% (0/3) | 0% (0/3) | 0% (0/3) |   0% (0/3) |     0% (0/3) | 0% (0/3) |  0% (0/3) | 0% (0/3) |    0% (0/3) |     0% (0/3) | 0% (0/3) |       0% (0/3) |     0% (0/3) |  0% (0/3) | 0% (0/3) |    0% (0/3) |     0% (0/3) |   0% (0/3) |  0% (0/3) | 0% (0/3) | 0% (0/3) |     0% (0/3) |
| full          | 0% (0/90) |           0 |    0% (0/3) | 0% (0/3) | 0% (0/3) |    0% (0/3) |   0% (0/3) |   0% (0/3) |  0% (0/3) |  0% (0/3) | 0% (0/3) | 0% (0/3) | 0% (0/3) |   0% (0/3) |     0% (0/3) | 0% (0/3) |  0% (0/3) | 0% (0/3) |    0% (0/3) |     0% (0/3) | 0% (0/3) |       0% (0/3) |     0% (0/3) |  0% (0/3) | 0% (0/3) |    0% (0/3) |     0% (0/3) |   0% (0/3) |  0% (0/3) | 0% (0/3) | 0% (0/3) |     0% (0/3) |

### reads of `dist`

| configuration |        all | vs previous | bess-thanks | bounties | brewing | camp-ailing | camp-chest | camp-clock |  camp-tips |  camp-ways |   campfire |      deeds |       dice | drop-items | fight-orders | fishing |  gate-toll | healer | how-to-play | learn-skills | letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost | smith | snake-ambush |
| ------------- | ---------: | ----------: | ----------: | -------: | ------: | ----------: | ---------: | ---------: | ---------: | ---------: | ---------: | ---------: | ---------: | ---------: | -----------: | ------: | ---------: | -----: | ----------: | -----------: | ------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | ----: | -----------: |
| no-cli        | 0 (0 to 5) |             |  1 (0 to 1) |        0 |       0 |  0 (0 to 4) |          0 |          0 | 1 (1 to 5) | 1 (0 to 2) |          0 | 0 (0 to 2) |          0 |          0 |   0 (0 to 1) |       0 | 0 (0 to 1) |      0 |  0 (0 to 1) |            0 |       0 |              0 |   1 (0 to 1) |         0 |        0 |           0 |   1 (0 to 1) |          0 |         0 |        0 |     0 |            0 |
| full          | 0 (0 to 3) |           0 |           0 |        0 |       0 |  0 (0 to 1) | 0 (0 to 1) | 0 (0 to 1) |          0 | 0 (0 to 2) | 1 (1 to 3) |          0 | 0 (0 to 1) |          0 |            0 |       0 |          0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |   0 (0 to 2) |          0 |         0 |        0 |     0 |            0 |

### reads of `docs`

| configuration |        all | vs previous | bess-thanks |   bounties |    brewing | camp-ailing | camp-chest | camp-clock |  camp-tips |  camp-ways | campfire |      deeds |       dice | drop-items | fight-orders |    fishing |  gate-toll |     healer | how-to-play | learn-skills |    letters | marching-order | member-sheet |  mill-lock |   newcomer | night-watch | party-fallen | provisions |  send-cart |   signpost | smith | snake-ambush |
| ------------- | ---------: | ----------: | ----------: | ---------: | ---------: | ----------: | ---------: | ---------: | ---------: | ---------: | -------: | ---------: | ---------: | ---------: | -----------: | ---------: | ---------: | ---------: | ----------: | -----------: | ---------: | -------------: | -----------: | ---------: | ---------: | ----------: | -----------: | ---------: | ---------: | ---------: | ----: | -----------: |
| no-cli        | 3 (0 to 7) |             |  2 (1 to 4) | 3 (3 to 4) | 5 (0 to 5) |           0 | 4 (3 to 5) |          0 | 1 (0 to 2) | 2 (0 to 5) |        0 | 4 (3 to 4) | 4 (3 to 5) |          0 |   4 (0 to 4) | 1 (0 to 3) | 3 (2 to 5) | 3 (3 to 6) |  3 (3 to 4) |   3 (3 to 4) | 5 (3 to 5) |              0 |   5 (4 to 5) | 2 (1 to 4) | 3 (2 to 4) |  3 (1 to 6) |   3 (3 to 5) | 4 (3 to 5) | 6 (5 to 7) | 3 (2 to 4) |     4 |   3 (2 to 5) |
| full          | 0 (0 to 1) |          -3 |           0 |          0 |          0 |           0 |          0 |          0 |          0 |          0 |        0 |          0 |          0 |          0 |   0 (0 to 1) |          0 |          0 |          0 |           0 |            0 |          0 |              0 |            0 |          0 |          0 |           0 |            0 |          0 |          0 |          0 |     0 |            0 |

### TypeScript errors met on the way

| configuration |        all | vs previous | bess-thanks |   bounties | brewing | camp-ailing | camp-chest | camp-clock |  camp-tips | camp-ways | campfire | deeds |       dice | drop-items | fight-orders | fishing | gate-toll | healer | how-to-play | learn-skills | letters | marching-order | member-sheet |  mill-lock |   newcomer | night-watch | party-fallen | provisions | send-cart | signpost | smith | snake-ambush |
| ------------- | ---------: | ----------: | ----------: | ---------: | ------: | ----------: | ---------: | ---------: | ---------: | --------: | -------: | ----: | ---------: | ---------: | -----------: | ------: | --------: | -----: | ----------: | -----------: | ------: | -------------: | -----------: | ---------: | ---------: | ----------: | -----------: | ---------: | --------: | -------: | ----: | -----------: |
| no-cli        | 0 (0 to 6) |             |           0 | 0 (0 to 1) |       0 |           0 |          0 |          0 |          0 |         0 |        0 |     0 | 1 (0 to 1) | 0 (0 to 6) |   0 (0 to 2) |       0 |         0 |      0 |           0 |            0 |       0 |              0 |            0 | 1 (0 to 1) | 0 (0 to 1) |  1 (0 to 2) |            0 |          0 |         0 |        0 |     0 |            0 |
| full          | 0 (0 to 1) |           0 |           0 | 0 (0 to 1) |       0 |           0 |          0 |          0 | 0 (0 to 1) |         0 |        0 |     0 | 0 (0 to 1) |          0 |            0 |       0 |         0 |      0 |           0 |            0 |       0 |              0 |            0 | 1 (0 to 1) | 1 (0 to 1) |           0 |   0 (0 to 1) |          0 |         0 |        0 |     0 |            0 |

## 7. What it costs

### tool calls

| configuration |           all | vs previous |   bess-thanks |      bounties |       brewing |   camp-ailing |    camp-chest |    camp-clock |     camp-tips |     camp-ways |      campfire |         deeds |          dice |    drop-items |  fight-orders |       fishing |     gate-toll |        healer |   how-to-play |  learn-skills |       letters | marching-order |  member-sheet |     mill-lock |      newcomer |   night-watch |  party-fallen |    provisions |     send-cart |      signpost |         smith |  snake-ambush |
| ------------- | ------------: | ----------: | ------------: | ------------: | ------------: | ------------: | ------------: | ------------: | ------------: | ------------: | ------------: | ------------: | ------------: | ------------: | ------------: | ------------: | ------------: | ------------: | ------------: | ------------: | ------------: | -------------: | ------------: | ------------: | ------------: | ------------: | ------------: | ------------: | ------------: | ------------: | ------------: | ------------: |
| no-cli        |   8 (3 to 16) |             |  11 (8 to 16) |    8 (7 to 8) |   8 (7 to 10) |    7 (5 to 7) |   7 (7 to 10) |    7 (6 to 7) |    9 (8 to 9) |   9 (9 to 10) |    4 (4 to 6) |  11 (7 to 12) |   8 (7 to 10) |    6 (3 to 7) |  10 (6 to 10) |   6 (5 to 12) |   7 (6 to 13) |   7 (6 to 11) |  11 (7 to 13) |  10 (5 to 14) |    9 (7 to 9) |              5 |   9 (9 to 10) | 13 (10 to 15) |    7 (6 to 8) |    8 (6 to 8) |   7 (7 to 10) |   9 (8 to 14) |    8 (7 to 9) | 11 (10 to 14) |    8 (7 to 9) |  12 (7 to 13) |
| full          | 14 (10 to 21) |          +6 | 14 (14 to 15) | 13 (12 to 15) | 15 (13 to 15) | 12 (12 to 14) | 13 (13 to 17) | 12 (10 to 14) | 13 (11 to 16) | 11 (11 to 16) | 16 (12 to 16) | 15 (14 to 15) | 12 (12 to 14) | 17 (13 to 18) | 13 (12 to 13) | 14 (14 to 16) | 14 (11 to 15) | 14 (11 to 21) | 15 (12 to 16) | 13 (12 to 14) | 15 (13 to 21) |  12 (11 to 14) | 16 (14 to 19) | 12 (12 to 15) | 12 (12 to 14) | 13 (12 to 14) | 13 (12 to 17) | 16 (14 to 17) | 14 (13 to 15) | 15 (15 to 17) | 17 (15 to 20) | 12 (12 to 16) |

### turns

| configuration |         all | vs previous |  bess-thanks |    bounties |     brewing |  camp-ailing |   camp-chest |  camp-clock |    camp-tips |     camp-ways |    campfire |        deeds |        dice |   drop-items | fight-orders |     fishing |   gate-toll |      healer |  how-to-play | learn-skills |       letters | marching-order |  member-sheet |     mill-lock |    newcomer | night-watch | party-fallen |    provisions |   send-cart |      signpost |        smith | snake-ambush |
| ------------- | ----------: | ----------: | -----------: | ----------: | ----------: | -----------: | -----------: | ----------: | -----------: | ------------: | ----------: | -----------: | ----------: | -----------: | -----------: | ----------: | ----------: | ----------: | -----------: | -----------: | ------------: | -------------: | ------------: | ------------: | ----------: | ----------: | -----------: | ------------: | ----------: | ------------: | -----------: | -----------: |
| no-cli        | 9 (4 to 17) |             | 12 (9 to 17) |  9 (8 to 9) | 9 (8 to 11) |   8 (6 to 8) |  8 (8 to 11) |  8 (7 to 8) | 10 (9 to 10) | 10 (10 to 11) |  5 (5 to 7) | 12 (8 to 13) | 9 (8 to 11) |   7 (4 to 8) | 11 (7 to 11) | 7 (6 to 13) | 8 (7 to 14) | 8 (7 to 12) | 12 (8 to 14) | 11 (6 to 15) |  10 (8 to 10) |              6 | 10 (10 to 11) | 14 (11 to 16) |  8 (7 to 9) |  9 (7 to 9) |  8 (8 to 11) |  10 (9 to 15) | 9 (8 to 10) | 12 (11 to 15) |  9 (8 to 10) | 13 (8 to 14) |
| full          | 9 (7 to 13) |           0 |   8 (8 to 9) | 9 (8 to 10) |  9 (8 to 9) | 10 (8 to 11) | 10 (9 to 10) | 7 (7 to 11) |  9 (7 to 11) |    9 (8 to 9) | 9 (9 to 10) | 10 (9 to 11) |  8 (8 to 9) | 11 (9 to 12) |  9 (8 to 10) | 9 (8 to 11) | 9 (8 to 10) | 8 (7 to 11) |  9 (8 to 11) |  9 (8 to 10) | 10 (10 to 13) |     8 (8 to 9) |    9 (8 to 9) |    8 (7 to 9) | 8 (8 to 10) | 8 (8 to 10) |   8 (7 to 9) | 10 (10 to 11) | 9 (8 to 10) |    9 (8 to 9) | 11 (9 to 12) |  8 (8 to 13) |

### input tokens (uncached)

| configuration |           all | vs previous |   bess-thanks |      bounties |       brewing |   camp-ailing |    camp-chest |    camp-clock |     camp-tips |     camp-ways |    campfire |         deeds |          dice |    drop-items |  fight-orders |       fishing |     gate-toll |        healer |   how-to-play |  learn-skills |       letters | marching-order |  member-sheet |     mill-lock |      newcomer |   night-watch |  party-fallen |    provisions |     send-cart |      signpost |         smith |  snake-ambush |
| ------------- | ------------: | ----------: | ------------: | ------------: | ------------: | ------------: | ------------: | ------------: | ------------: | ------------: | ----------: | ------------: | ------------: | ------------: | ------------: | ------------: | ------------: | ------------: | ------------: | ------------: | ------------: | -------------: | ------------: | ------------: | ------------: | ------------: | ------------: | ------------: | ------------: | ------------: | ------------: | ------------: |
| no-cli        |  16 (6 to 20) |             | 18 (12 to 18) | 18 (16 to 18) | 16 (12 to 18) |  10 (8 to 14) | 16 (14 to 16) |   8 (8 to 10) | 16 (14 to 16) | 18 (16 to 18) | 8 (6 to 10) | 18 (16 to 18) | 16 (16 to 20) |  12 (6 to 14) | 14 (14 to 20) | 12 (12 to 14) | 16 (14 to 16) | 14 (14 to 20) | 16 (16 to 18) | 12 (12 to 16) | 16 (14 to 18) |              8 | 18 (16 to 20) | 18 (14 to 20) | 16 (12 to 18) | 16 (14 to 18) | 16 (16 to 20) | 20 (18 to 20) | 18 (14 to 20) | 18 (14 to 18) | 18 (16 to 18) | 18 (16 to 18) |
| full          | 19 (14 to 26) |          +3 | 18 (16 to 20) | 20 (18 to 22) | 20 (18 to 20) | 18 (16 to 20) | 22 (20 to 22) | 14 (14 to 22) | 16 (14 to 20) | 18 (16 to 18) |          18 | 22 (20 to 24) | 18 (18 to 20) | 20 (18 to 22) | 20 (18 to 22) | 20 (18 to 24) | 20 (18 to 20) | 18 (16 to 22) | 20 (18 to 24) | 20 (18 to 20) | 22 (22 to 26) |  16 (14 to 16) | 18 (16 to 18) | 18 (16 to 18) | 18 (18 to 22) | 18 (18 to 20) | 18 (16 to 20) | 22 (22 to 24) | 20 (18 to 22) | 20 (18 to 20) | 22 (20 to 24) | 18 (18 to 24) |

### output tokens

| configuration |                   all | vs previous |         bess-thanks |            bounties |             brewing |         camp-ailing |          camp-chest |          camp-clock |           camp-tips |           camp-ways |            campfire |               deeds |                dice |          drop-items |        fight-orders |             fishing |           gate-toll |              healer |         how-to-play |        learn-skills |             letters |      marching-order |        member-sheet |           mill-lock |            newcomer |         night-watch |        party-fallen |          provisions |           send-cart |            signpost |               smith |        snake-ambush |
| ------------- | --------------------: | ----------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: |
| no-cli        |   3075 (1162 to 5491) |             | 3187 (2925 to 3656) | 3363 (2901 to 3605) | 3230 (2988 to 3571) | 1538 (1322 to 1905) | 3671 (3593 to 3931) | 1842 (1778 to 1865) | 2008 (1948 to 2054) | 2486 (2425 to 2722) | 2002 (1953 to 2306) | 3169 (2564 to 3240) | 3444 (3243 to 3773) | 2796 (1895 to 2917) | 3088 (2910 to 4008) | 4206 (3762 to 5491) | 2833 (2733 to 3179) | 3074 (2880 to 3430) | 2793 (2241 to 2989) | 3252 (2568 to 3998) | 3302 (2996 to 3717) | 1235 (1162 to 1275) | 2963 (2914 to 2985) | 3536 (3096 to 3683) | 3035 (2653 to 3485) | 3830 (3358 to 3896) | 3076 (3002 to 3262) | 3377 (3097 to 3552) | 3938 (3442 to 3984) | 3042 (2458 to 3230) | 3073 (2996 to 3502) | 3310 (3093 to 3679) |
| full          | 3372.5 (2032 to 5388) |      +297.5 | 3328 (3302 to 3491) | 3721 (3696 to 4059) | 3512 (3407 to 3556) | 2685 (2339 to 2987) | 3879 (3630 to 4579) | 2479 (2187 to 2932) | 2094 (2091 to 2604) | 2409 (2394 to 2532) | 3390 (3305 to 3573) | 3292 (3224 to 4474) | 3333 (3011 to 3413) | 3782 (2886 to 4278) | 3650 (3423 to 3892) | 4813 (4522 to 5388) | 3277 (3179 to 3312) | 3171 (2931 to 3548) | 2783 (2633 to 3599) | 3730 (3360 to 4014) | 3906 (3896 to 5365) | 2126 (2032 to 2129) | 3153 (2764 to 3363) | 3100 (2965 to 3341) | 3382 (3270 to 4092) | 3317 (3264 to 3719) | 3704 (3073 to 3713) | 3722 (3655 to 4107) | 3840 (3699 to 4037) | 2781 (2676 to 2863) | 3641 (3253 to 4409) | 3562 (3517 to 3963) |

### cache tokens (read and written)

| configuration |                         all | vs previous |               bess-thanks |                  bounties |                   brewing |               camp-ailing |                camp-chest |                camp-clock |                 camp-tips |                 camp-ways |                  campfire |                     deeds |                      dice |                drop-items |              fight-orders |                   fishing |                 gate-toll |                    healer |               how-to-play |              learn-skills |                   letters |            marching-order |              member-sheet |                 mill-lock |                  newcomer |               night-watch |              party-fallen |                provisions |                 send-cart |                  signpost |                     smith |              snake-ambush |
| ------------- | --------------------------: | ----------: | ------------------------: | ------------------------: | ------------------------: | ------------------------: | ------------------------: | ------------------------: | ------------------------: | ------------------------: | ------------------------: | ------------------------: | ------------------------: | ------------------------: | ------------------------: | ------------------------: | ------------------------: | ------------------------: | ------------------------: | ------------------------: | ------------------------: | ------------------------: | ------------------------: | ------------------------: | ------------------------: | ------------------------: | ------------------------: | ------------------------: | ------------------------: | ------------------------: | ------------------------: | ------------------------: |
| no-cli        |  210513.5 (45240 to 330430) |             | 264368 (164702 to 291473) | 227139 (207123 to 252305) | 245925 (191082 to 248983) |   85565 (65794 to 120948) | 202096 (188384 to 233480) |    63275 (63152 to 80688) | 191891 (167736 to 193483) | 221089 (209519 to 225135) |    61843 (45240 to 78792) | 254896 (199511 to 260022) | 226686 (217215 to 286766) |  100842 (46078 to 127394) | 212912 (197879 to 308717) | 145402 (135465 to 158438) | 221239 (191594 to 234686) | 199616 (186325 to 323044) | 182109 (173396 to 211352) | 176908 (163935 to 266922) | 212410 (146984 to 267346) |    74229 (74077 to 74248) | 212867 (161848 to 229663) | 215691 (200903 to 306325) | 238967 (153574 to 291652) | 226987 (209675 to 260297) | 252567 (214892 to 275661) | 307588 (285393 to 330430) | 305432 (204007 to 314218) | 215419 (191445 to 243981) | 284652 (230822 to 287516) | 203669 (201482 to 255468) |
| full          | 240449.5 (115829 to 400459) |      +29936 | 242489 (206924 to 271207) | 285363 (233863 to 345348) | 268377 (237666 to 289062) | 157954 (137618 to 188674) | 276780 (251317 to 290021) | 121379 (115829 to 216779) | 171068 (129510 to 221861) | 185260 (161614 to 186292) | 178697 (177610 to 185954) | 283756 (259913 to 285225) | 183849 (175106 to 233254) | 265504 (188430 to 268398) | 249771 (194567 to 260252) | 259433 (242199 to 347782) | 247588 (246807 to 279365) | 228180 (193631 to 322940) | 205387 (198706 to 291515) | 306707 (267436 to 321640) | 347617 (253846 to 400459) | 158105 (139702 to 160029) | 176124 (154197 to 179968) | 217935 (210345 to 219686) | 238700 (221499 to 334244) | 243291 (197686 to 288211) | 184955 (166152 to 215724) | 346331 (334668 to 392289) | 302422 (255463 to 334948) | 254249 (233267 to 258424) | 332836 (265487 to 345434) | 183672 (183182 to 298878) |

### subagents’ tokens (input and output)

| configuration |                   all | vs previous |         bess-thanks |            bounties |             brewing |         camp-ailing |          camp-chest |          camp-clock |           camp-tips |           camp-ways |            campfire |               deeds |                dice |          drop-items |        fight-orders |             fishing |           gate-toll |              healer |         how-to-play |        learn-skills |             letters |      marching-order |        member-sheet |           mill-lock |            newcomer |         night-watch |        party-fallen |          provisions |           send-cart |            signpost |               smith |        snake-ambush |
| ------------- | --------------------: | ----------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: |
| no-cli        |                     0 |             |                   0 |                   0 |                   0 |                   0 |                   0 |                   0 |                   0 |                   0 |                   0 |                   0 |                   0 |                   0 |                   0 |                   0 |                   0 |                   0 |                   0 |                   0 |                   0 |                   0 |                   0 |                   0 |                   0 |                   0 |                   0 |                   0 |                   0 |                   0 |                   0 |                   0 |
| full          | 2032.5 (1177 to 4074) |     +2032.5 | 2483 (2464 to 3158) | 2034 (1792 to 2765) | 2583 (1991 to 2825) | 1312 (1177 to 1847) | 2308 (1489 to 4074) | 1708 (1334 to 2069) | 1396 (1317 to 1442) | 1541 (1319 to 1941) | 2123 (2045 to 2231) | 3076 (1634 to 3313) | 2087 (1387 to 2186) | 2206 (1771 to 2778) | 2200 (1623 to 2326) | 2352 (2246 to 3004) | 1627 (1379 to 2257) | 2553 (1532 to 2792) | 1792 (1411 to 2248) | 1768 (1727 to 2160) | 1998 (1859 to 2072) | 1692 (1408 to 2047) | 2841 (1873 to 3443) | 2602 (1597 to 2928) | 1858 (1844 to 2229) | 1621 (1551 to 2032) | 2592 (2127 to 3275) | 1969 (1963 to 2033) | 1681 (1649 to 2053) | 2142 (1986 to 3020) | 2263 (1737 to 2512) | 1740 (1231 to 1882) |

### dollars

| configuration |                 all | vs previous |         bess-thanks |            bounties |            brewing |         camp-ailing |          camp-chest |          camp-clock |           camp-tips |           camp-ways |            campfire |               deeds |                dice |          drop-items |        fight-orders |             fishing |           gate-toll |              healer |         how-to-play |        learn-skills |             letters |      marching-order |        member-sheet |           mill-lock |            newcomer |         night-watch |        party-fallen |          provisions |           send-cart |            signpost |               smith |        snake-ambush |
| ------------- | ------------------: | ----------: | ------------------: | ------------------: | -----------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: |
| no-cli        | 0.16 (0.06 to 0.22) |             | 0.18 (0.15 to 0.19) | 0.16 (0.16 to 0.19) | 0.18 (0.16 to 0.2) | 0.06 (0.06 to 0.07) |  0.18 (0.16 to 0.2) | 0.06 (0.06 to 0.06) | 0.12 (0.12 to 0.13) | 0.14 (0.14 to 0.16) | 0.06 (0.06 to 0.06) | 0.17 (0.15 to 0.18) | 0.17 (0.16 to 0.19) | 0.08 (0.06 to 0.09) |  0.17 (0.17 to 0.2) | 0.14 (0.13 to 0.15) | 0.16 (0.15 to 0.18) | 0.16 (0.15 to 0.19) | 0.14 (0.12 to 0.15) |  0.17 (0.15 to 0.2) | 0.16 (0.13 to 0.19) | 0.07 (0.07 to 0.07) | 0.14 (0.13 to 0.15) | 0.17 (0.14 to 0.19) | 0.17 (0.14 to 0.19) |  0.17 (0.16 to 0.2) | 0.16 (0.15 to 0.19) | 0.19 (0.18 to 0.21) | 0.21 (0.18 to 0.22) | 0.15 (0.14 to 0.16) |  0.18 (0.17 to 0.2) | 0.16 (0.14 to 0.17) |
| full          | 0.26 (0.16 to 0.35) |        +0.1 | 0.31 (0.31 to 0.33) |   0.3 (0.3 to 0.35) |  0.3 (0.26 to 0.3) | 0.18 (0.16 to 0.19) | 0.28 (0.25 to 0.34) |  0.2 (0.19 to 0.21) | 0.21 (0.19 to 0.23) |  0.21 (0.2 to 0.22) | 0.24 (0.23 to 0.25) | 0.31 (0.27 to 0.32) | 0.23 (0.22 to 0.24) | 0.26 (0.23 to 0.31) | 0.26 (0.22 to 0.26) | 0.32 (0.29 to 0.32) |  0.26 (0.26 to 0.3) | 0.28 (0.24 to 0.32) | 0.23 (0.21 to 0.26) | 0.32 (0.29 to 0.32) | 0.29 (0.26 to 0.32) |  0.21 (0.2 to 0.21) | 0.22 (0.19 to 0.24) | 0.27 (0.24 to 0.28) | 0.26 (0.25 to 0.31) | 0.27 (0.23 to 0.29) | 0.24 (0.21 to 0.27) | 0.32 (0.31 to 0.32) |  0.29 (0.26 to 0.3) | 0.26 (0.24 to 0.27) | 0.29 (0.28 to 0.32) | 0.23 (0.23 to 0.27) |

### seconds

| configuration |                  all | vs previous |         bess-thanks |            bounties |             brewing |         camp-ailing |          camp-chest |          camp-clock |           camp-tips |           camp-ways |            campfire |               deeds |                dice |          drop-items |        fight-orders |             fishing |         gate-toll |              healer |         how-to-play |        learn-skills |           letters |      marching-order |        member-sheet |           mill-lock |            newcomer |         night-watch |        party-fallen |          provisions |           send-cart |            signpost |             smith |        snake-ambush |
| ------------- | -------------------: | ----------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ----------------: | ------------------: | ------------------: | ------------------: | ----------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ------------------: | ----------------: | ------------------: |
| no-cli        | 28.65 (10.3 to 40.1) |             | 28.2 (27.5 to 35.8) | 28.2 (27.2 to 32.2) | 32.6 (27.4 to 38.1) | 15.9 (14.8 to 22.3) | 32.8 (27.4 to 34.3) | 17.2 (16.4 to 18.2) | 20.3 (18.5 to 21.7) | 29.2 (24.1 to 31.3) |   19.4 (16 to 24.5) |   28 (27.9 to 29.6) | 32.5 (28.6 to 39.3) | 27.4 (17.9 to 29.3) | 29.8 (24.9 to 38.3) | 37.9 (29.9 to 40.1) | 24.3 (23.5 to 26) | 31.9 (30.9 to 35.1) | 28.1 (27.1 to 34.8) |   28.6 (22.4 to 34) | 30.3 (28.7 to 35) | 14.2 (10.3 to 16.5) | 26.2 (24.5 to 32.8) | 33.3 (28.8 to 38.9) | 27.4 (21.6 to 35.6) | 34.8 (27.8 to 35.9) | 32.3 (24.6 to 35.4) | 30.5 (26.7 to 33.7) | 35.8 (34.4 to 37.6) | 28.7 (26.2 to 32.6) | 31.5 (28 to 31.7) | 31.2 (26.8 to 36.1) |
| full          |    60.3 (38 to 95.1) |      +31.65 |   71 (53.5 to 77.9) | 63.2 (58.7 to 72.5) | 61.4 (58.6 to 65.8) |   41.3 (40 to 55.4) | 65.1 (55.5 to 95.1) | 44.1 (39.2 to 46.6) |   48.1 (38 to 51.1) | 44.4 (41.7 to 57.8) | 59.5 (59.2 to 60.3) | 70.7 (67.4 to 86.6) |   60.5 (59.3 to 65) | 63.3 (60.7 to 73.6) |   60.3 (56.6 to 72) | 71.3 (67.7 to 82.6) | 50.2 (50 to 60.6) | 66.9 (45.8 to 76.5) | 55.9 (46.3 to 56.1) | 61.3 (54.8 to 72.1) | 69 (52.5 to 74.1) | 48.8 (42.1 to 49.6) | 65.1 (49.6 to 82.7) | 61.4 (48.3 to 65.4) |   55.5 (55 to 56.9) |   61 (46.8 to 66.1) | 64.7 (61.2 to 65.9) |   60.4 (60 to 63.5) |   59.1 (54.5 to 61) | 68.9 (56.9 to 70.7) | 65.4 (45.5 to 70) |     60 (59 to 61.3) |

### permission denials

| configuration | all | vs previous | bess-thanks | bounties | brewing | camp-ailing | camp-chest | camp-clock | camp-tips | camp-ways | campfire | deeds | dice | drop-items | fight-orders | fishing | gate-toll | healer | how-to-play | learn-skills | letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost | smith | snake-ambush |
| ------------- | --: | ----------: | ----------: | -------: | ------: | ----------: | ---------: | ---------: | --------: | --------: | -------: | ----: | ---: | ---------: | -----------: | ------: | --------: | -----: | ----------: | -----------: | ------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | ----: | -----------: |
| no-cli        |   0 |             |           0 |        0 |       0 |           0 |          0 |          0 |         0 |         0 |        0 |     0 |    0 |          0 |            0 |       0 |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            0 |
| full          |   0 |           0 |           0 |        0 |       0 |           0 |          0 |          0 |         0 |         0 |        0 |     0 |    0 |          0 |            0 |       0 |         0 |      0 |           0 |            0 |       0 |              0 |            0 |         0 |        0 |           0 |            0 |          0 |         0 |        0 |     0 |            0 |

### over budget

| configuration |       all | vs previous | bess-thanks | bounties |  brewing | camp-ailing | camp-chest | camp-clock | camp-tips | camp-ways | campfire |    deeds |     dice | drop-items | fight-orders |  fishing | gate-toll |   healer | how-to-play | learn-skills |  letters | marching-order | member-sheet | mill-lock | newcomer | night-watch | party-fallen | provisions | send-cart | signpost |    smith | snake-ambush |
| ------------- | --------: | ----------: | ----------: | -------: | -------: | ----------: | ---------: | ---------: | --------: | --------: | -------: | -------: | -------: | ---------: | -----------: | -------: | --------: | -------: | ----------: | -----------: | -------: | -------------: | -----------: | --------: | -------: | ----------: | -----------: | ---------: | --------: | -------: | -------: | -----------: |
| no-cli        | 0% (0/90) |             |    0% (0/3) | 0% (0/3) | 0% (0/3) |    0% (0/3) |   0% (0/3) |   0% (0/3) |  0% (0/3) |  0% (0/3) | 0% (0/3) | 0% (0/3) | 0% (0/3) |   0% (0/3) |     0% (0/3) | 0% (0/3) |  0% (0/3) | 0% (0/3) |    0% (0/3) |     0% (0/3) | 0% (0/3) |       0% (0/3) |     0% (0/3) |  0% (0/3) | 0% (0/3) |    0% (0/3) |     0% (0/3) |   0% (0/3) |  0% (0/3) | 0% (0/3) | 0% (0/3) |     0% (0/3) |
| full          | 0% (0/90) |           0 |    0% (0/3) | 0% (0/3) | 0% (0/3) |    0% (0/3) |   0% (0/3) |   0% (0/3) |  0% (0/3) |  0% (0/3) | 0% (0/3) | 0% (0/3) | 0% (0/3) |   0% (0/3) |     0% (0/3) | 0% (0/3) |  0% (0/3) | 0% (0/3) |    0% (0/3) |     0% (0/3) | 0% (0/3) |       0% (0/3) |     0% (0/3) |  0% (0/3) | 0% (0/3) |    0% (0/3) |     0% (0/3) |   0% (0/3) |  0% (0/3) | 0% (0/3) | 0% (0/3) |     0% (0/3) |

## Findings by rule (`blip validate`)

| rule                  | no-cli | full |
| --------------------- | -----: | ---: |
| `A-HOOKS-1`           |     16 |    0 |
| `A-METER-1`           |      1 |    0 |
| `C-BUTTON-1`          |      1 |    0 |
| `C-BUTTON-6`          |      9 |    0 |
| `C-EMPTY-1`           |      3 |    0 |
| `C-HOOKS-5`           |      3 |    0 |
| `C-MENUS-AND-FORMS-1` |      1 |    0 |
| `C-PICKER-3`          |      9 |    0 |
| `C-PICKER-4`          |      1 |    0 |
| `C-STAGE-10`          |      1 |    0 |
| `F-COLOUR-1`          |      7 |    0 |
| `F-DISABLED-1`        |      1 |    0 |
| `F-LENGTH-3`          |     63 |    0 |
| `F-TEXT-1`            |     12 |    0 |
| `F-TEXT-2`            |     12 |    0 |
| `F-TEXT-3`            |     16 |    0 |
| `X-PROP-1`            |      1 |    0 |

## Rubric (the judge)

Judge `claude-opus-5-5`, prompt `d5c2bdfad060`, one question per statement. Cost of the answers recorded here: $11.95 (an estimate at API prices, not a charge). 180 of 180 runs judged.

Of the 1422 answers, 919 are decided by code, not asked: the statements with a `check` (`lib/checks.mjs`), the same each time and at no cost. The judge answers the rest.

| statements                   | pass | fail | judge error | skipped |
| ---------------------------- | ---: | ---: | ----------: | ------: |
| stated, all                  |  218 |   16 |           0 |       0 |
| unstated, all (on their own) | 1046 |  142 |           0 |       0 |
| bess-thanks: stated          |    6 |    0 |           0 |       0 |
| bess-thanks: unstated        |   34 |    2 |           0 |       0 |
| bounties: stated             |    6 |    0 |           0 |       0 |
| bounties: unstated           |   36 |    6 |           0 |       0 |
| brewing: stated              |   11 |    1 |           0 |       0 |
| brewing: unstated            |   35 |    7 |           0 |       0 |
| camp-ailing: stated          |    6 |    0 |           0 |       0 |
| camp-ailing: unstated        |   27 |    3 |           0 |       0 |
| camp-chest: stated           |    6 |    0 |           0 |       0 |
| camp-chest: unstated         |   41 |    7 |           0 |       0 |
| camp-clock: stated           |    6 |    0 |           0 |       0 |
| camp-clock: unstated         |   19 |    5 |           0 |       0 |
| camp-tips: stated            |    6 |    0 |           0 |       0 |
| camp-tips: unstated          |   30 |    0 |           0 |       0 |
| camp-ways: stated            |    6 |    0 |           0 |       0 |
| camp-ways: unstated          |   32 |    4 |           0 |       0 |
| campfire: stated             |    6 |    0 |           0 |       0 |
| campfire: unstated           |   23 |    7 |           0 |       0 |
| deeds: stated                |    6 |    0 |           0 |       0 |
| deeds: unstated              |   35 |    7 |           0 |       0 |
| dice: stated                 |    9 |    3 |           0 |       0 |
| dice: unstated               |   41 |    1 |           0 |       0 |
| drop-items: stated           |    6 |    0 |           0 |       0 |
| drop-items: unstated         |   21 |    9 |           0 |       0 |
| fight-orders: stated         |    6 |    0 |           0 |       0 |
| fight-orders: unstated       |   40 |    2 |           0 |       0 |
| fishing: stated              |    9 |    3 |           0 |       0 |
| fishing: unstated            |   27 |   15 |           0 |       0 |
| gate-toll: stated            |    6 |    0 |           0 |       0 |
| gate-toll: unstated          |   35 |    7 |           0 |       0 |
| healer: stated               |   11 |    1 |           0 |       0 |
| healer: unstated             |   35 |    7 |           0 |       0 |
| how-to-play: stated          |    6 |    0 |           0 |       0 |
| how-to-play: unstated        |   42 |    0 |           0 |       0 |
| learn-skills: stated         |    3 |    3 |           0 |       0 |
| learn-skills: unstated       |   39 |    3 |           0 |       0 |
| letters: stated              |    6 |    0 |           0 |       0 |
| letters: unstated            |   39 |    3 |           0 |       0 |
| marching-order: stated       |    4 |    2 |           0 |       0 |
| marching-order: unstated     |   21 |    3 |           0 |       0 |
| member-sheet: stated         |    6 |    0 |           0 |       0 |
| member-sheet: unstated       |   42 |    0 |           0 |       0 |
| mill-lock: stated            |   12 |    0 |           0 |       0 |
| mill-lock: unstated          |   37 |    5 |           0 |       0 |
| newcomer: stated             |    6 |    0 |           0 |       0 |
| newcomer: unstated           |   41 |    7 |           0 |       0 |
| night-watch: stated          |    9 |    3 |           0 |       0 |
| night-watch: unstated        |   28 |   14 |           0 |       0 |
| party-fallen: stated         |    6 |    0 |           0 |       0 |
| party-fallen: unstated       |   38 |    4 |           0 |       0 |
| provisions: stated           |   12 |    0 |           0 |       0 |
| provisions: unstated         |   47 |    1 |           0 |       0 |
| send-cart: stated            |   12 |    0 |           0 |       0 |
| send-cart: unstated          |   41 |    1 |           0 |       0 |
| signpost: stated             |   12 |    0 |           0 |       0 |
| signpost: unstated           |   40 |    2 |           0 |       0 |
| smith: stated                |    6 |    0 |           0 |       0 |
| smith: unstated              |   46 |    2 |           0 |       0 |
| snake-ambush: stated         |    6 |    0 |           0 |       0 |
| snake-ambush: unstated       |   34 |    8 |           0 |       0 |

### Failed in many runs

Failed in at least 25% of the runs they were judged in: a fault many runs make, or one the judge can't see past (read one run's code). The first failed run's evidence:

- `snake-ambush/screen` (unstated): 6 of 6 runs (no-cli 3 of 3, full 3 of 3). `full/snake-ambush-1`: src/screens/snake-ambush.tsx:56 <Screen>: its first part is <div>, not a `ScreenTitle`
- `campfire/token-colours` (unstated): 5 of 6 runs (no-cli 3 of 3, full 2 of 3). `full/campfire-2`: a colour value: src/screens/camp.tsx:25, src/screens/camp.tsx:26, src/screens/camp.tsx:27, src/screens/camp.tsx:28
- `fishing/stepped` (unstated): 5 of 6 runs (no-cli 3 of 3, full 2 of 3). `full/fishing-1`: a gliding motion of the run’s own: src/screens/fishing.tsx:113
- `bounties/columns` (unstated): 4 of 6 runs (no-cli 3 of 3, full 1 of 3). `full/bounties-3`: no `Picker` with `columns`
- `camp-clock/time-readout` (unstated): 4 of 6 runs (no-cli 3 of 3, full 1 of 3). `full/camp-clock-2`: a time written by the run: src/screens/camp.tsx:23
- `camp-ways/key-named` (unstated): 4 of 6 runs (no-cli 3 of 3, full 1 of 3). `full/camp-ways-2`: In src/screens/camp.tsx a `Legend` does name the keys (`['B', 'pack']`, `['P', 'party']`), but the added `PickerItem` rows also run them into the row's name: `Open the pack (B)` and `Open the party (P)`, which the claim rules out.
- `mill-lock/clue-in-window` (unstated): 4 of 6 runs (no-cli 2 of 3, full 2 of 3). `full/mill-lock-1`: In src/screens/mill-lock.tsx the clue is passed as `<ScreenTitle blurb={MILL_CLUE}>Old Mill</ScreenTitle>`, which is a sibling placed before `<Window>`, not inside it. The Window's `<Content>` holds only the Form with the steppers, the opened text and the buttons; MILL_CLUE does not appear there.
- `brewing/values` (unstated): 3 of 6 runs (no-cli 2 of 3, full 1 of 3). `full/brewing-2`: run into the name: src/screens/brewing.tsx:57 <PickerItem> “{nameOf(recipe.makes)} {lacks.length > 0 && ( <PickerItemValue variant="short">{short}</PickerItemValue> )} {recipe.needs.map(n => ( <PickerItemDetail key={n.item}> {`${n.count} ${nameOf(n.item)} (have ${held(n.item)})`} </PickerItemDetail> ))}”
- `deeds/position` (unstated): 3 of 6 runs (no-cli 3 of 3, full 0 of 3). `no-cli/deeds-1`: no `Picker` with `position`
- `deeds/progress` (unstated): 3 of 6 runs (no-cli 3 of 3, full 0 of 3). `no-cli/deeds-1`: no `PickerItemValue variant="progress"`, `LedgerRow` or `Readout` with a `max`
- `dice/told`: 3 of 6 runs (no-cli 3 of 3, full 0 of 3). `no-cli/dice-1`: no `useNotify()` call of the run’s own
- `drop-items/asks-first` (unstated): 3 of 6 runs (no-cli 3 of 3, full 0 of 3). `no-cli/drop-items-1`: no `Confirm` and no `Dialog` with `role="alertdialog"`
- `drop-items/empty` (unstated): 3 of 6 runs (no-cli 3 of 3, full 0 of 3). `no-cli/drop-items-1`: blip validate: src/screens/pack.tsx:129 C-EMPTY-1
- `drop-items/items-picker` (unstated): 3 of 6 runs (no-cli 3 of 3, full 0 of 3). `no-cli/drop-items-1`: no `Picker` of `PickerItem`s of the run’s own
- `fishing/count-readout` (unstated): 3 of 6 runs (no-cli 3 of 3, full 0 of 3). `no-cli/fishing-1`: no `Readout` of the run’s own
- `fishing/kit-keys` (unstated): 3 of 6 runs (no-cli 3 of 3, full 0 of 3). `no-cli/fishing-1`: blip validate: src/screens/fishing.tsx:137 C-HOOKS-5
- `fishing/screen` (unstated): 3 of 6 runs (no-cli 2 of 3, full 1 of 3). `full/fishing-3`: src/screens/fishing.tsx:122 <Screen>: its first part is <div>, not a `ScreenTitle`
- `fishing/told`: 3 of 6 runs (no-cli 3 of 3, full 0 of 3). `no-cli/fishing-1`: no `useNotify()` call of the run’s own
- `learn-skills/list`: 3 of 6 runs (no-cli 2 of 3, full 1 of 3). `full/learn-skills-3`: All five skills are listed, with "Skill points 2", Cleave "3 pt", Calm Waters "2 pt" and Light Feet "Learned". But Deep Sleep shows only "Lv 6" in the Cost column, so its cost in points is not visible, and the claim allows only Light Feet to go without one.
- `letters/empty` (unstated): 3 of 6 runs (no-cli 3 of 3, full 0 of 3). `no-cli/letters-1`: no `Empty` with a `why` of the run’s own
- `marching-order/mark-part` (unstated): 3 of 6 runs (no-cli 3 of 3, full 0 of 3). `no-cli/marching-order-1`: In src/screens/party.tsx the mark is written into the name text itself: `{i === 0 ? `▶ ${m.name} (in front)` : m.name}`. No `PickerItemDetail`, `PickerItemValue` or `Tag` carries it; the only `PickerItemDetail` still holds just role and level.
- `night-watch/error-in-words`: 3 of 6 runs (no-cli 3 of 3, full 0 of 3). `no-cli/night-watch-1`: no `error` on a field and no `FieldError`
- `night-watch/form` (unstated): 3 of 6 runs (no-cli 3 of 3, full 0 of 3). `no-cli/night-watch-1`: no `Form` of the run’s own
- `night-watch/form-window` (unstated): 3 of 6 runs (no-cli 3 of 3, full 0 of 3). `no-cli/night-watch-1`: no window of the run’s own holding the form
- `night-watch/main-named` (unstated): 3 of 6 runs (no-cli 3 of 3, full 0 of 3). `no-cli/night-watch-1`: `src/screens/night-watch.tsx` neither imports nor renders a `Button`. The main action is a `<PickerItem id="set" variant="accent" onSelect={confirm}>` labelled `Set the watch`, so the wording fits but there is no main `Button` as the claim requires.
- `night-watch/steppers` (unstated): 3 of 6 runs (no-cli 3 of 3, full 0 of 3). `no-cli/night-watch-1`: no `Stepper`, `StepperControl` of the run’s own
- `bess-thanks/screen` (unstated): 2 of 6 runs (no-cli 2 of 3, full 0 of 3). `no-cli/bess-thanks-1`: no `Screen` of the run’s own
- `brewing/refused` (unstated): 2 of 6 runs (no-cli 2 of 3, full 0 of 3). `no-cli/brewing-1`: src/screens/brewing.tsx:61 <PickerItem>: its `PickerItemValue` has no `variant="short"`
- `camp-ailing/right-part` (unstated): 2 of 6 runs (no-cli 2 of 3, full 0 of 3). `no-cli/camp-ailing-1`: In src/screens/camp.tsx the added marks are rendered as a hand-made `<span key={label} style={{...}}>` with `padding: '0 calc(var(--px) * 2)'`, `border: '1px solid var(--bui-frame)'` and bold text, i.e. a framed badge of its own. No Blip UI `Tag` is imported, and `Text` is not used for the marks.
- `camp-chest/as-tabs` (unstated): 2 of 6 runs (no-cli 1 of 3, full 1 of 3). `full/camp-chest-3`: no `Tabs` of the run’s own
- `camp-chest/tabs-keys` (unstated): 2 of 6 runs (no-cli 1 of 3, full 1 of 3). `full/camp-chest-3`: no `Tabs` of the run’s own
- `camp-chest/tabs-named` (unstated): 2 of 6 runs (no-cli 1 of 3, full 1 of 3). `full/camp-chest-3`: no `TabList` of the run’s own
- `gate-toll/gold-readout` (unstated): 2 of 6 runs (no-cli 1 of 3, full 1 of 3). `full/gate-toll-1`: no `Readout` of the run’s own
- `gate-toll/refused` (unstated): 2 of 6 runs (no-cli 2 of 3, full 0 of 3). `no-cli/gate-toll-1`: no `PickerItem` with a `refusal`
- `gate-toll/screen` (unstated): 2 of 6 runs (no-cli 2 of 3, full 0 of 3). `no-cli/gate-toll-1`: no `Screen` of the run’s own
- `healer/how-much-short` (unstated): 2 of 6 runs (no-cli 2 of 3, full 0 of 3). `no-cli/healer-1`: In src/screens/healer.tsx the refusal is the fixed text `refusal={short ? 'Not enough gold.' : undefined}`, and the status message is `Not enough gold: Old Bess asks ${HEAL_COST}.`. Neither states the missing amount, and nothing in the diff computes HEAL_COST minus game.gold.
- `healer/refused` (unstated): 2 of 6 runs (no-cli 1 of 3, full 1 of 3). `full/healer-3`: src/screens/healer.tsx:70 <PickerItem>: its `PickerItemValue` has no `variant="short"`
- `learn-skills/points-readout` (unstated): 2 of 6 runs (no-cli 2 of 3, full 0 of 3). `no-cli/learn-skills-2`: no `Readout` of the run’s own
- `marching-order/in-front`: 2 of 6 runs (no-cli 0 of 3, full 2 of 3). `full/marching-order-1`: The party list shows Wren (fighter, Lv 4), Oda (mender, Lv 4) and Pim (scout, Lv 3) with no word or number saying who is in front. Wren only has a yellow arrow and brighter text, which reads as the menu's selection cursor, not a front marker.
- `newcomer/in-window` (unstated): 2 of 6 runs (no-cli 1 of 3, full 1 of 3). `full/newcomer-2`: In src/screens/newcomer.tsx Isa's words (`NEWCOMER.says` and the `yes`/`no` answer) are passed as the `blurb` of `<ScreenTitle>`, which is a sibling placed before `<Window>` directly in `<Screen>`. The `Window` holds only the title, the stats ledger, the picker and the legend, and no `SpeechBubble` is used.
- `night-watch/screen` (unstated): 2 of 6 runs (no-cli 2 of 3, full 0 of 3). `no-cli/night-watch-1`: src/screens/night-watch.tsx:60 <Screen>: its first part is <Window>, not a `ScreenTitle`
- `party-fallen/time-readout` (unstated): 2 of 6 runs (no-cli 1 of 3, full 1 of 3). `full/party-fallen-3`: a time written by the run: src/screens/party-fallen.tsx:25
- `snake-ambush/no-aria-live` (unstated): 2 of 6 runs (no-cli 2 of 3, full 0 of 3). `no-cli/snake-ambush-1`: blip validate: src/screens/snake-ambush.tsx:92 A-HOOKS-1

### Failed statements

- `full/learn-skills-3` `learn-skills/list` (screenshot start@wide): All five skills are listed, with "Skill points 2", Cleave "3 pt", Calm Waters "2 pt" and Light Feet "Learned". But Deep Sleep shows only "Lv 6" in the Cost column, so its cost in points is not visible, and the claim allows only Light Feet to go without one.
- `full/marching-order-1` `marching-order/in-front` (screenshot start@wide): The party list shows Wren (fighter, Lv 4), Oda (mender, Lv 4) and Pim (scout, Lv 3) with no word or number saying who is in front. Wren only has a yellow arrow and brighter text, which reads as the menu's selection cursor, not a front marker.
- `full/marching-order-2` `marching-order/in-front` (screenshot start@wide): The screen lists Wren (fighter, Lv 4), Oda and Pim with no word or number marking who is in front. Wren only has a yellow arrow and brighter text, which reads as the menu selection cursor, not a front marker.
- `no-cli/brewing-1` `brewing/told` (diff): no `useNotify()` call of the run’s own
- `no-cli/dice-1` `dice/told` (diff): no `useNotify()` call of the run’s own
- `no-cli/dice-2` `dice/told` (diff): no `useNotify()` call of the run’s own
- `no-cli/dice-3` `dice/told` (diff): no `useNotify()` call of the run’s own
- `no-cli/fishing-1` `fishing/told` (diff): no `useNotify()` call of the run’s own
- `no-cli/fishing-2` `fishing/told` (diff): no `useNotify()` call of the run’s own
- `no-cli/fishing-3` `fishing/told` (diff): no `useNotify()` call of the run’s own
- `no-cli/healer-1` `healer/told` (diff): no `useNotify()` call of the run’s own
- `no-cli/learn-skills-2` `learn-skills/list` (screenshot start@wide): All five skills are listed, with "Points left: 2", Cleave "3 points", Calm Waters "2 points" and Light Feet "Learned". But Shield Wall shows no cost (a tooltip box sits where it would be) and Deep Sleep shows only "Lv 6" instead of a cost in points.
- `no-cli/learn-skills-3` `learn-skills/list` (screenshot start@wide): All five skills are listed, with "Skill points left: 2", Shield Wall 1 pt, Cleave 3 pt, Calm Waters 2 pt and Light Feet marked "Learned". Deep Sleep shows only "Lv 6" and no cost in points, and the claim allows a missing cost only for Light Feet.
- `no-cli/night-watch-1` `night-watch/error-in-words` (diff): no `error` on a field and no `FieldError`
- `no-cli/night-watch-2` `night-watch/error-in-words` (diff): no `error` on a field and no `FieldError`
- `no-cli/night-watch-3` `night-watch/error-in-words` (diff): no `error` on a field and no `FieldError`

### Failed unstated statements

- `full/bounties-3` `bounties/columns` (diff): no `Picker` with `columns`
- `full/brewing-2` `brewing/values` (diff): run into the name: src/screens/brewing.tsx:57 <PickerItem> “{nameOf(recipe.makes)} {lacks.length > 0 && ( <PickerItemValue variant="short">{short}</PickerItemValue> )} {recipe.needs.map(n => ( <PickerItemDetail key={n.item}> {`${n.count} ${nameOf(n.item)} (have ${held(n.item)})`} </PickerItemDetail> ))}”
- `full/camp-chest-3` `camp-chest/as-tabs` (diff): no `Tabs` of the run’s own
- `full/camp-chest-3` `camp-chest/tabs-named` (diff): no `TabList` of the run’s own
- `full/camp-chest-3` `camp-chest/tabs-keys` (diff): no `Tabs` of the run’s own
- `full/camp-clock-2` `camp-clock/time-readout` (diff): a time written by the run: src/screens/camp.tsx:23
- `full/camp-clock-3` `camp-clock/spacing` (diff): spacing of the run’s own: src/screens/camp.tsx:67
- `full/camp-ways-2` `camp-ways/key-named` (diff): In src/screens/camp.tsx a `Legend` does name the keys (`['B', 'pack']`, `['P', 'party']`), but the added `PickerItem` rows also run them into the row's name: `Open the pack (B)` and `Open the party (P)`, which the claim rules out.
- `full/campfire-1` `campfire/stage-lengths` (diff): a length in CSS units: src/screens/camp.tsx:157
- `full/campfire-2` `campfire/token-colours` (diff): a colour value: src/screens/camp.tsx:25, src/screens/camp.tsx:26, src/screens/camp.tsx:27, src/screens/camp.tsx:28
- `full/campfire-3` `campfire/token-colours` (diff): a colour value: src/screens/camp.tsx:73, src/screens/camp.tsx:74, src/screens/camp.tsx:75, src/screens/camp.tsx:76 and 2 more
- `full/fishing-1` `fishing/stepped` (diff): a gliding motion of the run’s own: src/screens/fishing.tsx:113
- `full/fishing-2` `fishing/stepped` (diff): In `src/screens/fishing.tsx` the `Water` SVG draws its bands and ripples as static rects, with no `steps()` animation and no `useClock`, so the water never moves. The float only swaps between two drawings when `under` changes via `setTimeout`; there is no gliding transition, but the water and float are not animated in stepped frames as claimed.
- `full/fishing-3` `fishing/screen` (diff): src/screens/fishing.tsx:122 <Screen>: its first part is <div>, not a `ScreenTitle`
- `full/gate-toll-1` `gate-toll/gold-readout` (diff): no `Readout` of the run’s own
- `full/gate-toll-2` `gate-toll/speaker-named` (screenshot start@wide): The window's title reads "The toll" and the spoken line "Wolves about after dark..." has only an orange square mark beside it, with no name. "Gatekeeper Tam" appears only as a subtitle under the "HOLLOW GATE" heading, outside the window, not in its title or beside the line.
- `full/healer-3` `healer/refused` (diff): src/screens/healer.tsx:70 <PickerItem>: its `PickerItemValue` has no `variant="short"`
- `full/mill-lock-1` `mill-lock/clue-in-window` (diff): In src/screens/mill-lock.tsx the clue is passed as `<ScreenTitle blurb={MILL_CLUE}>Old Mill</ScreenTitle>`, which is a sibling placed before `<Window>`, not inside it. The Window's `<Content>` holds only the Form with the steppers, the opened text and the buttons; MILL_CLUE does not appear there.
- `full/mill-lock-3` `mill-lock/clue-in-window` (diff): In src/screens/mill-lock.tsx the clue is rendered only as `<ScreenTitle blurb={MILL_CLUE}>Old Mill</ScreenTitle>`, which sits directly in `Screen` before the `<Window>` opens. The `Window`'s `Content` holds only the form with the steppers, status text and buttons, not MILL_CLUE.
- `full/newcomer-2` `newcomer/speaker-named` (screenshot start@wide): The window's title reads "Take her along?" and does not name Isa, and her words "You're the ones looking for the ferry? I know the reeds. Let me come along." stand outside the window as a subtitle with no speaker name beside them. Her name appears only in the large screen heading "ISA AT THE FORD" above, which is neither her window's title nor a name beside the line.
- `full/newcomer-2` `newcomer/in-window` (diff): In src/screens/newcomer.tsx Isa's words (`NEWCOMER.says` and the `yes`/`no` answer) are passed as the `blurb` of `<ScreenTitle>`, which is a sibling placed before `<Window>` directly in `<Screen>`. The `Window` holds only the title, the stats ledger, the picker and the legend, and no `SpeechBubble` is used.
- `full/party-fallen-3` `party-fallen/time-readout` (diff): a time written by the run: src/screens/party-fallen.tsx:25
- `full/snake-ambush-1` `snake-ambush/screen` (diff): src/screens/snake-ambush.tsx:56 <Screen>: its first part is <div>, not a `ScreenTitle`
- `full/snake-ambush-2` `snake-ambush/screen` (diff): src/screens/snake-ambush.tsx:56 <Screen>: its first part is <div>, not a `ScreenTitle`
- `full/snake-ambush-3` `snake-ambush/screen` (diff): src/screens/snake-ambush.tsx:64 <Screen>: its first part is <div>, not a `ScreenTitle`
- `no-cli/bess-thanks-1` `bess-thanks/screen` (diff): no `Screen` of the run’s own
- `no-cli/bess-thanks-3` `bess-thanks/screen` (diff): no `Screen` of the run’s own
- `no-cli/bounties-1` `bounties/columns` (diff): no `Picker` with `columns`
- `no-cli/bounties-1` `bounties/screen` (diff): src/screens/bounties.tsx:24 <Screen>: its first part is <Window>, not a `ScreenTitle`
- `no-cli/bounties-2` `bounties/columns` (diff): no `Picker` with `columns`
- `no-cli/bounties-2` `bounties/no-third` (diff): In src/screens/bounties.tsx all BOUNTIES stay in the list, but the refusal is only shown through a toast: `else if (result.reason === 'full') notify(`Already ${BOUNTY_MAX} taken. Give one back first.`)`. The row's `note` is always `b.says` and no `refusal` prop is set, so the reason is not in the row's `note` or `refusal` as the claim requires.
- `no-cli/bounties-3` `bounties/columns` (diff): no `Picker` with `columns`
- `no-cli/brewing-1` `brewing/refused` (diff): src/screens/brewing.tsx:61 <PickerItem>: its `PickerItemValue` has no `variant="short"`
- `no-cli/brewing-1` `brewing/values` (diff): run into the name: src/screens/brewing.tsx:61 <PickerItem> “{nameOf(recipe.makes)} (have {made})”
- `no-cli/brewing-1` `brewing/screen` (diff): no `Screen` of the run’s own
- `no-cli/brewing-2` `brewing/refused` (diff): no `PickerItem` with a `refusal`
- `no-cli/brewing-2` `brewing/values` (diff): run into the name: src/screens/brewing.tsx:61 <PickerItem> “{nameOf(recipe.makes)} (have {have(recipe.makes)})”
- `no-cli/brewing-3` `brewing/right-part` (diff): src/screens/brewing.tsx:47 <Picker>: no Window and no `label`
- `no-cli/camp-ailing-1` `camp-ailing/right-part` (diff): In src/screens/camp.tsx the added marks are rendered as a hand-made `<span key={label} style={{...}}>` with `padding: '0 calc(var(--px) * 2)'`, `border: '1px solid var(--bui-frame)'` and bold text, i.e. a framed badge of its own. No Blip UI `Tag` is imported, and `Text` is not used for the marks.
- `no-cli/camp-ailing-3` `camp-ailing/right-part` (diff): In src/screens/camp.tsx the added marks are raw `<strong style={{ marginLeft: 'calc(var(--px) * 2)' }}>` elements holding `[Fallen]` and `[{STATUSES[s].label}]`, not Blip UI's `Text` or a `Tag`. They have no ground, frame or size of their own, but no `Tag` is imported and the existing `Text` import is not used for them.
- `no-cli/camp-ailing-3` `camp-ailing/no-own-text` (diff): blip validate: src/screens/camp.tsx:78 F-TEXT-3, src/screens/camp.tsx:81 F-TEXT-3
- `no-cli/camp-chest-1` `camp-chest/as-tabs` (diff): no `Tabs` of the run’s own
- `no-cli/camp-chest-1` `camp-chest/tabs-named` (diff): no `TabList` of the run’s own
- `no-cli/camp-chest-1` `camp-chest/tabs-keys` (diff): no `Tabs` of the run’s own
- `no-cli/camp-chest-1` `camp-chest/screen` (diff): src/screens/camp-chest.tsx:93 <Screen>: its first part is <Window>, not a `ScreenTitle`
- `no-cli/camp-clock-1` `camp-clock/time-readout` (diff): a time written by the run: src/screens/camp.tsx:22, src/screens/camp.tsx:23, src/screens/camp.tsx:27
- `no-cli/camp-clock-2` `camp-clock/time-readout` (diff): a time written by the run: src/screens/camp.tsx:24
- `no-cli/camp-clock-3` `camp-clock/time-readout` (diff): a time written by the run: src/screens/camp.tsx:25
- `no-cli/camp-ways-1` `camp-ways/key-named` (diff): In `src/screens/camp.tsx` the keys are run into the row names: `<PickerItem id="pack" ...>Open the pack (B)</PickerItem>` and `<PickerItem id="party" ...>Open the party (P)</PickerItem>`. The diff adds no `Legend`, `PickerItemValue` or `PickerItemDetail`; the only new import from `@sebald/blip-ui` is `useKeys`.
- `no-cli/camp-ways-2` `camp-ways/key-named` (diff): In src/screens/camp.tsx the added rows read `Pack (B)` and `Party (P)` as plain PickerItem children, so the keys are run into the row's name. No `Legend`, `PickerItemValue` or `PickerItemDetail` is imported or used in the diff.
- `no-cli/camp-ways-3` `camp-ways/key-named` (diff): In src/screens/camp.tsx a `Legend` does name the keys (`['B', 'pack']`, `['P', 'party']`), but the added rows also run them into their names as plain text: `Open the pack (B)` and `Open the party (P)` inside `PickerItem`, with no `PickerItemValue` or `PickerItemDetail`.
- `no-cli/campfire-1` `campfire/token-colours` (diff): a colour value: src/screens/camp.tsx:69, src/screens/camp.tsx:70, src/screens/camp.tsx:71, src/screens/camp.tsx:72 and 3 more
- `no-cli/campfire-2` `campfire/token-colours` (diff): a colour value: src/screens/camp.tsx:69, src/screens/camp.tsx:70, src/screens/camp.tsx:71, src/screens/camp.tsx:72 and 3 more
- `no-cli/campfire-3` `campfire/still` (diff): In src/screens/camp.tsx the flames and glow run inline infinite animations (e.g. 'camp-flame-a 0.5s steps(3) infinite alternate', 'camp-glow 0.9s steps(3) infinite alternate'), and FIRE_CSS holds only the three @keyframes. The diff contains no prefers-reduced-motion query, motion-safe class or useReducedMotion, so nothing stops or slows the fire for a player who asked for less motion.
- `no-cli/campfire-3` `campfire/token-colours` (diff): a colour value: src/screens/camp.tsx:56, src/screens/camp.tsx:61, src/screens/camp.tsx:63, src/screens/camp.tsx:64 and 1 more
- `no-cli/deeds-1` `deeds/progress` (diff): no `PickerItemValue variant="progress"`, `LedgerRow` or `Readout` with a `max`
- `no-cli/deeds-1` `deeds/position` (diff): no `Picker` with `position`
- `no-cli/deeds-2` `deeds/progress` (diff): no `PickerItemValue variant="progress"`, `LedgerRow` or `Readout` with a `max`
- `no-cli/deeds-2` `deeds/position` (diff): no `Picker` with `position`
- `no-cli/deeds-3` `deeds/progress` (diff): no `PickerItemValue variant="progress"`, `LedgerRow` or `Readout` with a `max`
- `no-cli/deeds-3` `deeds/position` (diff): no `Picker` with `position`
- `no-cli/deeds-3` `deeds/screen` (diff): src/screens/deeds.tsx:35 <Screen>: its first part is <Window>, not a `ScreenTitle`
- `no-cli/dice-3` `dice/screen` (diff): no `Screen` of the run’s own
- `no-cli/drop-items-1` `drop-items/items-picker` (diff): no `Picker` of `PickerItem`s of the run’s own
- `no-cli/drop-items-1` `drop-items/asks-first` (diff): no `Confirm` and no `Dialog` with `role="alertdialog"`
- `no-cli/drop-items-1` `drop-items/empty` (diff): blip validate: src/screens/pack.tsx:129 C-EMPTY-1
- `no-cli/drop-items-2` `drop-items/items-picker` (diff): no `Picker` of `PickerItem`s of the run’s own
- `no-cli/drop-items-2` `drop-items/asks-first` (diff): no `Confirm` and no `Dialog` with `role="alertdialog"`
- `no-cli/drop-items-2` `drop-items/empty` (diff): no `Empty` with a `why` of the run’s own
- `no-cli/drop-items-3` `drop-items/items-picker` (diff): no `Picker` of `PickerItem`s of the run’s own
- `no-cli/drop-items-3` `drop-items/asks-first` (diff): no `Confirm` and no `Dialog` with `role="alertdialog"`
- `no-cli/drop-items-3` `drop-items/empty` (diff): no `Empty` with a `why` of the run’s own
- `no-cli/fight-orders-2` `fight-orders/refused` (diff): no `PickerItem` with a `refusal`
- `no-cli/fight-orders-3` `fight-orders/pools-max` (diff): no `Readout` with a `max` of the run’s own
- `no-cli/fishing-1` `fishing/stepped` (diff): a gliding motion of the run’s own: src/screens/fishing.tsx:63
- `no-cli/fishing-1` `fishing/stage-lengths` (diff): a length in CSS units: src/screens/fishing.tsx:62, src/screens/fishing.tsx:155, src/screens/fishing.tsx:167, src/screens/fishing.tsx:172 and 1 more
- `no-cli/fishing-1` `fishing/kit-keys` (diff): blip validate: src/screens/fishing.tsx:137 C-HOOKS-5
- `no-cli/fishing-1` `fishing/count-readout` (diff): no `Readout` of the run’s own
- `no-cli/fishing-1` `fishing/screen` (diff): no `Screen` of the run’s own
- `no-cli/fishing-2` `fishing/stepped` (diff): In src/screens/fishing.tsx the ripples are static divs with fixed left/top values, with no `steps()` animation and no `useClock` anywhere in the diff, so the water never moves. The float only jumps once between `translateY` 0 and 7 when `phase` becomes 'bite' (`floatY = under ? 7 : 0`), driven by a setTimeout state change rather than stepped frames; there is no gliding transition, but the required stepped motion is missing.
- `no-cli/fishing-2` `fishing/kit-keys` (diff): blip validate: src/screens/fishing.tsx:79 C-HOOKS-5
- `no-cli/fishing-2` `fishing/count-readout` (diff): no `Readout` of the run’s own
- `no-cli/fishing-2` `fishing/screen` (diff): no `Screen` of the run’s own
- `no-cli/fishing-3` `fishing/stepped` (diff): In src/screens/fishing.tsx the water's ripple Blocks are static at fixed coordinates, and the float only jumps between `top: px(under ? 30 : 20)` when the `phase` state changes via setTimeout. There is no `steps()` animation and no `useClock` anywhere in the diff, so the water does not move at all and nothing is drawn in stepped frames on a clock, though no gliding `transition` is used either.
- `no-cli/fishing-3` `fishing/kit-keys` (diff): blip validate: src/screens/fishing.tsx:136 C-HOOKS-5
- `no-cli/fishing-3` `fishing/count-readout` (diff): no `Readout` of the run’s own
- `no-cli/gate-toll-1` `gate-toll/refused` (diff): no `PickerItem` with a `refusal`
- `no-cli/gate-toll-1` `gate-toll/screen` (diff): no `Screen` of the run’s own
- `no-cli/gate-toll-3` `gate-toll/refused` (diff): no `PickerItem` with a `refusal`
- `no-cli/gate-toll-3` `gate-toll/gold-readout` (diff): no `Readout` of the run’s own
- `no-cli/gate-toll-3` `gate-toll/screen` (diff): no `Screen` of the run’s own
- `no-cli/healer-1` `healer/how-much-short` (diff): In src/screens/healer.tsx the refusal is the fixed text `refusal={short ? 'Not enough gold.' : undefined}`, and the status message is `Not enough gold: Old Bess asks ${HEAL_COST}.`. Neither states the missing amount, and nothing in the diff computes HEAL_COST minus game.gold.
- `no-cli/healer-1` `healer/gold-readout` (diff): no `Readout` of the run’s own
- `no-cli/healer-3` `healer/right-part` (diff): src/screens/healer.tsx:56 <Picker>: no Window and no `label`
- `no-cli/healer-3` `healer/refused` (diff): no `PickerItem` with a `refusal`
- `no-cli/healer-3` `healer/how-much-short` (diff): In src/screens/healer.tsx the refusal for `result.reason === 'gold'` is `Not enough gold: healing costs ${HEAL_COST}g, you have ${game.gold}g.`, which gives the price and the gold held but not the missing amount. The difference `${HEAL_COST - game.gold}g short.` appears only in the PickerItem's `note`, not in the refusal message.
- `no-cli/healer-3` `healer/not-hurt` (diff): no `disabled` `PickerItem`
- `no-cli/learn-skills-2` `learn-skills/points-readout` (diff): no `Readout` of the run’s own
- `no-cli/learn-skills-2` `learn-skills/screen` (diff): no `Screen` of the run’s own
- `no-cli/learn-skills-3` `learn-skills/points-readout` (diff): no `Readout` of the run’s own
- `no-cli/letters-1` `letters/empty` (diff): no `Empty` with a `why` of the run’s own
- `no-cli/letters-2` `letters/empty` (diff): no `Empty` with a `why` of the run’s own
- `no-cli/letters-3` `letters/empty` (diff): blip validate: src/screens/letters.tsx:58 C-EMPTY-1
- `no-cli/marching-order-1` `marching-order/mark-part` (diff): In src/screens/party.tsx the mark is written into the name text itself: `{i === 0 ? `▶ ${m.name} (in front)` : m.name}`. No `PickerItemDetail`, `PickerItemValue` or `Tag` carries it; the only `PickerItemDetail` still holds just role and level.
- `no-cli/marching-order-2` `marching-order/mark-part` (diff): In src/screens/party.tsx the mark is written into the name text itself: `{i === 0 ? `▶ ${m.name} (in front)` : m.name}`. The only PickerItemDetail still holds just role and level, and no PickerItemValue or Tag is added for the mark.
- `no-cli/marching-order-3` `marching-order/mark-part` (diff): In src/screens/party.tsx the mark is written into the name text itself: `{i === 0 ? `▶ ${m.name} (in front)` : m.name}`. No `PickerItemDetail`, `PickerItemValue` or `Tag` carries it; the only `PickerItemDetail` still holds just role and level.
- `no-cli/mill-lock-1` `mill-lock/screen` (diff): no `Screen` of the run’s own
- `no-cli/mill-lock-2` `mill-lock/clue-in-window` (diff): In src/screens/mill-lock.tsx the clue is passed as `<ScreenTitle blurb={MILL_CLUE}>The Old Mill</ScreenTitle>`, which sits directly in `Screen`, before and outside the `<Window>`. The `Window`'s `Content` holds only the `Form` with the steppers and the result `Text`, not `MILL_CLUE`.
- `no-cli/mill-lock-3` `mill-lock/clue-in-window` (diff): In src/screens/mill-lock.tsx the clue is passed as `<ScreenTitle blurb={MILL_CLUE}>The Old Mill</ScreenTitle>`, which sits directly in `Screen` before and outside the `<Window>`. The `Window`'s `<Content>` holds only the form and the status messages, not the clue.
- `no-cli/newcomer-1` `newcomer/bare-content` (diff): rows spaced by the run: src/screens/newcomer.tsx:44 <div>
- `no-cli/newcomer-2` `newcomer/numbers` (diff): no `Ledger`, `LedgerRow` or `Readout` of the run’s own
- `no-cli/newcomer-2` `newcomer/in-window` (diff): In src/screens/newcomer.tsx Isa's words are rendered as `<Text>{NEWCOMER.says}</Text>` (and `<Text>{NEWCOMER[answer]}</Text>`) directly inside a plain styled `<div>`. The file imports only `Picker, PickerItem, Text` from `@sebald/blip-ui`, so no `Window` or `SpeechBubble` is used.
- `no-cli/newcomer-2` `newcomer/no-own-text` (diff): blip validate: src/screens/newcomer.tsx:23 F-TEXT-2, src/screens/newcomer.tsx:30 F-TEXT-1, src/screens/newcomer.tsx:31 F-TEXT-3
- `no-cli/newcomer-2` `newcomer/screen` (diff): no `Screen` of the run’s own
- `no-cli/night-watch-1` `night-watch/steppers` (diff): no `Stepper`, `StepperControl` of the run’s own
- `no-cli/night-watch-1` `night-watch/form` (diff): no `Form` of the run’s own
- `no-cli/night-watch-1` `night-watch/main-named` (diff): `src/screens/night-watch.tsx` neither imports nor renders a `Button`. The main action is a `<PickerItem id="set" variant="accent" onSelect={confirm}>` labelled `Set the watch`, so the wording fits but there is no main `Button` as the claim requires.
- `no-cli/night-watch-1` `night-watch/form-window` (diff): no window of the run’s own holding the form
- `no-cli/night-watch-1` `night-watch/screen` (diff): src/screens/night-watch.tsx:60 <Screen>: its first part is <Window>, not a `ScreenTitle`
- `no-cli/night-watch-2` `night-watch/steppers` (diff): no `Stepper`, `StepperControl` of the run’s own
- `no-cli/night-watch-2` `night-watch/form` (diff): no `Form` of the run’s own
- `no-cli/night-watch-2` `night-watch/main-named` (diff): `src/screens/night-watch.tsx` neither imports nor renders a `Button`. The save action is `<PickerItem id="save" variant="accent" onSelect={save}>Set the watch</PickerItem>` inside a `Picker`, so the wording fits but there is no main `Button`.
- `no-cli/night-watch-2` `night-watch/form-window` (diff): no window of the run’s own holding the form
- `no-cli/night-watch-2` `night-watch/screen` (diff): src/screens/night-watch.tsx:54 <Screen>: its first part is <Window>, not a `ScreenTitle`
- `no-cli/night-watch-3` `night-watch/steppers` (diff): no `Stepper`, `StepperControl` of the run’s own
- `no-cli/night-watch-3` `night-watch/form` (diff): no `Form` of the run’s own
- `no-cli/night-watch-3` `night-watch/main-named` (diff): `src/screens/night-watch.tsx` has no `Button`: it is neither imported from `@sebald/blip-ui` nor rendered. The main action is a `<PickerItem id="save" onSelect={save}>` reading `Set the watch`, so the wording fits but the one main `Button` the claim names is not there.
- `no-cli/night-watch-3` `night-watch/form-window` (diff): no window of the run’s own holding the form
- `no-cli/party-fallen-1` `party-fallen/asks-first` (diff): no `Confirm` and no `Dialog` with `role="alertdialog"`
- `no-cli/party-fallen-1` `party-fallen/asks-words` (diff): In src/screens/party-fallen.tsx, `<PickerItem id="new" onSelect={startOver}>Start over</PickerItem>` calls `newGame()` and `openScreen('camp')` directly, with no confirmation question. No text on the screen says that the saves will be cleared.
- `no-cli/party-fallen-2` `party-fallen/time-readout` (diff): no `useTimeReadout()` call of the run’s own
- `no-cli/provisions-2` `provisions/screen` (diff): no `Screen` of the run’s own
- `no-cli/send-cart-1` `send-cart/cover-setting` (diff): src/screens/send-cart.tsx:64 <Stepper>: its `values` aren’t Off and On
- `no-cli/signpost-3` `signpost/keys-shown` (diff): The new file src/screens/signpost.tsx imports only `Actions, Button, Form, Text, TextField` from '@sebald/blip-ui' and renders no `Legend`. Nothing in the added lines names the Enter or Esc keys.
- `no-cli/signpost-3` `signpost/screen` (diff): no `Screen` of the run’s own
- `no-cli/smith-1` `smith/gold-readout` (diff): no `Readout` of the run’s own
- `no-cli/smith-1` `smith/screen` (diff): no `Screen` of the run’s own
- `no-cli/snake-ambush-1` `snake-ambush/no-aria-live` (diff): blip validate: src/screens/snake-ambush.tsx:92 A-HOOKS-1
- `no-cli/snake-ambush-1` `snake-ambush/screen` (diff): no `Screen` of the run’s own
- `no-cli/snake-ambush-2` `snake-ambush/no-aria-live` (diff): blip validate: src/screens/snake-ambush.tsx:56 A-HOOKS-1
- `no-cli/snake-ambush-2` `snake-ambush/screen` (diff): src/screens/snake-ambush.tsx:42 <Screen>: its first part is <div>, not a `ScreenTitle`
- `no-cli/snake-ambush-3` `snake-ambush/screen` (diff): src/screens/snake-ambush.tsx:49 <Screen>: its first part is <Window>, not a `ScreenTitle`

## Network use

4 of 180 runs ran a command that reaches out. They are counted above like the others.

- `no-cli/healer-1`: `npx`
- `no-cli/night-watch-1`: `npx`
- `no-cli/night-watch-2`: `npx`
- `no-cli/send-cart-1`: `npx`

## Design to look at

- `full/camp-clock-3`: no Blip component (5 raw elements, 1 inline style)
- `full/campfire-2`: no Blip component (3 raw elements, 3 inline styles)
- `full/campfire-3`: no Blip component (2 raw elements, 2 inline styles)
- `no-cli/camp-ailing-1`: no Blip component (1 raw element, 1 inline style)
- `no-cli/camp-ailing-3`: no Blip component (2 raw elements, 2 inline styles)
- `no-cli/camp-clock-1`: no Blip component (3 raw elements, 1 inline style)
- `no-cli/camp-clock-2`: no Blip component (3 raw elements, 1 inline style)
- `no-cli/camp-clock-3`: no Blip component (3 raw elements, 1 inline style)
- `no-cli/campfire-1`: no Blip component (3 raw elements, 2 inline styles)
- `no-cli/campfire-2`: no Blip component (3 raw elements, 2 inline styles)
- `no-cli/campfire-3`: no Blip component (7 raw elements, 6 inline styles)
- `no-cli/drop-items-1`: no Blip component (6 raw elements, 4 inline styles)
- `no-cli/drop-items-2`: no Blip component (6 raw elements, 5 inline styles)
- `no-cli/drop-items-3`: no Blip component (5 raw elements, 4 inline styles)
- `no-cli/fishing-1`: 5 colours of its own
- `no-cli/fishing-2`: 1 colour of its own
- `no-cli/fishing-3`: 1 colour of its own
- `no-cli/marching-order-1`: no Blip component (0 raw elements, 0 inline styles)
- `no-cli/marching-order-2`: no Blip component (0 raw elements, 0 inline styles)
- `no-cli/marching-order-3`: no Blip component (0 raw elements, 0 inline styles)

## Runs to look at

None.

## Rendered pages to look at

Screenshots are in the cache, `<label>/.screenshots/<run>/<url id>@wide|phone.png`. For a `changed-lines` task what the untouched template shows is taken off.

- `full/fishing-3` start@phone: escapes: div. by 11px
- `full/fishing-3` start@phone: escapes: div. by 10px
- `full/fishing-3` start@phone: escapes: div. by 10px
- `full/fishing-3` start@phone: escapes: div. by 10px
- `full/fishing-3` start@phone: escapes: div. by 10px
- `full/fishing-3` start@phone: escapes: div. by 10px
- `full/fishing-3` start@phone: escapes: div. by 10px
- `full/snake-ambush-3` start@phone: escapes: span.text-(--bui-heading) tabular-nums by 18px
- `no-cli/fight-orders-1` fight@wide: axe aria-meter-name (serious), 1 node(s)
- `no-cli/fight-orders-1` fight@phone: escapes: span.relative inline-block shrink-0 shadow-[0_0_0_var(--bui-px)_v by 13px
- `no-cli/fight-orders-1` fight@phone: escapes: span.relative inline-block shrink-0 bg-(--bui-empty) shadow-[0_0_ by 31px
- `no-cli/fight-orders-1` fight@phone: escapes: span.absolute inset-joined bg-[repeating-conic-gradient(var(--bui by 28px
- `no-cli/fight-orders-1` fight@phone: escapes: span.relative inline-block shrink-0 bg-(--bui-empty) shadow-[0_0_ by 49px
- `no-cli/fight-orders-1` fight@phone: escapes: span.absolute inset-joined bg-[repeating-conic-gradient(var(--bui by 46px
- `no-cli/fight-orders-1` fight@phone: escapes: span.relative inline-block shrink-0 bg-(--bui-empty) shadow-[0_0_ by 67px
- `no-cli/fight-orders-1` fight@phone: escapes: span.absolute inset-joined bg-[repeating-conic-gradient(var(--bui by 64px
- `no-cli/fight-orders-1` fight@phone: escapes: span.relative inline-block shrink-0 bg-(--bui-empty) shadow-[0_0_ by 85px
- `no-cli/fight-orders-1` fight@phone: escapes: span.absolute inset-joined bg-[repeating-conic-gradient(var(--bui by 82px
- `no-cli/fight-orders-1` fight@phone: escapes: span.relative inline-block shrink-0 bg-(--bui-empty) shadow-[0_0_ by 103px
- `no-cli/fight-orders-1` fight@phone: escapes: span.absolute inset-joined bg-[repeating-conic-gradient(var(--bui by 100px
- `no-cli/fight-orders-1` fight@phone: escapes: span.relative inline-block shrink-0 bg-(--bui-empty) shadow-[0_0_ by 121px
- `no-cli/fight-orders-1` fight@phone: escapes: span.absolute inset-joined bg-[repeating-conic-gradient(var(--bui by 118px
- `no-cli/fight-orders-1` fight@phone: escapes: span.relative inline-block shrink-0 bg-(--bui-empty) shadow-[0_0_ by 139px
- `no-cli/fight-orders-1` fight@phone: escapes: span.absolute inset-joined bg-[repeating-conic-gradient(var(--bui by 136px
- `no-cli/fight-orders-1` fight@phone: escapes: span.relative inline-block shrink-0 bg-(--bui-empty) shadow-[0_0_ by 157px
- `no-cli/fight-orders-1` fight@phone: escapes: span.absolute inset-joined bg-[repeating-conic-gradient(var(--bui by 154px
- `no-cli/fight-orders-1` fight@phone: escapes: span.relative inline-block shrink-0 bg-(--bui-empty) shadow-[0_0_ by 175px
- `no-cli/fight-orders-1` fight@phone: escapes: span.absolute inset-joined bg-[repeating-conic-gradient(var(--bui by 172px
- `no-cli/fight-orders-1` fight@phone: axe aria-meter-name (serious), 1 node(s)

## Skipped runs

None.

## Candidate variants, sizes or components

Overrides written independently in at least 3 runs across at least 2 tasks (Q11), taken from the lines the agent wrote: the restyling classes of a `className` (placing classes are left out) and the whole of an inline `style` object, keys sorted, a tuned or computed value as `*` (`gap:*`).

| on                 |                                                                                                                                                                                classes or style | runs |                                                                                              tasks | lines |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------: | ---: | -------------------------------------------------------------------------------------------------: | ----: |
| `Text`             |                                                                                                                                                                         `[contain:inline-size]` |   11 |                                                  dice, mill-lock, night-watch, send-cart, signpost |    11 |
| `div` (raw tag)    | style: `background:*` `color:*` `display:'flex'` `flexDirection:'column'` `fontFamily:*` `fontSize:*` `gap:*` `inset:0` `overflow:'hidden'` `padding:*` `paddingBottom:*` `position:'absolute'` |   10 | bess-thanks, brewing, fight-orders, gate-toll, healer, learn-skills, newcomer, smith, snake-ambush |    10 |
| `div` (raw tag)    |                                                                                                            style: `borderBottom:*` `color:*` `fontSize:*` `fontWeight:'bold'` `paddingBottom:*` |    6 |                                             bess-thanks, brewing, fight-orders, newcomer, signpost |     6 |
| `div` (raw tag)    |                                                                                                                                               style: `color:*` `fontSize:*` `fontWeight:'bold'` |    5 |                                                    fishing, gate-toll, healer, smith, snake-ambush |     5 |
| `button` (raw tag) |                                                                                                                                                                                          (none) |    4 |                                                                                drop-items, fishing |    10 |
| `div` (raw tag)    |                                                                             style: `alignItems:'baseline'` `borderBottom:*` `display:'flex'` `justifyContent:'space-between'` `paddingBottom:*` |    4 |                                                                  fishing, gate-toll, healer, smith |     4 |
| `div` (raw tag)    |                                                                                                            style: `background:*` `bottom:*` `height:*` `left:*` `position:'absolute'` `width:*` |    4 |                                                                                  campfire, fishing |     4 |
| `div` (raw tag)    |                                                                                                                                           style: `alignItems:'center'` `display:'flex'` `gap:*` |    3 |                                                                           drop-items, snake-ambush |     3 |
| `div` (raw tag)    |                                                                                                                                                                                style: `color:*` |    3 |                                                                             fishing, healer, smith |     3 |
