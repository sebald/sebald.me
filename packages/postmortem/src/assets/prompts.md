# Postmortem: Gemini prompt pack

> Superseded for every piece redrawn in look D: those are painted by Gemini as pixel art, snapped to their grid and placed by `scripts/pixel.mjs` (spec, How the art is made). This pack stays for the painted pieces not yet redrawn.

Every new image the board needs, one prompt each, in the order they are made. Pushback's rules hold (`.claude/skills/pixel-sprite/prompts.md`, "Before you start"): Nano Banana 3, 16:9, one chat per image, fixes as follow-ups in the same chat, the app's errors retried from the redo menu before the prompt is changed.

What is new here: board art is tiny (a cell is 24 stage pixels), so it is asked for as a **smooth painting of big solid shapes on a guide canvas**, and `scripts/cut.mjs` scales each piece down smoothly to `MIN_DENSITY` image pixels per stage pixel (never onto a pixel grid: at this size pixel art loses a whiteboard's legs). The canvas holds one square per piece; `scripts/layout.mjs` knows where each square is, so the cut needs no guessing, and every piece of a sheet shares one scale and one light.

Save each render to `sources/originals/<name>.png` (or `.jpeg` if Gemini returns an opaque one) and say so; the cut, the contact sheet and the review follow.

## 1. Furniture (`furniture-sheet`)

Attach only `sources/canvas-furniture.png`. No style reference: a reference pulls its own grid and layout with it.

```text
The attached image is a guide canvas: a row of grey squares on a
transparent background. Paint one piece of office furniture into each
square, so that the piece sits in the square the way it would stand on
one floor tile of a game board. Afterwards the grey square lines must be
gone: nothing of them may remain.

The view, the same for every piece: seen from high above and slightly
from the front, like the interiors of a 16-bit top-down role-playing
game. You see each piece's top surface and a little of its front face.
Every piece fills its square's width with a small margin; tall pieces
(fridge, server rack, whiteboard, water cooler, copier) show more of
their front and reach the top of their square, but never leave it.
Light from the top left for every piece, the same light everywhere.

Top row, left to right:
1. a plain office desk with a closed laptop on it
2. an office chair on wheels, its seat facing us
3. a plain wooden chair, its seat facing us
4. a small two-seat sofa in muted teal fabric
5. a beanbag in mustard yellow
6. a leafy potted plant in a terracotta pot
7. a grey metal filing cabinet with three drawers
8. a desktop printer on a low stand
Bottom row, left to right:
9. a big office copier
10. a tall white fridge
11. a coffee machine on a small counter
12. a water cooler with a blue bottle on top
13. a whiteboard on a stand, blank, with a marker tray
14. a black server rack with small green lights
15. in the wide last box spanning two squares: one meeting table,
    twice as long as it is deep, plain wood, nothing on it

Style: NOT pixel art. A smooth, clean digital painting with no visible
pixels, no pixel grid and no dithering. Every piece is painted as big
solid filled shapes with crisp edges, never as line drawing: no ink
lines, no thin strokes. Two or three clear shades per material,
cel-style shading, strong contrast between top and front, no texture
noise, no grain, no soft blur, no glow. No detail smaller than a
twelfth of a square: leave small things out rather than paint them
small. Muted office colours: grey-blue metal, warm light wood, off-white
plastic, a few accents. Isolated on a transparent background, no floor,
no shadow, no frame. No people. No text, letters, numbers, logos, signs
with writing, UI, borders or signatures.
```

The first render came out too flat, mostly fronts. The one kept (`furniture-sheet-steep`) came from this follow-up in the same chat, and it sets the angle every figure copies:

```text
Same sheet again, but seen much steeper from above: mostly the top
surface of every piece, with only a thin strip of its front face below.
```

Reroll on: a piece outside its square or across a square line, two pieces swapped, any square line left over, writing on the whiteboard or the copier, a different angle for some pieces (one seen flat from the front, one from straight above).

## 2. Floors and walls (`floors-sheet`)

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

## 3. Board figures (`figures-1` to `figures-4`)

Four people a render (the last one two), one chat each. Attach in this order: `sources/canvas-figures.png` (or `canvas-figures-pair.png` for the last one), the angle reference (the chair, office chair, sofa and desk cut from `furniture-sheet-steep`), the first kept figure render as the style reference (from the second render on), then each person's Pushback sheet from `packages/pushback/src/assets/sources`, in column order. The Intern, IT, the Agile Coach and Leni have no sheet; the prompt describes them.

```text
The first attached image is a guide canvas: two rows of 4 tall grey
boxes on a transparent background. Paint one small full-body character
into each box, for a top-down office puzzle game. Afterwards the grey
box lines must be gone: nothing of them may remain.

The second attached image shows furniture from the same game. Paint
every character in exactly that view and light: seen steeply from high
above and slightly from the front, so you see much of the top of the
head and shoulders and the body shortened by the view, light from the
top left.

The third attached image shows four characters already painted for this
game. Match them exactly: the same style, scale, proportions, outline,
shading and view.

The remaining attached images are model sheets in a pixel-art style,
one per character, in the order listed below. Use them ONLY for each
character's looks: face, hair, skin, clothes and colours. Do NOT copy
their pixel style or their front-on view.

Columns, left to right, one character each:
1. … (model sheet, or a description)

Top row: each character standing, relaxed, facing us, feet at the
bottom of the box.
Bottom row: the same character clearly seated on an invisible chair
seat, seen from above and in front, thighs pointing towards us and
shortened by the view, feet on the floor, each in a pose of their own
(below). Paint no chair or anything under them.

Style: NOT pixel art. A smooth, clean digital painting of big solid
shapes, exactly like the third image: no visible pixels or grid, a soft
dark outline, two or three shades per material, no texture noise, no
grain, no blur, no glow. Isolated on a transparent background. No text,
letters, numbers, logos or signatures.
```

Each person sits their own way, so the board doesn't show 14 copies of one pose. When a render came back with identical sitting poses, this follow-up in the same chat fixed it:

```text
Keep the top row exactly as it is, and keep every character's looks,
scale and view. Redo only the bottom row so the four sit differently,
each in a pose of their own, all still clearly seated on an invisible
chair seat, facing us, thighs pointing towards us and shortened by the
view, feet at the bottom of the box, no chair painted:
1. Jo: leaning back relaxed, arms crossed, one ankle on the other knee.
2. Piet: upright and a little stiff, hands folded on his belly.
…
```

The poses used: Jo leaning back with her arms crossed, Piet with his hands folded, Nadia with her legs crossed and a laptop on her lap, Sam slouched in his headphones, Lena with a labelled lunch box, Bo eating crisps, Ines with one leg tucked under and a tablet, Theo with his chin on his hand, Kim under a stack of papers, the Boss leaning back with his hands behind his head, the Intern on the edge of the seat with a coffee, IT typing on a laptop on his knees, the Agile Coach holding up a sticky note. Leni lies asleep.

Gemini spaces the figures evenly across the render rather than inside the boxes, so `scripts/cut.mjs` finds each figure by its opaque pixels and stands it on the bottom of its cell, every figure of a render at one scale.

Reroll on: a different view from the furniture, a figure cut off at the box edge, a character who doesn't look like their sheet, a chair painted under a sitting figure.

## 4. Upright meeting table (`meeting-table-upright`)

For a meeting table that stands along a column. Attach a guide canvas with one tall box, twice as tall as wide (2720 × 1530, box 696 × 1396 centred), and the cut-out `furniture/meetingTable` from `furniture-sheet-steep` as the second image.

```text
The first attached image is a guide canvas: one tall grey box, twice as
tall as it is wide, on a transparent background. The second image is a
meeting table from the same game, seen lying across. Paint the same
meeting table again into the tall box, but turned a quarter turn so that
its long side runs from the top of the box to the bottom: the same plain
warm light wood, the same colours, outline weight and cel-style shading,
the same light from the top left. The view stays the same as the second
image: seen from high above and slightly from the front, like the
interiors of a 16-bit top-down role-playing game, so you see mostly the
table's long top surface, only a thin strip of its short front edge at
the bottom, and its legs at the four corners (the two front legs below
the front edge). The table fills the box's width with a small margin and
nearly its full height, but never leaves it. Nothing on the table.
Afterwards the grey box line must be gone: nothing of it may remain.

Style: NOT pixel art. A smooth, clean digital painting with no visible
pixels, no pixel grid and no dithering, big solid filled shapes with
crisp edges, two or three clear shades per material, no texture noise,
no grain, no blur, no glow. Isolated on a transparent background, no
floor, no shadow, no frame. No people. No text, letters, numbers, logos
or signatures.
```

The cut finds the table by its opaque pixels, like a figure, so it need not keep to the box.

## 5. Portraits (`portraits-1`, `portraits-2`)

Attach the guide canvas (`node scripts/canvas.mjs portraits-1|portraits-2 <out.png>`) and a reference sheet laid out the same way: each character's painted standing figure from the atlas, upscaled, in the square their portrait goes in. For `portraits-2` also attach Pushback's ghost sheet, for the ghost's looks only.

```text
The first attached image is a guide canvas: two rows of grey squares on
a transparent background. Paint one character portrait into each square:
head and shoulders, cut off at the chest by the square's bottom edge,
the face big and filling most of the square, for the dialogue portraits
of an office puzzle game. Afterwards the grey square lines must be gone:
nothing of them may remain.

The second attached image shows the same characters as small full-body
figures already painted for this game, in the same places as the
squares. Each portrait is that character, close up: the same face,
skin, hair, glasses, clothes and colours, so a player recognises them
at once. Same painted style too.

[portraits-2 only:] The third attached image shows the ghost (square 7)
in an old pixel-art style: use it ONLY for the ghost's looks, never for
its pixel style. The ghost has no full-body figure in the second image.

View: at eye level, facing us, turned very slightly to one side, a
friendly neutral expression with their own character. Every portrait at
the same scale: the top of the head just inside the top of the square,
shoulders as wide as the square, chest cut off by the square's bottom
edge. Light from the top left.

Squares, top row left to right, then bottom row:
[one line per character: name, role, then looks]

Style: NOT pixel art. A smooth, clean digital painting of big solid
shapes, like the second image: no visible pixels or grid, a soft dark
outline, two or three shades per material, clear readable features
(eyes, eyebrows, mouth) because each portrait is shown very small, no
texture noise, no grain, no blur, no glow. Isolated on a transparent
background, no backdrop, no frame. No text, letters, numbers, logos or
signatures.
```

The looks per character:

- `portraits-1`: Jo (dark brown skin, short dark curly hair with a clip, teal-and-white striped top, orange lanyard), Piet (balding, grey moustache, glasses, mustard vest, checked shirt, tie, lanyard), Nadia (silver-grey bob with a fringe, dark green blazer, cream top), Sam (black short hair, blue hoodie, headphones round the neck), Lena (freckles, red high ponytail, olive jacket, black T-shirt, headphones), Bo (grey messy hair, full grey beard, brown cardigan, flannel shirt), Ines (black top bun, round glasses, gold earrings, black turtleneck), Theo (short black flat-top, glasses, camel jacket, white T-shirt).
- `portraits-2`: Kim (short bleached-blonde hair, small earrings, black turtleneck), the Boss (heavy-set, short grey hair, pink round face, grey suit, black tie), the Intern (black hair, eager smile, oversized navy blazer, lanyard), IT (short beard, tired eyes, grey hoodie, bag strap), the Agile Coach (curly hair in a bun, round glasses, mustard cardigan, striped shirt, a sticky note), Leni (fawn pug, black face, red collar), the ghost (pale glowing cyan, bald, sly half-smile, collared shirt and lanyard, see-through at the edges).

The cut finds each portrait by its opaque pixels, like a figure, and sets it on its square's bottom edge.
