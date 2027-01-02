# The Gemini prompt

Write the scene in plain, concrete sentences: what is where, from which side
the light comes. Name each living detail and where it sits. Avoid words that
pull towards polished modern art: "cinematic", "detailed", "intricate", "4K",
"high quality".

The user attaches one image to the same message:
`.claude/skills/pixel-header/references/ferry.png` (the ferry header's
`native.png` at 10x, no figure in it). For a dusk river scene, which it could
pull too close to itself, take `where-the-map-ends.png` next to it instead.

Tested in January 2027 with one scene, a greenhouse at dawn, in Nano Banana 3:
either image alone gave the series' look (two renders each, all 319 pixels wide,
no people, neither's content copied). Ferry and the roastery header together
gave harsher dark outlines and stronger colours (one render), so attach one,
not two.

## Template

```text
Create a new pixel-art scene in exactly the same visual style as the attached
reference: the same pixel size, the same chunky low-resolution look, the same
simple shapes and shading, equally muted colours. Take only the style from it.
Do not copy its content, figures, layout, time of day or colour scheme.

Style: a 16-bit pixel-art image from the 1990s, like a screenshot from a SNES,
Mega Drive or Amiga point-and-click adventure game, as it looked on screen at
320x200. Not modern high-resolution pixel art. The whole image is only about
320 pixels wide, so every pixel is big and clearly visible. Big, simple shapes;
detail suggested with a few pixels, not drawn out. Three or four shades per
material, dark outlines only where needed, a limited palette of about 32
colours, ordered dithering in skies and shadows. No people.

Scene: <setting, time of day, weather; the one focal point; signs of life
without people>.

Composition: 16:9 frame that will be cropped to a 5:2 strip, so everything
important sits in the middle 70 percent of the height. The top 15 percent is
plain <sky, ceiling>, the bottom 15 percent is plain <ground, floor>, nothing
important there. Dark foreground shapes frame the left and right edges (<e.g.
tree trunks, shelves, a window frame>), the middle ground holds the focal
point, the background fades into hazy layers.

Light and colour: <main light source and direction>, <warm/cool palette,
e.g. amber firelight against blue shadow>, deep shadows.

Small details: <living detail 1 and where it sits, against what background>,
<living detail 2>, <living detail 3>. Keep them small and set against plain,
dark areas.

No text, letters, numbers, signs with writing, UI, window chrome, borders,
frames, rounded corners, light rim around the picture or signatures.
```

## Settings in Gemini

- 16:9, its widest option. The header is cropped to 5:2 from it, which is why
  the top and bottom 15 percent are expendable.
- The visible watermark off, if the account allows it. Otherwise paint it out
  in the clean plate.
- One image per chat and one at a time: several in parallel fail with a "tool
  call limit" or a plain error. Check the model picker before sending, it
  sometimes falls back to a lighter model that fails the same way.
- Nano Banana 3 (December 2026) matches the series with this prompt: a
  2720x1530 JPEG on a clean 8.5px grid, 319 pixels wide.

## Follow-ups in the same chat

- Too fine: "Redraw this at half the resolution: pixels twice as big, fewer
  details, simpler shapes, like the attached reference."
- A clean plate, when the render already contains a detail that should move:
  "Keep this image exactly the same, pixel for pixel, but remove the steam
  above the mug." Gemini edits can shift other pixels, so compare before using
  it.
