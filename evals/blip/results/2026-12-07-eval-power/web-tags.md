# Web tags: eval-power

Written by `node evals/blip/web-tags.mjs`. What is read, and the prediction, were fixed before the first reading ([`web-tags`](../../../../docs/blip-harness/tasks/web-tags.md)). Per group of rules, never per rule; a secondary measure, deciding nothing. Intervals are 95%, from the bootstrap over tasks, then runs.

## Kit statements

The mean share of a group’s kit statements a run passed. A statement belongs to the group of the rules it names; where their tags differ, to the weakest one’s (contradicts, then neutral, then aligns), since it fails with any of them.

| Rules       | `no-cli` | `cli` |    Gain of `cli` |
| ----------- | -------: | ----: | ---------------: |
| contradicts |     none |  none | no task has both |
| aligns      |     none |  none | no task has both |
| neutral     |     none |  none | no task has both |

| Prediction            | Contradicts less aligns | Holds    |
| --------------------- | ----------------------: | -------- |
| `no-cli` passes fewer |        no task has both | not read |
| `cli` gains more      |        no task has both | not read |

Statements per group: contradicts 0, aligns 0, neutral 0. Naming no rule (0): none.

### Only statements whose rules have one tag

| Rules       | `no-cli` | `cli` |    Gain of `cli` |
| ----------- | -------: | ----: | ---------------: |
| contradicts |     none |  none | no task has both |
| aligns      |     none |  none | no task has both |
| neutral     |     none |  none | no task has both |

| Prediction            | Contradicts less aligns | Holds    |
| --------------------- | ----------------------: | -------- |
| `no-cli` passes fewer |        no task has both | not read |
| `cli` gains more      |        no task has both | not read |

Statements per group: contradicts 0, aligns 0, neutral 0.

## `validate` checks

The mean share of a group’s checked rules with no finding in a run. Most checks have nothing to find in most runs, so the shares sit near 100%; the groups’ checks differ in what they can find, so read a gain within a group, not one group’s share against another’s.

| Rules       | `no-cli` | `cli` |              Gain of `cli` |
| ----------- | -------: | ----: | -------------------------: |
| contradicts |      97% |   99% | +2 pp (+1 to +3; 10 tasks) |
| aligns      |     100% |  100% | +0 pp (+0 to +1; 10 tasks) |
| neutral     |      99% |   99% | +1 pp (+0 to +1; 10 tasks) |

Rules with a check: contradicts 16, aligns 14, neutral 24.

## Rules not read

No check, and no statement names them: contradicts 38 of 54, aligns 69 of 83, neutral 152 of 176.

- contradicts: `C-COLOUR-1`, `C-COLOUR-2`, `C-DIALOG-2`, `C-FIELD-3`, `P-FILTERED-LIST-2`, `P-FILTERED-LIST-5`, `C-FOCUS-1`, `C-FORM-PAGES-1`, `P-FORM-WINDOW-2`, `P-MENUS-AND-FORMS-2`, `C-NOTIFICATION-1`, `P-OPTIONS-2`, `P-OPTIONS-3`, `P-OPTIONS-4`, `C-PARTS-1`, `C-PARTS-2`, `C-PARTS-7`, `P-PAUSE-3`, `C-PICKER-6`, `C-PICKER-11`, `C-PICKER-20`, `C-PICKER-25`, `C-PORTRAIT-2`, `C-READOUT-3`, `C-SCREEN-2`, `C-SCREEN-6`, `C-SETTING-3`, `C-SETTING-8`, `C-SETTING-9`, `F-SPACING-4`, `C-STEPPER-1`, `C-STEPPER-2`, `C-STEPPER-4`, `C-TAG-2`, `C-TEXT-3`, `C-WINDOW-3`, `C-WINDOW-4`, `C-WINDOW-9`

- aligns: `A-BITMAP-TEXT-1`, `C-BUTTON-5`, `A-BUTTON-1`, `T-BUTTON-1`, `A-COLOUR-1`, `A-COLOUR-2`, `C-CONFIRM-2`, `T-CONFIRM-1`, `T-CONFIRM-2`, `C-CONTROLS-7`, `C-DIALOG-4`, `P-EMPTY-101`, `P-EMPTY-102`, `A-EMPTY-1`, `C-FIELD-1`, `C-FIELD-2`, `A-FOCUS-1`, `A-FOCUS-2`, `P-FORM-WINDOW-1`, `P-FORM-WINDOW-3`, `C-FORM-1`, `C-FORM-2`, `P-HUD-104`, `P-HUD-106`, `P-HUD-107`, `A-HUD-201`, `A-ICON-BUTTON-1`, `A-ICON-BUTTON-2`, `A-INTRODUCTION-1`, `A-INTRODUCTION-2`, `A-LINE-1`, `A-MENUS-AND-FORMS-1`, `C-METER-3`, `A-METER-2`, `C-NOTIFICATION-4`, `A-NOTIFICATION-1`, `T-NOTIFICATION-1`, `P-PAUSE-104`, `P-PAUSE-107`, `A-PAUSE-108`, `P-PICK-THEN-EDIT-3`, `C-PICKER-14`, `C-PICKER-24`, `C-PICKER-26`, `A-PICKER-1`, `A-PICKER-2`, `A-PIXEL-ICON-2`, `A-PORTRAIT-1`, `P-SAVES-104`, `P-SAVES-105`, `P-SAVES-111`, `T-SAVES-110`, `A-SETTING-1`, `P-SHOP-2`, `P-SHOP-103`, `P-SHOP-104`, `T-SHOP-101`, `A-SPEECH-BUBBLE-1`, `A-STAMP-1`, `A-STEPPER-1`, `C-TABS-4`, `C-TAG-1`, `C-TEXT-FIELD-1`, `C-TEXT-FIELD-2`, `C-TEXT-2`, `A-TIMER-1`, `C-TYPEWRITER-3`, `C-TYPEWRITER-4`, `A-TYPEWRITER-1`

- neutral: `C-BITMAP-TEXT-1`, `C-BITMAP-TEXT-3`, `C-BITMAP-TEXT-4`, `C-BITMAP-TEXT-5`, `T-BITMAP-TEXT-1`, `C-BUTTON-2`, `C-COLOUR-3`, `C-CONFIRM-1`, `C-CONTROLS-1`, `C-CONTROLS-3`, `C-CONTROLS-4`, `C-CONTROLS-5`, `C-CONTROLS-6`, `C-DIALOG-3`, `C-DIALOG-5`, `P-DUEL-1`, `P-DUEL-2`, `P-DUEL-3`, `P-DUEL-4`, `C-EMPTY-2`, `P-FILTERED-LIST-1`, `P-FILTERED-LIST-3`, `P-FILTERED-LIST-4`, `C-FOCUS-2`, `C-FORM-PAGES-2`, `C-FORM-3`, `C-FORM-4`, `C-HOOKS-1`, `C-HOOKS-2`, `C-HOOKS-3`, `C-HOOKS-4`, `P-HUD-1`, `P-HUD-101`, `P-HUD-102`, `P-HUD-103`, `P-HUD-105`, `P-HUD-109`, `P-HUD-110`, `C-ICON-BUTTON-1`, `F-MOTION-6`, `C-LEDGER-1`, `C-LEDGER-2`, `T-LEDGER-1`, `C-LINE-1`, `C-LINE-2`, `P-MENU-SCREEN-1`, `C-MENUS-AND-FORMS-3`, `P-MENUS-AND-FORMS-1`, `C-NOTIFICATION-2`, `C-NOTIFICATION-3`, `C-NOTIFICATION-5`, `P-OPTIONS-1`, `P-OPTIONS-5`, `C-PARTS-3`, `C-PARTS-4`, `C-PARTS-5`, `C-PARTS-6`, `C-PARTS-8`, `C-PARTS-9`, `P-PAUSE-1`, `P-PAUSE-2`, `P-PAUSE-4`, `P-PAUSE-101`, `P-PAUSE-102`, `P-PAUSE-103`, `P-PAUSE-105`, `P-PAUSE-106`, `P-PICK-THEN-EDIT-1`, `P-PICK-THEN-EDIT-2`, `P-PICK-THEN-EDIT-4`, `C-PICKER-1`, `C-PICKER-2`, `C-PICKER-5`, `C-PICKER-7`, `C-PICKER-8`, `C-PICKER-9`, `C-PICKER-10`, `C-PICKER-12`, `C-PICKER-15`, `C-PICKER-16`, `C-PICKER-17`, `C-PICKER-18`, `C-PICKER-19`, `C-PICKER-21`, `C-PICKER-22`, `C-PICKER-23`, `A-PIXEL-ICON-1`, `C-PORTRAIT-1`, `T-PORTRAIT-101`, `C-READOUT-1`, `C-READOUT-2`, `C-READOUT-4`, `C-READOUT-5`, `P-SAVES-1`, `P-SAVES-2`, `P-SAVES-101`, `P-SAVES-103`, `P-SAVES-107`, `P-SAVES-108`, `P-SAVES-109`, `P-SAVES-112`, `C-SCREEN-1`, `C-SCREEN-3`, `C-SCREEN-4`, `C-SCREEN-5`, `C-SCREEN-7`, `C-SETTING-4`, `C-SETTING-5`, `C-SETTING-10`, `P-SHOP-1`, `P-SHOP-3`, `P-SHOP-4`, `P-SHOP-5`, `P-SHOP-6`, `P-SHOP-101`, `P-SHOP-102`, `P-SHOP-105`, `C-SPEECH-BUBBLE-1`, `C-SPEECH-BUBBLE-2`, `T-SPEECH-BUBBLE-1`, `C-STAGE-1`, `C-STAGE-2`, `C-STAGE-3`, `C-STAGE-4`, `C-STAGE-5`, `C-STAGE-6`, `C-STAGE-7`, `C-STAGE-9`, `C-STAMP-1`, `T-STAMP-1`, `C-STEPPER-3`, `C-TABS-2`, `C-TABS-3`, `C-TABS-5`, `C-TEXT-FIELD-3`, `P-TEXT-FIELD-1`, `C-TEXT-1`, `T-TEXT-1`, `C-TIMER-1`, `C-TIMER-2`, `C-TIMER-3`, `C-TIMER-4`, `C-TYPEWRITER-1`, `C-TYPEWRITER-2`, `C-TYPEWRITER-5`, `C-WINDOW-2`, `C-WINDOW-5`, `C-WINDOW-8`, `C-WINDOW-10`, `C-WINDOW-11`, `C-WINDOW-12`, `C-WINDOW-13`
