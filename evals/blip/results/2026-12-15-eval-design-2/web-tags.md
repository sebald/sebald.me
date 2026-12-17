# Web tags: eval-design-2

Written by `node evals/blip/web-tags.mjs`. What is read, and the prediction, were fixed before the first reading ([`web-tags`](../../../../docs/blip-harness/tasks/web-tags.md)). Per group of rules, never per rule; a secondary measure, deciding nothing. Intervals are 95%, from the bootstrap over tasks, then runs.

## Kit statements

The mean share of a group’s kit statements a run passed. A statement belongs to the group of the rules it names; where their tags differ, to the weakest one’s (contradicts, then neutral, then aligns), since it fails with any of them.

| Rules       | `no-cli` | `cli` |                Gain of `cli` |
| ----------- | -------: | ----: | ---------------------------: |
| contradicts |      73% |   86% | +13 pp (−3 to +31; 10 tasks) |
| aligns      |      38% |   68% |  +30 pp (−6 to +67; 6 tasks) |
| neutral     |      70% |   81% | +11 pp (−8 to +31; 10 tasks) |

| Prediction            |      Contradicts less aligns | Holds             |
| --------------------- | ---------------------------: | ----------------- |
| `no-cli` passes fewer |  +44 pp (+3 to +83; 6 tasks) | no, the other way |
| `cli` gains more      | −22 pp (−67 to +14; 6 tasks) | not shown         |

Statements per group: contradicts 37, aligns 11, neutral 40. Naming no rule (5): `camp-bars/told-after`, `quest-notice/right-part`, `quest-notice/no-answer`, `talk/readable-rate`, `talk/reduced-motion`.

### Only statements whose rules have one tag

| Rules       | `no-cli` | `cli` |                Gain of `cli` |
| ----------- | -------: | ----: | ---------------------------: |
| contradicts |      90% |   95% | +5 pp (−12 to +20; 10 tasks) |
| aligns      |      38% |   68% |  +30 pp (−6 to +67; 6 tasks) |
| neutral     |      72% |   76% | +4 pp (−20 to +27; 10 tasks) |

| Prediction            |      Contradicts less aligns | Holds             |
| --------------------- | ---------------------------: | ----------------- |
| `no-cli` passes fewer | +54 pp (+17 to +88; 6 tasks) | no, the other way |
| `cli` gains more      | −30 pp (−83 to +12; 6 tasks) | not shown         |

Statements per group: contradicts 15, aligns 11, neutral 30.

## `validate` checks

The mean share of a group’s checked rules with no finding in a run. Most checks have nothing to find in most runs, so the shares sit near 100%; the groups’ checks differ in what they can find, so read a gain within a group, not one group’s share against another’s.

| Rules       | `no-cli` | `cli` |              Gain of `cli` |
| ----------- | -------: | ----: | -------------------------: |
| contradicts |      98% |  100% | +2 pp (+0 to +4; 10 tasks) |
| aligns      |      99% |  100% | +1 pp (+0 to +2; 10 tasks) |
| neutral     |      99% |  100% | +1 pp (+0 to +2; 10 tasks) |

Rules with a check: contradicts 16, aligns 14, neutral 24.

## Rules not read

No check, and no statement names them: contradicts 29 of 54, aligns 44 of 83, neutral 108 of 176.

- contradicts: `C-COLOUR-2`, `C-FIELD-3`, `P-FILTERED-LIST-5`, `C-FOCUS-1`, `C-FORM-PAGES-1`, `P-FORM-WINDOW-2`, `P-MENUS-AND-FORMS-2`, `P-OPTIONS-2`, `P-OPTIONS-3`, `P-OPTIONS-4`, `C-PARTS-1`, `C-PARTS-2`, `C-PARTS-7`, `P-PAUSE-3`, `C-PICKER-20`, `C-PORTRAIT-2`, `C-READOUT-3`, `C-SCREEN-6`, `C-SETTING-3`, `C-SETTING-8`, `C-SETTING-9`, `F-SPACING-4`, `C-STEPPER-1`, `C-STEPPER-2`, `C-STEPPER-4`, `C-TEXT-3`, `C-WINDOW-3`, `C-WINDOW-4`, `C-WINDOW-9`

- aligns: `A-BITMAP-TEXT-1`, `C-BUTTON-5`, `A-BUTTON-1`, `A-COLOUR-2`, `C-CONTROLS-7`, `C-DIALOG-4`, `P-EMPTY-102`, `A-EMPTY-1`, `C-FIELD-1`, `C-FIELD-2`, `A-FOCUS-1`, `A-FOCUS-2`, `P-FORM-WINDOW-3`, `C-FORM-2`, `P-HUD-104`, `P-HUD-106`, `P-HUD-107`, `A-HUD-201`, `A-INTRODUCTION-1`, `A-INTRODUCTION-2`, `A-MENUS-AND-FORMS-1`, `A-METER-2`, `P-PAUSE-104`, `P-PAUSE-107`, `A-PAUSE-108`, `A-PICKER-1`, `A-PICKER-2`, `A-PIXEL-ICON-2`, `A-PORTRAIT-1`, `P-SAVES-104`, `P-SAVES-105`, `P-SAVES-111`, `T-SAVES-110`, `A-SETTING-1`, `P-SHOP-103`, `P-SHOP-104`, `T-SHOP-101`, `A-SPEECH-BUBBLE-1`, `A-STAMP-1`, `A-STEPPER-1`, `C-TABS-4`, `C-TEXT-2`, `A-TIMER-1`, `C-TYPEWRITER-3`

- neutral: `C-BITMAP-TEXT-1`, `C-BITMAP-TEXT-3`, `C-BITMAP-TEXT-4`, `C-BITMAP-TEXT-5`, `T-BITMAP-TEXT-1`, `C-COLOUR-3`, `C-CONTROLS-4`, `C-CONTROLS-5`, `C-DIALOG-3`, `P-DUEL-1`, `P-DUEL-2`, `P-DUEL-3`, `P-DUEL-4`, `P-FILTERED-LIST-4`, `C-FOCUS-2`, `C-FORM-PAGES-2`, `C-FORM-4`, `C-HOOKS-1`, `C-HOOKS-2`, `C-HOOKS-3`, `C-HOOKS-4`, `P-HUD-1`, `P-HUD-101`, `P-HUD-102`, `P-HUD-103`, `P-HUD-105`, `P-HUD-109`, `P-HUD-110`, `C-ICON-BUTTON-1`, `F-MOTION-6`, `C-LEDGER-2`, `T-LEDGER-1`, `C-MENUS-AND-FORMS-3`, `P-MENUS-AND-FORMS-1`, `P-OPTIONS-1`, `P-OPTIONS-5`, `C-PARTS-3`, `C-PARTS-4`, `C-PARTS-5`, `C-PARTS-6`, `C-PARTS-8`, `C-PARTS-9`, `P-PAUSE-1`, `P-PAUSE-2`, `P-PAUSE-4`, `P-PAUSE-101`, `P-PAUSE-102`, `P-PAUSE-103`, `P-PAUSE-105`, `P-PAUSE-106`, `C-PICKER-1`, `C-PICKER-2`, `C-PICKER-18`, `C-PICKER-21`, `C-PICKER-22`, `C-PICKER-23`, `A-PIXEL-ICON-1`, `C-PORTRAIT-1`, `T-PORTRAIT-101`, `C-READOUT-4`, `C-READOUT-5`, `P-SAVES-1`, `P-SAVES-2`, `P-SAVES-101`, `P-SAVES-103`, `P-SAVES-107`, `P-SAVES-108`, `P-SAVES-109`, `P-SAVES-112`, `C-SCREEN-4`, `C-SCREEN-5`, `C-SCREEN-7`, `C-SETTING-4`, `C-SETTING-5`, `C-SETTING-10`, `P-SHOP-1`, `P-SHOP-4`, `P-SHOP-5`, `P-SHOP-6`, `P-SHOP-102`, `P-SHOP-105`, `C-SPEECH-BUBBLE-1`, `C-SPEECH-BUBBLE-2`, `T-SPEECH-BUBBLE-1`, `C-STAGE-1`, `C-STAGE-2`, `C-STAGE-3`, `C-STAGE-4`, `C-STAGE-5`, `C-STAGE-6`, `C-STAGE-7`, `C-STAGE-9`, `C-STAMP-1`, `T-STAMP-1`, `C-STEPPER-3`, `C-TABS-2`, `C-TABS-3`, `C-TABS-5`, `P-TEXT-FIELD-1`, `C-TEXT-1`, `C-TIMER-1`, `C-TIMER-2`, `C-TIMER-3`, `C-TIMER-4`, `C-TYPEWRITER-5`, `C-WINDOW-8`, `C-WINDOW-11`, `C-WINDOW-13`
