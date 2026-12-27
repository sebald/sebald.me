# Pushback: art rules

What the game draws, where each picture comes from, and the rules the old sheets and scenes follow. The prompts are in `prompts.md`.

"The art archive" is the folder `pushback-art-archive` on the author's disk, beside the repo and not in git: Gemini's originals, every prompt as it was sent, and the scripts that cut the newer pictures. Gemini never draws the same picture twice, so what is lost there can't be made again.

## What the game draws

| Picture                            | Where                                                    | Built by                                                                                                                                                                           |
| ---------------------------------- | -------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The duel: ten people, four rooms   | `assets/arena/<id>.webp` with `<id>.json`, `<room>.webp` | The art archive's `port-tools/` and `port-tools-2/`, from the renders in its `round…` folders (Bo, Theo and Nadia were redrawn later: `round26`, `round27`, `round29-nadia-waves`) |
| The faces (role choice, bars)      | Cut from the arena's pictures in code (`portraitBox`)    |                                                                                                                                                                                    |
| The title                          | `assets/title/`                                          | The archive's `round30-title/`                                                                                                                                                     |
| The ghost                          | `assets/sheets/ghost.png`                                | Postmortem's ghost, set into this game's three cells                                                                                                                               |
| The logo                           | `assets/sheets/logo.png`                                 | `sheet.mjs`, then `seams.mjs`                                                                                                                                                      |
| The duel when the arena is missing | `assets/sheets/`, `assets/scenes/`                       | The scripts of this skill                                                                                                                                                          |

(`assets/` is `packages/pushback/src/assets/`.)

**The fallback.** A duel fetches two people and a room when it starts. When that fails, or is not there after ten seconds, it is played to its end with the sheets and the scenes of before 2.0, which the page has anyway (`useFight` in `packages/pushback/src/ui/arena.tsx`). So they are still needed, and so are their sources. They show the old looks: Bo, Theo and Nadia were redrawn for the arena only. The mic-drop burst belongs to the fallback too.

**An arena picture.** One sheet per person with every drawing in its own box, no grid of cells: `k1` to `k6` the quiet poses, `a` the attack, `h` being hit, `e` the finishing move, a few of one person alone. The JSON holds each drawing's box and the points the moves need (where it stands, the hip and the chest it breathes at, the front foot); `Drawing` in `packages/pushback/src/lib/arena/cast.ts` says what each is. A room is the strip the fighters stand in, 480 by 201 art pixels with the floor at row 192. The cutting tools write PNG; the game takes lossless WebP (`cwebp -lossless -exact -z 9`), which a test checks.

The archive's scripts hold absolute paths into temporary folders that may be gone: read them as a record, and set the paths before running one.

## Rules for every picture

- Nothing is drawn by hand. Gemini generates the image, `snap.mjs` pulls it onto its pixel grid, scripts do the cutting, the palette and the animation, and the result is reviewed by eye.
- Gemini holds a character steady inside one image only, so all poses of a character come from one sheet, never one picture a pose.
- Three to four shades per material, a dark outline on the silhouette only, one pixel size across people and room.
- Nobody is another character recoloured or with something pasted on: tints by hue caught skin and hair next to the garment, and pasted items looked wrong in the hand. Only a move may swap colours for its joke (Kim's finishing move).
- The figure on the right is the sheet mirrored, so no writing and nothing that looks wrong flipped.
- No people in a room; the sprites are the people.

## The old scenes

Four, one per opponent role and one for the boss: `floor`, `meeting`, `studio`, `office`. 480 by 270 pixels, looped at 8 frames a second for 12 seconds. Gemini draws the 2752 px render as 480 columns of 5.735 px; `snap.mjs` fits that pitch and gets 478 by 266, and `scene.mjs` pads it by repeating the plain edge columns and rows, which is why the edges must stay plain.

| Scene           | Used for           | Time and palette                                     | Living details (looped)                                                             |
| --------------- | ------------------ | ---------------------------------------------------- | ----------------------------------------------------------------------------------- |
| Open-plan floor | Dev opponents      | Late afternoon, blue-grey with warm monitor light    | A monitor flicker, a CI light blinking green then red, a plant leaf in the AC draft |
| Meeting room    | PM opponents       | Mid-morning, beige and whiteboard white              | Projector fan dust in the beam, a coffee mug steaming, the whiteboard marker light  |
| Studio corner   | Designer opponents | Evening, warm wood and one cool desk lamp            | Lamp flicker, a sticky note lifting in a draft, a tablet screen pulsing on standby  |
| Corner office   | The Stakeholder    | Night, city lights behind glass, dark navy and amber | City windows twinkling, phone screen glowing on the desk, rain streaks on the glass |

The middle band stays uncluttered where the two stand (`STANDS`, per scene, so a room whose furniture creeps in moves its duellists instead of being rerolled), with a plain ceiling above and a plain floor below. The living details sit in front of plain dark areas, so the loop script can draw them cleanly.

Per scene, in `assets/scenes/<slug>/`: `native.png`, `scene.webp`, `scene-1x.webp` and `poster.png` for reduced motion. The office's poster is also the ground of the link preview (`og.mjs`).

## The old sheets

Ten people, six poses each (idle, talk, taunt, flinch, win, lose) in cells of 72 by 112. A figure stands 70 to 85 px high; three are taller by decision, Bo (94), Kim (95) and Nadia (87), and the test holds each to its own height. A sheet outside the range is rerolled, not scaled. How a sheet is cut, anchored and checked is in `SKILL.md`; rectangles in `patches.json` are painted over a cell after the cut, for a fault not worth a reroll.

They are cut from Gemini's originals, not from the recompressed copies in `assets/sources/`. Those copies stay in the repo as the reference for a later change; files under `src/assets` only ship when imported, and these are not.

Their animation is code, not frames:

| Pose     | Source                    | How it moves                                                                                                                                                              |
| -------- | ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Idle     | Cell 1                    | Breathing: the feet planted, the body above the hip one pixel down on the exhale (`breathFrame`)                                                                          |
| Talk     | Cell 2, mouth from cell 1 | The talk cell held while the line types, the idle cell's lower face pasted over it in an uneven rhythm (`TALK`). Swapping whole cells waved the hand eight times a second |
| Taunt    | Cell 3                    | A 2 px step toward the opponent, 4 px on a mic drop, then held with the shoulders shaking (`BREATH.chuckle`)                                                              |
| Flinch   | Cell 4                    | A 2 px step back, one lighter frame, then a flicker                                                                                                                       |
| Win      | Cell 5                    | Held, breathing                                                                                                                                                           |
| Lose     | Cell 6                    | Held, breathing slowed to a sob (`BREATH.sob`), with a falling tear from the eye `features.mjs` found (`tearDrop`); the Stakeholder slumps without one (`cries`)          |
| Mic drop | Burst sheet               | The burst pulses between the two while the phrase types, and pops on a counter                                                                                            |
