# Postmortem: Gemini prompts

The prompts behind the board's sprites, for painting a piece again or adding one. How a sprite gets from here to the board is in the spec (How the art is made); floors and walls have no prompt, `scripts/tiles.mjs` draws them.

1. Draw the guide canvas with `scripts/guide.mjs`: one box per piece at its real size.
2. In a new chat with "Create image", attach the guide canvas and, as the last image, finished sprites of the same kind side by side, each art pixel as large as on the guide. Then the prompt.
3. Copy the result (the menu's Copy keeps the full size and the transparency) into `sources/originals/`, which is not committed.
4. Cut it with `scripts/cut.mjs`, and take a piece that is a few pixels too big to its box with `scripts/fit.mjs`. Put the sprites into `sources/pixel/<folder>` and run `scripts/pixel.mjs`.

What goes wrong, and what helps:

- **A piece comes out too fine or too coarse.** Gemini follows finished sprites on the same canvas, not a number in the prompt. Put two finished sprites on the guide canvas itself, left and right of the empty box, and ask to keep them as they are (Kim's target pose, below).
- **A single correction in the same chat** keeps the look but loses the pixel size. Use its result as the design reference for a new render.
- **A change of colour** is made on the finished sprite in code, not by painting it again: the pose stays the same to the pixel.

## Furniture

```text
Image 1 is a guide canvas with 8 pieces of office furniture as plain boxes: the light upper part of a box is the piece's top face seen from above, the dark lower part is its front, a middle grey part is what rises behind or on top of it. Paint each piece into its box at exactly that size, standing on the box's bottom edge. Image 2 is a picture of our finished game board: match its viewing angle, light, line and colours.

Top row, left to right: 1) a plain wooden dining chair seen from the front, slim legs, slatted back; 2) a blue office swivel chair seen from the front, small armrests, five-star base with castors; 3) a teal two-seat sofa, low back; 4) a soft plum-coloured beanbag with a sat-in hollow.
Bottom row, left to right: 1) a honey-coloured wooden desk, monitor with a dark screen at the back, keyboard in front of it, cream mug, a drawer block on the right; 2) a grey-green steel filing cabinet with three drawers; 3) a compact light grey office printer standing on a low cabinet, paper in the tray; 4) a leafy green plant in a terracotta pot.

The sizes are right on purpose: chairs are small, tables are low. Do not enlarge or widen anything.
Camera, the same for every piece: orthographic, from high above and slightly from the front, exactly as in the board picture. No vanishing point, vertical edges stay vertical, everything faces straight to the front.
Style, exactly as in the board picture: production sprites for a polished modern game with a 16-bit look, by a senior pixel artist. One warm key light from the top left, three tones per material (light, base, shadow), the shadow one clean connected shape shifted towards blue-violet. No rim light, no glow. Outline one pixel wide, in a dark tone of the colour beside it.
Pixels: every pixel is a square of exactly 13 by 13 image pixels, all on one grid; flat clusters with hard edges, no gradients, no dithering, no half pixels. Isolated on a transparent background with clear gaps between the pieces: no floor, no wall, no cast shadow on the ground, no text, no letters, no logos. Remove the grey guide boxes.
```

## Sitting figures

```text
Image 1 is a guide canvas with five grey boxes, one per character: paint each figure SITTING, inside its own box, feet on its bottom edge, hair at its top edge. The upper dark line marks the chin, the lower dark line the height of the seat. Image 2 shows the same five characters standing, finished: keep face, hair, clothes, colours and props exactly. Image 3 shows other characters of the set sitting, finished: match the way they sit, the proportions and, above all, EXACTLY the same pixel size.
Do not draw any chair or seat: only the person, as if the chair were removed. Thighs come towards us, knees bent, both feet at the bottom edge. Every pose is different and fits the person:
Top row: 1) Nadia, sits very straight, one leg crossed over the other, clipboard on her knee, pointing at it. 2) Lena, leans back, arms crossed, one ankle resting on the other knee, sceptical. 3) Theo, tall and thin, long wine-red coat hanging down at both sides, elbows on his knees, chin on his folded hands.
Bottom row: 1) Kim, sits upright with the long blue paper roll standing between the knees, both hands on it. 2) the Agile Coach, leans forward, one arm raised with the pink sticky note, the other hand on his knee, big smile.
Camera: orthographic, from high above and slightly from the front, facing the front, no vanishing point.
Style, exactly as in the finished sprites: production sprites for a polished modern game with a 16-bit look, by a senior pixel artist. One warm key light from the top left, three tones per material (light, base, shadow), the shadow one clean connected shape shifted towards blue-violet. No rim light, no glow. Outline one pixel wide, in a dark tone of the colour beside it.
Pixels: every pixel is a square of exactly 10.6 by 10.6 image pixels, a figure is about 54 pixels tall, no finer; all on one grid; flat clusters with hard edges, no gradients, no dithering, no half pixels. Isolated on a transparent background with clear gaps between the pieces: no floor, no wall, no cast shadow, no text, no letters, no logos. Remove the grey guide boxes.
```

## Target poses

```text
Image 1 is a guide canvas with four grey boxes, one per character: paint each figure SITTING, inside its own box, feet on its bottom edge. The dark line marks the height of the seat. Image 2 shows finished figures of the same characters: keep face, hair, clothes and colours exactly, and match proportions, line and, above all, EXACTLY the same pixel size.
Do not draw any chair or desk: only the person and the things named here. These four are harmless office mishaps, never hurt or ill:
Top row: 1) the Boss, bald, charcoal suit, red tie: dozing, sitting, head sunk on the chest, eyes closed, arms folded on the belly, legs stretched. 2) Kim, black bun with pencil, white dungarees: snowed under, sitting behind a tall crooked stack of white paper on the knees, only eyes, bun and hands visible above and beside it.
Bottom row: 1) the Agile Coach, brown beard, orange body warmer: slumped forward in the seat, fast asleep, covered in pink, green and blue sticky notes, one on the forehead. 2) Piet, blond mop, lime jumper: sunk deep in the seat, legs apart, phone held very close to the face with both hands, the face lit pale blue by it.
Camera: orthographic, from high above and slightly from the front, facing the front, no vanishing point.
Style, exactly as in the finished sprites: production sprites for a polished modern game with a 16-bit look, by a senior pixel artist. One warm key light from the top left, three tones per material (light, base, shadow), the shadow one clean connected shape shifted towards blue-violet. No rim light, no glow. Outline one pixel wide, in a dark tone of the colour beside it.
Pixels: every pixel is a square of exactly 10.6 by 10.6 image pixels, a figure is about 54 pixels tall, no finer; all on one grid; flat clusters with hard edges, no gradients, no dithering, no half pixels. Isolated on a transparent background with clear gaps between the pieces: no floor, no wall, no cast shadow, no text, no letters, no logos. Remove the grey guide boxes.
```

## One piece between two finished ones

```text
Image 1 shows two finished pixel art sprites, Kim on the left and the Boss on the right, with an empty grey box between them. Keep both finished sprites exactly as they are and paint one new sprite into the grey box, filling its full height and width: Kim behind a stack of paper, the design from image 2. The new sprite must use exactly the same pixel size as its two neighbours: every pixel a square of 22 by 22 image pixels, so the whole figure is only 56 pixels tall and 38 pixels wide. Image 2 is painted too finely, so simplify it: the head is as large as the head of Kim on the left, the stack has only 7 or 8 thick sheets and folders, each 3 pixels high, with corners sticking out left and right at different lengths, one folder blue, one coral red. Forehead, worried eyes, black bun and pencil look over the top; one hand holds the stack on each side; below it two short white trouser legs and white shoes. No loose sheet flying off. Hard edges, one grid, no gradients, no chair, no shadow, no text. Remove the grey box, transparent background.
```

## Portraits

```text
Image 1 is a guide canvas with six grey squares: paint one PORTRAIT into each, exactly filling it: head and shoulders, seen from the front at eye level, the head filling about three quarters of the height, shoulders cut off straight by the bottom edge of the square. Image 2 shows the same six characters as finished small figures (the last one, the ghost, as an older portrait), in the same order: the portraits are the same characters. Keep face, skin, hair, clothes and colours, so a player matches portrait and figure at a glance. Image 3 shows seven finished portraits of the same set: match their framing, head size, light, line, level of detail and, above all, EXACTLY their pixel size.
Top row: 1) Theo, tall flat-top hair, long thin face, cream scarf, wine-red coat, hand on his chin, thinking. 2) Kim, black hair in a high bun with a pencil through it, white dungarees over a black T-shirt, the end of a blue paper roll at one shoulder, bright and quick. 3) the Boss, bald head with grey hair at the sides, charcoal suit, white shirt, red tie, tired and stern.
Bottom row: 1) the Intern, messy light brown hair, cream shirt, straps and top of a big olive backpack behind the shoulders, worried. 2) the Agile Coach, short brown hair and beard, orange body warmer over a white shirt, a pink sticky note held up beside the head, big smile. 3) a friendly little office ghost: pale blue-white, round head, two dark oval eyes, small smile, no legs, the body ending in a wisp at the bottom edge. No glow around it.
Each head has its own outline: hair, headset, beanie and glasses are large and clear.
Style, exactly as in the finished sprites: production sprites for a polished modern game with a 16-bit look, by a senior pixel artist. One warm key light from the top left, three tones per material (light, base, shadow), the shadow one clean connected shape shifted towards blue-violet. No rim light, no glow. Outline one pixel wide, in a dark tone of the colour beside it.
Pixels: every pixel is a square of exactly 13 by 13 image pixels, so a portrait is 48 by 48 pixels, no finer; all on one grid; flat clusters with hard edges, no gradients, no dithering, no half pixels. Isolated on a transparent background with clear gaps between the pieces: no floor, no wall, no cast shadow, no text, no letters, no logos. Remove the grey guide boxes.
```

## Target objects

```text
Image 1 is a guide canvas with six boxes: the light part is the object's top seen from above, the dark part its front. Paint one object into each box at that size, standing on its bottom edge. Image 2 shows finished sprites of the same game (the red inbox tray on the left is one of this very set): match their viewing angle, light, line, colours and, above all, EXACTLY the same pixel size.
These are clues the player looks for on a small board: each must be recognised at once by one simple shape and one strong colour, with large quiet areas and few lines, as calm as the red inbox. Each is only about 28 pixels wide and 28 pixels high.
Top row: 1) a yoghurt pot: white cup with a wide pink band, foil lid peeled half open, a small spoon sticking out. 2) an open laptop: silver, dark screen with one light blue shape on it. 3) a small server box that is "production": a dark navy box with three large green lamps and a big red round button on top.
Bottom row: 1) a glass coffee pot with a black handle, half full of dark coffee. 2) a roadmap: a large paper unrolled on a slant, both ends curled, one thick winding blue path with three coloured flags, no writing. 3) a "main branch": a sturdy brown tree branch in a small turquoise pot, forking into two twigs with a few green leaves and one round violet knot at the fork.
No yellow as a main colour.
Camera: orthographic, from high above and slightly from the front, no vanishing point, vertical edges stay vertical.
Style, exactly as in the finished sprites: production sprites for a polished modern game with a 16-bit look, by a senior pixel artist. One warm key light from the top left, three tones per material (light, base, shadow), the shadow one clean connected shape shifted towards blue-violet. No rim light, no glow. Outline one pixel wide, in a dark tone of the colour beside it.
Pixels: every pixel is a square of exactly 14 by 14 image pixels, all on one grid; flat clusters with hard edges, no gradients, no dithering, no half pixels. Isolated on a transparent background with clear gaps between the pieces: no floor, no wall, no cast shadow, no text, no letters, no logos. Remove the grey guide boxes.
```

## Person marks

```text
Image 1 is a guide canvas with twelve grey squares, four per row: paint one tiny HEAD into each, filling the square from edge to edge. Image 2 shows the same twelve characters, in the same order, as finished figures: only hair, face and what is worn on the head, no body, no neck.
These are map markers, extremely small pixel art: each head is only 14 pixels wide and 14 pixels high, every pixel a square of exactly 28 by 28 image pixels. Do not draw anything finer. Think of a 16 by 16 icon by a master of tiny sprites: big flat shapes, 5 to 7 colours per head, hair or headgear as one clear shape that touches the edges, eyes just one dark pixel each (glasses: two dark rings), mouth at most two pixels.
Row 1: Jo, huge round dark curls, brown skin. Piet, blond mop down to the eyes. Nadia, silver-grey bob, black headset band over the top and ear cup. Sam, short dark hair, brown skin, big black headphones at both sides.
Row 2: Lena, red hair with a ponytail sticking out to the left. Bo, rust-red beanie with pompom, grey beard. Ines, long dark straight hair at both sides, big round glasses. Theo, tall dark flat-top taking the upper third, brown skin, cream scarf at the chin.
Row 3: Kim, black hair with a round bun on top, a pencil through it. The Boss, bald, grey hair only at the sides. The Intern, messy light brown hair, worried brows. The Agile Coach, short brown hair, full brown beard, white smile.
One warm light from the top left, one darker outline pixel around each head in a dark tone of its colour. All pixels on one grid, hard edges, no gradients, no dithering, no half pixels. Isolated on a transparent background: no tile, no shadow, no text. Remove the grey guide squares.
```

The marks come out about 20 pixels a side and are taken to 14 with `scripts/fit.mjs`. The objects’ marks are the objects themselves, scaled down and sharpened.

## A small sprite

Leni is half as tall as a person. Asked for on her own, she came out far too fine; with one finished small pug and Nadia on the guide canvas, the size was right.

```text
Image 1 shows two finished pixel art sprites, the woman Nadia and the small pug Leni jumping, and two empty grey boxes. Keep both finished sprites exactly as they are, in place. Paint the SAME small pug into each grey box, in EXACTLY the same coarse pixel size as the finished jumping pug: every pixel a square of 20 by 20 image pixels. Copy her way of drawing: head only 15 pixels wide, each eye a dark patch with ONE white pixel, a simple dark muzzle, ears of a few pixels, red collar with one gold pixel, no fine wrinkles. Image 2 shows the design of the sitting pose, but it is painted much too finely: use only its idea.
Left box, only 22 pixels wide and 28 pixels high: Leni sitting upright, facing us, head tilted to one side, ears hanging, curled tail at the side.
Right box, only 30 pixels wide and 18 pixels high: Leni lying flat on her belly, facing us, chin on her front paws, eyes looking up, ears hanging, curled tail behind.
If a detail does not fit into these few pixels, leave it out. Do not make the pixels smaller.
Style exactly as in the finished pug: warm key light from the top left, dark brown outline one pixel wide, flat clusters with hard edges, one pixel grid for the whole picture, no gradients, no dithering, no floor, no ground shadow, no text. Remove the grey boxes, transparent background.
```

## The landing pictures

One render per person: the finished standing and sitting sprites, each with an empty box on its right, 7 art pixels lower than the pose. The cut sprite is snapped to the pose's palette, so no colour flickers between the two. Leni's have no prompt: they are edited by hand from her two poses, same head, only the body and the ears change, because a painted one moved her about too much. Kim's, with her pixel size and heights:

```text
The image shows two finished pixel art sprites, each with an empty grey box on its right. Keep both finished sprites exactly as they are, in place. New sprites use exactly the same pixel size as the finished ones: every pixel a square of 20 by 20 image pixels, no finer. Paint one new sprite into each grey box: the same person as directly to its left, at the moment of landing after a small hop straight down. Same size of head, same face, same hair, same clothes, same colours, facing the same way. Only the body is squashed: 47 pixels tall instead of 54 in the left box, 50 instead of 57 in the right box. Feet on the bottom edge of the box.
Left box: Kim lands standing, on both feet, feet apart, knees clearly bent and pointing outwards, body sunk down; holding the blue roll across her body with both hands, both feet flat and apart on the ground, the hair bun with its pencil bounces UP.
Right box: Kim drops onto an invisible seat, sitting as on the left but squashed, back sunk, shoulders pulled up, thighs towards us, knees apart; both hands on the upright blue roll, shoulders pulled up, the hair bun with its pencil bounces UP.
Do not paint a chair or a seat. Camera: orthographic, from high above and slightly from the front, no vanishing point. Style exactly as in the finished sprites: production sprites for a polished modern game with a 16-bit look, by a senior pixel artist. One warm key light from the top left, three tones per material, shadow shifted towards blue-violet. No rim light, no glow. Outline one pixel wide, in a dark tone of the colour beside it. One pixel grid for the whole picture, hard edges, no gradients, no dithering, no floor, no ground shadow, no text. Remove the grey boxes, transparent background.
```

## The floor markers

No prompt: `scripts/tiles.mjs` draws the yellow tape and the blue sheet straight onto the pixel grid, once for each height.
