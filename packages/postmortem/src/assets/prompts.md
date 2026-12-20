# Postmortem: Gemini prompt pack

> Superseded for every piece redrawn in look D: those are painted by Gemini as pixel art, snapped to their grid and placed by `scripts/pixel.mjs` (spec, How the art is made). This pack stays for the painted pieces not yet redrawn.

Every new image the board needs, one prompt each, in the order they are made. Pushback's rules hold (`.claude/skills/pixel-sprite/prompts.md`, "Before you start"): Nano Banana 3, 16:9, one chat per image, fixes as follow-ups in the same chat, the app's errors retried from the redo menu before the prompt is changed.

What is new here: board art is tiny (a cell is 24 stage pixels), so it is asked for as a **smooth painting of big solid shapes on a guide canvas**, and `scripts/cut.mjs` scales each piece down smoothly to `MIN_DENSITY` image pixels per stage pixel (never onto a pixel grid: at this size pixel art loses a whiteboard's legs). The canvas holds one square per piece; `scripts/layout.mjs` knows where each square is, so the cut needs no guessing, and every piece of a sheet shares one scale and one light.

Save each render to `sources/originals/<name>.png` (or `.jpeg` if Gemini returns an opaque one) and say so; the cut, the contact sheet and the review follow.

## 1. Furniture, look D (`sources/pixel/furniture`)

Two pieces a render, one chat each, 16:9. Attach in this order: a guide canvas with two 1008-pixel squares (one board cell at the figures' pixel size: 48 art pixels of 21 render pixels), the mockup D board as the look reference, and Jo's figures (`pm-jo-standing` and `-sitting` at 21 render pixels an art pixel) as the pixel-size reference. The meeting table gets a canvas with one 2 by 1 cell rectangle, the upright one a 9:16 canvas with a 1 by 2 rectangle and the kept wide table as a further reference.

```text
The first attached image is a guide canvas: two grey square outlines on a
transparent background, each square is one floor cell of a game board. The
second image shows the game's look: a pixel-art office board with furniture
and people. The third image shows Jo, a character, at EXACTLY the pixel size
I need. Paint ONE piece of office furniture inside each square, in exactly
the look of the second image and with the same size of square pixels as Jo
in the third image: chunky square pixels, soft darker outlines, flat colour
with one shade, light from the top left, seen from high above and slightly
from the front like a classic top-down RPG, so you see mostly the top and a
little of the front. Each piece is about as wide as its square, sits on the
square's bottom edge and stays inside its square. LEFT square: {piece}.
RIGHT square: {piece}. Remove the grey outlines. Transparent background, no
floor, no cast shadow, no text, no letters, no people.
```

Gemini places the pieces where it likes rather than in the squares, so they are found by their opaque columns, snapped at grid 21 and trimmed to their pixels; a piece one or a few art pixels too big for its box loses the rows or columns most like their neighbour. Reroll on uneven pixels (a pitch far from 21 in `snap.mjs`'s report), a desk with a laptop on it (the laptop is a target), or writing on the whiteboard.

## 2. Floors, look D (`sources/pixel/floors`)

Two floors a render, one chat each, 16:9. Attach a guide canvas with two 1260-pixel squares (60 art pixels of 21), the mockup D board and Jo's figures, as for furniture. The prompt asks for each square filled edge to edge with one calm, low-contrast floor texture, seen straight from above, at Jo's pixel size, that repeats past every edge, with no border, light gradient or objects.

Each square is snapped at grid 21 and the 48 by 48 window kept whose next column and row look most like its first: an even texture (carpet, concrete) then repeats with no seam. Gemini's tile grout and floorboards come at a spacing that does not divide 48, so for the tiled and wooden floors the dark lines are taken out and drawn again: grout every 24 art pixels, boards 8 high with one staggered joint each. Every floor is checked laid out 4 by 4.

## 3. Walls (`floors-sheet`, painted, to be redrawn)

Attach only `sources/canvas-floors.png`. In the same chat as the kept furniture render, so the light and colours carry over, but as a new message with the new canvas.

```text
A second guide canvas for the same game board, with the same view and
the same light from the top left. Paint one square tile into each grey
square, filling the square completely from edge to edge. Afterwards the
grey square lines must be gone.

Squares 1 to 11 are floor tiles, seen from high above. Each one is a
pattern that repeats seamlessly when the tile is laid next to copies of
itself, left, right, up and down: nothing may touch only one edge, no
light spot, no vignette, no shading toward any edge. Large simple
pattern, at most four repeats across a tile. Top row, left to right:
1. carpet, dusty blue, one even colour with no pattern (meeting room)
2. carpet, mid grey, one even colour with no pattern (open space)
3. carpet, warm terracotta, one even colour with no pattern (lounge)
4. ceramic tiles, white with pale grey joints, two by two per square
   (kitchen)
5. stone tiles, sand coloured, two by two per square (reception)
6. wooden planks, dark walnut, running left to right (boss office)
7. wooden planks, light birch, running left to right (design studio)
8. wooden planks, plain mid oak, running left to right (phone booth)
Bottom row, left to right:
9. smooth concrete, light grey (hallway)
10. smooth concrete, dark grey (IT corner)
11. raised floor panels for a server room, dark grey-blue, two by two
    per square, with a small vent grid in each panel

Squares 12 to 15 are pieces of a room's back wall, which the board
draws along the top edge of a floor tile. Each shows a wall face seen
from slightly in front: the wall fills the top third of its square, and
the lower two thirds stay transparent. Same plain light grey wall in
all four, each one a separate piece in its own square, the door and
the window as large as the square allows.
12. plain wall
13. wall with a closed wooden door, the door's top reaching the
    square's top edge
14. wall with a window showing a blue evening sky
15. an entrance: no wall, a dark doormat lying along the square's
    bottom edge, transparent everywhere else

Style: exactly as the furniture sheet: a smooth, clean digital painting
of big solid shapes, NOT pixel art, no visible pixels or grid, no ink
lines, two or three shades per material, no texture noise, no grain, no
blur, no glow. Isolated on a transparent background where a square is
not filled. No people. No text, letters, numbers, logos or signatures.
```

Reroll on: a floor tile with shading toward its edges (it shows as a grid on the board), a wall taller than a third of its square, a floor tile that is not seen from above, square lines left over.

## 4. Target objects, look D (`sources/pixel/objects`)

Three objects a render, one chat each, 16:9. Attach a guide canvas with three 672-pixel squares (32 art pixels of 21), the mockup D board, Jo's figures and three finished furniture pieces (desk, fridge, copier) as the reference for clean flat colour. The prompt asks for one bold object a square, instantly recognisable at small size, on the square's bottom edge: the laptop, the yoghurt, production (a small glowing box, not a rack), the in-tray, the coffee pot, the rolled roadmap, and the main branch, drawn literally as a tree branch with a gold crown tag. Each square is snapped at grid 21 and trimmed to its opaque pixels, at most 32 by 32.
