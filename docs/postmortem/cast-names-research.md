# Names and number keys under the faces

**Decided on 2026-12-23: version E, the quiet card**, from [round two](#round-two-one-unit). With it come the yellow line round the whole card, the short names in the row ("Yoghurt", on phones "Prod") and [the ghost's line](#the-ghosts-line) about the number keys. Track D builds it, Track E checks the words.

Round one (A to D) is kept for its research. Its pick, B, lives on inside E: name first, a small drawn key below, the number stays when someone is placed. All measurements come from a prototype on postmortem at 83662783 that is not in the repository.

## What is wrong today

- **The number looks like a label, not a key.** It is a small bare digit between face and name. Nothing else in the game writes a key that way: the bar says "Undo (U)".
- **The one text that explains it is often cut off.** "person (1–9)" is the last entry of the key line and is left out when there is no room. At 1440 x 900 it is missing (seen in INC-001).
- **The number stands before the name**, so the less important thing comes first.
- **The number goes when someone is placed**, because the tick takes its spot. The key still works then: `select` in `board.tsx` doesn't look at whether someone is placed, and it is the way to move a person. So the row hides a working key. All versions here show number and tick together.
- **On touch the number is already hidden**, and stays hidden in all versions.
- **X has no number.** The X key puts an X on the cell under the cursor, it doesn't pick the X in the row. So the X gets no key here either.

## What other games do

"Seen" means I looked at the official store screenshots. "Read" means I read the page. I played none of them.

| Game                        | How it shows the key                                                                              | Source                                                                                                                                                                                                                |
| --------------------------- | ------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Into the Breach (pixel art) | A small framed box with "R" or "1" in the corner of the weapon's tile                             | [store page](https://store.steampowered.com/app/590380/), seen                                                                                                                                                        |
| Desperados III              | A grey plate with 1 to 5 beside each portrait; plates with A S D F G under the skills             | [store page](https://store.steampowered.com/app/610370/), seen; a guide says key information "is always displayed in the user interface" ([guide](https://www.gamepressure.com/desperados-iii/controls/zad05a), read) |
| The Case of the Golden Idol | No keys. Names on framed plates right under round portraits                                       | [store page](https://store.steampowered.com/app/1677770/), seen                                                                                                                                                       |
| Darkest Dungeon             | Tiny, very dim digits under the skills. Easy to miss, like ours                                   | [store page](https://store.steampowered.com/app/262060/), seen                                                                                                                                                        |
| Divinity: Original Sin 2    | A small digit in the corner of each slot                                                          | [store page](https://store.steampowered.com/app/435150/), seen                                                                                                                                                        |
| Baldur's Gate II: Enhanced  | No numbers on the portraits. In the original, 1 to 6 picked a person, says a player who missed it | [store page](https://store.steampowered.com/app/257350/), seen; [forum](https://forums.beamdog.com/discussion/comment/273990/), read                                                                                  |
| Balatro                     | A player: "i heard that balatro has keyboard shortcut, but i can't see info anywhere"             | [thread](https://steamcommunity.com/app/2379780/discussions/0/4335355931117689329), read                                                                                                                              |

So a digit reads as a key once it has a box or a plate around it, and it usually sits at the edge of the picture. The user wants the pictures untouched, so ours goes under the name.

## What research and guidelines say

- **Shortcuts that are only shown get overlooked.** In a study with 14 people using the normal menu, 7 never used a shortcut that was printed beside the command. Making it blink didn't help either: people "would not pay attention to it" ([Grossman and others, CHI 2007](https://www.dgp.toronto.edu/~ravin/papers/chi2007_learninghotkeys.pdf), read). It was about menus, not games. For us: a better-looking number alone won't solve it, the ghost has to say it once.
- **Hiding shortcuts makes them hard to find.** They are "typically hidden in GUI-activated tooltips, dropdown menus, or help screens" ([KeyMap, CHI 2020](https://gregdeon.github.io/files/lewis-2020-CHI-keymap.pdf), read). This speaks against version D.
- **Game Accessibility Guidelines:** remind players of the controls while they play ([guideline](https://gameaccessibilityguidelines.com/indicate-allow-reminder-of-controls-during-gameplay/), read).
- **Xbox 112:** prompts keep their place and order ([guideline](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/112), read). So the number shouldn't vanish when someone is placed.
- **Xbox 101:** text on a PC at least 18 px high at 1080p, measured from the highest to the lowest point of the letters ([guideline](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/101), read). I didn't measure ours that way.

## Four versions

In all of them: pictures and frames unchanged, the name directly under the face, then one quiet line with the key, the tick and "Target". Muted text only, no yellow. On touch there is no number, so A, B and D look the same there.

|                                                                       | A Key in brackets | B Small key                    | C Name plate                      | D Only when wanted                                              |
| --------------------------------------------------------------------- | ----------------- | ------------------------------ | --------------------------------- | --------------------------------------------------------------- |
| Looks like                                                            | "Lena (3)"        | A small drawn key under "Lena" | Name on a plate, 3 on a tab below | B's key, only with the mouse or the keyboard's focus on the row |
| Name size at 1440 x 900                                               | 15.2 px, as today | 16.3 px                        | 16.3 px                           | 16.3 px                                                         |
| Row height against today, 1440 x 900                                  | +2 px             | +3 to 4 px                     | +8 to 9 px                        | +3 to 4 px                                                      |
| Row height against today, 390 x 844                                   | about 1 px less   | 1 to 2 px less                 | +2 to 3 px                        | 1 to 2 px less                                                  |
| Smallest gap between names, all 21 incidents, 1280 x 800 (today 25.7) | 5.1 px            | 22.8 px                        | 24.1 px                           | as B                                                            |

The board keeps its size in every version. Contrast, computed from the colours: key text 5.8:1 on B's key and C's tab, 6.6:1 on the ground; names 10:1 or more.

- **A** follows the rule for shortcuts to the letter. But the row gets crowded, the number competes with the name, and the target's key has to move to "Target (6)", or "Production (6)" runs into its neighbours.
- **B** breaks the bracket rule on purpose: brackets make each name four characters longer in a row that has no room, and a drawn key says "press me" without a word. Weak point: a second way to write keys in the game. The brackets stay everywhere else.
- **C** looks most designed, but the plates of a long name and its neighbours run into one band, and it is the tallest.
- **D** is the calmest, and hides exactly what nobody finds.

## Recommendation of round one

**B, together with the ghost's line.** The name is larger and comes first, the number is quiet but looks like a key, and it stays when someone is placed.

For building it:

- **New small part in Blip UI:** a key cap, for example `KeyCap`. Blip UI has no such part: `Legend` and `ActionBar` write keys as text. Track B would decide on it.
- On phones, a pixel more room between the picked face's frame and the name.
- On short phones keep today's name size: with the larger one, one name in INC-021 overlaps its neighbour by 5 px at 375 x 553. It already overlaps by 1 px today.
- "person (1–9)" in the key line can go while the keys are drawn. The question at the end still needs it.

## The ghost's line

> The numbers are keys, by the way. 4 picks Theo.

- **Trigger:** the fourth time in one incident that the player picks someone by clicking a face with a mouse, without having pressed a number key in it. The name and number are the person just picked.
- **Not:** in Day One, on touch, for a player who has ever used a number key, or while a hint or another line is open.
- **Goes away** when a number is pressed. Once per player, like the others.
- **Needs:** a new moment in `GhostMoment`, and a `{key}` beside `{name}`. "Has ever used a number key" would have to be saved; without it, "not in this incident" is enough.
- **Four is my guess.** The game picks the next person by itself, so clicks on faces are rarer than one might think.

**Quiet cue for someone who dismissed the ghost:** the drawn key itself, which is always there. In addition, when a face is clicked, its key could go down for a moment. The study above says such a cue alone is easily missed, so it is an extra. It is not in the prototype.

## Not checked

- Real players: whether anyone reads the small key as a key.
- A tablet with a keyboard: the number is hidden there, although the keys should work.
- The line of the ghost in the game; it is only written down.
- While a long hint covers the names, and the question at the end, with the new row.
- Pillars of Eternity's forum and Minecraft's feedback page couldn't be loaded and are left out. Baldur's Gate 3's and Shadow Tactics' store pictures don't show the portraits.

## Round two: one unit

The user's answer to A to D: face, name and the rest don't look like one unit. There should be a very light hint that they belong together, not only spacing.

Base for all four: B's order (name first, small drawn key, number stays when placed). Every unit has the same width and height, the X too.

- **E, quiet card (chosen):** one plain card behind face, name and key, in the colour of the "About Nadia" panel below. The face is its upper part. Reads as one thing at once and stays darker than the pictures.
- **F, the face's ground runs on:** its blue continues under the name and darkens in two steps. Close to E, but the steps draw lines through the names.
- **G, thin frame:** a line in the face's blue around the rest. The lightest closed shape, but seven more boxes.
- **H, line at the left edge:** one line down from the face, name and key aligned to it. The lightest of all, but it separates neighbours more than it joins face and name, and the X looks lost.

**The picked person's yellow line goes round the whole card.** Round the face alone it cuts the card in two and touches the name on phones. It shows more yellow, but still on one card only. The white line for someone a statement names should then go round the card too; the prototype still draws it round the face.

**The X gets the same card**, so the row stays calm. The thin divider before it goes.

**Long names.** Seven equal units leave about 82 px each on a 1440 laptop and about 48 px on a 360 phone. "Production" would need type of about 8 px there. So the row takes the last word, as the tags on the board do: "Yoghurt", "Inbox". A word too long for its card is set smaller ("Production" on laptops, 12.6 px at 1280), and on phones it says "Prod", as the incident's title does. The full name stays in the question, the statements and what a screen reader hears. The user agreed to the short names, Track E checks the wording. Written out in full on two lines it works on laptops too: all cards grow together, with an empty line in the others.

**Measured, E, all 21 incidents:**

| Size       | Gap between cards | Smallest name           | Row height (today)     |
| ---------- | ----------------- | ----------------------- | ---------------------- |
| 1280 x 800 | 5.5 px            | 12.6 px, people 16 px   | 122.6 (118.9 to 135.7) |
| 360 x 740  | 2.1 px            | 10.9 px, people 12.6 px | 73 (72.3 to 85.7)      |
| 375 x 553  | 2.7 px            | 11.3 px, people 12.6 px | see below              |

No text sticks out of a card, also with key, "Target" and tick together. The board keeps its size. On 375 x 553 the first E was 4 px taller than today and cut a statement for 10 people. Without the margin above the face there, none is cut, as today. **Keep that when building it.**

**Weak points:** target names of seven letters or more are smaller than today on a 360 phone (10.9 px against 12.2). The placed person's dimmed face looks a little bluer, since the card shows through. On phones the lower line of most cards is empty. Not checked: the question at the end, a long hint over the names, and Day One with the new cards.
