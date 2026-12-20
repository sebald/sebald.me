// Where each piece of a tile sheet goes: a grid of squares on Nano Banana 3's
// 16:9 render, the pieces in reading order. A two-cell piece takes two
// squares side by side. The prompt (`../prompts.md`) names the pieces in the
// same order.

const RENDER = { width: 2720, height: 1530 };

export const SHEETS = {
  furniture: {
    ...RENDER,
    columns: 8,
    rows: 2,
    pieces: [
      ['furniture/desk', 1],
      ['furniture/officeChair', 1],
      ['furniture/chair', 1],
      ['furniture/sofa', 1],
      ['furniture/beanbag', 1],
      ['furniture/plant', 1],
      ['furniture/filingCabinet', 1],
      ['furniture/printer', 1],
      ['furniture/copier', 1],
      ['furniture/fridge', 1],
      ['furniture/coffeeMachine', 1],
      ['furniture/waterCooler', 1],
      ['furniture/whiteboard', 1],
      ['furniture/serverRack', 1],
      ['furniture/meetingTable', 2],
    ],
  },
  floors: {
    ...RENDER,
    columns: 8,
    rows: 2,
    pieces: [
      ['floor/meetingRoom', 1],
      ['floor/openSpace', 1],
      ['floor/lounge', 1],
      ['floor/kitchen', 1],
      ['floor/reception', 1],
      ['floor/bossOffice', 1],
      ['floor/designStudio', 1],
      ['floor/phoneBooth', 1],
      ['floor/hallway', 1],
      ['floor/itCorner', 1],
      ['floor/serverRoom', 1],
      ['wall/wall', 1],
      ['wall/door', 1],
      ['wall/window', 1],
      ['wall/entrance', 1],
    ],
  },
};

const TOKEN = { width: 16, height: 22 };

// Board figures, at most four people a render: standing on the top row, sitting below,
// each in a box shaped like a token.
const figures = people => ({
  ...RENDER,
  columns: people.length,
  rows: 2,
  cell: TOKEN,
  pieces: [
    ...people.map(id => [`token/${id}/standing`, 1]),
    ...people.map(id => [`token/${id}/sitting`, 1]),
  ],
});

export const FIGURES = {
  'figures-1': figures(['pm-jo', 'pm-piet', 'pm-nadia', 'dev-sam']),
  'figures-2': figures([
    'dev-lena',
    'dev-bo',
    'designer-ines',
    'designer-theo',
  ]),
  'figures-3': figures(['designer-kim', 'boss', 'intern', 'it']),
  'figures-4': figures(['agile-coach', 'leni']),
};

// The meeting table again, turned to stand along a column: one tall piece,
// found by its opaque pixels like a figure.
SHEETS['furniture-upright'] = {
  ...RENDER,
  columns: 1,
  rows: 1,
  cell: { width: 24, height: 48 },
  pieces: [['furniture/meetingTable-upright', 1]],
};

// Portraits, head and shoulders, four a row; found by their opaque pixels
// like the figures.
const PORTRAIT = { width: 28, height: 28 };

const portraits = names => ({
  ...RENDER,
  columns: 4,
  rows: 2,
  cell: PORTRAIT,
  pieces: names.map(name => [`portrait/${name}`, 1]),
});

export const PORTRAITS = {
  'portraits-1': portraits([
    'pm-jo',
    'pm-piet',
    'pm-nadia',
    'dev-sam',
    'dev-lena',
    'dev-bo',
    'designer-ines',
    'designer-theo',
  ]),
  'portraits-2': portraits([
    'designer-kim',
    'boss',
    'intern',
    'it',
    'agile-coach',
    'leni',
    'ghost',
  ]),
};

Object.assign(SHEETS, FIGURES, PORTRAITS);

/** Each piece's box on the render, in reading order */
export const squares = ({
  width,
  height,
  columns,
  rows,
  pieces,
  cell = { width: 1, height: 1 },
}) => {
  const scale = Math.min(
    width / (columns * cell.width),
    height / (rows * cell.height),
  );
  const w = Math.floor(cell.width * scale);
  const side = Math.floor(cell.height * scale);
  const left = Math.round((width - w * columns) / 2);
  const top = Math.round((height - side * rows) / 2);
  const boxes = [];
  let at = 0;
  for (const [name, cells] of pieces) {
    const column = at % columns;
    const row = Math.floor(at / columns);
    boxes.push({
      name,
      x: left + column * w,
      y: top + row * side,
      width: w * cells,
      height: side,
    });
    at += cells;
  }
  return boxes;
};
