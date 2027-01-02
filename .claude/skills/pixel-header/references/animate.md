# The loop

`scripts/loop.mjs` loads `native.png`, has the pixel and colour helpers and
exports the loop. Each scene has its own script in `examples/`; copy the
closest one and replace the regions and effects:

| Example          | Shows                                                               |
| ---------------- | ------------------------------------------------------------------- |
| `roastery.mjs`   | Steam, a burner, dust in a light cone. The simplest to start from   |
| `ferry.mjs`      | Water streaks, lit windows and a reflection, fireflies              |
| `jungle.mjs`     | A glinting river, chimney smoke, fireflies, blinking eyes           |
| `tablet.mjs`     | Wind: streaks, swaying clouds, sand, a small creature               |
| `signpost.mjs`   | A lantern and the light it casts, stars, fog bands (the 404 page)   |
| `model-room.mjs` | A floating object as its own layer, lanterns, steam, a status light |

Every loop has:

- a **clean plate** first (static steam painted out, watermark patched)
- **drawn elements** per frame from a fixed small palette, thinned with an
  ordered pattern instead of transparency (the steam)
- **glow and flicker** by moving existing pixels towards a darker or warmer
  tone, on seeded hashes so every render is identical
- 96 frames at 125 ms (8 fps, 12 s); every motion completes a whole number of
  cycles within the loop so it has no seam

To find coordinates, draw a grid over the scene, a line every 20 native pixels:

```bash
node .claude/skills/pixel-header/scripts/boxes.mjs <native.png> <out.png>
```

## A moving object

When something moves (the floating hologram in the example, a bobbing buoy):

- move the **whole object as one rigid layer**: grow the mask from its bright
  pixels into the dimmer connected ones (outlines, grid lines, shading, feet in
  front of other objects), close 1-2 px gaps down each column, and take the
  light it casts on the wall right next to it along. Anything left behind
  tears the object apart or hangs off it
- fill the clean plate under the layer from the nearest pixel outside it in
  the same column; only the rim is ever uncovered
- move it in **fractions of an art pixel** by returning the layer from
  `layersAt` with its `lift` (in art pixels, rounded to export pixels). About
  one art pixel of travel on a half-linear, half-cosine curve reads as a
  continuous glide; whole art pixels read as steps
- loose parts **trail by one or two frames**; drifting bits stay whole, rise
  1 px per step and fade through one fixed dim tone, not by scaling colours
- check the per-frame changed-pixel counts (set `FRAMES_DIR` to get the
  frames): only the planned steps should show

## Export

`writeLoop` writes `scene.webp` (lossless, looping, around 70 to 300 KB) and
`poster.png` (frame 0). `scaleFor` picks the scale: the smallest whole number
that covers the width shown on a 2x screen, 1440px for a note header. A scene
shown wider passes `shownWidth` (the 404 page's is up to 1120px).

Keep it nearest-neighbour and large, so the browser only ever scales down:
scaling up smoothly blurs the edges, and `pixelated` rounds art pixels to
uneven widths and makes moving parts shimmer. Lossless WebP compresses the
repeated blocks, so the larger export costs little.
