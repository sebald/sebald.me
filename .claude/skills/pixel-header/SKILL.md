---
name: pixel-header
description: Create a note's header image in the blog's pixel-art style (1990s point-and-click adventure backgrounds). Covers the whole way or any one step of it - scene ideas and the Gemini prompt, snapping the render to its real pixel grid, the subtle animated loop, hidden objects with remarks, the link preview (`og.webp`). Use when the user asks for a header image, a Gemini prompt or pixel art for a note, drops a render into a note folder, wants to change an existing header's animation or hotspots, or types `/pixel-header`. Not for the games' art (that is `pixel-sprite`).
---

# Pixel-art header

Gemini generates a wide scene, `scripts/snap.mjs` recovers its native pixel
grid, and a small script per scene animates two or three details into a looping
WebP. Start at the step the user is at; run commands from the repo root.

The target look is `references/ferry.png`, `references/where-the-map-ends.png`
and `references/failing-forward.png`: about 320 real pixels
wide, chunky pixels, big simple shapes, detail suggested with a few pixels, 3 to
4 shades per material, muted colours. Gemini drifts towards finer, modern
"hi-bit" pixel art, which does not match.

A finished note folder holds `native.png`, `scene.webp`, `poster.png`,
`still.webp` and `og.webp`, nothing else from this skill.

## What the page adds

`src/ui/pixel-image.tsx` shows the scene at 5:2, up to 720px wide, and lays the
site's light over it (`ui-lit` in `src/css/ui.css`): a one-pixel light edge,
brightest at the top left, and a faint glint along the top. From `md` up the
corners are rounded by 16px, on phones the scene runs edge to edge. So:

- **The art has no edge of its own.** No border, frame, bevel, light rim,
  rounded corners or darkened outline in the prompt, the loop or the files. Two
  edges on top of each other look like a mistake.
- **Keep the rim quiet.** The edge and glint stand still and are faint. Nothing
  that moves, and no bright single pixels (stars, sparks), in the outermost 2
  native pixels; nothing that matters in the corners, about 7 native pixels
  are cut off there.
- **Don't change `ui-lit` for one scene.** It is the same light as on the Lab
  icons. If it looks wrong on a header, change the scene or ask.
- Judge the header in the page, not from `poster.png`, which doesn't show the
  light.

## 1. Find the scene

Read the note's `index.mdx`. Find the one idea the note turns on and express it
as a place. Never illustrate the note literally (no laptops, no UI, no
meetings). No people: the explorer belonged to the first two notes and is
retired. Signs of life work well instead: a lit lantern, a steaming mug, tools
put down mid-task.

| Setting                                      | Carries                                                         |
| -------------------------------------------- | --------------------------------------------------------------- |
| Ruin, cliff, jungle temple (used)            | Orientation, the map versus the territory, what is really there |
| Model room with a hologram (used)            | Rebuilding, the old copied into the new                         |
| Roastery, a wall of pigeonholes (used)       | Structure showing through, storage versus use                   |
| Ferry and toll house at dusk (used)          | Choice, commitment, what is paid later                          |
| Signpost above fog (used, the 404 page)      | Being lost                                                      |
| Forge, anvils, molten metal                  | Craft, building foundations, heavy systems work                 |
| Walled garden, greenhouse, seed stall        | Growth, cultivation, patience, adoption                         |
| Apothecary inside a tree                     | Mixing ingredients, recipes, tokens                             |
| Observation deck, space station, radio tower | Perspective, signals, monitoring, distance                      |
| Study or desk at night                       | Solitary thinking, late work, writing                           |

Reusing a setting keeps the series coherent; change the time of day and palette.

Propose three to five scenes in one line each, each with the two or three small
things that would move, and let the user pick before writing the prompt. What
animates cleanly:

- **Steam, smoke:** rising in front of a dark, plain area, never in front of
  detailed texture
- **Fire, embers, glowing metal:** contained in a hearth, torch or lantern
- **Indicator lights, hologram bits:** small, isolated bright pixels on dark
  surfaces
- **Stars, fireflies, dust:** single bright pixels over an even sky or shadow
- **Water:** horizontal bands on a river or pool, seen from the side
- **Fog, clouds:** separate horizontal strips in the distance

Movement stays subtle: the camera never moves and nothing large crosses the
frame.

## 2. Write the prompt

Fill the template in `references/prompt.md` and hand it over in a fenced block,
with the reference image to attach and the Gemini settings listed there. The
same file has the follow-up prompts for a render that is too fine.

## 3. Snap to the pixel grid

```bash
node .claude/skills/pixel-header/scripts/snap.mjs <render> <out-dir> --aspect 5/2
```

Snap into the scratchpad, look at `preview.png`, then copy only `native.png`
into the note folder. Keep the Gemini original outside the repo; it is only the
input.

- `--offset=N` moves the crop (native pixels, negative is up) when the horizon
  or focal point sits off-centre.
- The width should land between 300 and 330. Much finer (460 and up) is the
  hi-bit drift: use the follow-up prompt. `--grid N` forces a coarser grid, but
  thin lines such as ropes turn to mush; look at an outline-heavy area.
- **Never re-snap a published header.** The grid fit has changed since the
  first notes, so the same original now gives another size, and every hotspot
  and loop coordinate is off. Work from the committed `native.png`.

## 4. Animate

Read `references/animate.md`. Write the scene's script as
`examples/<scene>.mjs`, committed with the note so the loop can be regenerated,
and run it on the note folder:

```bash
node .claude/skills/pixel-header/examples/<scene>.mjs \
  content/notes/<note>/native.png content/notes/<note>
```

Then export the still, again after every change to the scene:

```bash
node .claude/skills/pixel-header/scripts/still.mjs content/notes/<note>
```

`still.webp` is the scene's first frame, kept under 35 KB. It is part of the
page's HTML and shows until the scene has loaded, so the header is never empty.
The build fails without it.

Look at the poster and a few zoomed frames yourself (`FRAMES_DIR=<dir>`, which
has to exist, writes them all), then show them to the user.

## 5. Wire it into the note

```yaml
image:
  src: ./scene.webp
  poster: ./poster.png
```

The poster replaces the loop under `prefers-reduced-motion`.

Offer hidden objects with remarks, and read `references/hotspots.md` before
writing them. The remarks are the author's voice: two or three options per
object with a recommendation, the author picks.

## 6. Link preview

Link previews don't use the header but `og.webp` (without one, a logo card):

```bash
node .claude/skills/pixel-header/scripts/og.mjs content/notes/<note>
```

`--x=N` moves the crop (native pixels from the left) when the focal point sits
off-centre. Look at the result.

## 7. Check in the page

Open the note with Playwright at 1280 and at 390 wide and look at screenshots.
Port 3000 may belong to another project: `next dev` allows one server per folder
and prints the address of the one already running. Check:

- the light edge is the only edge, and nothing bright or moving fights it
- the focal point survives the rounded corners and the phone's width
- with the pointer over the scene, each hotspot names the right object and its
  remark fits
- with reduced motion emulated, the poster shows

The user judges the motion itself in their browser. Visual regression tests run
with reduced motion, so they see the poster; ask before running or dispatching
them.
