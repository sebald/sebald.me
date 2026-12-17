---
status: todo # todo | doing | done
step: H # follow-up of window-picker-window
depends: [window-picker-window]
pr:
---

# `examples-validate`: the examples' own `blip validate` findings

**Problem.** Validated as a consumer gets them (`window-picker-window` added the test), eight
examples have findings. An agent copies an example, so either the example or the rule is
wrong in each, and the test's `KNOWN` list holds them until it is decided.

| Example                                          | Rule           | Question                                                                                  |
| ------------------------------------------------ | -------------- | ----------------------------------------------------------------------------------------- |
| `bitmap-text/result`, `text/screen-heading`      | F-LENGTH-3     | A gap in `--px` beside art: a spacing role, or art on the grid?                           |
| `speech-bubble/above-speaker`, `stamp/on-a-face` | F-LENGTH-3     | Placing a part on a sprite in `--px`: art on the grid (allowed), so the rule overreaches? |
| `picker/scrolling-list`                          | F-LENGTH-3 (3) | Offsets of the demo's frame in `--px`                                                     |
| `controls/toolbar`, `icon-button/sound-toggle`   | C-CONTROLS-2   | An `IconToggle` in `Controls` without `label`: the example or the rule?                   |
| `picker/two-menus`                               | C-WINDOW-6 (2) | Two menu windows without a `Legend`                                                       |

**Outcome.** Each fixed in the example or in the rule (with a fixture), and `KNOWN` empty and
removed.
