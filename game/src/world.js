// The Lantern Keeper's Last Light — story data: items, hotspot verbs, Bram's
// memory (his lines change after every story step) and the flags that drive
// the puzzle chain. No drawing or input code lives here.
import { HOTSPOTS } from './config.js';

// The two inventory objects in this game — exactly two, no more.
export const ITEMS = {
  key: {
    id: 'key',
    name: 'Brass Key',
    blurb: 'Warm from the doormat. It fits the sea chest.',
  },
  oil: {
    id: 'oil',
    name: 'Oil Flask',
    blurb: 'Lamp oil, smelling faintly of the sea.',
  },
};

// What each hotspot is called and what clicking it does. `verb` is shown in
// the hover tooltip beside the name, so the cursor always says what answers.
export const HOTSPOT_INFO = {
  lantern:   { name: 'Lighthouse Lantern', verb: 'Light the lamp',  key: 'lantern' },
  fireplace: { name: 'Fireplace',          verb: 'Warm your hands', key: 'fireplace' },
  chest:     { name: 'Sea Chest',          verb: 'Open the chest',  key: 'chest' },
  bram:      { name: 'Bram, the old sailor', verb: 'Talk to Bram',   key: 'bram' },
  telescope: { name: 'Brass Telescope',    verb: 'Look through it', key: 'telescope' },
  doormat:   { name: 'Worn Doormat',       verb: 'Lift the mat',     key: 'doormat' },
  door:      { name: 'Cottage Door',       verb: 'Knock',            key: 'door' },
};

// Bram remembers what Wren has done: one line per story stage, in order.
// (The speaker's name is drawn separately, so the lines carry no prefix.)
export const BRAM_LINES = [
  "The lamp's dry, Wren. Oil's in the sea chest — and the key's under the doormat, mind the damp.",
  "Aye, that's the key. The chest by the door, now — mind the rust on the hinges.",
  "Oil flask, good. Pour it into the lantern, then strike the light. The ship won't wait.",
  "She's fuelled. Strike her now — the ship's already in the fog, I can feel it.",
  "There she burns! The ship'll see us now. Fine work, keeper. Your master would be proud.",
];

// One-line narration the game shows when Wren examines or uses something.
export const NARRATION = {
  chestLocked: 'Locked fast. The key must be somewhere near the door.',
  chestOpen: 'The chest creaks open. Inside, wrapped in oilcloth: a flask of lamp oil.',
  lanternDry: 'The lantern is dry as bone. It needs oil before it will burn.',
  lanternFuelled: 'You pour the oil in. The wick drinks it up, dark and ready.',
  lanternLit: 'The striker sparks — and the great lamp catches, gold and roaring!',
  telescope: "Through the glass: a ship's light, swallowed by fog. Hurry, Wren.",
  fireplace: 'The fire crackles. A kettle hums on its hook. Bram warms his hands.',
  door: 'Your own door. Home smells of peat smoke and salt.',
  doormatEmpty: 'Nothing under the mat now but damp straw.',
  keyFound: 'Under the mat: a brass key, green at the edges. The sea chest, then.',
  needKeyFirst: 'The chest is locked. Bram said something about a key under the doormat…',
  selectKeyFirst: 'The chest is locked. The Brass Key is in your pack — select it, then click the chest.',
  needOilFirst: 'The lantern needs oil first. The sea chest, perhaps?',
  selectOilFirst: 'The lantern needs oil. The Oil Flask is in your pack — select it, then click the lantern.',
  alreadyLit: 'The lamp burns bright. The ship is safe.',
  useKeyOnChest: 'The brass key turns with a rusty click. The chest is open.',
  useOilOnLantern: 'You pour the oil into the lantern. The wick darkens, ready to burn.',
  wrongItem: "That won't help here.",
};

// Fresh story state. `stage` counts how far along the chain Wren is:
// 0 nothing yet, 1 has the key, 2 chest open (has oil), 3 lantern fuelled,
// 4 lantern lit (won).
export function freshState() {
  return {
    stage: 0,
    hasKey: false,
    chestOpen: false,
    hasOil: false,
    lampFuelled: false,
    lampLit: false,
    won: false,
    // Inventory holds item ids, in the order Wren picked them up.
    inventory: [],
    selectedItem: null,
    // Dialogue currently on screen, or null.
    dialogue: null,
    // Small one-line narration shown under the scene.
    narration: 'Light the lantern before the ship reaches the fog.',
    objective: 'Light the lantern before the ship reaches the fog.',
  };
}

// Bram's line for the current stage.
export function bramLine(state) {
  return BRAM_LINES[Math.min(state.stage, BRAM_LINES.length - 1)];
}
