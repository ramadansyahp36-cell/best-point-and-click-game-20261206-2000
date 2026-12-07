// The Lantern Keeper's Last Light — shared constants: canvas size, palette and
// the geometry of every hotspot in the single painted scene. Nothing here
// touches the network; every value is a plain number or colour string.
export const CANVAS_W = 1280;
export const CANVAS_H = 800;

// The strip along the bottom of the screen that holds the inventory.
export const INVENTORY_Y = 712;
export const INVENTORY_H = 80;

// The band of ground Wren may walk on (her feet stay inside it).
export const WALK_TOP = 588;
export const WALK_BOTTOM = 690;
export const WALK_SPEED = 190; // pixels per second

// Dusk palette for the procedural painting.
export const PALETTE = {
  skyTop: '#1d2340',
  skyMid: '#4a3a63',
  skyLow: '#c96f3f',
  horizon: '#e8a35c',
  seaDeep: '#16283e',
  seaLight: '#2c4a66',
  moon: '#f4e9c8',
  cliff: '#3a2f3d',
  cliffLight: '#57404a',
  grass: '#2e4630',
  grassDark: '#22351f',
  cottageWall: '#8a6f52',
  cottageWallDark: '#6b543d',
  roof: '#5d3a34',
  roofDark: '#472b27',
  doorGlow: '#ffb347',
  fireCore: '#ffd27a',
  fireMid: '#ff8c2e',
  wood: '#6d4a2f',
  woodDark: '#4e331f',
  brass: '#d9a441',
  brassDark: '#9c6f22',
  lighthouse: '#e8dcc8',
  lighthouseBand: '#8c2f2b',
  lanternGlass: '#ffe9a8',
  text: '#f2e8d5',
  textDim: '#c9bda6',
  panel: 'rgba(16, 14, 26, 0.88)',
  panelEdge: '#d9a441',
};

// Hotspot hit-boxes in canvas coordinates. Each one is a rectangle the player
// can click; `stand` is where Wren walks to before using it.
export const HOTSPOTS = {
  lantern:   { x: 1012, y: 96,  w: 150, h: 132, stand: { x: 1065, y: 668 } },
  fireplace: { x: 238,  y: 452, w: 118, h: 168, stand: { x: 297,  y: 668 } },
  chest:     { x: 448,  y: 576, w: 132, h: 82,  stand: { x: 514,  y: 668 } },
  bram:      { x: 612,  y: 500, w: 110, h: 158, stand: { x: 640,  y: 668 } },
  telescope: { x: 762,  y: 470, w: 118, h: 188, stand: { x: 820,  y: 668 } },
  doormat:   { x: 158,  y: 622, w: 82,  h: 26,  stand: { x: 199,  y: 668 } },
  door:      { x: 152,  y: 430, w: 76,  h: 190, stand: { x: 190,  y: 668 } },
};

// The dialogue box's rectangle, shared by the painter and the input handler
// (a click inside it only dismisses the dialogue, never walks Wren).
export const DIALOGUE_BOX = { x: 280, y: 72, w: 720, h: 104 };

// Wren's starting spot, mid-scene on the path.
export const WREN_START = { x: 700, y: 648 };
