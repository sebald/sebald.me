// Stage px. w = width, top = visible top face, front = visible front face, up = what stands on it (monitor, chair back...)
// Camera: orthographic, no vanishing point; 1 unit of depth is drawn as long as 1 unit of height.
export const ADULT = { h: 28, hip: 12, chest: 16 };
export const F = {
  chair:         { w: 11, top: 6,  front: 6,  up: 5,  seat: true },
  officeChair:   { w: 13, top: 6,  front: 6,  up: 6,  seat: true },
  sofa:          { w: 22, top: 6,  front: 6,  up: 5,  seat: true },
  beanbag:       { w: 16, top: 7,  front: 6,  up: 0,  seat: true },
  desk:          { w: 22, top: 9,  front: 10, up: 5 },
  meetingTable:  { w: 44, top: 12, front: 9,  up: 0 },
  'meetingTable-upright': { w: 20, top: 34, front: 9, up: 0 },
  plant:         { w: 14, top: 3,  front: 7,  up: 14 },
  printer:       { w: 14, top: 7,  front: 11, up: 0 },
  copier:        { w: 17, top: 8,  front: 14, up: 0 },
  fridge:        { w: 14, top: 5,  front: 24, up: 0 },
  coffeeMachine: { w: 15, top: 7,  front: 10, up: 6 },
  waterCooler:   { w: 9,  top: 4,  front: 13, up: 8 },
  whiteboard:    { w: 21, top: 1,  front: 25, up: 0 },
  serverRack:    { w: 14, top: 5,  front: 24, up: 0 },
  filingCabinet: { w: 11, top: 6,  front: 15, up: 0 },
  inbox:         { w: 14, top: 6,  front: 4,  up: 5 },
};
export const total = f => f.top + f.front + f.up;
