# Web tags: sweep

Written by `node evals/blip/web-tags.mjs`. What is read, and the prediction, were fixed before the first reading ([`web-tags`](../../../../docs/blip-harness/tasks/web-tags.md)). Per group of rules, never per rule; a secondary measure, deciding nothing. Intervals are 95%, from the bootstrap over tasks, then runs.

## Kit statements

The mean share of a group’s kit statements a run passed. A statement belongs to the group of the rules it names; where their tags differ, to the weakest one’s (contradicts, then neutral, then aligns), since it fails with any of them.

| Rules       | `no-cli` | `full` |               Gain of `full` |
| ----------- | -------: | -----: | ---------------------------: |
| contradicts |      79% |    95% | +16 pp (+9 to +23; 30 tasks) |
| aligns      |      85% |    96% | +11 pp (+2 to +23; 29 tasks) |
| neutral     |      75% |    97% | +22 pp (+9 to +37; 24 tasks) |

| Prediction            |     Contradicts less aligns | Holds     |
| --------------------- | --------------------------: | --------- |
| `no-cli` passes fewer | −6 pp (−19 to +7; 29 tasks) | not shown |
| `full` gains more     | +4 pp (−9 to +17; 29 tasks) | not shown |

Statements per group: contradicts 110, aligns 57, neutral 40. Naming no rule (0): none.

### Only statements whose rules have one tag

| Rules       | `no-cli` | `full` |                Gain of `full` |
| ----------- | -------: | -----: | ----------------------------: |
| contradicts |      89% |    97% |   +8 pp (+2 to +15; 29 tasks) |
| aligns      |      85% |    96% |  +11 pp (+2 to +23; 29 tasks) |
| neutral     |      74% |    97% | +23 pp (+10 to +38; 23 tasks) |

| Prediction            |     Contradicts less aligns | Holds     |
| --------------------- | --------------------------: | --------- |
| `no-cli` passes fewer | +6 pp (−7 to +19; 28 tasks) | not shown |
| `full` gains more     | −6 pp (−19 to +6; 28 tasks) | not shown |

Statements per group: contradicts 73, aligns 57, neutral 38.

## `validate` checks

The mean share of a group’s checked rules with no finding in a run. Most checks have nothing to find in most runs, so the shares sit near 100%; the groups’ checks differ in what they can find, so read a gain within a group, not one group’s share against another’s.

| Rules       | `no-cli` | `full` |             Gain of `full` |
| ----------- | -------: | -----: | -------------------------: |
| contradicts |      96% |   100% | +4 pp (+2 to +6; 30 tasks) |
| aligns      |     100% |   100% | +0 pp (+0 to +0; 30 tasks) |
| neutral     |      99% |   100% | +1 pp (+1 to +2; 30 tasks) |

Rules with a check: contradicts 19, aligns 14, neutral 26.

## Rules not read

No check, and no statement names them: contradicts 14 of 57, aligns 35 of 83, neutral 123 of 178.

- contradicts: `C-DIALOG-2`, `P-FILTERED-LIST-2`, `P-FILTERED-LIST-5`, `C-FORM-PAGES-1`, `P-FORM-WINDOW-2`, `P-MENUS-AND-FORMS-2`, `C-NOTIFICATION-1`, `P-OPTIONS-3`, `P-OPTIONS-4`, `C-PARTS-2`, `C-PICKER-25`, `C-PORTRAIT-2`, `C-READOUT-3`, `F-SPACING-4`

- aligns: `A-BITMAP-TEXT-1`, `C-BUTTON-5`, `A-COLOUR-2`, `C-CONTROLS-7`, `A-EMPTY-1`, `C-FIELD-1`, `A-FOCUS-1`, `A-FOCUS-2`, `P-FORM-WINDOW-3`, `A-HUD-201`, `A-ICON-BUTTON-1`, `A-ICON-BUTTON-2`, `A-INTRODUCTION-2`, `C-METER-3`, `A-METER-2`, `C-NOTIFICATION-4`, `A-NOTIFICATION-1`, `P-PAUSE-104`, `P-PAUSE-107`, `A-PAUSE-108`, `P-PICK-THEN-EDIT-3`, `C-PICKER-24`, `A-PICKER-1`, `A-PIXEL-ICON-2`, `A-PORTRAIT-1`, `P-SAVES-104`, `P-SAVES-105`, `P-SAVES-111`, `T-SAVES-110`, `P-SHOP-104`, `A-SPEECH-BUBBLE-1`, `C-TABS-4`, `C-TEXT-2`, `C-TYPEWRITER-3`, `A-TYPEWRITER-1`

- neutral: `C-BITMAP-TEXT-1`, `C-BITMAP-TEXT-3`, `C-BITMAP-TEXT-4`, `C-BITMAP-TEXT-5`, `T-BITMAP-TEXT-1`, `C-BUTTON-2`, `C-COLOUR-3`, `C-CONFIRM-1`, `C-CONTROLS-1`, `C-CONTROLS-3`, `C-CONTROLS-4`, `C-CONTROLS-5`, `C-CONTROLS-6`, `C-DIALOG-5`, `P-DUEL-1`, `P-DUEL-2`, `P-DUEL-3`, `P-DUEL-4`, `C-EMPTY-2`, `P-FILTERED-LIST-1`, `P-FILTERED-LIST-3`, `P-FILTERED-LIST-4`, `C-FOCUS-2`, `C-FORM-PAGES-2`, `C-FORM-3`, `C-HOOKS-1`, `C-HOOKS-2`, `C-HOOKS-3`, `C-HOOKS-4`, `P-HUD-1`, `P-HUD-101`, `P-HUD-102`, `P-HUD-103`, `P-HUD-109`, `P-HUD-110`, `C-ICON-BUTTON-1`, `F-MOTION-6`, `C-LEDGER-2`, `T-LEDGER-1`, `C-LINE-1`, `C-LINE-2`, `P-MENU-SCREEN-1`, `C-MENUS-AND-FORMS-3`, `P-MENUS-AND-FORMS-1`, `C-NOTIFICATION-2`, `C-NOTIFICATION-5`, `P-OPTIONS-1`, `P-OPTIONS-5`, `C-PARTS-3`, `C-PARTS-4`, `C-PARTS-6`, `C-PARTS-8`, `C-PARTS-9`, `P-PAUSE-1`, `P-PAUSE-2`, `P-PAUSE-4`, `P-PAUSE-101`, `P-PAUSE-102`, `P-PAUSE-103`, `P-PAUSE-105`, `P-PAUSE-106`, `P-PICK-THEN-EDIT-1`, `P-PICK-THEN-EDIT-2`, `P-PICK-THEN-EDIT-4`, `C-PICKER-2`, `C-PICKER-9`, `C-PICKER-10`, `C-PICKER-15`, `C-PICKER-16`, `C-PICKER-18`, `C-PICKER-21`, `C-PICKER-23`, `A-PIXEL-ICON-1`, `C-PORTRAIT-1`, `T-PORTRAIT-101`, `C-READOUT-4`, `P-SAVES-1`, `P-SAVES-2`, `P-SAVES-101`, `P-SAVES-103`, `P-SAVES-107`, `P-SAVES-108`, `P-SAVES-109`, `P-SAVES-112`, `C-SCREEN-4`, `C-SCREEN-5`, `C-SETTING-5`, `C-SETTING-10`, `P-SHOP-1`, `P-SHOP-3`, `P-SHOP-4`, `P-SHOP-5`, `P-SHOP-6`, `P-SHOP-101`, `P-SHOP-102`, `P-SHOP-105`, `C-SPEECH-BUBBLE-1`, `C-SPEECH-BUBBLE-2`, `T-SPEECH-BUBBLE-1`, `C-STAGE-1`, `C-STAGE-2`, `C-STAGE-3`, `C-STAGE-4`, `C-STAGE-5`, `C-STAGE-6`, `C-STAGE-7`, `C-STAGE-9`, `C-STAMP-1`, `T-STAMP-1`, `C-STEPPER-3`, `C-TABS-3`, `P-TEXT-FIELD-1`, `C-TEXT-1`, `T-TEXT-1`, `C-TIMER-2`, `C-TIMER-3`, `C-TIMER-4`, `C-TYPEWRITER-1`, `C-TYPEWRITER-2`, `C-TYPEWRITER-5`, `C-WINDOW-8`, `C-WINDOW-12`, `C-WINDOW-13`
