# Briefing Gemini for designed sprites

A prompt template and a checklist, taken from the prompts that made
Postmortem's second set of art (December 2026), which looks more detailed
and designed than the first. `packages/postmortem/src/assets/prompts.md`
has that game's own prompts, `prompts.md` next to this file Pushback's.

## What made the difference

Strongest first. The order is a judgment: wording, references, pose and
size changed together, no prompt was tested with only one change.

1. **Each character or object is designed in the prompt.** Build, one large
   colour area, a prop, a pose doing something, an expression. "Standing,
   arms at her sides" gives a doll that mirrors itself. Portraits and
   objects improved without getting a single pixel more.
2. **A rendering brief, and a break from the old reference.** "Flat colour
   with one shade, exactly like Jo" gave everyone Jo's stance and finish.
   Now: one key light, three tones per material, violet shadows, and each
   reference says what not to take from it.
3. **More pixels and smaller heads.** 50 to 63 px tall instead of 44, the
   head a third of the figure instead of half: room for arms, legs, clothes.
4. **A target picture of the whole scene first**, then finished sprites as
   references and guide boxes at real size. This makes a set match, it adds
   less detail.

Not the reason: more colours (the new figures have 29 to 45, the old ones 54
to 82), many attempts (most sheets are the first try), the cutting.

## Template

Replace the `{...}` parts and drop the lines that don't apply. For objects:
"recognised at once by one simple shape and one strong colour, with large
quiet areas and few lines", and one concrete idea each (a spoon in the
yoghurt).

```text
Image 1 is a guide canvas with {N} grey boxes, one per {character}: paint each
inside its own box, feet on its bottom edge, filling its height; only hands,
hair and props may reach a little past its sides. {The dark line marks the chin.}
Image 2 shows finished {sprites} of the same set: the new ones must look as if
drawn on the same sheet, with the same proportions, viewing angle, light, line,
level of detail and, above all, EXACTLY the same pixel size.
Image 3 shows {older drawings} of the same characters in the same order: take
only {face, skin, hair} from it, not the stance, and not the clothes where they
differ from the list.

Original characters of our own {game}. Everyone must be recognisable as a solid
black shape and by one large area of colour:
1) {name}, {build and height word}: {hair/headwear}, {main garment in ONE strong
colour}, {other clothes}. {What they are doing: two arms doing different things,
a prop, weight on one leg}, {expression}.
2) ...

Proportions: {head share}, real arms and legs with knees; the differences in
height and width between the characters are deliberate. Arms and props stand
clear of the body, with gaps of background. Eyes: white and dark pupil, readable
at small size.
Camera, the same for every piece: {camera}.
Style, exactly as in image 2: production sprites for a polished modern game with
a 16-bit look, by a senior pixel artist. One warm key light from the top left,
three tones per material (light, base, shadow), the shadow one clean connected
shape shifted towards blue-violet. No rim light, no glow. Outline one pixel wide,
in a dark tone of the colour beside it.
Pixels: every pixel is a square of exactly {P} by {P} image pixels, a figure is
about {H} pixels tall, no finer; all on one grid; flat clusters with hard edges,
no gradients, no dithering, no half pixels. Isolated on a transparent background
with clear gaps between the pieces: no floor, no wall, no cast shadow, no text,
no letters, no logos. Remove the grey guide boxes.
```

## Before and after

The words that were sent, cut to one piece each. The old prompt is on the
left of each pair in the picture, the new one on the right.

![Bo and the server box, old and new](references/before-after.png)

### A character: Bo

Beanie, beard, grey top and jeans in both. The first is a list of clothes,
the second somebody doing something.

Before, with Jo's finished figure attached:

```text
The attached image shows Jo, a game character, [...] in exactly the pixel-art
style and pixel size I need: chunky square pixels, soft darker outlines, flat
colour with one shade, big head, seen from high above and slightly from the
front. Make a NEW image [...] in exactly that style and EXACTLY that pixel size
and figure height, of a different character, Bo, a developer in his fifties:
light skin, a short grey beard, a rust-orange knitted beanie, a grey hoodie,
blue jeans, dark brown boots. [...] Bo standing, arms at his sides [...] Same
head and body proportions as Jo.
```

After, as one of seven on a sheet, with the template's paragraphs around it:

```text
3) Bo, very wide and round like a bear: a rust-red knitted beanie with a
pompom, grey beard, a thick light grey jumper, blue jeans. A round biscuit in
each hand, held up at chest height, happy.
```

### An object: "production", the server box

Before:

```text
Each object is bold, simple and instantly recognisable at small size [...]
RIGHT: 'production': a small glowing server box, a dark compact cube with a
bright green glowing front panel and a few status lights, clearly glowing, NOT
a tall rack.
```

After. It says which few parts to draw, how many and how large, where the old
one asks for "recognisable" and leaves the idea to Gemini:

```text
These are clues the player looks for on a small board: each must be recognised
at once by one simple shape and one strong colour, with large quiet areas and
few lines, as calm as the red inbox. [...] 3) a small server box that is
"production": a dark navy box with three large green lamps and a big red round
button on top.
```

## Checklist

1. Write the design table first, one row per character: shape, colour, prop,
   pose. No two share both shape and colour.
2. Test the style on two characters and one object, one change per variant,
   and have it approved before the rest is painted.
3. Paint one target picture of the whole scene over a plain block-out, which
   keeps the layout.
4. Draw the guide canvas at the sprites' real size.
5. A new chat per sheet, at most about eight pieces, transparent background,
   16:9.
6. Attach the guide, finished sprites (pixel size and finish) and the
   identity reference. Give each a role and say what not to take from it.
7. Cut on the grid found in the render and never resample. Merge near-equal
   colours.
8. Judge at game size, as black shapes and in a colour-blind simulation.
9. Commit every prompt as it was sent. The first set's figure prompts were
   not, and had to be dug out of a session log.

## What does not work

- **Pixel numbers alone.** Asked for 21 px blocks, Gemini painted 17. Keep
  the number, but let the references and guide boxes set the size. If a piece
  still comes out too fine or too coarse, put two finished sprites on the
  guide canvas itself, left and right of the empty box, and ask to keep them.
- **"Make it smaller" as a follow-up.** It comes back duller and no smaller.
  Render afresh with the finer painting as a design reference.
- **Rim light on anything animated.** It flickers between frames.
- **No finished sprite attached.** Skin and hair colours drift.
- **A vague busy prop.** Kim behind "a stack of paper" looked bandaged until
  the sheets were described by number, size and colour.
- **Very small heads.** 14 px marks came out about 20 px and had to be
  shrunk and touched up afterwards.

## Pushback

Untested. Its figures are already taller (78 to 82 px) and act in six poses,
so more pixels are not the lever. Likely causes of the plainer finish are the
style paragraph in `prompts.md` ("320x200", "Big simple shapes") and that
every sheet copies Sam's first one.

Test it on Jo before redrawing the cast. Keep the character text, the poses
and a guide canvas of six 80 px boxes the same, render each variant twice and
compare them at game size next to a scene:

| Variant | Style paragraph | Sam's sheet as style reference |
| ------- | --------------- | ------------------------------ |
| A       | old             | yes                            |
| B       | new             | yes                            |
| C       | old             | no, identity reference only    |
| D       | new             | no, identity reference only    |

Keep the height, the 72 by 112 cell, the order of the poses and the side view
(no top-down camera line): the scenes and animations are built on them. The
duellist on the right is mirrored in code, so a light from the top left comes
from the top right there; accept that or ask for a more frontal light.
