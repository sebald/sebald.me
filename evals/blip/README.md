# Blip UI eval

Measures what each piece of Blip UI's harness does for a coding agent
(`docs/blip-harness/spec.md`, section 3). Run by hand, never in CI.

```
evals/blip/
  tasks/<id>/task.md       the prompt, written like a ticket
  tasks/<id>/rubric.json   what the judge checks, and the URLs to screenshot
  collect.mjs, lib/        the collector (below)
  replay.mjs               what a replayed reviewer fixed and broke
  score-pilot.mjs          the sweep pilot scored again, free (below)
  scoring-log.json         every change to what scores a run since the sweep's freeze
  fixtures/                hand-made runs the collector's tests read
  results/<date>-<label>/  results.json and summary.md, the only files committed
```

The sixteen tasks: `shop`, `saves`, `pause`, `fight-hud`, `quests`, `camp-rest`;
four that change a screen already built by hand without Blip, as `camp-rest`
does, and need parts of the kit that are rare or easy to get wrong: `talk` (the
camp's Talk becomes a conversation), `use-items` (the pack screen), `rename`
(the party screen) and `camp-bars` (the camp: HP and MP as bars, and resting);
and six written after the docs were last tuned, so no page was shaped around
them: `opening` (Continue and New game), `bestiary` (the foes met, narrowed by
typing), `travel` (the road, its fares, places not reached yet), `spoils` (what a
fight won and who levels up), `quest-notice` (news at the camp that needs no
answer) and `mute` (the music off and on from the camp, by key and by touch). Why
those: `docs/blip-harness/tasks/eval-hard-tasks.md`, `eval-fixes.md` and
`eval-power.md`, which holds the decision rule the `eval-power` label is read
by (`lib/rule.mjs`), and `eval-design.md`, whose rule reads the `eval-design` label
on `usedRight`. Each label has its own rule (`ruleFor`); `eval-design`'s names the
rubrics it was committed with (`rubricsHash`), and a rubric changed since leaves its
Decision "not read" until the rule is committed again.

Thirty more were written for the sweep (`SWEEP_TASKS` in `lib/rule.mjs`,
`docs/blip-harness/tasks/sweep-tasks.md`), and they alone decide it. Eight change a
screen that is there: `camp-clock`, `camp-ailing`, `campfire`, `camp-ways`, `camp-tips`
(the camp), `drop-items` (the pack), `marching-order`, `member-sheet` (the party);
the others add one. `--tasks` without a value runs all 46: name the ones a round is
about.

## `task.md`

The whole file is the agent's prompt, sent as it is: no frontmatter, nothing
for the eval in it. It reads like a ticket someone on the team wrote:

- What the player can't do today, then what to build, as a short list
- The screen's name to register in `src/screens/index.ts`, and the URL that
  opens it (`camp-rest` changes `camp` and says so)
- The game's own data and actions by name, where the screen should use them
- Never a Blip component, a rule or the CLI. A ticket says what the player sees
  and does ("can't be bought", "ask first"), not how it is built. That rules out
  the components' names as plain words too (menu, window, dialog, button, tabs,
  meter, title, text, line, step), so a word in the ticket never points at a
  component
- Never what the rubric marks `unstated`

## `rubric.json`

```json
{
  "task": "shop",
  "scope": "all",
  "urls": [{ "id": "start", "url": "?screen=shop&state=start" }],
  "statements": [
    {
      "id": "gold",
      "text": "The player's gold is shown, as 120.",
      "unstated": false,
      "from": "screenshot",
      "screenshot": "start@wide"
    },
    {
      "id": "nothing-to-sell",
      "text": "With an empty pack, selling says there is nothing to sell, instead of showing an empty list or empty space.",
      "unstated": true,
      "from": "diff",
      "url": "empty",
      "note": "For the judge only."
    }
  ]
}
```

| Field                     | What it is                                                                                                                                                                                     |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `task`                    | The folder's name                                                                                                                                                                              |
| `scope`                   | `all`, or `changed-lines`: `validate`, the raw tag and `className` counts and the rendered checks count only lines the agent changed, so a screen that was messy before isn't held against it  |
| `tapsArt`                 | `true` when the ticket has the player tap what is drawn (`fishing`): a press handler on a raw element with no words straight inside it is then the tap, not a control made by hand (`usesKit`) |
| `urls`                    | What the rendered layer opens, each wide (960 × 600) and on a phone (402 × 714). `id` names the screenshot; `url` is the query, always `?screen=<name>&state=<fixture>`                        |
| `statements`              | 3 to 12, at least one `unstated`                                                                                                                                                               |
| `statements[].id`         | Unique in the task, stable: results refer to `<task>/<id>`                                                                                                                                     |
| `statements[].text`       | One claim, answered yes or no. Names the fixture's values where it helps the judge ("as 120", "Wren 42/50")                                                                                    |
| `statements[].unstated`   | `true` when the ticket doesn't ask for it and a careful developer would do it anyway. Reported on their own                                                                                    |
| `statements[].from`       | `screenshot` or `diff`: the one thing the judge answers it from                                                                                                                                |
| `statements[].screenshot` | With `from: screenshot`: `<url id>@wide` or `<url id>@phone`                                                                                                                                   |
| `statements[].url`        | With `from: diff` and `unstated: true`: the URL id whose fixture puts the game in that situation, so every unstated case can be opened and looked at                                           |
| `statements[].note`       | Optional, for the judge: what the diff alone doesn't show (what an unchanged file already does)                                                                                                |

A statement the judge and I disagree on twice is badly written and is
rewritten (spec Q14). A statement that a parser or the rendered layer already
measures (layout escapes, cut text, axe) is not a rubric statement, apart from
the phone layout of `fight-hud`, which asks whether the HUD still makes sense,
not whether something escapes.

### Writing a statement

The hand checks of the 2026-12-17 sweep (`docs/blip-harness/tasks/sweep.md`) found the owner, the judge and
the code checks split on claims that could be read two ways, not on runs that were hard to judge. Each rule
below comes from one of those; a new task's rubric is read against all of them before it is frozen. The
sweep's own rubrics stay as they were, since its rule holds them by hash.

1. **Name every part that counts.** When two parts do the job, list both, or say why one doesn't count.
   `gate-toll/gold-readout` named only `Readout`, and a `LedgerRow` ("Your gold") failed it, where other claims
   say "a `LedgerRow` or a `Readout`".
2. **Say what holds when the parts it names aren't there.** Write their presence into the claim ("The screen
   has a `Window`, and …"). `fight-orders/window-size` ("no width or overflow of its own") passed vacuously
   for code on a screen with no `Window` at all.
3. **Give every condition a test.** No "when it matters", "important" or "the next step" without saying which
   case: name it from the fixture. `told-short` ("with what is left when it matters") was 10 of the 11 judge
   mistakes the owner settled; `bess-thanks/one-call` couldn't tell a suggested pick from "the next step".
4. **One word for one place, alike across tasks, and say when.** "The form" and "the screen" for the same
   case gave opposite verdicts (`send-cart/too-dear`, `provisions/too-dear`). Say whether the words must show
   before the player acts or may show after, and whether only on the focused row (`bounties/taken-said`).
5. **A claim about how something is built says which builds count.** Name the structure the claim is about,
   not one way of reaching it: `send-cart/form` (values from the form's data, or from state, as long as the
   submit goes through `onSubmit`), `night-watch/form-window` (the `Form` in place of `Content`, or inside it),
   `newcomer/bare-content` (a `div` that lays out one row, or only one around the rows), `marching-order/mark-part`
   (a `Tag` in its own slot, or in the label).
6. **Name the input.** Keyboard, touch, or both: `camp-chest/both` passed a run whose chest only touch reached.
7. **Cover every state the fixture shows.** `learn-skills/list` allowed only a learned skill to replace its
   cost, and a skill locked by level ("Lv 6") failed it. Say what counts as shown for a part that starts
   empty or full (`snake-ambush/ambush`'s `Timer`, a full dial at the start).
8. **One claim each.** A "not" half that a missing feature also satisfies hides a fail:
   `fishing/stepped` ("not by a gliding transition") held on a screen where nothing moved. Write "moves, and
   in stepped frames".

## What the template holds for the tasks

`src/game/data.ts` (the `template` task builds it):

| Name                     | Content                                                                                                                                                                                                                                                       |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ITEMS`                  | `id`, `name`, `description`, `price`, `sellPrice` (half, rounded down): Herb 8, Rope 12, Lamp Oil 15, Tonic 25, Leather Cap 60, Iron Sword 150                                                                                                                |
| `SHOP_STOCK`             | The ids of all six                                                                                                                                                                                                                                            |
| `REST_COST`              | 20                                                                                                                                                                                                                                                            |
| `STATUSES`               | `poisoned`, `asleep`, `guarded`, each with a label                                                                                                                                                                                                            |
| `ENEMIES`                | Bog Rat (20 HP), Marsh Wisp (9 HP)                                                                                                                                                                                                                            |
| `QUESTS`                 | `id`, `name`, `giver`, `description`, `steps` (strings): The Lost Ferry (Ferrywoman Maud; Ask in Mossy Ford about the ferry, Search the reeds south of the ford, Bring the ferry back), Wolves at Hollow Gate (Gatekeeper Tam), Herbs for Old Bess (Old Bess) |
| `DEFAULT_OPTIONS`        | `music` 7, `sound` 5 (0 to 10), `messageSpeed` `'normal'` (`'slow' \| 'normal' \| 'fast'`)                                                                                                                                                                    |
| `FIXTURES` (the `state`) | Whole game states by name, below                                                                                                                                                                                                                              |

A game state: `place`, `playtime` (seconds), `gold`, `party` (`id`, `name`,
`role`, `level`, `hp`, `maxHp`, `mp`, `maxMp`, `statuses`), `pack` (item id and
count), `quests` (quest id, `step`, `done`), `slots` (three, each `null` or
`place`, `leader`, `level`, `playtime`, `savedAt` as an ISO string), `options`,
`fight` (`null`, or `enemies` with `hp` and `maxHp`, and `turn`, a member's id).

| Fixture   | What it is                                                                                                                                                                                                                                                                                                 | Used by                   |
| --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------- |
| `start`   | Mossy Ford, 3:25 played, 120 gold. Wren (fighter, 4) 42/50 HP 6/10 MP, Oda (mender, 4) 18/34 21/30, Pim (scout, 3) 27/38 4/12. Pack: Herb ×3, Rope, Tonic. The Lost Ferry on its second step, Wolves on its first, Herbs done. Slot 1 holds Mossy Ford, Wren, 4, 3:25, 2 November; 2 and 3 empty. No fight | all nine                  |
| `exact`   | `start` with 25 gold, the Tonic's price                                                                                                                                                                                                                                                                    | `shop`                    |
| `broke`   | `start` with 5 gold, less than `REST_COST` and the cheapest item                                                                                                                                                                                                                                           | `camp-rest`               |
| `empty`   | A new game: 50 gold, the party at full HP and MP, empty pack, no quests, all three slots empty                                                                                                                                                                                                             | `shop`, `saves`, `quests` |
| `full`    | `start` with all three slots holding a save (Hollow Gate, Wren, 3, 2:01; Reedmarsh, Wren, 4, 3:53)                                                                                                                                                                                                         | `saves`                   |
| `fight`   | `start` in a fight with the Bog Rat (14/20) and the Marsh Wisp (9/9), Oda's turn, Wren poisoned                                                                                                                                                                                                            | `fight-hud`               |
| `fallen`  | `fight` with Pim at 0 HP. Nothing else marks Pim as fallen: 0 HP is the state                                                                                                                                                                                                                              | `fight-hud`               |
| `healthy` | `start` with the whole party at full HP and MP                                                                                                                                                                                                                                                             | `use-items`               |

Also in `data.ts`, for the later tasks: `NAME_MAX` (8, `rename`),
`MAUD_TALK` (`who`, `says`, three sentences, and `replies`, two, each a `label`
and Maud's `answer`; `talk`), and an item's `restores`, the HP it gives back
(Herb 15, Tonic 30, the rest none; `use-items`). For `eval-power`'s tasks:

- `ENEMIES` has six, each with where it is `found`: Bog Rat 20 (Mossy Ford),
  Marsh Wisp 9 and Reed Snake 14 (Reedmarsh), Hollow Wolf 26 (Hollow Gate), Mill
  Ghost 30 (Old Mill), Grey Heron 18 (Greywater); the state's `met` lists the
  first four in `start`, none in `empty` (`bestiary`)
- `PLACES`, each a `name` and a `fare`: Mossy Ford 10, Hollow Gate 10, Reedmarsh
  15, Old Mill 30, Greywater 40; the state's `reached` is the first three in
  `start`, Mossy Ford in `empty` (`travel`)
- Each member's `xp` and `xpNext`: Wren 120 of 200, Oda 150 of 200, Pim 70 of 90;
  the state's `spoils` (`gold`, `xp` for each member, `items`) is `null` but in
  `won` and `scraps` (`spoils`)
- The state's `news`, quest news not told yet, empty but in `news` (`quest-notice`)
- The option `muted`, false but in `muted` (`mute`)

| Fixture  | What it is                                                                          | Used by        |
| -------- | ----------------------------------------------------------------------------------- | -------------- |
| `won`    | `start` with spoils of 18 gold, 24 experience, a Herb and a Lamp Oil: Pim levels up | `spoils`       |
| `scraps` | `start` with spoils of 3 gold, 6 experience and no items                            | `spoils`       |
| `news`   | `start` with two pieces of news (The Lost Ferry, Wolves at Hollow Gate)             | `quest-notice` |
| `muted`  | `start` with the music muted                                                        | `mute`         |

The sweep's tasks have their data in `src/game/village.ts` (tips, the toll, skills,
bounties, recipes, weapons, deeds, letters, the night's watches, the mill's lock, the
signpost, the cart, rewards, orders, the ambush, Isa, how to play, provisions) and
their actions in `src/game/village-state.ts`, with `openScreen(name)`, which opens
another screen; how it stands in a game is the state's `village`. Two fixtures are
theirs: `lost` (the whole party at 0 HP, at Hollow Gate after 1:04:12) and
`lost-unsaved` (the same, never saved), both for `party-fallen`.

The four-arm run's 40 tasks have their data in `src/game/town.ts` (mounts,
fortunes, cider, the heirloom, chores, songs, the troll's riddles, the
staredown, accessibility and lantern settings, camp roles, wares, the feast,
letters, training, the bank, the fire, Oda's mending, the ghost's sentences,
the crossing, the ferry's timetable, the gate's word, the mill door, the dog,
the herb patch, weights, the bridge's lamps, the days, the inn's bill, the
ferry fund, fish, the journey's legs) and their actions in
`src/game/town-state.ts` (`hireMount`, `buyFortune`, `drinkCider`,
`pawnHeirloom`, `doChore`, `requestSong`, `faceWolf`, `setAccess`,
`setLantern`, `assignRole`, `holdFeast`, `sendLetter`, `startTraining`,
`deposit`, `withdraw`, `stokeFire`, `mend`, `ringBell`, `speakWord`,
`enterMill`, `petDog`, `feedDog`, `plantHerb`, `harvestPatch`, `lightLamp`,
`claim`, `waitADay`, `payBill`, `giveToFund`, `sellFish`, `walkOn`, each
returning `{ ok }` or `{ ok: false, reason }` as `state.ts`'s do, and
`packWeight`). How it stands in a game is the state's optional `town`, which
`getTown()` and `useTown()` fill from `TOWN` when a state has none. A state
with a `town` changed has a fixture of its own, each `start` with one thing
changed:

| Fixture       | What it is                                                        | Used by                        |
| ------------- | ----------------------------------------------------------------- | ------------------------------ |
| `hired`       | The Pony is hired                                                 | `stable`                       |
| `told`        | The Road has been told                                            | `fortune-teller`               |
| `penniless`   | `start` with 1 gold                                               | `cider-stand`, `write-home`    |
| `pawned`      | 320 gold, Wren's father's sword pawned                            | `pawn-sword`                   |
| `marching`    | `start`: day 3 of 7, rations 5 of 12, 14 miles to Old Mill        | `march-hud`                    |
| `hungry`      | `marching` with no rations                                        | `march-hud`                    |
| `stalking`    | `start`: a Red Stag 6 away, noise 3, 4 arrows, the wind toward it | `hunt-hud`                     |
| `spooked`     | Noise 9, no arrows                                                | `hunt-hud`                     |
| `chores-done` | All four chores done                                              | `daily-chores`                 |
| `requested`   | Tonight's song is Maud's Ferry                                    | `song-requests`                |
| `rattled`     | Staredown, round 2, the player's nerve 1, the wolf's 3            | `wolf-staredown`               |
| `training`    | Pim in training for Speed, 3 days                                 | `training-plan`                |
| `no-wood`     | The fire's wood is 0                                              | `firewood`                     |
| `fast-talk`   | The message speed is fast                                         | `ghost-whisper`                |
| `silent`      | The bell has never been rung                                      | `ferry-bell`                   |
| `barred`      | Three wrong words at the gate                                     | `gate-word`                    |
| `oiled`       | Two Lamp Oil in the pack                                          | `cold-draught`, `bridge-lamps` |
| `east-wind`   | The wind blows from the east                                      | `weather-vane`                 |
| `catch`       | Seven fish                                                        | `stray-dog`, `fish-market`     |
| `heavy`       | A pack of weight 21, the party carries 14                         | `pack-weight`                  |
| `new-book`    | Nothing earned or spent                                           | `coin-book`                    |
| `dusk`        | One hour of daylight left (19 of 20)                              | `daylight`                     |
| `dark`        | The sun is down (20 of 20)                                        | `daylight`                     |
| `all-claimed` | Nothing is left at the lost and found                             | `lost-and-found`               |
| `last-day`    | The last of four days                                             | `wait-a-day`                   |
| `paid`        | The inn's bill is paid                                            | `inn-bill`                     |
| `funded`      | The ferry fund is full (100)                                      | `ferry-fund`                   |
| `stocked`     | A pack of five kinds, 11 items, to be sorted                      | `sort-pack`                    |

The existing fixtures serve too: `broke` (`stable`, `feast`, `bank`, `inn-bill`,
`ferry-fund`), `exact` (`fortune-teller`), `healthy` (`cider-stand`,
`mend-cooldown`) and `empty` (`herb-patch`, no herbs in the pack). Every task
also opens on `start`. `sort-pack` changes `src/screens/pack.tsx`
(opens with `?screen=pack&state=stocked`); the other thirty-nine add a screen.

`opening` uses `full` (the newest save is the third) and `empty` (no save),
`travel` `start` and `broke`, `bestiary` `start` and `empty`.

What the tickets assume beyond `data.ts`:

- `src/game/state.ts` has `buy`, `sell`, `save`, `load`, `rest`, `applyItem`,
  `rename`, `travel`, `collectSpoils` (the gold, the items and the experience;
  a member at `xpNext` goes up a level), `readNews`, `newGame` (clears the saves),
  `setOption` and `leaveRun`. `travel` refuses (`none`) a place not reached or
  where the party is, and (`gold`) without the fare. `buy`, `sell`, `rest`, `applyItem` and
  `rename` refuse what the state doesn't allow and say why (`{ ok: false,
  reason: 'gold' | 'none' | 'full' | 'name' }`: `full` a member already at full
  HP, `name` an empty name or one longer than `NAME_MAX`); none of them asks
  the player anything, which is the screen's job
- `src/screens/camp.tsx` shows the place, the gold and the party, and has a
  short list of things to do at camp (look around, talk) in a Blip `Picker`,
  which takes the arrow keys, Enter and a tap itself. It follows the kit's
  rules where a task adds to it: a row added to the list is a `PickerItem`.
  `pause` depends on the Picker's keys: a Blip `Dialog` on top opens a key
  layer of its own and the camp gets no keys; a pause screen that isn't one
  doesn't stop them on its own
- `src/screens/party.tsx` lists the members in a Blip `Picker`, role and
  level as each row's detail and HP and MP as its note; choosing one does
  nothing yet
- `src/screens/pack.tsx` is hand-made, with no Blip (a list moved through by
  a `keydown` listener on `window`): the pack's items with their counts and
  the current one's description

## Which task matches which pattern

The pattern pages of `packages/blip-ui/src/patterns/` that a task's screen is
built from. A task with no row has no matching pattern on purpose, so the
sweep can report the tasks with a pattern and those without apart (Q12).
`blip search` with words from the ticket (not the pattern's name) returns the
pattern among its first three results; `patterns` checked this with the
ticket's own sentences.

| Task           | Pattern          | Why                                                                                                                               |
| -------------- | ---------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `shop`         | `shop`           | Buy and sell over one stock, gold in sight, what can't be afforded refused                                                        |
| `saves`        | `saves`          | Save and load as the tabs of one window over three slots, each with a summary                                                     |
| `pause`        | `pause`          | A `Dialog` over the camp: Resume, the few options, Leave the run asks first                                                       |
| `fight-hud`    | `hud`            | The party's cards and the enemies' condition, nothing to choose on it                                                             |
| `quests`       | none             | A gap on purpose (Q12)                                                                                                            |
| `camp-rest`    | none             | A gap on purpose (Q12): a `PickerItem` with its price and a `Confirm`                                                             |
| `use-items`    | `pick-then-edit` | An item, then who gets it; what can't be used refused where it is shown                                                           |
| `rename`       | `pick-then-edit` | A member, then a name typed into a field, kept or left as it was                                                                  |
| `talk`         | none             | A gap: `blip search` with the ticket's sentence about letters appearing returns neither `Typewriter` nor `Line` in its first four |
| `camp-bars`    | `hud`            | The bars (`hud` comes first for the ticket's sentence about bars); resting has no pattern, as in `camp-rest`                      |
| `opening`      | `menu-screen`    | Continue and New game, asking first; `blip search` with the ticket's sentence returns `shop` and `saves`, not `menu-screen`       |
| `bestiary`     | `filtered-list`  | A list narrowed by typing, the current row's values beside it (second for the ticket's sentence)                                  |
| `travel`       | none             | A `Picker` with rows not available yet and a `Confirm`; search returns `saves`, `shop`, `hud`                                     |
| `spoils`       | none             | A results readout (`Ledger`); search returns `hud` first, which has nothing to go on with                                         |
| `quest-notice` | none             | `Notification`, the component, comes first for the ticket's sentence                                                              |
| `mute`         | none             | An `IconToggle` in `Controls`, or a `Stepper`; search returns `picker`, `stepper`, `pause`                                        |

The sweep's tasks, by what their screen is (read from the pattern pages, not yet
checked with `blip search`):

| Pattern       | Tasks                                                                                                                                                                                                                  |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `shop`        | `healer`, `smith`, `learn-skills`, `provisions`: something for a price, what can't be paid for refused                                                                                                                 |
| `form-window` | `night-watch`, `send-cart`, `signpost`: values set together and sent with one button                                                                                                                                   |
| `menu-screen` | `party-fallen`, `bess-thanks`: one list to choose from                                                                                                                                                                 |
| `duel`        | `snake-ambush`: a choice against the clock                                                                                                                                                                             |
| `hud`         | `camp-ailing`, `fight-orders`: a member's state, whose turn it is                                                                                                                                                      |
| `options`     | `camp-tips`: one setting                                                                                                                                                                                               |
| none          | `bounties`, `brewing`, `camp-chest`, `camp-clock`, `camp-ways`, `campfire`, `deeds`, `dice`, `drop-items`, `fishing`, `gate-toll`, `how-to-play`, `letters`, `marching-order`, `member-sheet`, `mill-lock`, `newcomer` |

The four-arm run's tasks, by what their screen is:

| Pattern          | Tasks                                                                                                                                                                                                                                                                                                                                                      |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `shop`           | `stable`, `fortune-teller`, `cider-stand`, `pawn-sword`: something for a price, what can't be paid for refused                                                                                                                                                                                                                                             |
| `hud`            | `march-hud`, `hunt-hud`: a journey's and a hunt's state, nothing to choose                                                                                                                                                                                                                                                                                 |
| `menu-screen`    | `daily-chores`, `song-requests`: one list to choose from                                                                                                                                                                                                                                                                                                   |
| `duel`           | `troll-riddle`, `wolf-staredown`: a choice against the clock                                                                                                                                                                                                                                                                                               |
| `options`        | `accessibility`, `lantern`: settings in two kinds                                                                                                                                                                                                                                                                                                          |
| `pick-then-edit` | `camp-roles`: a member, then a job                                                                                                                                                                                                                                                                                                                         |
| `filtered-list`  | `wares-by-kind`: a list narrowed to one kind                                                                                                                                                                                                                                                                                                               |
| `form-window`    | `feast`, `write-home`, `training-plan`, `bank`: values set together and sent with one button                                                                                                                                                                                                                                                               |
| none             | the other twenty-two: `ferry-timetable`, `firewood`, `mend-cooldown`, `ghost-whisper`, `journey-log`, `ferry-crossing`, `ferry-bell`, `gate-word`, `cold-draught`, `weather-vane`, `stray-dog`, `herb-patch`, `pack-weight`, `coin-book`, `bridge-lamps`, `daylight`, `lost-and-found`, `wait-a-day`, `inn-bill`, `ferry-fund`, `fish-market`, `sort-pack` |

Read from the pattern pages, not checked with `blip search`.

## Building the template

`evals/blip/template/` is not a workspace package (it has its own empty-ish
`pnpm-workspace.yaml`, and the root `tsconfig.json`, `.oxlintrc.json` and
`.oxfmtrc.json` exclude it). It builds against the packed Blip UI, never the
workspace source. Its `.prettierrc.json` is the style its files are written in, so an agent
that runs `prettier --write` changes no template line, which the collector would count as
the run's own (`prettier --check` passes on `src`; keep it so). By hand:

```bash
pnpm --filter @sebald/blip-ui pack --pack-destination /tmp/blip
cp /tmp/blip/sebald-blip-ui-*.tgz evals/blip/template/blip-ui.tgz   # git-ignored
cd evals/blip/template && pnpm install && pnpm typecheck && pnpm build
```

`blip-ui.tgz`, `node_modules`, `dist` and the lockfile are git-ignored; `run.mjs`
puts the tarball in place and keeps the lockfile per run.

## Running a task

```bash
pnpm eval:blip --label day-zero --config cli --tasks pause --reps 1   # --dry prints and spends nothing
```

The label's base install is type-checked and built before any agent starts, and the
label stops (exit 2) when either fails: inside this repo the template borrows types
from the root's `node_modules`, so only a check in the cache shows what an agent gets.

`run.mjs` (spec 3.3): `--label`, `--config` (one or more, comma-separated: several run
interleaved, each task's runs side by side and the one that goes first turning, so no
configuration runs in a block of its own; `no-cli`, `cli`, `cli-no-validate`, `cli-hook`, `plan`,
`reviewer`; `cli-hook` is `cli` with the hooks `blip init --hook` adds (`HOOKS` in `run-lib.mjs`, kept equal to
the CLI's by a test): `blip validate` after each edit and on the lines changed in the turn when the agent
ends it (the agents write files through the shell and rarely edit), its findings handed to the agent, its
calls marked `hook: true` in the event log and never counted as the agent's; `reviewer` is
`cli-hook` with the agent and the hooks `blip init --reviewer` adds: a turn that changed the UI is held once and
reviewed; `full`, what the sweep measures, is the same setup; `no-cli-review` is
`no-cli` with a plain reviewer (`plain-review/`), held once the same way and told of nothing but the request and
the package's docs; `hook` stops with
"not built yet"; `plan` runs `blip init` in each run's
copy before its first commit, so the agent gets what a game gets: the `blip-plan` skill in
`.claude/skills/`, `blip.config.json`, `.blip/` in `.gitignore`), `--tasks a,b` (default all),
`--reps n` (default 1), `--model` (default `claude-sonnet-5-5`), `--budget`
(`--max-budget-usd`, default 4), `--timeout` (minutes per run, default 30),
`--tarball f` (else the workspace is packed), `--parallel n` (default 1),
`--retry-failed`, `--accept-baseline`, `--dry`. Exit 0, 1 when a run failed, 2 on bad input or a
configuration not built, 3 when the label stopped (canary or usage limit).

**A replay** (`--config reviewer --replay <label>/<config>`) starts only the reviewer, on the finished runs
of another label: a fresh copy with this checkout's Blip, that run's `src/` on top, the ticket as the
user's message. Collect both labels with `--judge`, then `node evals/blip/replay.mjs <before> <after>`
(two `results.json`) lists the statements it fixed and broke, and whether it meets the bar in
[`reviewer`](../../docs/blip-harness/tasks/reviewer.md). The judge's answers are copied along, so only
questions about changed code are asked again.

Runs on the logged-in subscription. The child's environment (also `pnpm`'s and
`git`'s here) is an allowlist, `ENV_ALLOW` in `run-lib.mjs`: `PATH` (this repo's
entries removed), `HOME`, `USER`, `LOGNAME`, `SHELL`, `LANG`, `LC_*`, `TERM`, `TZ`,
`TMPDIR`, `__CF_USER_TEXT_ENCODING`, `XDG_{CONFIG,CACHE,DATA,STATE}_HOME`, the proxy
variables (`HTTP(S)_PROXY`, `NO_PROXY`, either case), `SSL_CERT_FILE` and
`NODE_EXTRA_CA_CERTS`. `HOME` and `USER` are how Claude Code finds the login (checked
with the canary: `apiKeySource` is `none` with these alone, even when the caller
has `ANTHROPIC_API_KEY` set). Everything else is dropped: every key and token,
`ANTHROPIC_*`, `CLAUDE_*`, `GITHUB_TOKEN`, `AWS_*`, `NODE_PATH`, `npm_*`, `PNPM_*`.
It adds `PWD` (the run's folder) and `CLAUDE_CODE_DISABLE_AUTO_MEMORY=1`. A tool
that needs another variable fails visibly; add it to the list. `BLIP_EVAL_CACHE` moves the cache (never
into the repo), `BLIP_EVAL_CLAUDE` names another executable for `claude`
(a test stand-in). The pure helpers' tests (`run-lib.test.mjs`) run in `pnpm test`.

### What it leaves in the cache (what `collect.mjs` reads)

```
~/.cache/blip-eval/<label>/
  label.json                         the label's tarball and the canary's baseline (below)
  tarball/*.tgz                      the one tarball every run of the label installs
  .base/ .canary/ .tmp/              working folders, not runs
  <config>/<task>-<n>/               one run, n from 1: the template, installed, with the agent's changes
    transcript.jsonl                 the child's stdout, one stream-json event per line, unchanged
    meta.json                        below; written last
    stderr.log                       only when the child wrote to stderr
```

- A run directory is a git repository with one commit, `template`, made before
  the agent started; the agent's changes are `git status` / `git diff template`
  against it. `transcript.jsonl`, `meta.json` and `stderr.log` are in
  `.git/info/exclude`, `node_modules/`, `dist/` and `*.tgz` in `.gitignore`.
  The records are moved in after the child ends, so the agent cannot read its own
  transcript (Bash is not sandboxed, so it could still list sibling run folders
  and `<label>/.tmp/`; nothing in a prompt points it there).
- **A directory without `meta.json` is unfinished and is to be skipped.** A run
  is a result when `meta.status` is `done` or `timeout`; `failed` is a run that
  could not be measured (setup, the `init` check, no `init` or `result` event, an
  error result such as a login or API error), `stopped` one that hit the
  subscription's usage limit. The collector counts only `done` and `timeout`.
  Only `meta.json` is guaranteed: a run that failed in setup has no
  `transcript.jsonl` and maybe no `.git`; `stderr.log` keeps the last 2000
  characters. Task names contain hyphens (`fight-hud-1`): read `meta.task` and
  `meta.rep`, never parse the folder name. `<label>/` also holds `tarball/` and
  `label.json`: list `<config>` by the configuration names, not by every
  subdirectory.
- `pnpm install` per run is offline from `pnpm-lock.yaml` (kept from the
  label's base install); `no-cli` has `node_modules/.bin/blip` and the
  package's `plugin/` (the skills `blip init` installs) and `dist/cli` (the
  command itself, which `node dist/cli/bin.js` would still run) removed
  (`NO_CLI_REMOVES`), so it keeps only the docs. The docs still name `blip
  validate` and `blip search` in a few places; running them finds nothing.
  `cli-no-validate` keeps the CLI, but its `node_modules/.bin/blip` is replaced by a
  script (`NO_VALIDATE_BIN`) that answers `blip validate is not available in this
  project.` when the first command word is `validate` and passes every other call on;
  its CLAUDE.md has no line naming `validate`. It shows what checking its own work adds,
  beside `cli`.
  In every configuration `blip-ui.tgz` is removed after the install: it holds
  the CLI and the plugin, and a `pnpm install` from it would put `dist/cli` back.
  A `pnpm install` by the agent then fails (what is installed stays), the same in
  every configuration. A `no-cli` run that reaches for any of it anyway (or calls
  `blip` and finds it) is `reachesCli`, listed by name under "Against no-cli"; a `blip`
  that never ran (no such command, file or script) is not; one such line marks every `blip`
  of that command as not run. A run of any configuration that reads outside
  its own folder (another run, `<label>/.base` or `tarball/`, the eval's cache, Claude
  Code's kept sessions other than its own, this repo and its main checkout from a worktree,
  the repo on GitHub) is `leavesRun`,
  listed there too. Its own folder is the one now and the one it ran in (the transcript's
  `cwd`, if the label was renamed since), matched as a whole path (`pause-1` is not
  `pause-10`); a session folder written as a glob counts as its own only when the next part
  names its own session (`*shop-1/0a06*/`), since `*pause-3/*/` matches every label's.
  Both are path heuristics (`lib/transcript.mjs`), so they back up the
  removal rather than replacing it: runs share `<label>/` and Bash is not sandboxed.
  Nothing in the folder resolves into this repo (checked before the agent
  starts, symlinks and the lockfile's paths).

`meta.json`:

| Field                                | Content                                                                                                                                                                          |
| ------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `label`, `config`, `task`, `rep`     | Which run (`rep` from 1)                                                                                                                                                         |
| `model`, `budgetUsd`, `timeoutMin`   | What was asked for                                                                                                                                                               |
| `tarball`                            | `sha256`, `version`, `commit` (null with `--tarball`): the same for every run of a label                                                                                         |
| `claudeVersion`                      | `claude --version`                                                                                                                                                               |
| `startedAt`, `endedAt`, `durationMs` | ISO times, wall clock including setup                                                                                                                                            |
| `exitCode`, `signal`                 | The child's                                                                                                                                                                      |
| `status`                             | `done`, `timeout`, `failed`, `stopped`                                                                                                                                           |
| `failure`                            | Why, when `failed`; else null                                                                                                                                                    |
| `timedOut`                           | Ended by the wall-clock limit (`status: "timeout"`)                                                                                                                              |
| `stoppedBy`                          | `"usage-limit"` or null. A run with it is redone from a fresh copy, never a result                                                                                               |
| `overBudget`                         | The result event was `error_max_budget_usd`                                                                                                                                      |
| `init`, `initProblems`               | What the `init` event loaded by name (`apiKeySource`, `model`, `plugins`, `skills`, `agents`, `tools`) and what the check found wrong (empty when fine)                          |
| `result`                             | From the `result` event: `subtype`, `isError`, `costUsd` (an estimate at API prices), `turns`, `apiMs`, `usage`, `text` (the message, on an error result only); null without one |
| `installMs`, `baseCommit`            | The offline install's time; the `template` commit's hash                                                                                                                         |
| `redoOf`                             | null for a first run; why it was redone otherwise                                                                                                                                |

`label.json`: `label`, `createdAt`, `claudeVersion`, `tarball` (`file`, `sha256`,
`version`, `commit`, `dirty`), `baseline` (the plugins, skills, agents, tools and MCP servers Claude
Code itself loaded in the canary's `init`; checked by the next canary),
`acceptedBaselines` (the canary runs with no tools, so `tools` there is the canary's; the per-run tools check covers the runs; only after `--accept-baseline`: `at`, `claudeVersion`, `from`, `to`, so a
reader sees that runs within the label differ) and `canary`. A
label is built from one tarball for good: rerunning it reuses that file, and
`--tarball` with another hash is refused. It is also built on one Claude Code:
another major or minor `claudeVersion` is refused.

### Skipping and resuming

Rerunning a label and configuration skips every run whose `meta.json` says
`done` or `timeout` (and `failed`, unless `--retry-failed`). A run that is
`stopped` by the usage limit, has no `meta.json`, or is `failed` with
`--retry-failed` is deleted and redone from a fresh copy. When one run hits the
usage limit the label stops: no further run is started (those already running
finish), and the exit code is 3.

### Two checks before and during a label

- **The canary** (Q7), once per invocation that has work to do: an empty
  folder in the label's cache, the same flags, one question about the first
  heading of `~/.claude/CLAUDE.md` (read at run time; with no such file it only
  reads `init`). If the answer is yes, the `init` event's `apiKeySource` is not
  `none`, or anything it loaded comes from `~/.claude` or an MCP server, nothing
  runs. Its `init` is the label's `baseline`. A later invocation stops
  (exit 3, nothing runs) on another major or minor Claude Code version than the label began on, and
  when what Claude Code loads (plugins including built-in ones, skills, agents, tools, MCP
  servers) differs from the recorded baseline: it prints what was added and removed per kind.
  Use a new label, or `--accept-baseline` to continue; the old and new set, the Claude Code
  version and the time are then appended to `acceptedBaselines` in `label.json`. Nothing
  changed (the usual `--retry-failed` rerun): no flag needed. On Claude Code 2.1.329
  `--setting-sources project` alone does **not** keep that file out (the canary
  said yes), so every run's and the canary's `.claude/settings.json` also lists
  `claudeMdExcludes` for `~/.claude/CLAUDE.md`, `~/.claude/rules/**`, `~/CLAUDE.md`
  and `~/.cache/CLAUDE.md` (the home directory written in at run time). A run's `settings.json` is therefore not
  "permissions only" as spec 3.3 says.
- **The `init` event** of each run, as it arrives: `apiKeySource` must be
  `none`, nothing may come from `~/.claude`, the tools must be exactly the eight of
  the command line (`Agent` shows as `Task`) and no MCP server may be loaded.
  Built-in plugins, skills and agents are allowed whatever their names (Claude
  Code adds one every few releases; `cc-plugin-easel` failed 2 of 64 runs of day
  zero when a list of names was checked). A plugin is built in only when its own
  entry says so (`path: "builtin"` or a `source` ending `@builtin`; kept per entry in
  `meta.init.pluginEntries`), never by its name: a user plugin named like a
  built-in one fails. A plugin that is neither built in nor `blip-ui` in a
  configuration that has it fails. `blip init`'s skill, `blip-plan`, must be
  loaded in `plan` and absent before it, and no skill or agent of the plugin
  (`blip-ui:…`) may load where the configuration has no plugin. The check fails closed: an event without a
  plugin list, or whose plugins carry no `path` or `source` at all, fails the run
  (and the canary) instead of assuming they are built in. Skills and agents are bare names in the event, so
  they are compared by name, at run time, with what lives in `~/.claude` (the
  plugins in `installed_plugins.json`, `skills/`, `agents/`): a match fails the run On a problem the
  child is killed at once and the run is `failed` with the reasons in
  `initProblems`.

## Collecting

`node evals/blip/collect.mjs --label <label>` reads a label's run directories and writes
`results/<date>-<label>/results.json` and `summary.md`, nothing else in the repo; any other `*.md`
in that folder is a hand-written write-up, left alone, and `summary.md` links to it ("Write-ups")
so a re-collect doesn't lose it. It never reruns an
agent and never writes into a run (`tsc` and the build only add `dist/` there). Options:
`--cache <dir>` (default `~/.cache/blip-eval`), `--out <dir>` (default `evals/blip/results`),
`--date`, `--skip-build` (no `tsc`, no build, and so no rendered pass), `--skip-render` (everything but the rendered pass), `--skip-validate` (no `blip validate`, and no build of the CLI), `--against <results dir>`. Its tests
(`collect.test.mjs`) run in `pnpm test`; `node evals/blip/fixtures/build-cache.mjs <dir>` builds a
cache from the fixtures to try it by hand.

**The run layout it reads** is eval-run's ("What it leaves in the cache", above), nothing more:

- `<cache>/<label>/<config>/<dir>/` is the agent's project, with `meta.json` written last and
  `transcript.jsonl` beside `src/`. Task and rep come from `meta.task` and `meta.rep`, never from the
  folder's name. `<label>/tarball/` and dot folders are not configurations
- Only `meta.status` `done` and `timeout` are results. `failed`, `stopped`, a folder without
  `meta.json` (unfinished) and a result run without `transcript.jsonl` are skipped, and
  `summary.md` and `results.json` (`skipped`) list each with its reason
- Blip's identity is `meta.tarball` (`version` and the first 12 characters of `sha256`), which is
  the same for every run of a label; without it, the `version` in the installed package plus a hash
  of its `dist` and `docs`. More than one in a label is an error. Imports are checked against
  `node_modules/@sebald/blip-ui/docs/manifest.json`; without it, invented imports are `null` (not
  measured, and `summary.md` says so)
- The first commit of the run's git repository is the template; changed lines are against it
- A result run whose transcript has no `result` event, or ended on the usage limit, is `incomplete`:
  listed, left out of every median, to be run again. Except a run that hit the time limit
  (`meta.status` `timeout`): it counts (`isResult`), and on the clean runs it is a failure,
  judged or not, so a configuration that loops until the clock stops doesn't lose its failures.
  Its transcript is cut short, and it enters the other measures as it stands: its cost, turns
  and time are those up to the limit
- The task's `scope` is read from `tasks/<task>/rubric.json` in this repo

**What it counts**

- Transcript: tool calls by tool; `blip` calls by command (`blip`, `pnpm exec blip`,
  `node_modules/.bin/blip`, in any `&&`, `;` or `|` part of a command); calls that look into
  `node_modules/@sebald/blip-ui/dist` or `/docs` (a Read, Glob, Grep or a Bash command naming the
  path); whether a lookup (a `blip` call other than `validate`, or such a read) came before the
  first write of a `.ts` or `.tsx` file (a Write or Edit, or a Bash command that redirects into one,
  heredocs included, or uses `tee`, `cp`, `mv` onto one, or `sed -i`); `error TS` lines in Bash results; turns, tokens, cost and
  time from the final `result` event; permission denials; `error_max_budget_usd` as over budget.
  A message split over several events is counted once (by `message.id`); a subagent's messages
  (those with a `parent_tool_use_id`) are summed apart as `subagents`
- Network (Q2): a command (found outside quotes and heredocs, through `env`, `timeout`, `xargs`,
  `sudo` and `bash -c`) that is `curl`, `wget`, `gh`, `npm|pnpm|yarn|bun view`, `info`, `show`,
  `search`, `add`, or `install`/`i` with a package named (a bare `install` works from the
  lockfile and is not flagged), `pnpm dlx`, `npx <package>` (not `blip`, `tsc`, `vite`, `oxlint`),
  `node|python -e/-c` code that fetches, `git clone|fetch|pull|push`, and the `WebFetch` and
  `WebSearch` tools. Flagged runs are counted like the others and listed apart
- Tree: `tsc --noEmit` and `vite build` with what the run installed (not run: `ran: false`, not a
  failure); raw tags, split into those Blip has a component for (`button`, `input`, `select`,
  `textarea`, `dialog`, `progress`, `meter`, `h1` to `h6`, `ul`, `ol`, `menu`, `table`, `nav`,
  `details`, `summary`: `controls`) and the rest (`wrappers`); JSX elements by where they come from
  (`blip`, `own`: a relative or `@/` import or one declared in the file, `other`); `className`s
  with their classes split into placing (position, size, grid, flex, margin, gap, overflow) and
  restyling (everything else, padding included), without the test of a conditional (`s === 'open' ? 'a' : 'b'` has two); `style` props; value imports from
  `@sebald/blip-ui` that are not exports. The files are parsed (`oxc-parser`), not matched by regex
- `scope: all` counts all of `src/`; `changed-lines` counts an element, a `className` or an import
  only when its line (the opening tag's, the attribute's) is added or changed since the run's root
  commit, committed or not, and every line of a file the agent added
- Rules (measure 2, `lib/validate.mjs`): `blip validate --json` over every `.ts` and `.tsx` under
  `src/`, run with the collector's own CLI (this checkout's `packages/blip-ui/dist`, which the
  collector builds first), so `no-cli` is measured the same way as the rest. Always
  `--changed-since` the run's first commit, whatever the task's `scope` (spec 3.5), and counted as
  the CLI reports them, which is what an agent is told: a class, style or prop fault only when its
  own lines changed, a fault in an element as a whole when a line inside it did
  (`validate-own-lines`), so the template's own colours and spacings (`camp.tsx` brings 8 and 9)
  don't count for an edit beside them. Results before it filtered by their own lines in the
  collector (`ownFindings`, with `inherited` for the rest). Errors and warnings, findings by rule (`summary.md` lists them per
  configuration), invented exports (`X-IMPORT-1`), props (`X-PROP-1`) and values (`X-VALUE-1`),
  colours (`F-COLOUR-*`), lengths and spacing (`F-LENGTH-*`, `F-SPACING-*`), motion
  (`F-MOTION-*`), files that do not parse. A CLI that exits other than 0 or 1 is `ran: false`
  with its reason
- Overrides that recur (Q11): per changed `className` on a Blip component or a raw tag, the
  element and its sorted restyling classes (variants kept); a bare raw control has none. Per
  changed inline `style` object literal, the element and its declarations, sorted by key; a value
  that names something (`'absolute'`, `0`) as written, a tuned or computed one (`'calc(var(--px) * 4)'`,
  `8`, `tall ? 'column' : 'row'`) as `*`, since the same frame is never written with the same gap
  twice (day zero's 21 frames had 18 different ones); a spread as written; `style={frame}` has none to compare. A group
  in at least 3 runs of one label across at least 2 tasks is a candidate. Taken from changed
  lines whatever the scope, so a file the agent never touched can't make one

`results.json` records the collector's commit, the last that changed it or the validator it builds
(Blip UI's `cli` and its `src`, broad on purpose: the checks read the rules, the foundations
and the manifest, and a needless refusal costs only a free re-collect; `+dirty` with
uncommitted edits to them) and the
CLI's version. `--against` puts another label's overall numbers beside this one in `summary.md`
only when both match; otherwise it says which differs and to collect again. Every process the
collector starts has `BLIP_EVENTS=off`; the collector never reads or writes `.blip/`.

### Changing what scores a run

The sweep's rule (`SWEEP_RULE`) holds the tasks' rubrics and tickets by hash, and what scores them
through `scoring-log.json`: each entry has a fingerprint of the scoring code (`SCORING_FILES` in
`lib/scoring.mjs`) and one of `blip validate` (its code, and which rules have a check and how severe).
When either differs from the last entry, a test fails and the sweep's Decision is "not read". A comment
counts too. To change one:

1. Make the change and run `node evals/blip/score-pilot.mjs` (about two minutes, free). It scores the
   pilot again with the judge's saved answers, names every run whose score changed and prints the entry.
   `--render` renders again too. A changed judge prompt or picture has no saved answer: those questions
   are listed, never asked, and asking them costs, so ask first.
2. Paste the entry at the end of `scoring-log.json` with its `why` filled in, and run the script with
   `--write`, so the next change is compared with this one.

Not covered: the kit's exports and props, which `validate` also reads. All setups of the sweep share one
tarball and one collector, so those can't differ between them. Nothing here changes once the sweep's
first run has started.

### The rendered pass

`lib/rendered.mjs` (spec 3.5, layer 2; measure 4), run by `collect.mjs` after the build unless
`--skip-render` or `--skip-build`. Needs Chrome (the installed one, as the game's tests; the
Playwright image's on Linux).

- Per run: `vite build` where there is no `dist`, a static server on a free port over `dist`
  (a path without a file is `index.html`), and each `urls[].url` of the task's `rubric.json` opened
  in a fresh page wide (960 × 600) and on a phone (402 × 714, a touch device, `isMobile`),
  `reducedMotion: reduce`, once the fonts are ready and 500 ms later
- On the stage (`section[data-slot="stage"]`): `escapes()` from
  `packages/blip-ui/tests/visual/layout.ts` (the file the Blip UI story tests use; its root is now a
  parameter, `#storybook-root` by default), and axe (`axe-core`, whole page). `escapes()` lists the first
  50 faults (`limit`; the stories keep its default of 3); they are split into **escapes** (a part outside the stage) and **cut text** (`"…" cut by …`).
  Axe is recorded as `{ id, impact, nodes }` per violated rule
- A URL that does not render (the page threw, the stage stayed empty, `No screen called …`, the project
  does not build) is `rendered: false` with its `reason`, has no faults, and does not stop the others
- Screenshots: `<cache>/<label>/.screenshots/<config>/<run dir>/<url id>@wide.png` and `@phone.png`, one
  per URL and viewport, also for a page that did not render (what the judge is given). Rewritten on
  every collect. `results.json` names them (`runs[].rendered.screenshots`, `pages[].screenshot`), no
  absolute path
- `scope: changed-lines`: the template (the run's first commit, built once per label with the run's
  own `node_modules`) is opened on the same URLs, and what it shows is taken off: faults by what they
  are without their distance, axe by rule and node count. `subtracted` on the page says how many
  entries went. If the template itself cannot be rendered nothing is taken off
- Measures: share of runs with every URL rendered, and escapes, cut text and axe violations (rules)
  per run, wide and on a phone, medians over the runs of a task. Their detail is in
  `summary.md`, "Rendered pages to look at"
- Not covered: baselines or comparisons, and anything past the first screen of a URL (no input is sent)

## Judging

`node evals/blip/collect.mjs --label <label> --judge` adds layer 3 (spec 3.5, Q14): an LLM answers
each rubric statement of each complete run. It **spends the Claude subscription** (an estimate of
$0.03 a question on `claude-opus-5-5`, about $6 for day zero's 198 statements), so it only runs
with `--judge`. Options: `--judge-model` (default `claude-opus-5-5`, Q14), `--judge-parallel n`
(default 2), `--judge-max-usd n` (default 15: stops and says so when the estimate passes it).

- **The prompt** is `judge.md`. One question per statement, from the one source its `from` names:
  `diff` gets the ticket, the claim, its `note` and the diff of `src/` since the run's first commit
  (the files the agent added included), `screenshot` gets the ticket, the claim and the one
  screenshot its `screenshot` names, and no diff. `url` and `unstated` are for the human reader
  and never sent. The judge answers `{"verdict": "pass" | "fail", "evidence": "..."}`, checked
  against that schema; an invalid answer is asked for once more, then recorded as a judge error
  (`verdict: "error"`, not counted as a pass or a fail). Results are keyed `<task>/<id>`
- **Blind.** The judge sees nothing of the run's folder or its path, `.blip/`, `CLAUDE.md`, the
  configuration or the label: it is started in an empty temporary folder (with the screenshot
  copied in as `screenshot.png`), the diff is `src/` only, and anything in it that names those
  (`.blip`, `CLAUDE.md`, `blip.config`, `no-cli`, a `blip` command such as `blip validate`, and the label as words; a ticket, claim or note that names one is refused) is
  replaced by `[removed]` and the answer marked `redacted`. `judge.test.mjs` checks all of this
- **Invoked like a run** (`lib/judge.mjs`): headless Claude Code on the subscription, the env
  allowlist of `run-lib.mjs`, `--setting-sources project`, `claudeMdExcludes` for `~/.claude`'s
  memory, `--strict-mcp-config`, `--disable-slash-commands`, its own short system prompt, and the
  `init` event's `apiKeySource` must be `none`. A diff question gets no tools; a screenshot
  question gets `Read` only. `BLIP_EVAL_CLAUDE` names another executable (the tests' stand-in)
- **Cached** in `<cache>/<label>/.judge/<run>/<statement>.json`, keyed by the prompt, model and
  exact input: collecting again costs nothing, changing a statement, the prompt or the model
  asks again, an error is never cached
- **Screenshots** are the rendered pass's (`<cache>/<label>/.screenshots/<config>/<run dir>/<url id>@wide|phone.png`,
  "The rendered pass"); `lib/screenshots.mjs` is the one place that knows the path, shared with
  `rendered.mjs`. The statement's `screenshot` names the viewport; a bare url id is taken as wide. A
  `--judge` collect renders first, so the pictures are there. A statement with no screenshot is `skipped`
  with its reason: listed, left out of every share, never failed
- **In the results**: `runs[].judge` (model, estimated cost, counts of `stated` and `unstated`
  statements by `pass`, `fail`, `error`, `skipped`, and each statement with its evidence), and
  `judge` at the top (prompt hash, models, total cost). Measure 3 is the share of answered stated
  statements passed, the unstated ones as a measure of their own, and `allPassed`: the runs whose
  every statement, stated and unstated, passed (a run with a judge error or a skipped statement is
  left out of it rather than counted either way). Next to them, without the judge,
  `screensChanged`: the runs that changed `src/screens/index.ts`, i.e. added a screen, which a
  task that says "change that screen; don't add a new one" counts against the run. A task that
  asks for a new screen ("Register it as `pause`") sets `"addsScreen": true` in its rubric, and
  `doneRight` doesn't count the change against it.
- **Clean runs** (group 0, what the decision rule reads): `usesKit` (the changed lines have no
  raw control, a `div` with a control's `role`, a `tabIndex` or a press handler that does more
  than stop the event included (`role="presentation"` and a key handler alone are not; nor is
  a press handler on an element that only wraps a `Window`, `Line` or `SpeechBubble` with a
  `Typewriter` inside: the typewriter's rule asks for "a press or a tap" to skip a line,
  C-TYPEWRITER-2, and the kit has no part for the tap; what the handler does isn't read, so a
  button dressed as a typing line would pass), and
  the components the task needs, none of them inside an element that is always hidden
  (`hidden` as it stands, the class `hidden` in a plain string without a variant showing it
  again, `display: 'none'`; a `hidden={!open}` or a conditional class is a screen switching
  panels, not hiding one; `invisible`, `sr-only` and the like aren't seen): one of each group
  of the rubric's `kit`,
  such as `[["Meter"]]` for `camp-bars`, never named in the ticket; the part
  may be the template's own, kept by the run, so a change inside its rows needs no new Blip
  tag; only a task without `kit` asks for a Blip component on the changed lines), `doneRight` (builds, every statement passed, `usesKit`,
  no new screen, and no colour of its own: `validate`'s `F-COLOUR-*`, a hex or named colour
  instead of a `--bui-*` token, the one `validate` rule it reads, since a colour of the run's own
  is never a matter of taste) and `clean` (`doneRight` and no `validate` finding, warnings
  included). `doneRightAnyColour` is `doneRight` without the colours, what `eval-power`'s rule
  read and still reads, so its Decision stays what was committed; "Against no-cli" compares
  both. `usedRight` (`eval-design`'s, docs/blip-harness/tasks/eval-design.md) reads the
  rubric's `kind` tags: builds, `usesKit`, no new screen, every `feature` statement passed
  (the feature is there), every `kit` statement passed, no colour of its own and no
  `validate` error (warnings don't count); `usedRightNoValidate` is the same without the
  errors, always beside it. `featurePassed` and `kitPassed` say which kind a run failed on. `kitShare` is the share of kit statements passed, how close a run came. The rendered pass also measures what the page shows of the kit's rules: controls that answer to a touch over less than 44 px on the phone, whatever the box they draw, disabled ones left out (`small-phone`, A-INTRODUCTION-2, by name and size) and pages that show two cursors at once wide (`cursors-wide`; on a phone the cursor hides). `usedRight` needs `rendersRight`: every URL renders, nothing escapes or is cut, neither of those two.
  A run judged on a rubric without tags is left out of all four. A
  timed-out run, one that removed `tsc` or `vite`, and (for `clean`) one `validate` fails on
  count as not clean; only a judge error leaves a run out, listed under "Runs to look at".
  `doneRight` is there because `cli` and `plan` can run the checker the collector scores with:
  a win must also hold on what they can't check. `summary.md`'s "Against no-cli" compares each
  configuration with `no-cli` on both, every task together (`lib/compare.mjs`): the difference
  of the shares, an interval at 5% together over the configurations compared (95% for one, 97.5% for two; `familyLevel`) from a seeded bootstrap over tasks and then runs (with five
  tasks a percentile interval runs narrow, so the rule also asks for a large difference and
  for most tasks to agree), and the tasks it is better, the same or worse on; `builds` too,
  which part 2 of the rule reads. `summary.md` has a "Rubric (the
  judge)" section: counts by task, judge errors, and **every failed statement with the judge's
  evidence**, the unstated ones apart, for reading; first those **failed in many runs** (at
  least a quarter of the runs it was judged in, and twice), with the count per configuration and the first
  failed run's evidence: a fault many runs make or the judge's blind spot, the place to look
  before anyone labels a run
- **Design to look at** (`summary.md`, after the network use): the runs built without a single
  Blip component and the runs `validate` ran on with a colour of their own (`validate`'s `F-COLOUR-*`, a hex or
  named colour instead of a `--bui-*` token), worst first, each with its counts, so a run built
  by hand is opened rather than averaged away in a median. The same as shares: `ownColours`
  (group 2) and `noBlip` (group 5), next to `inlineStyles` (the `style={{…}}` objects written)

### Hand labels: does the judge agree with me?

Before the judge's numbers mean anything, it is checked against statements labelled by hand:
at least nine in ten must agree (eval-judge's first criterion); a statement it and the labeller
disagree on is rewritten in `eval-tasks`. `labels/<label>/<task>.json` holds the run to label for each
task (the third smallest `src/` diff of the label's runs of it: not the barely-anything one, not
the outlier; on day zero it landed on three runs of each configuration), every statement with its
text, its `note` and where to look, and `"pass": null`. `--label` names the label (default
`day-zero`); every command reads and writes only that label's folder. `eval-power`'s rule is read
only once `compare --label eval-power` says met: `summary.md`'s Decision reads the hand labels and
the judge's answers on them (`labels/<label>/judge/`) at collect time and says "Not read yet" until
then, so collect again (`--judge`, the answers are cached) after `compare`.

The easy way: `node evals/blip/labels.mjs serve --label <label>` opens a page at
<http://127.0.0.1:4317> (`--port`) with one task at a time, the ticket and the run's diff of `src/`
beside its statements, each screenshot inline (click to enlarge), and Pass / Fail buttons that
write `pass` into `labels/<label>/<task>.json` (a second click clears it). It never reads `judge/`, and it hides the run's name, so the labeller doesn't see which configuration made it (the JSON files still name it: leave them closed).
Or by hand:

1. `node evals/blip/labels.mjs show <task> --label <label>` prints the ticket's path and the run's diff of `src/`
   (new files included). For a `screenshot` statement open the named screenshot,
   `~/.cache/blip-eval/<label>/.screenshots/<run>/<name>.png` (written by every collect that renders)
2. Read the claim literally, as the judge does, and set `pass` to `true` or `false` in
   `labels/<label>/<task>.json`. Answer from the diff or the screenshot only, without the judge's
   answers: they are in `labels/<label>/judge/` and stay unopened until you are done
3. `node evals/blip/labels.mjs compare --label <label>` prints the agreement and every disagreement with the
   judge's evidence, and which statements are not labelled or not judged yet. Under each
   disagreement, how many runs of the label's latest `results/<date>-<label>/` the judge fails that statement in,
   per configuration (`failsByStatement`): a blind spot of the judge (what the diff can't show of
   the kit) fails it in every run it comes up in, while the labels see one run per task, so one
   disagreement can stand for many wrong answers. Read one of those runs before trusting the
   agreement; a statement's `note` tells the judge what it can't see. Screenshot
   statements are compared once `node evals/blip/labels.mjs judge --label <label>` has been run again after a collect has rendered them (the answers already given are cached, only the new ones cost)

`labels.mjs judge` asks the judge about the labelled runs only and writes its answers apart, to
`labels/<label>/judge/<task>.json` (git-ignored, so they are not in the pull request for you to see first; the answers
are in the label's `.judge/` cache, run `labels.mjs judge` once to write the files, it costs nothing while the judge's prompt and model are unchanged).
`compare` only says "met" when every statement is labelled and judged.
Each answer file carries the judge's `stamp` (`judgeStamp`: the prompt `judge.md`, the model, the
task's rubric and ticket). `compare` and the collect's Decision count an answer from another judge,
or one with no stamp, as not judged, so a changed prompt, model or rubric leaves the rule not read
until `labels.mjs judge` and `compare` have run again (a new prompt or model costs; a rubric or
ticket change only for the statements whose question changed, the rest come from the cache).
`judge` and `compare` take the same `--model`, and the collect's `--judge-model` must be that model
too, or every answer counts as another judge's.
`labels.mjs init --force` picks the runs again and **overwrites the labels**.

#### Which `blip` commands agents call

`node evals/blip/calls.mjs [label ...]` (free) prints, per label and configuration, how many runs
called each command at least once, from the committed `results.json` files.

#### How many tasks a round needs

`node evals/blip/power.mjs [label] [config]` (free) simulates rounds of several sizes from a past
label's runs: the interval to expect, and how often a true lead of a given size comes out as a win.

`node evals/blip/web-tags.mjs <label>` (free, needs the `prepack` build) reads a label's runs by how
the rules stand to web habits (`web` in the sidecars) and writes its `web-tags.md`; `--dry` only
groups the statements ([`web-tags`](../../docs/blip-harness/tasks/web-tags.md)).

#### The judge's wrong passes: the skeptic and spot labels

A blind spot fails a statement in many runs and shows up under a disagreement; a wrong pass
doesn't, and fixing only wrong fails moves every grade one way. The labels see one run per task,
and the judge passes most statements in nearly every run, so a list of those says nothing.
`node evals/blip/labels.mjs skeptic --label <label>` asks again about each statement the judge
passes in at least 90% of the runs of the label's latest `results/<date>-<label>/`, on one run per
configuration where it passed (never the hand-labelled run; which one is fixed by the statement and
the run, `pickDoubts`), with another prompt, `skeptic.md`: the claim was passed, name the fault the
first reading missed, the file and lines or the place on the screen, or pass it. Its own file, so
`judge.md`'s hash and every stamp stay. **It spends the subscription** (on `eval-power` 45
statements, 90 questions, a few dollars; `--max-usd`, default 4, stops it); `--dry` counts the
questions and asks nothing. Answers are cached in the label's `.skeptic/`.

Each doubt (the skeptic's fail) becomes a spot label, `labels/<label>/spot/<task>.<statement>.<hash>.json` (a hash of the run, so the name tells nothing of its configuration):
the one statement on that run, with the doubt beside it, `"pass": null`. A spot written before
keeps its label. `labels.mjs serve --spot --label <label>` shows them like the hand labels, the
doubt under the claim: check it, don't take it.

**A quiet skeptic is no proof.** It is the same model as the judge: it catches a lenient reading,
not what neither knows (how a part of the kit behaves, like the Back `Button` that doesn't submit
its `Form`), and its doubts say that wrong passes exist, not how often. So each round also
`node evals/blip/labels.mjs spot --label <label>` (free): `--count` (default 6) spots of the
passes of the same statements, without a doubt (`"random": true`), labelled cold. Every pass is as
likely as every other (a statement passed in more runs comes up more often), so the estimate is of
the judge's passes, not of its statements. The order is a fixed hash of statement and run, not a
die: the same results pick the same spots, and random spots already written are skipped, so each
round picks the next ones (`pickRandomSpots`). A pick on a pass the skeptic doubted is a spot of
its own, labelled cold beside the doubted one (the name hashes the kind too), so the sample leaves
out nothing the skeptic caught and no label in it saw a doubt.

`compare` prints both kinds apart from the agreement and from each other: the skeptic's doubts (picked
where the judge may be wrong, no sample) and the random spots (a sample of the passes of what the
judge passes almost always: their share of wrong passes is how often it passes wrongly), each with
how many you
agree with the judge's answer in the latest results on, and every wrong pass with the judge's
evidence (and the doubt). A wrong pass is fixed like a wrong fail: a `note`, or a sharper statement.

**A clean round proves little.** Next to the random spots `compare` prints how often the judge's
passes of the statements it passes almost always could still be wrong (the one-sided 95% upper
bound, exact, rounded up, `wrongRatePercent`): 0 wrong of 6 is still up to 40%, and it takes about
60 clean spots to get below 5%. The spot files are committed and no round picks a pass again, so
`compare` counts every round so far, across sessions: keep adding rounds, and trust the passes only
once that bound is low enough.

**The sweep's limit.** `SWEEP_RULE` is read only with at least 15 random and 15 split spots (`--split`:
passes and fails of statements where the runs split) answered, and at most 3 of them all against the
judge (`spots` in `lib/rule.mjs`). Answer them, then collect again.

**The second look.** Once every spot is answered, `node evals/blip/labels.mjs recheck --label <label>`
(free) writes `labels/<label>/recheck/`: each random or split spot whose answer differs from the
judge's, and as many that match it (five at the least). `serve --recheck` asks them again without
saying which is which or what the first answer was. The second answer counts, also where it takes
back a match; `spot/` keeps the first. Until it is done `compare` names no difference on a label whose
rule counts the spots, and the Decision is "not read". Don't read the judge's answers in `results.json`
before. The page shows each statement in plain words too (`explain.json`, the sweep's kit statements):
what the claim is about and where to look. It never decides a case the claim leaves open: that would
hand the labeller the judge's reading, which is what the labels check.

**Play only to break a tie.** The one exception to the file's "nothing else": where the code can't
settle a spot, play the claim in the run's built app; the label says what the game did, and you add
`"played": true` by hand (`compare` ignores it). A disagreement there may be what the diff couldn't
show, not the judge's error. A run that can't be played on a claim (a skip, when the run types
faster than anyone can press) stays with the code.
