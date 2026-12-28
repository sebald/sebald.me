---
name: pixel-sprite
description: Scenes and sprites for the Pushback game (`/lab/pushback`) in the blog's pixel-art style. Snap a Gemini scene render to the 480x270 stage and animate it (`scripts/scene.mjs`, `scenes/*.mjs`), or cut a Gemini model sheet, item sheet or the ghost sheet into cells, keyed and palette-locked, and review the contact print (`scripts/sheet.mjs`). Use when the user drops a Pushback render into `packages/pushback/src/assets/sources/`, asks for a sheet or scene to be cut, snapped, checked or rerolled, wants a Gemini prompt for game sprites (`briefing.md`), or types `/pixel-sprite`.
---

# Pixel sprite

The art pipeline of the Pushback game, for the old sheets and scenes. **The
duel is not drawn from them any more:** since 2.0 it is drawn from
`packages/pushback/src/assets/arena/*.webp`, built by scripts in the art
archive, and the sheets and scenes here are what a duel falls back to when
the arena can't be loaded (`art.md`, "What the game draws").

Nothing is drawn by hand: Gemini
renders the image from a prompt in `prompts.md` (next to this file), the
scripts here pull it onto its pixel grid and into the game's formats, and
the contact prints are reviewed by eye. The rules every scene and sprite
follows (scale, palette, poses, backgrounds) are in `art.md`; the
pixel-header skill holds the shared `snap.mjs` and `loop.mjs`.

Before writing a prompt for new sprites, for this game or another, read
`briefing.md`: a template, a checklist and what made Postmortem's art look
designed.

Renders go to `packages/pushback/src/assets/sources/<id>.jpg` (recompressed,
committed) with the Gemini original in `sources/originals/` (ignored; the
committed pictures' originals are in the art archive, `originals-1.0/`:
copy one here to cut it again). Built from them: `scenes/<slug>/` and
`sheets/<id>.png` + `<id>.json`. Contact prints land in `sources/contact/`
(ignored).

## Sheets

One command per sheet. Run from the repo root.

```bash
# A model sheet: six poses (idle, talk, taunt, flinch, win, lose)
node .claude/skills/pixel-sprite/scripts/sheet.mjs \
  packages/pushback/src/assets/sources/dev-sam-sheet.jpg dev-sam --cells 6

# The ghost before 2.0: three cells (hover, hover, point), drawn person
# sized. The game's ghost is Postmortem's now: this overwrites it
node .claude/skills/pixel-sprite/scripts/sheet.mjs \
  packages/pushback/src/assets/sources/ghost-sheet.jpg ghost --cells 3 --scale 0.5

# The logo: one cell the size of the whole render, centred, keyed, then
# trimmed to its art (the title reads the PNG's size from `LOGO`); the
# JSON it writes is not needed. 24 colours: the cup, the duck and the
# note need more than the two words did
node .claude/skills/pixel-sprite/scripts/sheet.mjs \
  packages/pushback/src/assets/sources/originals/logo-c.jpeg logo \
  --cells 1 --cell 240x134 --anchor centre --specks 0 --colours 24
rm packages/pushback/src/assets/sheets/logo.json
# then trim the transparent margin with sharp and put the size in title.tsx;
# last, take the blended pixels off the letters' edges (and fold the
# palette's near-twins), and look at the marked copy
node .claude/skills/pixel-sprite/scripts/seams.mjs \
  packages/pushback/src/assets/sheets/logo.png \
  --merge cd572c=ca552c,030203=000000,22263c=1d233b --marked logo-seams.png

# A sheet with a ruler figure (Nadia's third roll has Jo at the left as
# the measure): cut with one cell more, then drop the first cell from the
# PNG and the JSON

# The mic-drop burst: three cells (the burst, its big beat, popped), the
# letters inside key with it
node .claude/skills/pixel-sprite/scripts/sheet.mjs \
  packages/pushback/src/assets/sources/originals/micdrop-sheet.jpeg micdrop \
  --cells 3 --cell 96x96 --anchor centre --specks 0

```

What it does, in order:

1. `snap.mjs` finds the grid and writes the native image. The pitch is
   fractional: a 2752 by 1536 render is 240 columns of 11.465 px (Nano
   Banana 3's 2720 by 1530, 11.33 px), and a
   whole-pixel grid drifts a cell every two cells and smears every face
   right of the first. Cut from the Gemini original in `sources/originals/`
   when it is on disk; the recompressed copy adds noise to the sampling.
2. A render with real alpha (Nano Banana 3's transparent background)
   needs no key: `snap.mjs` makes each native pixel fully opaque or fully
   transparent by what most of its render pixels are (the soft one-pixel
   edge drops out) and votes its colour among the opaque ones only, and
   the figures are the opaque pixels. The JSON records `"background":
   null`, the flags below don't apply and `holes.mjs` skips the sheet.
   An opaque render (every committed sheet) is keyed as before:
   the flat background is keyed by flooding from the border within
   `--tolerance` (10) of the border colour, so dark hair and outlines
   inside a figure are safe. The soft shadow under the feet is then taken
   by growing into near-background pixels (`--soft`, 12) in the lowest
   tenth of the image only (`--soft-from`, 0.9 of the height). The first
   defaults, 40 from half the height, ate dark trousers and suits on
   every sheet (hollow legs in the lose pose); the gentle key keeps them
   and still takes the shadow under the feet. Two figures that touch
   merge into one group: `--split <column>` cuts a native column to
   background before the groups are found (Bo, 213).
3. Figures are the `--cells` largest connected groups, left to right;
   smaller groups (a flying sticky note, the steam over a cup) join the
   nearest figure, dust under `--specks` (6) pixels is dropped. A hand
   reaching into the next figure's columns is still only copied once.
4. Each figure is centred in its cell and stood on the bottom row
   (`--anchor bottom`, the feet line), or centred (`centre`, items).
   Stood figures are then anchored on the feet: each cell gets a `dx`,
   the idle cell's feet centre minus its own (the mean x of the lowest
   6 rows), which the game draws the figure along its facing so every
   pose stands where idle does. Centring on the box alone moves the body
   away from a raised arm; the PNG keeps the centred cut.
5. The palette is locked to `--colours` (32) by merging the closest
   shades; the sharp that ships with Next has no quantiser.
6. Written: `sheets/<id>.png` (RGBA, cells in a row), `sheets/<id>.json`
   (cell size, count, each figure's box and `dx`) and the contact print at 4x in
   `sources/contact/<id>.png`, plus `<id>-keyed.png`, the keyed render with
   the background in magenta, to see what the key took.

The console line says the figure heights and widths per cell and `CLIPPED`
when a figure does not fit its cell. `pnpm test` runs `sheets.test.ts`,
which checks every sheet's cells, the idle height (70 to 85) and the
palette.

### Holes

Only for sheets cut from an opaque render; a transparent render's gaps
are already clear and the script skips it. The key floods from the
border, so the background between the legs,
closed off by the legs and the shadow under the feet, stays in. Clear
it on the cut sheet, after the patches:

```sh
node .claude/skills/pixel-sprite/scripts/holes.mjs <id> [<id> ...]
```

It clears every group of background-coloured pixels (`--tolerance` 12)
of at least `--min` (10) pixels that runs from above the last `--feet`
(12) rows of the cell down into them. The shadow has a darker colour of
its own and dark shoes lie inside the feet rows, so both stay. Every
person sheet has had it except Kim (`designer-kim`), whose trousers are
drawn in the background's own shades and whose legs touch; check the
sheet at 4x on a bright colour after each run.

### Anchor

A sheet cut before the feet anchor, or a PNG edited by hand, gets its
`dx` from the PNG alone (only the JSON is written):

```sh
node .claude/skills/pixel-sprite/scripts/anchor.mjs [id ...]
```

`sheets.test.ts` fails when a pose's feet plus its `dx` are more than a
pixel from the idle pose's, or when the shifted figure (with the taunt's
and the flinch's step) leaves its cell.

### Features

After a model sheet is cut, find the parts the game animates on it:

```sh
node .claude/skills/pixel-sprite/scripts/features.mjs <id>
```

It writes `features` into `<id>.json`: the head (a 24 px square in the
idle cell, the select screen's portrait), the mouth (the lower face of
the idle cell, pasted over the talk cell between words so only the mouth
moves while the hand stays up; the talk head is aligned on the idle one
first) and the eye of the lose cell (where the tears start, a third
down the bowed head on its facing side, a guess; set it by hand in the
script's `EYES` to the pixel right under the eye nearest the viewer, or
under the lens for glasses). Check
`sources/contact/<id>-features.png`: the head square should frame the
head with a row to spare, the cyan patch the mouth and chin but not the
eyes, the pink dot an eye of the lose cell.

### Review checklist

Open `sources/contact/<id>.png` and `<id>-keyed.png` and check:

- Six cells, the same person in all of them: face, hair, clothes.
  A cell that drifted goes back to Gemini ("One cell drifted" follow-up).
- Height: the idle figure between 76 and 85 px; the others may differ by
  a raised hand or a bowed head, not by scale. A sheet outside the range
  is rerolled, not scaled (the ghost is the one exception, see above).
- The key (opaque renders only): no magenta inside a figure (dark hair, black shoes), no
  leftover shadow or dust around it. Fix with `--tolerance` (lower keeps
  more), `--soft` (higher takes more shadow), `--soft-from` (where the
  soft key may start), `--specks`.
- Nothing clipped: a hand thrust past the 72 px cell is a reroll.
- Mouth and hands readable at 2x, no stray single pixels, no letters or
  brand marks (a three-pixel laptop logo is fine, a readable claw is not).
- Palette: 32 colours, the outline still one dark colour, no banding on
  the skin.

Then check the sprite in motion in a duel (`pnpm dev`, `/lab/pushback`,
the arena's files blocked in the browser so that it falls back to the sheets):
every pose, mirrored, the mouth while a line types.

## The cast and the sheets

Everybody has a sheet of their own, the nine colleagues and the
Stakeholder: `sheet` in `packages/pushback/src/lib/characters.ts`, the same id
for the arena's picture and for the fallback's sheet, which the browser
draws as it is (`packages/pushback/src/ui/sheets.ts`).
Sprites keep the colours Gemini drew; never recolour a sheet in code.
Hue-based tints caught skin and hair next to the garment and left pixels
see-through, so they were taken out; pasting an item into the hand looked
wrong too, so nothing is pasted on either. The one exception is a
room's light (`AMBIENT` in `packages/pushback/src/lib/stage.ts`): in a
room where daylight figures would glare, the corner office at night,
the duellists are washed with one flat colour over the whole cell
(`washCell`, `source-atop`). It picks no pixel by its colour and keeps
every see-through one, so it can't fail the way the tints did; it only
moves every colour the same way, a little.

## Scenes

```bash
node .claude/skills/pixel-sprite/scripts/scene.mjs \
  packages/pushback/src/assets/sources/scene-floor.jpg packages/pushback/src/assets/scenes/floor
node .claude/skills/pixel-sprite/scenes/floor.mjs \
  packages/pushback/src/assets/scenes/floor/native.png packages/pushback/src/assets/scenes/floor
```

`scene.mjs` snaps the render (480 columns of 5.735 px on a 2752 px render,
so 478 by 266, from the original in `sources/originals/`) and pads or crops
it to 480 by 270 by repeating the plain edge rows (`pad.mjs`). The loop
scripts' coordinates are native pixels of that padded image. Each `scenes/<slug>.mjs` then
animates two or three living details into `scene.webp` (8x, for the stage
at 1.1x and up, shown through a 320 by 134 window), `scene-1x.webp` and `poster.png`, the way the note headers
are built (pixel-header skill, steps 4 and 5). Check the result in a
duel in that room with the arena's files blocked (that is when it shows): the stands must not overlap
furniture and the band the composition rule keeps clear must be clear.

The finished frames are written smaller than drawn
(`scripts/shrink.mjs`): Gemini sizes a room for its own idea of a
person, about half the frame high, whatever the prompt or the reference
says, so each loop script hands its frames to `shrinkFrames` before
`writeLoop`. The frames are scaled down smoothly about the floor line,
every pixel snapped back to the colours the first frame was drawn in
(the unshrunk frame's, never the blends the downscale makes), and a
pixel left between two different neighbours takes the closer one
(`settleEdges`): hard edges, and the one-pixel lines a nearest-neighbour
shrink would drop survive. Round the room, the stage is padded by
repeating the room's edge rows and columns, so a band that reaches past
it shows the floor and the wall going on. The loop scripts and
`native.png` stay in the render's own pixels; only `scene.webp`,
`scene-1x.webp` and `poster.png` are smaller. Where a detail is looked
at (the meeting room's whiteboard), the loop script may still take it
off the plate before the shrink and draw it again after it on the
shrunk grid, one-pixel lines in its own colours (`scripts/redraw.mjs`:
`takeOff`, `drawShapes`, `shrunkGrid`; the meeting room's and the
floor's whiteboards), and `shrinkFrames({ crisp })` shrinks boxes of
lines that only run across or down on the art's pixels. Never the whole
room on its pixels: rows and columns double or drop and straight edges
go crooked.

Each scene's factor is in
`packages/pushback/src/assets/scenes/rooms.json`, which the loop scripts
and the game both read (the title fits the room's picture inside the
padded render to the stage). It is set by eye with the cast on the
stands: a desk at a hip, a door a person and a half. The stands in
`STANDS` (`packages/pushback/src/lib/characters.ts`) are set per room
the same way, with the row the feet stand on (`feet`), which moves the
band's window with them. Tests check every `scene-1x.webp` against its
factor and that at most 4 % of the edges inside the room are soft.

### New rooms

A room that is not in the game yet is painted around the cast and put on the stage's grid by a script, not drawn as pixel art and shrunk (prompts.md, "New rooms"):

```bash
# once the room has its row in STANDS (characters.ts)
node .claude/skills/pixel-sprite/scripts/stands.mjs kitchen /tmp/canvas.png
# Gemini: the canvas + the general prompt + the room, then the removal follow-up
node .claude/skills/pixel-sprite/scripts/pixelize.mjs \
  packages/pushback/src/assets/sources/originals/scene-kitchen-plate.jpeg \
  packages/pushback/src/assets/scenes/kitchen/native.png
```

`pixelize.mjs` writes exactly 480 by 270, so a scene pixel is a stage pixel, the size of the cast's; the room's factor in `rooms.json` is 1 and `scene.mjs` is not needed. The four rooms above keep the old route: redoing them this way gives pictures about as good, not better, and their loops and hotspots would have to be built again.

## The link preview

```bash
node .claude/skills/pixel-sprite/scripts/og.mjs [--dim 0.62]
```

`og.mjs` writes `/lab/pushback`'s `opengraph-image.png` and
`twitter-image.png` (1200 by 630): the office's poster cropped to its
room (`roomBox`, from `rooms.json`), dimmed under a vignette, the logo
sheet on top at 4x, nearest. Run it again whenever the logo or the
office changes, and look at the result before committing it.
