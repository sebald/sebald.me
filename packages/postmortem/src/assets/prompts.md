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

Uwe's, Finn's and Sam's are not renders: each is the finished sitting sprite, changed pixel by pixel in its own colours (Uwe and Sam: a laptop with a padlock or a progress bar on its lid; Finn: the handbook and a visitor badge). When a pose is made this way, take the old arm and hand away first and count the hands at a large zoom; a laptop belongs on the lap, close to the body, with the thighs showing below it.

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

The rubber duck came later, with its mark, from the duck on the app icon's photo:

```text
Image 1 is a guide canvas with two grey boxes on a transparent background: paint the same rubber duck once into each box, filling it from edge to edge, standing on its bottom edge. Image 2 shows finished art of our own office detective game: top row three objects, bottom row the same objects as tiny map markers. Image 3 shows the duck on a photo: paint this very duck, a complete one now, with its round belly closed at the bottom and an outline all around, without photo, pin or thread.
LEFT box: the duck as an object like the top row of image 2: only 28 pixels wide and 27 pixels high, every pixel an upright square of exactly 20 by 20 image pixels. Plump and simple: big round head, orange beak pointing left, one dark eye with a white highlight, a small wing, a short tail pointing up. Recognised at once by its shape and its strong warm yellow, large quiet areas, few lines, three tones, outline one pixel wide in dark brown all around.
RIGHT box: the same duck as a map marker, extremely small pixel art: only 14 pixels wide and 14 pixels high, every pixel an upright square of exactly 40 by 40 image pixels, nothing finer. 5 to 6 colours, the eye just one dark pixel, the beak three or four orange pixels, a dark brown outline.
```

The paragraphs on camera, style and pixels follow as above. It is the one yellow object: a rubber duck in another colour is not recognised.

The birthday cake, the remote and the parcel came next, each on a canvas of its own:

```text
Image 1 is a guide canvas with two grey boxes on a transparent background: paint the same birthday cake once into each box, filling it from edge to edge, standing on its bottom edge. Image 2 shows finished art of our own office detective game: top row five objects, bottom row the same objects as tiny map markers. Do not paint those.
LEFT box: the birthday cake as an object like the top row of image 2: only 36 pixels wide and 30 pixels high, every pixel an upright square of exactly 22 by 22 image pixels, nothing finer. It is a whole round birthday cake on a flat pale blue plate: two layers of golden sponge with a line of red jam between them, thick white icing on top running down the side in a few round drips, a ring of small pink cream dots around the edge of the top. We see the front side and a flat oval of its top. Whole: no slice is missing. NO candles, nothing stands on it. Recognised at once by its shape, large quiet areas, few lines. Three tones, outline one pixel wide all around.
RIGHT box: the same birthday cake as a map marker, extremely small pixel art: only 14 pixels wide and 12 pixels high, every pixel an upright square of exactly 44 by 44 image pixels, nothing finer. 5 to 7 colours: white icing with two or three drips, golden sponge, one red line, a pale blue plate, three pink dots.
```

The remote, 16 by 32 pixels: “an old TV remote control standing upright, facing us: a long slim dark charcoal bar with rounded corners, one round red power button at the top left, below it a neat grid of three columns and four rows of light grey buttons, each two by two pixels with a gap of one or two pixels. In the grid exactly ONE button is missing: at its place is only an empty black hole. Below the grid one wide teal button. Charcoal clearly lighter than its outline, a light edge on the left. Recognised at once by its long slim shape and the red button, few lines.”

Corrected on the grid afterwards: the cake’s plate was wider than the 32 pixels an object may have, so it was cut to the cake’s width. The parcel came out with pixels half as large again and an arrow that read as a cross, so it is drawn pixel by pixel in the render’s colours, and so are the marks of the cake and the parcel. An arrow needs a head at least three times as wide as its shaft.

The label maker, the clock and the marker were asked for the same way. The first two came out with half as many pixels again as fit, the marker too thin beside the others, so all three and their marks are drawn pixel by pixel after the renders: the same shapes, light and colours. The marker is violet because no other object is.

## Person marks

```text
Image 1 is a guide canvas with twelve grey squares, four per row: paint one tiny HEAD into each, filling the square from edge to edge. Image 2 shows the same twelve characters, in the same order, as finished figures: only hair, face and what is worn on the head, no body, no neck.
These are map markers, extremely small pixel art: each head is only 14 pixels wide and 14 pixels high, every pixel a square of exactly 28 by 28 image pixels. Do not draw anything finer. Think of a 16 by 16 icon by a master of tiny sprites: big flat shapes, 5 to 7 colours per head, hair or headgear as one clear shape that touches the edges, eyes just one dark pixel each (glasses: two dark rings), mouth at most two pixels.
Row 1: Jo, huge round dark curls, brown skin. Piet, blond mop down to the eyes. Nadia, silver-grey bob, black headset band over the top and ear cup. Sam, short dark hair, brown skin, big black headphones at both sides.
Row 2: Lena, red hair with a ponytail sticking out to the left. Bo, rust-red beanie with pompom, grey beard. Ines, long dark straight hair at both sides, big round glasses. Theo, tall dark flat-top taking the upper third, brown skin, cream scarf at the chin.
Row 3: Kim, black hair with a round bun on top, a pencil through it. The Boss, bald, grey hair only at the sides. The Intern, messy light brown hair, worried brows. The Agile Coach, short brown hair, full brown beard, white smile.
One warm light from the top left, one darker outline pixel around each head in a dark tone of its colour. All pixels on one grid, hard edges, no gradients, no dithering, no half pixels. Isolated on a transparent background: no tile, no shadow, no text. Remove the grey guide squares.
```

The marks come out about 20 pixels a side and are taken to 14 with `scripts/fit.mjs`. The objects’ marks are the objects themselves, scaled down and sharpened; the duck’s is drawn at its size.

## A small sprite

Leni is half as tall as a person. Asked for on her own, she came out far too fine; with one finished small pug and Nadia on the guide canvas, the size was right.

```text
Image 1 shows two finished pixel art sprites, the woman Nadia and the small pug Leni jumping, and two empty grey boxes. Keep both finished sprites exactly as they are, in place. Paint the SAME small pug into each grey box, in EXACTLY the same coarse pixel size as the finished jumping pug: every pixel a square of 20 by 20 image pixels. Copy her way of drawing: head only 15 pixels wide, each eye a dark patch with ONE white pixel, a simple dark muzzle, ears of a few pixels, red collar with one gold pixel, no fine wrinkles. Image 2 shows the design of the sitting pose, but it is painted much too finely: use only its idea.
Left box, only 22 pixels wide and 28 pixels high: Leni sitting upright, facing us, head tilted to one side, ears hanging, curled tail at the side.
Right box, only 30 pixels wide and 18 pixels high: Leni lying flat on her belly, facing us, chin on her front paws, eyes looking up, ears hanging, curled tail behind.
If a detail does not fit into these few pixels, leave it out. Do not make the pixels smaller.
Style exactly as in the finished pug: warm key light from the top left, dark brown outline one pixel wide, flat clusters with hard edges, one pixel grid for the whole picture, no gradients, no dithering, no floor, no ground shadow, no text. Remove the grey boxes, transparent background.
```

## Endings

The four rooms and the culprits' three poses, drawn at one pixel per stage pixel. The open office came first, from a blockout. Its first render mixed pixel sizes, so it was sent back with IT beside it as the measure:

```text
The first image is a pixel art background of our game. Paint it again as the same picture, same camera, same composition, same colours, with one fault repaired: the objects in it were drawn at different pixel sizes. The blue chair and the plant are made of blocks twice as large as the pixels of the windows and the whiteboard, and the small things on the desks look like stickers from another picture.
Pixel size, the most important point: the whole picture is exactly 480 by 270 art pixels and every single object uses that same pixel. Outlines are one art pixel wide everywhere: window frames, whiteboard, desks, monitors, chair and plant alike. The second image shows a person who will stand in this room at the same pixel size: the chair, the plant and the desks must be drawn just as finely as this person, with the same amount of shading.
Changes:
Desks: remove the rubber duck and the pizza box completely. On each desk stand only a monitor, a keyboard in front of it and one small cream mug, drawn as part of the desk: same outline, same light, same soft shadow on the wood, small enough to be believable beside the keyboard (the mug is 9 art pixels wide and 10 tall). All of them are seen exactly like the desk, from the front and slightly from above, square to the front, nothing turned or tilted. The rest of the desk top is empty wood.
Chair: same blue office chair seen from behind at the same place and size, redrawn with fine pixels: thin armrests, a clean backrest, a five-star base with small castors.
Plant: same plant in its terracotta pot at the same place and size, redrawn with fine pixels: narrower leaves with a light and a dark side, a rim on the pot.
Everything else stays exactly where it is: windows, whiteboard, skirting, floor, light patches. The middle of the floor stays empty. Do not paint the person. No people, no animals.
Style: production art for a polished modern game with a 16-bit look, by a senior pixel artist. Three tones per material (light, base, shadow), warm key light from the top left, shadows shifted towards blue-violet. Hard edges, no gradients, no dithering, no text, no letters, no logos. Fill the whole 16:9 picture, edge to edge.
```

Its furniture was still too large for the people in front of it: a desk came up to their chest. Sent back once more, with a blockout of the right sizes and a person in it as the measure:

```text
The first image is a finished pixel art background of our game, the open office, 480 by 270 art pixels. The furniture in it is too large for the people who stand in this room. The second image is a rough blockout of the same room with the right sizes: each labelled box is the full size of one piece, and the man in the middle, 95 art pixels tall, only shows the scale. Repaint the first image with all furniture smaller, exactly as large as the boxes and at their places.
Same camera, same wall and floor colours, same light, and above all the SAME pixel size as in the first image: outlines exactly as thin, one art pixel, and just as crisp. A smaller desk has fewer pixels, not smaller ones. Never use thicker outlines or bigger blocks than the window frames of the first image.
Check the scale with the man: the desk top reaches his hip, the seat of the chair his knees, the back of the chair his belt, the plant and the cabinet his chest. The windows and the whiteboard hang at head height and above.
Left: a wooden desk with drawers, on it a monitor, a keyboard and a mug as in the first image, a blue office chair in front of it seen from the front, beside the desk a slim light grey filing cabinet with three drawers. Middle: the whiteboard with a simple diagram and a few notes. Right: a second desk like the first with its chair, and a green plant in a terracotta pot. Four windows, two on each side. Soft window light on the floor.
The middle of the floor stays completely empty. What stands on a desk belongs to the desk: same outline, same light, same soft shadow, square to the front. Nothing else lies around.
Style as in the first image: three tones per material, warm key light from the top left, shadows shifted towards blue-violet, hard edges, no gradients, no dithering, no specks, no text, no letters. No people: do not paint the man, no animals. No boxes, no labels. Fill the whole 16:9 picture, edge to edge.
```

The other three rooms are that finished open office, redecorated, so its windows and desks set the pixel size and the scale. Painted from blockouts of their own they came out twice as coarse. Cleaned by hand afterwards: the carpet seams of the meeting room, which leaned towards a vanishing point, and a ragged window frame and floor joints in the studio.

The meeting room:

```text
The attached image is a finished pixel art background of our game, the open office. Redecorate exactly this picture into another room of the same building: the meeting room.
Work as an edit of the image: same canvas, same camera, same line where wall and floor meet, same light, and above all the SAME pixel size and the SAME scale of furniture. A grown-up standing in this room is as tall as two of the grey filing cabinets less a little, so a desk top reaches to their waist and a chair to their belt: keep every new piece that small. Do not enlarge anything. Each new piece is drawn just as finely as the desks, the windows and the whiteboard in the image: outlines one art pixel thin.
Wall: pale blue panels with thin upright joints; grey-blue skirting. Floor: quiet blue carpet with barely visible seams, soft window light on it.
Windows: keep the first and the last window exactly as drawn, remove the two in between.
In the middle, instead of the whiteboard: a wide dark presentation screen in a thin grey frame, on it one simple pale bar chart.
Left, instead of the desk and the cabinet: a long honey-coloured wooden meeting table, exactly as high as the desk was and twice as wide, its top empty, with two of the same blue office chairs standing in front of it.
Right, instead of the desk: a white flipchart on a slim grey stand, a few simple boxes drawn on it. Keep the plant exactly as drawn.
The middle of the floor, the whole middle third, stays completely empty: people will stand there. Nothing lies around loose: no mugs, papers or toys except what is named.
Style as in the image: three tones per material (light, base, shadow), warm key light from the top left, shadows shifted towards blue-violet, hard edges, no gradients, no dithering, no specks, no text, no letters, no logos. No people, no animals. Fill the whole 16:9 picture, edge to edge.
```

The Boss’s office:

```text
The attached image is a finished pixel art background of our game, the open office. Redecorate exactly this picture into another room of the same building: the boss's office.
Work as an edit of the image: same canvas, same camera, same line where wall and floor meet, same light, and above all the SAME pixel size and the SAME scale of furniture. A grown-up standing in this room is as tall as two of the grey filing cabinets less a little, so a desk top reaches to their waist and a chair to their belt: keep every new piece that small. Do not enlarge anything. Each new piece is drawn just as finely as the desks, the windows and the whiteboard in the image: outlines one art pixel thin.
Wall: warm brown wood panelling, calm, thin upright joints; darker skirting. Floor: dark wooden planks with thin joints, soft window light on it.
Windows: keep the second and the third window exactly as drawn, remove the first and the last.
In the middle, instead of the whiteboard: a calm landscape painting in a slim golden frame.
Left, instead of the desk, its chair and the cabinet: a dark reddish executive desk with drawers on both sides, as high as the old desk and half as wide again, with the same monitor and keyboard on it, no mug, no chair.
Right, instead of the desk, its chair and the plant: a pale green filing cabinet of the same size as the grey one, beside it a teal armchair facing us, its seat as high as the office chair's, above the armchair a small framed certificate with a few plain lines.
The middle of the floor, the whole middle third, stays completely empty: people will stand there. Nothing lies around loose: no mugs, papers or toys except what is named.
Style as in the image: three tones per material (light, base, shadow), warm key light from the top left, shadows shifted towards blue-violet, hard edges, no gradients, no dithering, no specks, no text, no letters, no logos. No people, no animals. Fill the whole 16:9 picture, edge to edge.
```

The design studio:

```text
The attached image is a finished pixel art background of our game, the open office. Redecorate exactly this picture into another room of the same building: the design studio.
Work as an edit of the image: same canvas, same camera, same line where wall and floor meet, same light, and above all the SAME pixel size and the SAME scale of furniture. A grown-up standing in this room is as tall as two of the grey filing cabinets less a little, so a desk top reaches to their waist and a chair to their belt: keep every new piece that small. Do not enlarge anything. Each new piece is drawn just as finely as the desks, the windows and the whiteboard in the image: outlines one art pixel thin.
Wall: plain pale pink plaster; dusky pink skirting. Floor: light wooden planks with thin joints, soft window light on it.
Windows: keep only the last window on the right exactly as drawn, remove the other three.
In the middle, instead of the whiteboard: a wide cork pin board in a slim wooden frame, on it twelve plain colour cards in calm straight rows, pastel colours, a few with one simple shape.
Left: keep the wooden desk as drawn, with the same keyboard, no mug, no chair; its monitor is white, a little wider, and shows a few simple coloured shapes. Instead of the filing cabinet a slim blue square bin, half as high as the cabinet, with three rolled sheets of white paper standing in it.
Right, instead of the desk and its chair: a soft plum-coloured beanbag on the floor, as high as the seat of an office chair. Keep the plant exactly as drawn.
The middle of the floor, the whole middle third, stays completely empty: people will stand there. Nothing lies around loose: no mugs, papers or toys except what is named.
Style as in the image: three tones per material (light, base, shadow), warm key light from the top left, shadows shifted towards blue-violet, hard edges, no gradients, no dithering, no specks, no text, no letters, no logos. No people, no animals. Fill the whole 16:9 picture, edge to edge.
```

A culprit takes one render: a guide canvas with three boxes and lines for chin and hip, and a reference with the portrait, the board figure and one finished colleague. The Boss:

```text
The first image is a guide canvas with three tall grey boxes on a transparent background. The second image is a reference of our game: on the left the portrait and the small board sprite of the Boss, on the right a finished colleague, IT, only as the reference for size, for how fine the pixels are and for how much shading a sprite has. Paint the Boss: bald head with grey hair at the sides, round belly, charcoal suit, white shirt, red tie, black shoes. Paint this same person three times as a larger full-body sprite, one in each box: same face as in the portrait, same clothes and colours, same stocky proportions with a large head as the colleague has.
Pixel size, the most important point: exactly as fine as the colleague's pixels, every art pixel a clean square of 12 by 12 image pixels. Each figure is 112 art pixels tall, so the head alone is about 45 art pixels high and an eye 5 or 6 wide. Do not enlarge the small board sprite, draw the person new with this finer grid. The upper line in a box is the chin, the lower line the hip. Feet on the bottom edge of the box, at the same place in all three. Keep inside the box.
Left box, calm: stands with his hands folded behind his back, belly forward, stern and tired.
Middle box, making the excuse: talking, thumb and finger of one hand held a tiny bit apart at chest height: just one small thing, mouth open, brows raised innocently, the other hand in the trouser pocket.
Right box, last word: looks at the watch on his raised wrist, already thinking of the next meeting, brows up.
Camera: orthographic, slightly from above, from the front. Style exactly as in the reference: production art for a polished modern game with a 16-bit look, by a senior pixel artist. One warm key light from the top left, three tones per material (light, base, shadow), the shadow one connected shape shifted towards blue-violet. No rim light, no glow. Outline one pixel wide, in a dark tone of the colour beside it, not pure black. One pixel grid for the whole picture, hard edges, no gradients, no dithering, no text, no letters, no logos. No floor, no ground shadow. Do not paint the colleague. Remove the grey boxes and lines, transparent background.
```

The ghost, with its portrait and the Boss as reference:

```text
The first image is a guide canvas with three grey boxes on a transparent background. The second image is a reference of our game: on the left the portrait of the Ghost, on the right a finished colleague, the Boss, only as the reference for how fine the pixels are and for how much shading a sprite has. Paint the Ghost: the friendly ghost of an office worker who left the company, pale blue-white, one smooth rounded shape from the top of the head down, short sleeve-like arms, big dark friendly eyes with a small highlight, little brows, soft blue cheeks, an orange lanyard with a small blank white badge. No legs and no feet: the body narrows below into a wisp that curls to one side in two or three soft tips. Paint this same ghost three times as a full-body sprite, one in each box: same face, same lanyard, same colours as in the portrait.
Pixel size, the most important point: exactly as fine as in the reference, every art pixel a clean square of 14 by 14 image pixels. Each ghost is 66 art pixels tall, wisp included, and at most 50 wide. The line in a box is where the head ends and the arms begin. Head at the same height and the same place in all three boxes. Keep inside the box.
Left box, hovering: arms hanging softly beside the body, a warm smile, the wisp curling to the left.
Middle box, the next moment of the same hover: identical face, head, body and lanyard, only the arms lifted a little and the wisp swung to the right.
Right box, pointing: one arm stretched out to the left with a small mitten-like hand pointing, eyes looking the same way, mouth a little open, brows up, the wisp curling to the right.
Camera from the front, slightly from above. The body is fully opaque, not see-through. Style exactly as in the reference: production art for a polished modern game with a 16-bit look, by a senior pixel artist. One warm key light from the top left, three tones per material (light, base, shadow), the shadow one connected shape shifted towards blue-violet. No rim light, no glow. Outline one pixel wide, in a dark tone of the colour beside it, not pure black. One pixel grid for the whole picture, hard edges, no gradients, no dithering. No text, no letters, no logos. No floor, no shadow on the ground. Do not paint the Boss. Remove the grey boxes and lines, transparent background.
```

By hand afterwards: IT's cable in his last pose is copied from the first, and the studio floor lost its short joints, which leaned as if in perspective.

## The logo

Three renders, each an edit of the one before: the lettering, from a guide canvas and Pushback's logo; the story of the stolen yoghurt; the letters off the straight line, with a rough layout of flat letters as the second image. `logo.png` is the last one on its pixel grid, minus a stray pixel on the T.

```text
The first image is a guide canvas with two grey boxes on a transparent background. The second image is a reference: on the left the logo of our first game, PUSHBACK, as the reference for lettering, thickness and pixels; on the right Leni, the office pug from the new game. Paint the logo of the new game, POSTMORTEM, a cosy detective puzzle in an office. Two lines: POST in the upper box, MORTEM in the lower box, the lines close together and interlocked like one block.
POST in warm cream letters with a navy side. MORTEM in warm brick red letters with a dark brown side. The O of POST is a round magnifying glass, its light blue lens the hole of the O, a wooden handle pointing down to the right, still clearly readable as the letter O. The O of MORTEM is a round office wall clock with two hands and no numbers, still readable as an O. Leni the pug lies on top of the last letters of MORTEM, right of POST, resting her head on her paws and looking at us.
Pixel size, the most important point: every art pixel is a clean square of 12 by 12 image pixels, the same fineness as in the reference, one grid for the whole logo. The whole logo is 226 art pixels wide and 77 tall and stays inside the canvas.
It must be instantly readable at small size, on a dark blue background: thick chunky hand-drawn cartoon letters with slightly different heights and tilts, a lighter top edge, a darker extruded side towards the bottom right and a dark outline around everything. Spell it exactly, every letter once: P O S T M O R T E M. No other text, no other letters or numbers. Style exactly as in the reference: production art for a polished modern game with a 16-bit look, by a senior pixel artist. One warm key light from the top left, three tones per material (light, base, shadow), the shadow one connected shape shifted towards blue-violet. No rim light, no glow. Outline one pixel wide, in a dark tone of the colour beside it, not pure black. One pixel grid for the whole picture, hard edges, no gradients, no dithering. Transparent background, remove the grey boxes.
```

```text
Work as an edit of the first image, the finished logo of our game POSTMORTEM, a cosy detective puzzle in an office. Keep its layout in two lines, the cream POST above the brick red MORTEM, the letter shapes and thickness, the colours, the magnifying glass as the O of POST, the wall clock as the O of MORTEM, and Leni the pug lying on the last letters. The second image shows Leni larger, for her face.
Change one thing, so the logo tells a small story: Leni has stolen a yoghurt. She has a dab of white yoghurt on her nose and looks at us guiltily from the corner of her eyes; a small open yoghurt cup, white with a pink stripe, lies tipped over beside her paws. A trail of five or six small white paw prints walks from the lower left across the faces of the red letters M, R, T, E and up to her, each print clearly a paw: one pad and three toes, about 9 art pixels wide. In the light blue lens of the magnifying glass one of these white paw prints is seen enlarged, filling most of the lens.
Keep it readable at a glance: nothing covers more than a tenth of any letter, every letter keeps its full outline. It must still work very small and as a plain silhouette. Spell it exactly: POST, MORTEM. No other letters, words or numbers.
Pixel size: exactly as in the first image, every art pixel a clean square of 12 by 12 image pixels, one grid for the whole logo, 226 art pixels wide and 77 tall at most. Production art for a polished modern game with a 16-bit look: light, base and shadow tone per material, warm key light from the top left, shadows shifted towards blue-violet, hard edges, no gradients, no dithering, no glow. The navy side of the cream letters is a little lighter, a muted slate blue, so it shows on a dark background. Transparent background.
```

```text
Work as an edit of the first image, the finished logo of our game POSTMORTEM, a cosy detective puzzle in an office. The second image is only a rough layout: it shows where each letter stands and how it leans; take the places from it, never its letter shapes or its flat look.
Keep from the first image: two lines, the cream POST above the brick red MORTEM, the chunky letter shapes and their thickness, the colours, the magnifying glass as the O of POST with the large white paw print in its lens, the wall clock as the O of MORTEM, and Leni the pug lying on the last letters with yoghurt on her nose and the small tipped yoghurt cup beside her.
Change the line of the letters: The letters no longer stand on a straight line: they dance. Each one is offset up or down by 3 art pixels and leans a little, 5 to 8 degrees, alternately to the left and to the right, exactly as in the second image. A leaning letter is drawn new in clean pixels, with even steps along its edges. The two words still interlock closely without covering each other. Leni lies on the tops of the letters E and M as they stand now, her body follows their line; the handle of the magnifying glass and the cup fit the new line too.
Change the trail: instead of the six tiny prints only three white paw prints, larger, each 11 art pixels wide, one round pad and three clearly separate toes: one on the first red M, one on the R, one on the E, walking up towards Leni.
Keep it readable at a glance: every letter keeps its full outline and is clearly the same letter as before. It must still work very small. Spell it exactly: POST, MORTEM. No other letters, words or numbers.
Pixel size: exactly as in the first image, every art pixel a clean square of 12 by 12 image pixels, one grid for the whole logo, never rotated pixels, 226 art pixels wide and 84 tall at most. Production art for a polished modern game with a 16-bit look: light, base and shadow tone per material, warm key light from the top left, a darker extruded side to the bottom right, shadows shifted towards blue-violet, hard edges, no gradients, no dithering, no glow. Transparent background.
```

## The title's case wall

Two renders: the wide one from a rough layout and a finished room as the reference, the tall one from the finished wide one. Both are snapped to their own grid in `sources/pixel/title`. The game shows neither as painted: `scripts/title.mjs` cuts out photos, notes and lamp, hangs them anew, tilted and overlapping, and draws the cork, the criss-cross of thread, the shadows and a light that fades without rings. It also writes a `-lit` picture for each: the same wall with the lamp at almost twice its power, only where that shows.

```text
The first image is a rough blockout of a game's title background, 16:9: it only says where things go and how dark they are. The second image is a finished background from the same game: use it as the reference for pixel size, outlines, shading and the way things are drawn, not for its bright daylight and not for its room.
Paint the blockout as a finished pixel art background: a detective's case wall for a tiny office crime, seen straight on and close: dark cork fills the whole picture. Along the left and right edges and the top corners hang pinned instant photos, slightly crooked, each showing one harmless office thing: a stapler, a mug, an office chair, a potted plant, a rubber duck, a paper clip, a doorknob, a desk phone, a biscuit, a pair of scissors. A few plain yellow and pink sticky notes without writing. One thin red wool thread runs from pin to pin around the edges. A warm lamp shines from above onto the top left; towards the bottom and the right the wall falls into shadow. Fill the whole 16:9 picture, edge to edge.
A large logo and a menu will lie over the middle. So the middle, about half the width and nearly the full height, stays dark, calm and low in contrast, without any small detail; what is interesting sits to the left and right of it. The whole picture is dark: a night mood of deep blue and violet, with one single light source as the accent.
Pixel size, the most important point: the whole picture is exactly 480 by 270 art pixels, every art pixel a clean square of the same size, as in the second image, and every object uses that same pixel. Outlines are one art pixel wide everywhere. Nothing is made of larger or finer blocks than its neighbour.
Camera: straight on, flat, no floor, no perspective. The large middle is nothing but calm dark cork.
Style: production art for a polished modern game with a 16-bit look, by a senior pixel artist. Cosy and a little funny, like a harmless crime story, never scary: no blood, no weapons, no body. Three tones per material (light, base, shadow), the shadow one connected shape shifted towards blue-violet. Light falls in a few flat steps with hard edges: no gradients, no soft glow, no dithering, no noise. Outline in a dark tone of the colour beside it, not pure black. No people, no animals, no text, no letters, no numbers, no logos.
```

```text
The attached image is the finished title background of our game for a wide screen. Paint the same place again as a portrait picture for a phone, 9:16, taller than wide: the same dark cork wall. The pinned photos with the red thread form a loose group over the whole width in the lower 40 percent: stapler, mug, office chair, plant, rubber duck, doorknob, desk phone, biscuit, with a few plain sticky notes. From there the thread runs up along the left and the right edge to one single photo in each upper corner, partly cut off by the edge. The warm lamp light falls from the top left in flat steps. Same objects, same drawing, same colours and light, the same night mood. Rearrange the things for the tall format, do not just crop, stretch or repeat the picture. A large logo lies over the upper third and a menu over the middle. So the upper 60 percent stay dark, calm and low in contrast, without any small detail; what is interesting sits in the lower 40 percent and at the outer edges. Pixel size, the most important point: the whole picture is exactly 270 by 480 art pixels, every art pixel a clean square of the same size, and every object uses that same pixel, exactly as large on the canvas as in the attached image. Outlines are one art pixel wide everywhere. Style exactly as in the attached image: three tones per material, light in a few flat steps with hard edges, no gradients, no dithering, no noise. No people, no animals, no text, no letters, no numbers, no logos. Fill the whole portrait picture, edge to edge.
```

## The closing screen's fridge

Two renders, made as candidates for the title: the wide one from a rough layout and a finished room as the reference, the tall one from the finished wide one. Both are snapped to their own grid in `sources/pixel/closing`. `scripts/closing.mjs` leaves them as they are and only adds plain wall above.

```text
The first image is a rough blockout of a game's title background, 16:9: it only says where things go and how dark they are. The second image is a finished background from the same game: use it as the reference for pixel size, outlines, shading and the way things are drawn, not for its bright daylight and not for its room.
Paint the blockout as a finished pixel art background: the small office kitchen at night, everything dark and blue. Left a cream fridge whose door stands wide open: its cold white light falls out as one clear shape across the floor, the only light in the room. Its shelves are nearly empty, one gap in the middle where something is missing. Right a wooden kitchenette with a dark coffee machine and wall cupboards, almost silhouettes. In the middle of the wall a small window with night sky, below it plain dark wall tiles. The floor is dark tiles with thin joints. Fill the whole 16:9 picture, edge to edge.
A large logo and a menu will lie over the middle. So the middle, about half the width and nearly the full height, stays dark, calm and low in contrast, without any small detail; what is interesting sits to the left and right of it. The whole picture is dark: a night mood of deep blue and violet, with one single light source as the accent.
Pixel size, the most important point: the whole picture is exactly 480 by 270 art pixels, every art pixel a clean square of the same size, as in the second image, and every object uses that same pixel. Outlines are one art pixel wide everywhere. Nothing is made of larger or finer blocks than its neighbour.
Camera: orthographic, from above and from the front, as in the second image. Uprights stay upright, no vanishing point, no ceiling. The back wall is seen straight on, the floor fills the lower part.
Style: production art for a polished modern game with a 16-bit look, by a senior pixel artist. Cosy and a little funny, like a harmless crime story, never scary: no blood, no weapons, no body. Three tones per material (light, base, shadow), the shadow one connected shape shifted towards blue-violet. Light falls in a few flat steps with hard edges: no gradients, no soft glow, no dithering, no noise. Outline in a dark tone of the colour beside it, not pure black. No people, no animals, no text, no letters, no numbers, no logos.
```

```text
The attached image is the finished title background of our game for a wide screen. Paint the same place again as a portrait picture for a phone, 9:16, taller than wide: the same dark office kitchen. In the lower half on the left the open fridge with its cold white light, which falls out as one clear shape across the floor. On the right a narrow piece of the wooden kitchenette with the dark coffee machine, almost a silhouette, cut off by the edge. Between them dark wall tiles. Above that nothing but plain dark blue wall, no window. Same objects, same drawing, same colours and light, the same night mood. Rearrange the things for the tall format, do not just crop, stretch or repeat the picture. A large logo lies over the upper third and a menu over the middle. So the upper 60 percent stay dark, calm and low in contrast, without any small detail; what is interesting sits in the lower 40 percent and at the outer edges. Pixel size, the most important point: the whole picture is exactly 270 by 480 art pixels, every art pixel a clean square of the same size, and every object uses that same pixel, exactly as large on the canvas as in the attached image. Outlines are one art pixel wide everywhere. Style exactly as in the attached image: three tones per material, light in a few flat steps with hard edges, no gradients, no dithering, no noise. No people, no animals, no text, no letters, no numbers, no logos. Fill the whole portrait picture, edge to edge.
```

## The landing pictures

One render per person: the finished standing and sitting sprites, each with an empty box on its right, 7 art pixels lower than the pose. The cut sprite is snapped to the pose's palette, so no colour flickers between the two. Leni's have no prompt: they are edited by hand from her two poses, same head, only the body and the ears change, because a painted one moved her about too much. Kim's, with her pixel size and heights:

```text
The image shows two finished pixel art sprites, each with an empty grey box on its right. Keep both finished sprites exactly as they are, in place. New sprites use exactly the same pixel size as the finished ones: every pixel a square of 20 by 20 image pixels, no finer. Paint one new sprite into each grey box: the same person as directly to its left, at the moment of landing after a small hop straight down. Same size of head, same face, same hair, same clothes, same colours, facing the same way. Only the body is squashed: 47 pixels tall instead of 54 in the left box, 50 instead of 57 in the right box. Feet on the bottom edge of the box.
Left box: Kim lands standing, on both feet, feet apart, knees clearly bent and pointing outwards, body sunk down; holding the blue roll across her body with both hands, both feet flat and apart on the ground, the hair bun with its pencil bounces UP.
Right box: Kim drops onto an invisible seat, sitting as on the left but squashed, back sunk, shoulders pulled up, thighs towards us, knees apart; both hands on the upright blue roll, shoulders pulled up, the hair bun with its pencil bounces UP.
Do not paint a chair or a seat. Camera: orthographic, from high above and slightly from the front, no vanishing point. Style exactly as in the finished sprites: production sprites for a polished modern game with a 16-bit look, by a senior pixel artist. One warm key light from the top left, three tones per material, shadow shifted towards blue-violet. No rim light, no glow. Outline one pixel wide, in a dark tone of the colour beside it. One pixel grid for the whole picture, hard edges, no gradients, no dithering, no floor, no ground shadow, no text. Remove the grey boxes, transparent background.
```

## Bo, as in Pushback

Bo was painted again after Pushback's (grey 1950s wave, pointed beard, rust jacket, green checked shirt, a mug), so the prompts above still describe him with his beanie. One render per kind of picture, each beside finished sprites on a guide canvas. The standing figure and the portrait took a second round with a higher wave, because the first one's outline was Walter's. By hand: the front of the wave rounded, one landing's arm narrowed, both landings snapped to the poses' colours.

The standing figure:

```text
Image 1 shows two finished pixel art sprites of our office detective game, Bo on the left and the Boss on the right, with an empty grey box between them. Keep both finished sprites exactly as they are and paint one new sprite into the grey box, filling its full height and width: the same Bo as on the left, without his hat, in new clothes and freshly back from a very good old-fashioned barber. Image 2 shows this new Bo as he looks in our other game, in another drawing style: take only his hair, his beard, his clothes and colours from it, NOT his proportions, NOT his angry look and NOT his pose. The new sprite has the proportions of the Bo on the left: a very big head, almost half of his height, a short wide round body, short legs, seen from the front, the same friendly round face with closed smiling eyes, a relaxed calm bear of a man. Hair: grey, a classic 1950s barber cut, combed back from the forehead and slightly to the side in one soft full wave with real height at the front, a few lighter strands, short and neat at the sides, still hair and not bare skin. Beard: full, grey, clearly long, groomed: close at the cheeks, fuller towards the chin, tapering to a soft rounded point that reaches down over his shirt collar, with a separate lighter moustache combed to both sides. Clothes: open rust brown jacket over a green checked shirt, grey trousers, brown leather shoes. One hand holds a white coffee mug in front of his belly, the other hand rests in his jacket pocket. The wave of the hair and the point of the beard must be recognizable even as a solid black shape. The new sprite must use exactly the same pixel size as its two neighbours: every pixel a square of 22 by 22 image pixels, so the whole figure is only 57 pixels tall and 38 pixels wide, simple and clear like its neighbours: flat clusters, three tones per material, warm light from the top left, an outline one pixel wide in a dark tone of the colour beside it. Hard edges, one grid, no gradients, no dithering, no shadow on the floor, no text. Remove the grey box, transparent background.
```

The ending's three poses:

```text
Image 1 is a guide canvas with three tall grey boxes on a transparent background. Image 2 shows Bo in his NEW look, portrait and small board sprite. Image 3 shows Bo in his OLD look as three larger sprites: use it only as the reference for the three poses, for his proportions, for how fine the pixels are and for how much shading a sprite has. Paint Bo in his NEW look three times as a larger full-body sprite, one in each box, clearly the same man as in image 2. His look: grey hair in a high soft 1950s wave, combed up and back, highest at the front on the right side of the picture, its front a round roll, short soft grey sides; full grey beard, groomed, tapering to a soft rounded point that reaches down over the shirt collar; a separate lighter moustache combed to both sides; open rust brown jacket over a green checked shirt, grey trousers, brown leather shoes. No hat, no jumper, no biscuits. The same stocky proportions with a large head and round belly as in image 3. Pixel size, the most important point: every art pixel is a clean square of 14 by 14 image pixels, each figure is 96 art pixels tall from the soles to the top of the hair, the hair wave included. Do not enlarge the small board sprite, draw him new with this finer grid. The upper line in a box is the chin under the beard, the lower line the hip. Feet on the bottom edge of the box, in the same place in all three. Keep inside the box. Left box, calm: stands quietly like the left figure of image 3, eyes closed, holding his white coffee mug in front of his belly with both hands. Middle box, making an excuse: like the middle figure of image 3, both arms spread with open empty palms, a shrug, mouth open while he talks, brows raised innocently, one eye half open. Right box, last word: like the right figure of image 3, one hand scratching the back of his head, elbow out, embarrassed broad grin with teeth, eyes closed, the other arm hanging down. Camera: orthographic, slightly from above, from the front. Style exactly as in the finished sprites: production sprites for a polished modern game with a 16-bit look, by a senior pixel artist: flat clusters, three tones per material, one warm key light from the top left, shadows shifted towards blue-violet, no rim light, no glow, an outline one pixel wide in a dark tone of the colour beside it. One pixel grid for the whole picture, hard edges, no gradients, no dithering, no floor, no ground shadow, no text. Remove the grey boxes and lines, transparent background.
```

## Nadia, as in Pushback

Nadia was painted again after Pushback's (silver bob with a full fringe, gold earring, cream top, plum trousers, a phone), so the prompts above still describe her with headset and clipboard. The ending's poses need a finished figure of that size beside the boxes: without one the small board sprite came back enlarged, its pixels too coarse. By hand: hair and shoe colours of the standing figure, her mark's eyes, and one landing two columns narrower.

The standing figure:

```text
Image 1 shows two finished pixel art sprites of our office detective game, Nadia on the left and Jo on the right, with an empty grey box between them. Keep both finished sprites exactly as they are and paint one new sprite into the grey box, filling its full height and width: the same Nadia as on the left, without her headset and without the clipboard, with a new haircut and in new clothes. Image 2 shows this new Nadia twice as she looks in our other game, in another drawing style: take only her hair, her earring, her clothes and colours from it, NOT her slim proportions. The new sprite has the proportions of the Nadia on the left: a very big head, more than a third of her height, a small body, short legs, seen from the front, standing calmly and upright. Hair: a silver grey bob with a full straight fringe of clear chunky strands across the forehead, smooth and rounded on top, reaching to the chin, slightly wider at the bottom with the tips turned in, light highlights in clear clusters, a small gap where one ear with a small gold earring shows. No headset, no microphone. Face: the same warm brown skin, calm dark eyes under grey brows, a small knowing smile, a confident experienced woman of about sixty. Clothes: an open purple blazer over a cream top, dark plum trousers, light brown leather loafers. One hand rests on her hip, so there is a gap between arm and body, the other hand holds a dark smartphone up beside her shoulder. The bob with its fringe must be recognizable even as a solid black shape. The new sprite must use exactly the same pixel size as its two neighbours: every pixel a square of 22 by 22 image pixels, so the whole sprite is only 58 pixels tall and 36 pixels wide, simple and clear like its neighbours: flat clusters, three tones per material, warm light from the top left, an outline one pixel wide in a dark tone of the colour beside it. Hard edges, one grid, no gradients, no dithering, no shadow on the floor, no text. Remove the grey box, transparent background.
```

The ending's three poses, with Bo as the measure:

```text
Image 1 shows one finished larger pixel art sprite of our office detective game, the man Bo, and on his right three empty tall grey boxes. Keep Bo exactly as he is, in place; he is the measure for size, for how fine the pixels are and for how much detail and shading a sprite has. Image 2 shows Nadia in her NEW look, portrait and small board sprite. Image 3 shows Nadia in her OLD look as three larger sprites: use it only as the reference for the three poses, for her proportions, for how fine the pixels are and for how much shading a sprite has. Paint Nadia in her NEW look three times as a larger full-body sprite, one in each box, clearly the same woman as in image 2. Her look: a silver grey bob with a full straight fringe of clear chunky strands, smooth and rounded on top, reaching to the chin, light highlights, one ear with a small gold earring; warm brown skin, calm dark eyes under grey brows, a confident woman of about sixty; an open purple blazer over a cream top, dark plum trousers, light brown leather loafers. No headset, no microphone, no clipboard. The same proportions with a large head as in image 3. Pixel size, the most important point: every art pixel is a small clean square of 12 by 12 image pixels, exactly as fine as Bo's pixels in image 1. Each figure is 95 art pixels tall from the soles to the top of the hair, so her head alone is about 33 art pixels high and 34 wide, an eye 4 or 5 pixels wide, a hand 7 or 8. The small board sprite in image 2 is only 58 pixels tall: do NOT enlarge it and do NOT copy its coarse pixels, draw her new with the finer grid, with finer strands of hair, finer folds in the blazer and finer fingers, as fine as Image 3. The upper line in a box is the chin, the lower line the hip. Feet on the bottom edge of the box, in the same place in all three. Keep inside the box. Left box, calm: stands like the left figure of image 3, one hand on her hip, the other holds her dark smartphone in front of her, a small knowing smile. Middle box, making an excuse: like the middle figure of image 3, one arm out to the left with an open palm, the other hand holding the phone, one brow raised, talking with open mouth. Right box, last word: like the right figure of image 3, both arms crossed in front of her with the phone held against her, eyes nearly closed, smug, completely at peace with herself. Camera: orthographic, slightly from above, from the front. Style exactly as in the finished sprites: production sprites for a polished modern game with a 16-bit look, by a senior pixel artist: flat clusters, three tones per material, one warm key light from the top left, shadows shifted towards blue-violet, no rim light, no glow, an outline one pixel wide in a dark tone of the colour beside it. One pixel grid for the whole picture, hard edges, no gradients, no dithering, no floor, no ground shadow, no text. Remove the grey boxes and lines, transparent background.
```

## The floor markers

No prompt: `scripts/tiles.mjs` draws the yellow tape and the blue sheet straight onto the pixel grid, once for each height.
