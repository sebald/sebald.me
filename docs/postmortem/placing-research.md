# Placing people and marking cells

How a player puts a person or an X on the board: what other games do, what we measured, and which way we chose. `puzzle-design.md` says why the X is a main tool, `postmortem-spec.md` how it works now.

Read and measured on 2026-12-22.

## The choice

**Chosen by the user on 2026-12-22: model 1, the X beside the faces,** with holding a cell and the right click as extras. They asked for a stronger yellow frame and more room for long names, which are built.

**The X is one more thing to pick, beside the faces.** Pick what you put down, then tap where. One yellow frame, right under the board, always says what the next tap does, and there is no separate mode to forget.

It costs exactly as many taps as an X tool in the bar, so the choice is about clarity, not speed.

## The three models

|                              | 1. X beside the faces                 | 2. X in the bar                                                       | 3. Cell first                           |
| ---------------------------- | ------------------------------------- | --------------------------------------------------------------------- | --------------------------------------- |
| Order                        | Pick a face or the X, then tap a cell | Pick Place or X in the bar and a face in the row, then tap a cell     | Tap a cell, then a face or the X        |
| Where the next tap shows     | One yellow frame under the board      | The filled tool in the bar; the face stays framed while X is on       | The cell itself is marked               |
| Taps per draft incident      | 20.1                                  | 20.1                                                                  | 27.6                                    |
| Phone bar once More is built | 5 buttons                             | 7 buttons, narrower than the kit's 56 px, unless Redo moves into More | 5 buttons                               |
| Placement preview            | Yes                                   | Yes                                                                   | No, the cell is chosen first            |
| Weak point                   | The row gets tighter on phones        | Two places to look, and they can seem to disagree                     | Every X and every person takes two taps |

All three are built in the real game on the branch `postmortem-d-hand`, a prototype that is not meant to be merged.

## Tap counts

The marking solver's steps for each incident, turned into taps. It is a model of a player who makes no mistakes. Person marks (Notes) are left out, they cost the same in every model.

| Average of the ten drafts   | Gestures                      |
| --------------------------- | ----------------------------- |
| X beside the faces          | 20.1 taps                     |
| X in the bar                | 20.1 taps                     |
| Tap cycles X, person, empty | 23.7 taps                     |
| Cell first                  | 27.6 taps                     |
| Today: hold a cell for an X | 9.9 taps + 7.8 holds of 0.5 s |

- Played through the real screens on a phone, INC-003 from start to finish (10 X, 6 people) took 23, 23 and 32 taps in models 1, 2 and 3, as calculated.
- **Swiping saves little.** The drafts need 78 X; with swipes in straight lines that is 62 gestures. The shipped incidents: 81 and 69. More than half of the steps mark a single cell.
- **The next person picked by itself is right in 40 of 93 cases.** It never costs a tap: when it is wrong the player picks a face, as they would with nobody picked.

## What other games do

| Game                           | A tap                    | Place or rule out                                                          | Source                                                                                                          |
| ------------------------------ | ------------------------ | -------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| Murdoku (official web version) | Notes the picked suspect | Hold places them; X and Eraser are tools; X on row and column is automatic | [game](https://murdoku.com/play/), read from its script                                                         |
| Murdoku Playground             | Notes the picked letter  | Hold places; Cross and Erase in a toolbar                                  | [tutorial](https://murdoku-playground.online/tutorial)                                                          |
| LinkedIn Queens                | X                        | A second tap makes it a crown, a third clears it; dragging marks several   | [guide](https://www.lilachbullock.com/linkedin-queens/), not LinkedIn's own                                     |
| Netflix Starstruck             | X                        | A second tap makes it a star; a swipe marks several                        | [help](https://games-netflix.helpshift.com/hc/en/8-netflix-puzzled/faq/1852-how-to-play-starstruck-1774362020/) |
| Byul: Star Logic               | Depends on the mode      | Star, X and Eraser modes, dragging in X mode                               | [store page](https://apps.apple.com/app/id6775390129)                                                           |
| Star Battle (puzzles-mobile)   | Star                     | Cycles star, X, empty; fixed modes in the settings                         | [help](https://www.puzzles-mobile.com/build/partials/help-13d7f5737f.star-battle.html)                          |
| Picross S7                     | Fills                    | Buttons switch between filling and ruling out, held or toggled             | [article](https://www.nintendo-insider.com/?p=405485)                                                           |

- The cycle fits games with **one** kind of piece. We have six people, so a person needs a pick as well as two taps, and the first tap shows an X where a person was meant.
- In Murdoku a hold **places**. In ours it makes an X. People who come from Murdoku will try the opposite, one more reason to have the X in plain sight.

What players complain about:

- Not noticing the mode: “Constantly misclicking mines thinking Ive toggled the flag button” ([Mineswifter](https://game-solver.com/mineswifter-minesweeper/)). “This results in the brush not being changed, but I don't notice that until I start painting squares with the wrong color” ([Hungry Cat](https://apps.apple.com/us/app/hungry-cat-nonogram/id737744473?see-all=reviews)), about a selector at the bottom edge that collides with the phone's home swipe.
- Holds: “the hold to flag seems a bit finicky” (Mineswifter, as above).
- Cycles: “the first tap on a square is to place an X but it often places a queen instead” ([a Queens app](https://apps.apple.com/us/app/queens-board-puzzle-games/id6737204850?see-all=reviews&platform=iphone)).
- No dragging: “It's hard on the hands to click every single one” ([SusDoku](https://steamcommunity.com/app/4860070/discussions/0/573795560006388660/)). It was added in a patch.

## Principles

- **Show the state where the player looks.** Indicators “must be visible in the user's locus of attention” ([MIT 6.813](https://web.mit.edu/6.813/www/sp18/classes/04-safety)), and Nielsen Norman Group recommends at least two of them ([Modes](https://www.nngroup.com/articles/modes/)). The bar is far from the board, the faces are right under it.
- **A hold is never the only way.** Gestures “are not discoverable” ([NN/g](https://www.nngroup.com/articles/contextual-menus/)); Apple says a custom gesture should not be the only way to do something important ([HIG](https://developer.apple.com/design/human-interface-guidelines/gestures)). The game guidelines ask for an alternative to holding ([GAG](https://gameaccessibilityguidelines.com/avoid-provide-alternatives-to-requiring-buttons-to-be-held-down/)) and to dragging ([WCAG 2.5.7](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html)).
- **Undo is the safety net**, and an action happens when the finger lifts ([Xbox 107](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/107)).
- Cell first was faster and better liked in a Sudoku study with 18 people ([Sommervold et al. 2020](https://link.springer.com/chapter/10.1007/978-3-030-49282-3_15)). There every entry is a new digit. Ours has runs of X, where cell first pays twice for each.

## The whole mechanic

| What the player does             | With a person picked                   | With the X picked                                  |
| -------------------------------- | -------------------------------------- | -------------------------------------------------- |
| Tap a free cell                  | Places them; the next person is picked | Marks it; the X stays picked                       |
| Tap a cell with an X             | Places them, the X goes                | Clears it                                          |
| Tap a cell with someone else     | Picks that person                      | Nothing changes, they shake: “Theo is here”        |
| Tap the picked person's own cell | Takes them away                        | As above                                           |
| Tap a cell where they can't be   | It shakes and says why                 | On blocking furniture: “Nobody can be here anyway” |

- **At the start** the first person is picked, as today. Nobody is picked only when everyone has a place; a tap then says to pick someone.
- **To move someone** pick them, by their face or their cell, then tap the new cell.
- **The X stays picked** until the player picks a face. The game never switches away from it.
- **What the next tap does** shows three times: the yellow frame, a faint figure or X on the cell under the mouse, the finger or the keyboard's cursor (it follows as its own change), and the line “Tap to place Theo, hold for an X”. Short phones have no room for the line.
- **The statements stay with the last person** while the X is picked, since an X usually comes from thinking about someone.
- **Extras, never needed:** hold a cell, or right-click it, for an X whatever is picked.
- **Keyboard:** no picking needed for an X. Arrows move, X marks the cell, 1 to 9 pick a person, Enter puts down what is picked. Each face and the X are buttons that say whether they are pressed, so the arrows keep working on the board.
- **Notes** stays a switch in the bar, so one mode is left. Its button is filled while it is on, as tried in model 2, and it switches off when the X is picked.
- **No swiping at first.** If players ask for it: one stroke only adds or only clears, skips people, and is one Undo.

## Open

- Nobody has played it yet. What to watch: do people find the X without being told, and how often do they undo right after a tap?
- Not checked: how the other games show their current choice (their pages were read, not played), and the thread of blind players about Roomers, which could not be loaded.
